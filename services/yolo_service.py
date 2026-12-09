import os
import threading
import uuid
from collections import defaultdict
import cv2
import numpy as np
from ultralytics import YOLO

LABEL_DISPLAY = {
    "bawangmerah": "Bawang Merah",
    "bawangputih": "Bawang Putih",
    "cabai": "Cabai",
    "kubis": "Kubis",
    "tahu": "Tahu",
    "telur": "Telur",
    "tempe": "Tempe",
    "tomat": "Tomat",
    "wortel": "Wortel",
}

SATUAN_DEFAULT = {
    "bawangmerah": "siung",
    "bawangputih": "siung",
    "cabai": "buah",
    "kubis": "buah",
    "tahu": "potong",
    "telur": "butir",
    "tempe": "papan",
    "tomat": "buah",
    "wortel": "buah",
}

# Warna BGR per kelas untuk box OpenCV (terang, kontras, terbaca jelas)
BOX_COLOR = (45, 65, 194)   # Terracotta BGR
TEXT_BG = (32, 48, 150)


class YoloService:
    def __init__(self, model_path: str):
        # Prioritaskan ONNX jika sudah di-export (jauh lebih cepat di CPU Ryzen)
        onnx_path = os.path.splitext(model_path)[0] + ".onnx"
        if os.path.exists(onnx_path):
            active_path = onnx_path
            self.engine = "onnx"
        elif os.path.exists(model_path):
            active_path = model_path
            self.engine = "pytorch"
        else:
            raise FileNotFoundError(f"Model YOLO tidak ditemukan di: {model_path}")

        self.model = YOLO(active_path, task="detect")
        self.class_names = self.model.names
        self._lock = threading.Lock()

        # Warmup sekali saat boot agar request pertama tidak kena cold-start lag
        dummy = np.zeros((320, 320, 3), dtype=np.uint8)
        self.model.predict(source=dummy, imgsz=320, verbose=False)

    def _decode_and_resize(self, image_bytes: bytes, max_side: int = 960) -> np.ndarray:
        arr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if img is None:
            raise ValueError("File gambar tidak valid atau gagal dibaca.")

        h, w = img.shape[:2]
        longest = max(h, w)
        if longest > max_side:
            scale = max_side / longest
            img = cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
        return img

    def _aggregate_detections(self, detections: list[dict]) -> list[dict]:
        grouped = defaultdict(list)
        for item in detections:
            grouped[item["raw_label"]].append(item["confidence"])

        summary = []
        for raw_label, confs in sorted(grouped.items()):
            summary.append({
                "key": raw_label,
                "nama": LABEL_DISPLAY.get(raw_label, raw_label.capitalize()),
                "jumlah": len(confs),
                "satuan": SATUAN_DEFAULT.get(raw_label, "pcs"),
                "avg_confidence": round(sum(confs) / len(confs), 2),
            })
        return summary

    def _run_inference(self, img: np.ndarray, conf: float = 0.30, imgsz: int = 640) -> list[dict]:
        results = self.model.predict(source=img, conf=conf, imgsz=imgsz, verbose=False)
        r = results[0]
        h, w = img.shape[:2]

        detections = []
        for box in r.boxes:
            cls_id = int(box.cls[0])
            raw_label = self.class_names[cls_id]
            score = float(box.conf[0])
            x1, y1, x2, y2 = [int(v) for v in box.xyxy[0].tolist()]

            detections.append({
                "raw_label": raw_label,
                "label": LABEL_DISPLAY.get(raw_label, raw_label.capitalize()),
                "confidence": round(score, 2),
                "bbox_px": [x1, y1, x2, y2],
                "bbox_norm": [
                    round(x1 / w, 4),
                    round(y1 / h, 4),
                    round(x2 / w, 4),
                    round(y2 / h, 4),
                ],
            })
        return detections

    def _draw_fast_boxes(self, img: np.ndarray, detections: list[dict]) -> np.ndarray:
        """Render kotak deteksi langsung pakai OpenCV (jauh lebih cepat dari r.plot())."""
        canvas = img.copy()
        h, w = canvas.shape[:2]
        thickness = max(2, int(min(h, w) / 280))
        font_scale = max(0.55, min(h, w) / 950)

        for det in detections:
            x1, y1, x2, y2 = det["bbox_px"]
            label = f"{det['label']} {int(det['confidence'] * 100)}%"

            cv2.rectangle(canvas, (x1, y1), (x2, y2), BOX_COLOR, thickness)
            (tw, th), baseline = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, font_scale, 2)
            label_y = max(y1, th + 10)
            cv2.rectangle(canvas, (x1, label_y - th - 10), (x1 + tw + 10, label_y + baseline - 2), TEXT_BG, -1)
            cv2.putText(
                canvas,
                label,
                (x1 + 5, label_y - 5),
                cv2.FONT_HERSHEY_SIMPLEX,
                font_scale,
                (255, 255, 255),
                2,
                cv2.LINE_AA,
            )
        return canvas

    def detect_live_bytes(self, image_bytes: bytes, conf: float = 0.30) -> dict:
        # Non-blocking: jika CPU sedang sibuk, skip frame agar tidak menumpuk antrean
        if not self._lock.acquire(blocking=False):
            return {"skipped": True, "total_objek": 0, "detections": [], "bahan_terdeteksi": []}

        try:
            img = self._decode_and_resize(image_bytes, max_side=640)
            # Gunakan imgsz=416 (atau 640 jika ONNX fixed input)
            live_imgsz = 640 if self.engine == "onnx" else 416
            detections = self._run_inference(img, conf=conf, imgsz=live_imgsz)
            summary = self._aggregate_detections(detections)
            return {
                "skipped": False,
                "total_objek": len(detections),
                "detections": [{k: v for k, v in d.items() if k != "bbox_px"} for d in detections],
                "bahan_terdeteksi": summary,
            }
        finally:
            self._lock.release()

    def detect_and_save(self, image_bytes: bytes, results_dir: str, conf: float = 0.30) -> dict:
        img = self._decode_and_resize(image_bytes, max_side=960)

        with self._lock:
            detections = self._run_inference(img, conf=conf, imgsz=640)

        summary = self._aggregate_detections(detections)
        annotated = self._draw_fast_boxes(img, detections)

        os.makedirs(results_dir, exist_ok=True)
        filename = f"deteksi_{uuid.uuid4().hex[:10]}.jpg"
        out_path = os.path.join(results_dir, filename)
        cv2.imwrite(out_path, annotated, [int(cv2.IMWRITE_JPEG_QUALITY), 82])

        return {
            "annotated_image": f"/static/results/{filename}",
            "total_objek": len(detections),
            "detections": [{k: v for k, v in d.items() if k != "bbox_px"} for d in detections],
            "bahan_terdeteksi": summary,
        }