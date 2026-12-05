const MAX_FRAMES = 3;
const MAX_EDGE = 720;

function loadVideo(file: File): Promise<HTMLVideoElement> {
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

function capture(video: HTMLVideoElement): string {
  const w = video.videoWidth;
  const h = video.videoHeight;
  const scale = Math.min(1, MAX_EDGE / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const b64 = canvas.toDataURL("image/jpeg", 0.72).split(",")[1];
  if (!b64) throw new Error("Frame capture failed");
  return b64;
}

export async function extractVideoFrameJpegs(file: File): Promise<string[]> {
  const video = await loadVideo(file);
  const url = video.src;
  try {
    video.pause();
    const d = video.duration;
    const times =
      !Number.isFinite(d) || d <= 0
        ? [0]
        : Array.from({ length: MAX_FRAMES }, (_, i) => ((i + 1) / (MAX_FRAMES + 1)) * d);
    const out: string[] = [];
    for (const t of times.slice(0, MAX_FRAMES)) {
      await seekTo(video, t);
      out.push(capture(video));
    }
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function readAudioAsBase64(file: File): Promise<{ mimeType: string; data: string }> {
  if (file.size > 4 * 1024 * 1024) throw new Error("Audio max 4MB for analysis");
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return { mimeType: file.type || "audio/mpeg", data: btoa(bin) };
}