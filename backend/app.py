import gc
import io
import logging
import os
from pathlib import Path
import shutil
import subprocess
import uuid

import cv2
from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
import numpy as np
from PIL import Image, UnidentifiedImageError
import torch
from ultralytics import YOLO

logger = logging.getLogger("drivesafeai")

app = FastAPI(title="DriveSafeAI — Road Hazard Model API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
V2_WEIGHTS = BASE_DIR / "final_best_v2.pt"
FALLBACK_WEIGHTS = BASE_DIR / "final_best.pt"
WEIGHTS_PATH = V2_WEIGHTS if V2_WEIGHTS.exists() else FALLBACK_WEIGHTS

OUTPUT_DIR = BASE_DIR / "outputs"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

HIGH_CONF = float(os.getenv("HIGH_CONF", "0.44"))
LOW_CONF = float(os.getenv("LOW_CONF", "0.32"))
IOU_THRESHOLD = float(os.getenv("YOLO_IOU", "0.7"))
MAX_DET = int(os.getenv("YOLO_MAX_DET", "10"))
DEFAULT_DEVICE = os.getenv("YOLO_DEVICE", "cpu")
DEFAULT_IMGSZ = int(os.getenv("YOLO_IMGSZ", "640"))


def _supports_libx264(bin_path: Path) -> bool:
    """Return True if the ffmpeg binary advertises libx264 encoding."""
    try:
        proc = subprocess.run(
            [str(bin_path), "-encoders"],
            capture_output=True,
            text=True,
            timeout=5,
        )
        return proc.returncode == 0 and "libx264" in proc.stdout
    except Exception:
        return False


def _resolve_ffmpeg() -> str | None:
    env_candidates = [
        os.getenv("FFMPEG_BIN"),
        os.getenv("IMAGEIO_FFMPEG_EXE"),
    ]
    for raw in env_candidates:
        if not raw:
            continue
        p = Path(raw)
        if p.is_file():
            return str(p)

    local_candidates = [
        BASE_DIR / "ffmpeg" / "bin" / "ffmpeg.exe",
        Path(r"C:\ffmpeg\bin\ffmpeg.exe"),
    ]
    which_ffmpeg = shutil.which("ffmpeg")
    if which_ffmpeg:
        local_candidates.append(Path(which_ffmpeg))

    # Optional Python-packaged fallback if installed
    try:
        import imageio_ffmpeg  # type: ignore

        local_candidates.append(Path(imageio_ffmpeg.get_ffmpeg_exe()))
    except Exception:
        pass

    fallback_candidates: list[Path] = []
    for p in local_candidates:
        if not p.is_file():
            continue
        if "Automation Anywhere" in str(p):
            fallback_candidates.append(p)
            continue
        if _supports_libx264(p):
            return str(p)
        fallback_candidates.append(p)

    return str(fallback_candidates[0]) if fallback_candidates else None


FFMPEG_BIN = _resolve_ffmpeg()
FFMPEG_HAS_X264 = bool(FFMPEG_BIN and _supports_libx264(Path(FFMPEG_BIN)))

if not WEIGHTS_PATH.exists():
    raise RuntimeError(f"Missing weights file: {WEIGHTS_PATH}")

model = YOLO(str(WEIGHTS_PATH))
torch.set_grad_enabled(False)

app.mount("/outputs", StaticFiles(directory=str(OUTPUT_DIR)), name="outputs")


def _tier_for_conf(conf: float) -> str:
    return "ALERT" if conf >= HIGH_CONF else "ADVISORY"


def _draw_two_tier_boxes(frame, boxes, names_map: dict):
    """Draw ALERT (red) and ADVISORY (amber) boxes on a BGR frame."""
    canvas = frame.copy()
    detections = []
    alert_count = 0
    advisory_count = 0
    max_conf = 0.0

    if boxes is None:
        return canvas, detections, alert_count, advisory_count, max_conf

    h, w = canvas.shape[:2]
    for box in boxes:
        conf = float(box.conf[0].item())
        max_conf = max(max_conf, conf)
        tier = _tier_for_conf(conf)

        if tier == "ALERT":
            alert_count += 1
            color = (0, 0, 255)  # BGR red
        else:
            advisory_count += 1
            color = (0, 215, 255)  # BGR amber/gold

        x1, y1, x2, y2 = box.xyxy[0].tolist()
        ix1 = max(0, min(w - 1, int(round(x1))))
        iy1 = max(0, min(h - 1, int(round(y1))))
        ix2 = max(0, min(w - 1, int(round(x2))))
        iy2 = max(0, min(h - 1, int(round(y2))))

        cls_id = int(box.cls[0].item()) if box.cls is not None else 0
        raw_label = names_map.get(cls_id, "pothole")
        label_text = f"{tier} {raw_label} {conf:.2f}"

        cv2.rectangle(canvas, (ix1, iy1), (ix2, iy2), color, 2)
        text_y = max(20, iy1 - 8)
        cv2.putText(
            canvas,
            label_text,
            (ix1, text_y),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            color,
            2,
            cv2.LINE_AA,
        )

        detections.append({
            "label": raw_label,
            "hazard_type": "pothole",
            "tier": tier,
            "confidence": round(conf, 4),
            "bbox": [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)],
        })

    return canvas, detections, alert_count, advisory_count, max_conf


