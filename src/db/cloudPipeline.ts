import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "./firebase.ts";
import { ProjectData, ProjectFrame } from "../types.ts";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB hard safety cap per cursor bundle

export interface UploadedCursorAssets {
  aniUrl: string;
  bundleUrl: string;
  previewUrl: string;
  storagePrefix: string;
}

export interface StoredFrameBundle {
  version: 1;
  project_name: string;
  mode: "auto" | "manual";
  effect_preset: ProjectData["effect_preset"];
  easing: ProjectData["easing"];
  hotspot_x: number;
  hotspot_y: number;
  fps: number;
  total_duration_ms: number;
  palette?: string[];
  frames: ProjectFrame[];
}

function sanitizePathSegment(input: string): string {
  const cleaned = String(input || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  return cleaned || `item_${Date.now()}`;
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    if (!dataUrl || !dataUrl.startsWith("data:image/")) return null;
    const [meta, base64] = dataUrl.split(",");
    if (!base64) return null;
    const mimeMatch = meta.match(/data:(image\/[a-zA-Z0-9.+-]+);base64/);
    const mime = mimeMatch ? mimeMatch[1] : "image/png";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

export function formatStorageError(error: any): string {
  const code = typeof error?.code === "string" ? error.code : "";
  const msg = typeof error?.message === "string" ? error.message : String(error);

  if (code === "storage/unauthorized") {
    return "Cloud Storage denied the upload. Check that Firebase Storage rules allow authenticated uploads under cursors/{uid}/.";
  }
  if (code === "storage/quota-exceeded") {
    return "Firebase Storage free quota has been reached. Your cursor was kept locally in your browser.";
  }
  if (code === "storage/retry-limit-exceeded" || code === "storage/network-request-failed") {
    return "Network interrupted while uploading to Cloud Storage. Check your connection and try again.";
  }
  if (code === "storage/unauthenticated" || code.includes("token-expired")) {
    return "Your Google session expired. Please sign in again to save or publish to the cloud.";
  }
  if (code === "storage/bucket-not-found") {
    return "Firebase Storage bucket is not initialized yet in Firebase Console. Enable Storage to use cloud binary uploads.";
  }
  return msg || "Cloud Storage upload failed. Your work remains safely saved locally.";
}

/**
 * Validates that a dynamic download URL uses HTTPS before fetching it.
 */
export function isSafeHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Computes average FPS from project frame durations.
 */
export function calculateProjectFps(frames: ProjectFrame[]): number {
  if (!frames.length) return 10;
  const totalMs = frames.reduce((sum, f) => sum + Math.max(16, Number(f.duration_ms) || 100), 0);
  const avgMs = totalMs / frames.length;
  return Math.max(1, Math.min(60, Math.round(1000 / avgMs)));
}

/**
 * Uploads compiled `.ani` binary, JSON frame bundle, and preview thumbnail to Firebase Storage
 * so Firestore documents stay tiny (<10 KB) and never hit the 1 MB document limit.
 */
export async function uploadCursorBundleToStorage(
  project: ProjectData,
  aniBytes: Uint8Array,
  userId: string
): Promise<UploadedCursorAssets> {
  const safeUid = sanitizePathSegment(userId);
  const safeProjectId = sanitizePathSegment(project.id);
  const storagePrefix = `cursors/${safeUid}/${safeProjectId}`;

  const bundlePayload: StoredFrameBundle = {
    version: 1,
    project_name: project.name,
    mode: project.mode,
    effect_preset: project.effect_preset ?? null,
    easing: project.easing || "linear",
    hotspot_x: Math.round(Number(project.hotspot_x) || 0),
    hotspot_y: Math.round(Number(project.hotspot_y) || 0),
    fps: calculateProjectFps(project.frames),
    total_duration_ms: Math.max(0, Math.round(Number(project.total_duration_ms) || 0)),
    palette: project.palette?.slice(0, 64),
    frames: project.frames.slice(0, 100),
  };

  const bundleBlob = new Blob([JSON.stringify(bundlePayload)], {
    type: "application/json",
  });
  const aniBlob = new Blob([aniBytes], { type: "application/octet-stream" });

  if (bundleBlob.size > MAX_UPLOAD_BYTES || aniBlob.size > MAX_UPLOAD_BYTES) {
    throw new Error("Cursor bundle exceeds the 10 MB upload safety limit. Reduce frame count or image resolution.");
  }

  const aniRef = ref(storage, `${storagePrefix}/cursor.ani`);
  const bundleRef = ref(storage, `${storagePrefix}/frames.json`);
  const previewRef = ref(storage, `${storagePrefix}/preview.png`);

  try {
    const firstFrameBlob = dataUrlToBlob(project.frames[0]?.image_data || "");
    const [aniSnap, bundleSnap, previewSnap] = await Promise.all([
      uploadBytes(aniRef, aniBlob, { contentType: "application/octet-stream" }),
      uploadBytes(bundleRef, bundleBlob, { contentType: "application/json" }),
      firstFrameBlob
        ? uploadBytes(previewRef, firstFrameBlob, { contentType: firstFrameBlob.type || "image/png" })
        : Promise.resolve(null),
    ]);

    const [aniUrl, bundleUrl, previewUrl] = await Promise.all([
      getDownloadURL(aniSnap.ref),
      getDownloadURL(bundleSnap.ref),
      previewSnap ? getDownloadURL(previewSnap.ref) : Promise.resolve(""),
    ]);

    return {
      aniUrl,
      bundleUrl,
      previewUrl,
      storagePrefix,
    };
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}

/**
 * Downloads and validates a stored JSON frame bundle for Fork / Remix into the Studio timeline.
 */
export async function downloadCursorBundle(bundleUrl: string): Promise<StoredFrameBundle> {
  if (!isSafeHttpsUrl(bundleUrl)) {
    throw new Error("Invalid cursor bundle URL.");
  }

  const response = await fetch(bundleUrl);
  if (!response.ok) {
    throw new Error(`Could not fetch cursor frames (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as StoredFrameBundle;
  if (!data || !Array.isArray(data.frames) || data.frames.length === 0) {
    throw new Error("Cursor bundle is empty or corrupted.");
  }

  return data;
}

/**
 * Best-effort cleanup of uploaded Storage assets when deleting a cloud project.
 */
export async function deleteCursorAssetsFromStorage(storagePrefix: string): Promise<void> {
  const cleanPrefix = storagePrefix.replace(/^\/+/, "");
  if (!cleanPrefix.startsWith("cursors/")) return;

  await Promise.allSettled([
    deleteObject(ref(storage, `${cleanPrefix}/cursor.ani`)),
    deleteObject(ref(storage, `${cleanPrefix}/frames.json`)),
    deleteObject(ref(storage, `${cleanPrefix}/preview.png`)),
  ]);
}
