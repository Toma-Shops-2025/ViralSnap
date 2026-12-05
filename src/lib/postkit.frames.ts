/** Extract evenly spaced JPEG frames from a video file (client-only). */

const MAX_FRAMES = 3;
const JPEG_QUALITY = 0.72;
const MAX_EDGE = 720;

function loadVideoMetadata(file: File): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.onloadedmetadata = () => resolve(video);
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read video"));
    };
    video.src = url;
  });
}

function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const onSeeked = () => {
      clearTimeout(timer);
      video.removeEventListener("seeked", onSeeked);
      resolve();
    };
    video.addEventListener("seeked", onSeeked);
    const timer = setTimeout(() => {
      video.removeEventListener("seeked", onSeeked);
      reject(new Error("Video seek timed out"));
    }, 8000);
    video.currentTime = Math.min(time, Math.max(0, video.duration - 0.05));
  });
}

function captureFrame(video: HTMLVideoElement): string {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) throw new Error("Invalid video dimensions");

  const scale = Math.min(1, MAX_EDGE / Math.max(w, h));
  const cw = Math.round(w * scale);
  const ch = Math.round(h * scale);

  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  ctx.drawImage(video, 0, 0, cw, ch);

  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  const base64 = dataUrl.split(",")[1];
  if (!base64) throw new Error("Frame capture failed");
  return base64;
}

export async function extractVideoFrameJpegs(file: File): Promise<string[]> {
  const video = await loadVideoMetadata(file);
  const url = video.src;
  try {
    await video.play().catch(() => undefined);
    video.pause();

    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) {
      await seekTo(video, 0);
      return [captureFrame(video)];
    }

    const times =
      duration < 1
        ? [0]
        : Array.from({ length: MAX_FRAMES }, (_, i) => ((i + 1) / (MAX_FRAMES + 1)) * duration);

    const frames: string[] = [];
    for (const t of times.slice(0, MAX_FRAMES)) {
      await seekTo(video, t);
      frames.push(captureFrame(video));
    }
    return frames;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function readAudioAsBase64(
  file: File,
  maxBytes = 4 * 1024 * 1024,
): Promise<{ mimeType: string; data: string }> {
  if (file.size > maxBytes) {
    throw new Error("Audio too large (max 4MB for analysis)");
  }
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  const data = btoa(binary);
  const mimeType = file.type || "audio/mpeg";
  return { mimeType, data };
}