def _transcode_h264_mp4(src_path: Path, dst_path: Path, fps: float) -> bool:
    """Transcode an intermediate video to browser-safe H.264 MP4 with faststart."""
    if not FFMPEG_BIN or not src_path.exists():
        return False

    safe_fps = fps if fps and fps > 0 else 24.0
    cmd = [
        FFMPEG_BIN,
        "-y",
        "-i",
        str(src_path),
        "-r",
        str(safe_fps),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "veryfast",
        "-crf",
        "23",
        "-movflags",
        "+faststart",
        "-an",
        str(dst_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    ok = proc.returncode == 0 and dst_path.exists() and dst_path.stat().st_size > 0
    if not ok:
        logger.warning(
            "FFmpeg H.264 transcode failed (rc=%s, bin=%s): %s",
            proc.returncode,
            FFMPEG_BIN,
            (proc.stderr or "").strip()[-800:],
        )
    return ok


def _mjpeg_generator(
    input_path: Path,
    conf_floor: float,
    imgsz: int,
    vid_stride: int,
    delete_source: bool = True,
):
    processed = 0
    try:
        for r in model.predict(
            source=str(input_path),
            imgsz=imgsz,
            conf=conf_floor,
            iou=IOU_THRESHOLD,
            max_det=MAX_DET,
            vid_stride=vid_stride,
            device=DEFAULT_DEVICE,
            stream=True,
            verbose=False,
        ):
            processed += 1
            names_map = r.names if isinstance(r.names, dict) else model.names
            canvas, _, _, _, _ = _draw_two_tier_boxes(r.orig_img, r.boxes, names_map)
            ok, jpg = cv2.imencode(
                ".jpg", canvas, [int(cv2.IMWRITE_JPEG_QUALITY), 80]
            )
            del r
            if processed % 60 == 0:
                gc.collect()
            if not ok:
                continue
            frame_bytes = jpg.tobytes()
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n" + frame_bytes + b"\r\n"
            )
    finally:
        gc.collect()
        if delete_source:
            input_path.unlink(missing_ok=True)


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "weights": WEIGHTS_PATH.name,
        "device": DEFAULT_DEVICE,
        "imgsz": DEFAULT_IMGSZ,
        "high_conf": HIGH_CONF,
        "low_conf": LOW_CONF,
        "iou": IOU_THRESHOLD,
        "max_det": MAX_DET,
        "ffmpeg_available": bool(FFMPEG_BIN),
        "ffmpeg_has_libx264": FFMPEG_HAS_X264,
        "ffmpeg_bin": FFMPEG_BIN,
        "classes": model.names,
    }


