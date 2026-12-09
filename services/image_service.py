import base64
import os
import uuid
import requests


class CloudflareImageService:
    def __init__(self):
        self.account_id = os.getenv("CF_ACCOUNT_ID", "").strip()
        self.api_token = os.getenv("CF_API_TOKEN", "").strip()
        self.model = "@cf/black-forest-labs/flux-1-schnell"

    @property
    def is_configured(self) -> bool:
        return bool(self.account_id and self.api_token)

    def generate_dish_image(self, prompt: str, results_dir: str) -> str | None:
        if not self.is_configured:
            return None

        url = f"https://api.cloudflare.com/client/v4/accounts/{self.account_id}/ai/run/{self.model}"
        headers = {
            "Authorization": f"Bearer {self.api_token}",
            "Content-Type": "application/json",
        }
        payload = {
            "prompt": prompt[:1500],
            "steps": 4,
        }

        resp = requests.post(url, headers=headers, json=payload, timeout=45)
        resp.raise_for_status()

        content_type = resp.headers.get("Content-Type", "")
        img_bytes = None

        if "application/json" in content_type:
            body = resp.json()
            b64_str = (body.get("result") or {}).get("image") or body.get("image")
            if not b64_str:
                raise RuntimeError("Response Cloudflare tidak mengandung data gambar.")
            img_bytes = base64.b64decode(b64_str)
        elif "image/" in content_type:
            img_bytes = resp.content
        else:
            raise RuntimeError(f"Format response Cloudflare tidak dikenali: {content_type}")

        os.makedirs(results_dir, exist_ok=True)
        filename = f"masakan_{uuid.uuid4().hex[:10]}.jpg"
        out_path = os.path.join(results_dir, filename)

        with open(out_path, "wb") as f:
            f.write(img_bytes)

        return f"/static/results/{filename}"