import os
import time
from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request

# Load .env sebelum inisialisasi service
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

from services.yolo_service import YoloService
from services.gemini_service import GeminiRecipeService
from services.image_service import CloudflareImageService

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024  # Maksimal upload 10 MB

MODEL_PATH = os.path.join(BASE_DIR, "models", "best.pt")
RESULTS_DIR = os.path.join(BASE_DIR, "static", "results")

yolo_service = YoloService(MODEL_PATH)
gemini_service = GeminiRecipeService()
image_service = CloudflareImageService()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "ok",
        "yolo_engine": yolo_service.engine,
        "yolo_classes": list(yolo_service.class_names.values()),
        "gemini_ready": gemini_service.is_configured,
        "gemini_model": gemini_service.primary_model,
        "cloudflare_image_ready": image_service.is_configured,
    })


@app.route("/api/detect-live", methods=["POST"])
def detect_live():
    """Endpoint cepat (in-memory) untuk overlay bounding box di mode Live Camera."""
    if "image" not in request.files:
        return jsonify({"error": "Frame gambar tidak ditemukan."}), 400

    try:
        image_bytes = request.files["image"].read()
        conf = float(request.form.get("conf", 0.30))
        result = yolo_service.detect_live_bytes(image_bytes, conf=conf)
        return jsonify(result)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/detect", methods=["POST"])
def detect_image():
    """Endpoint utama untuk Mode Upload Gambar & tombol Ambil Gambar di Live Camera."""
    if "image" not in request.files:
        return jsonify({"error": "File gambar tidak ditemukan."}), 400

    file = request.files["image"]
    if not file.filename:
        return jsonify({"error": "Nama file kosong."}), 400

    try:
        image_bytes = file.read()
        conf = float(request.form.get("conf", 0.30))
        result = yolo_service.detect_and_save(image_bytes, RESULTS_DIR, conf=conf)
        return jsonify(result)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/recipe", methods=["POST"])
def generate_recipe():
    """Menerima JSON bahan utama + stok bumbu user -> mengembalikan resep terstruktur."""
    payload = request.get_json(silent=True)
    if not payload:
        return jsonify({"error": "Data bahan belum terbaca. Silakan coba lagi."}), 400

    bahan_utama = payload.get("bahan_utama", [])
    if not bahan_utama:
        return jsonify({"error": "Minimal harus ada 1 bahan utama untuk membuat resep."}), 400

    max_attempts = 2  # 1x kirim normal + 1x retry otomatis di server
    last_error = None

    for attempt in range(1, max_attempts + 1):
        try:
            result = gemini_service.generate_recipes(payload)
            if result and result.get("resep"):
                return jsonify(result)
            raise ValueError("Respon resep dari AI kosong.")
        except Exception as exc:
            last_error = exc
            # Catat detail error asli HANYA di console/log server (user tidak lihat)
            app.logger.warning(f"[Gemini Attempt {attempt}/{max_attempts}] Gagal: {exc}")
            if attempt < max_attempts:
                time.sleep(1.0)

    app.logger.error(f"[Gemini Final Failure] {last_error}")
    # Kirim pesan ramah & umum ke frontend tanpa membocorkan error teknis
    return jsonify({
        "error": "Asisten resep sedang sibuk, silakan coba tekan tombol Racik Resep sekali lagi."
    }), 503

@app.route("/api/generate-image", methods=["POST"])
def generate_dish_image():
    """Generate foto ilustrasi masakan secara asinkron (lazy-load per kartu resep)."""
    payload = request.get_json(silent=True) or {}
    prompt = (payload.get("image_prompt") or "").strip()

    if not prompt:
        return jsonify({"error": "image_prompt wajib diisi."}), 400

    if not image_service.is_configured:
        return jsonify({"image_url": None, "warning": "Cloudflare Workers AI belum dikonfigurasi."}), 200

    try:
        image_url = image_service.generate_dish_image(prompt, RESULTS_DIR)
        return jsonify({"image_url": image_url})
    except Exception as exc:
        # Tidak memutus alur utama resep jika API gambar sedang limit/timeout
        return jsonify({"image_url": None, "warning": str(exc)}), 200


if __name__ == "__main__":
    debug_mode = os.getenv("FLASK_DEBUG", "True").lower() == "true"
    app.run(host="0.0.0.0", port=5000, debug=debug_mode)