@app.post("/api/detect/image")
async def detect_image(
    file: UploadFile = File(...),
    conf: float = Form(HIGH_CONF),
    imgsz: int = Form(DEFAULT_IMGSZ),
):
    conf_floor = max(0.01, min(conf, 0.95))
    imgsz = max(320, min(imgsz, 1280))

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    try:
        pil_img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    except UnidentifiedImageError as exc:
        raise HTTPException(
            status_code=400, detail="Unsupported or corrupted image file"
        ) from exc

    results = model.predict(
        source=pil_img,
        imgsz=imgsz,
        conf=conf_floor,
        iou=IOU_THRESHOLD,
        max_det=MAX_DET,
        device=DEFAULT_DEVICE,
        verbose=False,
    )
    res = results[0]
    names_map = res.names if isinstance(res.names, dict) else model.names

    bgr_frame = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)
    annotated, detections, alert_count, advisory_count, max_conf = _draw_two_tier_boxes(
        bgr_frame, res.boxes, names_map
    )

    out_name = f"{uuid.uuid4().hex}.jpg"
    out_path = OUTPUT_DIR / out_name
    if not cv2.imwrite(str(out_path), annotated):
        raise HTTPException(status_code=500, detail="Failed to write annotated image")

    return {
        "image_url": f"/outputs/{out_name}",
        "detections": detections,
        "total_detections": len(detections),
        "alert_detections": alert_count,
        "advisory_detections": advisory_count,
        "max_confidence": round(max_conf, 4),
        "conf_threshold": conf_floor,
        "high_conf": HIGH_CONF,
        "low_conf": LOW_CONF,
        "imgsz": imgsz,
        "device": DEFAULT_DEVICE,
    }


@app.post("/api/detect/video")
async def detect_video(
    file: UploadFile = File(...),
    conf: float = Form(HIGH_CONF),
    imgsz: int = Form(DEFAULT_IMGSZ),
    vid_stride: int = Form(1),
):
    conf_floor = max(0.01, min(conf, 0.95))
    imgsz = max(320, min(imgsz, 1280))
    vid_stride = max(1, min(vid_stride, 10))

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded video is empty")

    run_id = uuid.uuid4().hex
    safe_filename = Path(file.filename or "upload.mp4").name
    input_path = OUTPUT_DIR / f"in_{run_id}_{safe_filename}"
    input_path.write_bytes(raw_bytes)

    cap = cv2.VideoCapture(str(input_path))
    if not cap.isOpened():
        cap.release()
        input_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Could not open uploaded video")

    src_fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    out_fps = max(1.0, src_fps / vid_stride)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    cap.release()

    if width <= 0 or height <= 0:
        input_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Invalid video frame dimensions")

    avi_name = f"result_{run_id}.avi"
    avi_path = OUTPUT_DIR / avi_name
    mp4_name = f"preview_{run_id}.mp4"
    mp4_path = OUTPUT_DIR / mp4_name

    avi_writer = cv2.VideoWriter(
        str(avi_path),
        cv2.VideoWriter_fourcc(*"XVID"),
        out_fps,
        (width, height),
    )
    if not avi_writer.isOpened():
        raise HTTPException(status_code=500, detail="Failed to initialize AVI writer")

    processed_frames = 0
    total_detections = 0
    alert_detections = 0
    advisory_detections = 0
    alert_frames = 0
    advisory_only_frames = 0
    max_conf = 0.0

    try:
        for r in model.predict(
            source=str(input_path),
            imgsz=imgsz,
            conf=conf_floor,
            iou=IOU_THRESHOLD,
            max_det=MAX_DET,
            vid_stride=vid_stride,
            device=DEFAULT_DEVICE,
            stream=True,
            verbose=False,
        ):
            processed_frames += 1
            names_map = r.names if isinstance(r.names, dict) else model.names
            canvas, frame_dets, f_alerts, f_advisories, f_max = _draw_two_tier_boxes(
                r.orig_img, r.boxes, names_map
            )

            total_detections += len(frame_dets)
            alert_detections += f_alerts
            advisory_detections += f_advisories
            max_conf = max(max_conf, f_max)

            if f_alerts > 0:
                alert_frames += 1
            elif f_advisories > 0:
                advisory_only_frames += 1

            avi_writer.write(canvas)
            del r
            if processed_frames % 60 == 0:
                gc.collect()
    finally:
        avi_writer.release()
        gc.collect()

    transcoded = _transcode_h264_mp4(avi_path, mp4_path, out_fps)
    input_path.unlink(missing_ok=True)
    if transcoded:
        avi_path.unlink(missing_ok=True)
    preview_url = f"/outputs/{mp4_name}" if transcoded else f"/outputs/{avi_name}"
    output_codec = "h264_yuv420p" if transcoded else "fallback_xvid_avi"

    return {
        "run_id": run_id,
        "preview_url": preview_url,
        "mp4_url": f"/outputs/{mp4_name}" if transcoded else None,
        "avi_url": None if transcoded else f"/outputs/{avi_name}",
        "output_codec": output_codec,
        "ffmpeg_available": bool(FFMPEG_BIN),
        "ffmpeg_has_libx264": FFMPEG_HAS_X264,
        "processed_frames": processed_frames,
        "fps": round(out_fps, 2),
        "resolution": f"{width}x{height}",
        "vid_stride": vid_stride,
        "total_detections": total_detections,
        "alert_detections": alert_detections,
        "advisory_detections": advisory_detections,
        "alert_frames": alert_frames,
        "advisory_only_frames": advisory_only_frames,
        "max_confidence": round(max_conf, 4),
        "conf_threshold": conf_floor,
        "high_conf": HIGH_CONF,
        "low_conf": LOW_CONF,
        "imgsz": imgsz,
        "device": DEFAULT_DEVICE,
    }


