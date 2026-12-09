import json
import os
from pydantic import BaseModel, Field
from google import genai
from google.genai import types


class BahanTakaran(BaseModel):
    nama: str = Field(description="Nama bahan atau bumbu.")
    takaran: str = Field(description="Takaran pasti sesuai stok user.")
    persiapan: str = Field(description="Instruksi potong/olah singkat & konkret, misal 'potong dadu 1,5 cm'.")


class ResepItem(BaseModel):
    nama_masakan: str = Field(description="Nama masakan rumahan Indonesia.")
    deskripsi_singkat: str = Field(description="1-2 kalimat padat tentang rasa dan tekstur.")
    estimasi_waktu: str = Field(description="Contoh: '15 menit'.")
    tingkat_kesulitan: str = Field(description="'Mudah' atau 'Sedang'.")
    porsi: str = Field(description="Contoh: '1-2 porsi'.")
    bahan_dan_takaran: list[BahanTakaran]
    langkah_memasak: list[str] = Field(
        description="Langkah eksekusi berurutan, padat, konkret: sertakan tingkat api, durasi (detik/menit), dan tanda matang."
    )
    catatan_bumbu: str = Field(description="1 kalimat penyesuaian bumbu berdasarkan stok user.")
    image_prompt: str = Field(
        description="1 sentence English prompt for realistic plated Indonesian home-cooked dish photo, warm natural light, no text."
    )


class DaftarResepResponse(BaseModel):
    resep: list[ResepItem]


SYSTEM_INSTRUCTION = """
Anda adalah asisten koki rumahan Indonesia yang praktis, disiplin, dan terstruktur.
Tugas Anda adalah merancang tepat 3 rekomendasi resep masakan berdasarkan daftar bahan utama dan stok bumbu milik pengguna.

ATURAN WAJIB (TIDAK BOLEH DILANGGAR):
1. DILARANG KERAS memasukkan bumbu atau bahan yang tercatat di daftar 'bumbu_tidak_ada'.
2. Gunakan bahan utama dan bumbu sesuai ketersediaan dan takaran maksimal yang dimiliki pengguna (air putih bersih dianggap selalu tersedia jika diperlukan untuk merebus/menumis).
3. Adaptasi bumbu secara cerdas:
   - Jika tidak ada garam tetapi ada kaldu bubuk (Royco/Masako), jadikan kaldu bubuk sebagai satu-satunya sumber rasa asin dan atur takarannya agar pas.
   - Jika bumbu sangat minim (misal hanya gula atau minyak sedikit), pilih teknik masak yang paling masuk akal dan tuliskan penyesuaiannya secara jujur di 'catatan_bumbu'.
4. Gaya bahasa harus TO THE POINT, JELAS, KONSISTEN, dan TIDAK BERBELIT-BELIT. Hindari kalimat pembuka/penutup basa-basi.
5. Bagian 'bahan_dan_takaran' wajib mencantumkan takaran pasti serta instruksi potong/persiapan yang konkret (ukuran potongan, bentuk irisan).
6. Bagian 'langkah_memasak' wajib super detail dan langsung eksekusi: sebutkan ukuran api, urutan masuk bahan, perkiraan waktu (menit/detik), dan ciri visual/aroma kapan harus lanjut ke langkah berikutnya.
7. Pastikan 'image_prompt' ditulis dalam bahasa Inggris deskriptif yang akurat menggambarkan bahan yang benar-benar ada di resep tersebut.
""".strip()


class GeminiRecipeService:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.primary_model = os.getenv("GEMINI_MODEL", "gemini-3.8-flash").strip()
        self.fallback_model = os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite").strip()
        self.client = genai.Client(api_key=api_key) if api_key else None

    @property
    def is_configured(self) -> bool:
        return self.client is not None

    def _call_model(self, model_name: str, user_prompt: str, disable_thinking: bool = True):
        config_kwargs = {
            "system_instruction": SYSTEM_INSTRUCTION,
            "response_mime_type": "application/json",
            "response_schema": DaftarResepResponse,
            "temperature": 0.35,
        }
        if disable_thinking:
            config_kwargs["thinking_config"] = types.ThinkingConfig(thinking_budget=0)

        config = types.GenerateContentConfig(**config_kwargs)
        return self.client.models.generate_content(
            model=model_name,
            contents=user_prompt,
            config=config,
        )

    def generate_recipes(self, payload: dict) -> dict:
        if not self.client:
            raise RuntimeError("GEMINI_API_KEY belum diisi di file .env.")

        jumlah = int(payload.get("jumlah_resep", 2))
        jumlah = 2 if jumlah not in (2, 3) else jumlah
        payload["jumlah_resep"] = jumlah

        # Compact JSON tanpa spasi ekstra untuk menghemat input token
        user_prompt = (
            f"Buat tepat {jumlah} resep berbeda berdasarkan stok dapur berikut:\n"
            f"{json.dumps(payload, ensure_ascii=False, separators=(',', ':'))}"
        )

        models_to_try = [self.primary_model]
        if self.fallback_model and self.fallback_model != self.primary_model:
            models_to_try.append(self.fallback_model)

        last_error = None
        for model_name in models_to_try:
            for disable_thinking in (True, False):
                try:
                    response = self._call_model(model_name, user_prompt, disable_thinking=disable_thinking)
                    data = json.loads(response.text)
                    data["model_used"] = model_name
                    return data
                except Exception as exc:
                    last_error = exc
                    # Jika error bukan terkait thinking_config, langsung lanjut ke fallback model
                    if "thinking" not in str(exc).lower():
                        break

        raise RuntimeError(f"Gagal memanggil Gemini API: {last_error}")