@app.post("/api/detect/stream/upload")
async def upload_stream_video(file: UploadFile = File(...)):
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded video is empty")

    stream_id = uuid.uuid4().hex
    ext = Path(file.filename or "upload.mp4").suffix or ".mp4"
    input_path = OUTPUT_DIR / f"stream_{stream_id}{ext}"
    input_path.write_bytes(raw_bytes)
    return {"stream_id": stream_id, "filename": input_path.name}


@app.get("/api/detect/stream")
async def stream_video(
    stream_id: str = Query(..., min_length=8),
    conf: float = Query(HIGH_CONF),
    imgsz: int = Query(DEFAULT_IMGSZ),
    vid_stride: int = Query(2),
):
    safe_id = Path(stream_id).name
    matches = sorted(OUTPUT_DIR.glob(f"stream_{safe_id}.*"))
    if not matches:
        raise HTTPException(status_code=404, detail="Stream source not found")

    conf_floor = max(0.01, min(conf, 0.95))
    imgsz = max(320, min(imgsz, 1280))
    vid_stride = max(1, min(vid_stride, 10))

    return StreamingResponse(
        _mjpeg_generator(matches[0], conf_floor, imgsz, vid_stride, delete_source=True),
        media_type="multipart/x-mixed-replace; boundary=frame",
    )


@app.get("/api/outputs/{filename}")
async def get_output_file(filename: str):
    safe_name = Path(filename).name
    target = OUTPUT_DIR / safe_name
    if not target.exists() or not target.is_file():
        raise HTTPException(status_code=404, detail="Output file not found")
    return FileResponse(str(target))


@app.get("/api/detect/download/{filename}")
async def download_output_file(filename: str):
    safe_name = Path(filename).name
    target = OUTPUT_DIR / safe_name
    if not target.exists() or not target.is_file():
        raise HTTPException(status_code=404, detail="Output file not found")
    return FileResponse(str(target), filename=safe_name)