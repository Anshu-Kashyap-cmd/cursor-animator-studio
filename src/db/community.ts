import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  setDoc,
  startAfter,
  where,
  QueryDocumentSnapshot,
  DocumentData,
} from "firebase/firestore";
import { db, auth } from "./firebase.ts";
import { handleFirestoreError, OperationType } from "./projects.ts";
import {
  calculateProjectFps,
  downloadCursorBundle,
  isSafeHttpsUrl,
  uploadCursorBundleToStorage,
} from "./cloudPipeline.ts";
import { ProjectData, ProjectFrame } from "../types.ts";

export interface CommunityCursor {
  id: string;
  title: string;
  description: string;
  creator_uid: string;
  creator_name: string;
  creator_photo: string;
  hotspot_x: number;
  hotspot_y: number;
  fps: number;
  frame_count: number;
  tags: string[];
  is_public: boolean;
  upvotes: number;
  forks_count: number;
  ani_url: string;
  bundle_url: string;
  preview_url: string;
  inline_frames?: ProjectFrame[];
  created_at: string;
  updated_at: string;
}

export interface PublishCursorInput {
  project: ProjectData;
  aniBytes: Uint8Array;
  user: any;
  tags?: string[];
  description?: string;
}

export interface GalleryPageResult {
  items: CommunityCursor[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

const COMMUNITY_COLLECTION = "community_cursors";
const MAX_INLINE_FALLBACK_BYTES = 700_000;

function sanitizeTags(tags: string[] = []): string[] {
  const unique = new Set<string>();
  for (const raw of tags) {
    const clean = raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "")
      .slice(0, 24);
    if (clean) unique.add(clean);
    if (unique.size >= 8) break;
  }
  return Array.from(unique);
}

/**
 * Publishes a cursor project to the public Community Gallery.
 * Uploads heavy frames + `.ani` binary to Firebase Storage first and stores only compact
 * metadata + download URLs in Firestore. Falls back to compact inline frames only when
 * Storage is unavailable and the payload fits comfortably under 1 MB.
 */
export async function publishCursorToCommunity({
  project,
  aniBytes,
  user,
  tags = [],
  description = "",
}: PublishCursorInput): Promise<{ cursor: CommunityCursor; usedStorage: boolean }> {
  const uid = auth.currentUser?.uid || user?.uid;
  if (!uid || uid.startsWith("guest_")) {
    throw new Error("Please sign in with Google to publish cursors to the Community Gallery.");
  }

  const safeId =
    String(project.id || "")
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 128) || `cursor_${Date.now()}`;

  const safeTitle =
    String(project.name || "Untitled Cursor").trim().slice(0, 80) || "Untitled Cursor";
  const safeDescription = String(description || "").trim().slice(0, 240);
  const safeCreatorName =
    String(user?.displayName || user?.email?.split("@")[0] || "Creator")
      .trim()
      .slice(0, 80) || "Creator";
  const safeCreatorPhoto =
    typeof user?.photoURL === "string" && isSafeHttpsUrl(user.photoURL)
      ? user.photoURL.slice(0, 500)
      : "";

  const now = new Date().toISOString().slice(0, 50);
  const fps = calculateProjectFps(project.frames);
  const cleanedTags = sanitizeTags(tags);

  let aniUrl = "";
  let bundleUrl = "";
  let previewUrl = "";
  let usedStorage = false;
  let inlineFrames: ProjectFrame[] | undefined;

  try {
    const uploaded = await uploadCursorBundleToStorage(project, aniBytes, uid);
    aniUrl = uploaded.aniUrl;
    bundleUrl = uploaded.bundleUrl;
    previewUrl = uploaded.previewUrl;
    usedStorage = true;
  } catch (storageErr) {
    // Graceful fallback: store compact preview/frames if Firebase Storage isn't enabled yet
    const serializedBytes = new Blob([JSON.stringify(project.frames)]).size;
    if (serializedBytes <= MAX_INLINE_FALLBACK_BYTES) {
      inlineFrames = project.frames.slice(0, 100);
      previewUrl = project.frames[0]?.image_data || "";
    } else {
      throw new Error(
        `Cloud Storage upload failed and this project is too large for inline fallback (${Math.round(
          serializedBytes / 1024
        )} KB). Enable Firebase Storage or reduce frame count.`
      );
    }
    console.warn("Falling back to compact inline bundle for community publish:", storageErr);
  }

  const record: CommunityCursor = {
    id: safeId,
    title: safeTitle,
    description: safeDescription,
    creator_uid: uid,
    creator_name: safeCreatorName,
    creator_photo: safeCreatorPhoto,
    hotspot_x: Math.max(-512, Math.min(512, Math.round(Number(project.hotspot_x) || 0))),
    hotspot_y: Math.max(-512, Math.min(512, Math.round(Number(project.hotspot_y) || 0))),
    fps,
    frame_count: Math.min(100, project.frames.length),
    tags: cleanedTags,
    is_public: true,
    upvotes: 0,
    forks_count: 0,
    ani_url: aniUrl,
    bundle_url: bundleUrl,
    preview_url: previewUrl,
    ...(inlineFrames ? { inline_frames: inlineFrames } : {}),
    created_at: now,
    updated_at: now,
  };

  const docPath = `${COMMUNITY_COLLECTION}/${safeId}`;
  try {
    const docRef = doc(db, COMMUNITY_COLLECTION, safeId);
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      const existingData = existingSnap.data() as CommunityCursor;
      record.upvotes = existingData.upvotes || 0;
      record.forks_count = existingData.forks_count || 0;
      record.created_at = existingData.created_at || now;
    }
    await setDoc(docRef, record);
    return { cursor: record, usedStorage };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

/**
 * Fetches a paginated slice of the public Community Gallery.
 * Supports sorting by `latest` or `popular` (most upvoted) using deterministic cursors.
 */
export async function fetchCommunityGallery(options: {
  sortBy?: "latest" | "popular";
  pageSize?: number;
  cursorDoc?: QueryDocumentSnapshot<DocumentData> | null;
}): Promise<GalleryPageResult> {
  const sortBy = options.sortBy || "latest";
  const pageSize = Math.max(1, Math.min(24, options.pageSize || 12));

  try {
    const constraints: any[] = [
      where("is_public", "==", true),
      orderBy(sortBy === "popular" ? "upvotes" : "created_at", "desc"),
      orderBy(documentId(), "desc"),
    ];

    if (options.cursorDoc) {
      constraints.push(startAfter(options.cursorDoc));
    }

    constraints.push(limit(pageSize));

    const q = query(collection(db, COMMUNITY_COLLECTION), ...constraints);
    const snapshot = await getDocs(q);
    const items: CommunityCursor[] = [];
    snapshot.forEach((docSnap) => {
      items.push(docSnap.data() as CommunityCursor);
    });

    const lastDoc =
      snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

    return {
      items,
      lastDoc,
      hasMore: snapshot.docs.length === pageSize,
    };
  } catch (error: any) {
    // Graceful single-field fallback if composite index is still building in Firebase Console
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes("index")) {
      const fallbackQ = query(
        collection(db, COMMUNITY_COLLECTION),
        where("is_public", "==", true),
        limit(pageSize)
      );
      const snapshot = await getDocs(fallbackQ);
      const items: CommunityCursor[] = [];
      snapshot.forEach((docSnap) => {
        items.push(docSnap.data() as CommunityCursor);
      });
      items.sort((a, b) =>
        sortBy === "popular"
          ? (b.upvotes || 0) - (a.upvotes || 0)
          : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      return { items, lastDoc: null, hasMore: false };
    }
    handleFirestoreError(error, OperationType.LIST, COMMUNITY_COLLECTION);
  }
}

/**
 * Checks whether the signed-in user has already upvoted each visible cursor ID.
 */
export async function fetchUserUpvotedSet(
  cursorIds: string[],
  userId?: string | null
): Promise<Set<string>> {
  const result = new Set<string>();
  if (!userId || userId.startsWith("guest_") || cursorIds.length === 0) return result;

  await Promise.all(
    cursorIds.slice(0, 24).map(async (cursorId) => {
      try {
        const voteSnap = await getDoc(doc(db, COMMUNITY_COLLECTION, cursorId, "votes", userId));
        if (voteSnap.exists()) result.add(cursorId);
      } catch {
        // Ignore individual vote check errors cleanly
      }
    })
  );

  return result;
}

/**
 * Atomically toggles an upvote on a community cursor using a Firestore transaction
 * so each signed-in user can upvote at most once.
 */
export async function toggleCursorUpvote(
  cursorId: string,
  userId: string
): Promise<{ upvoted: boolean; upvotes: number }> {
  if (!userId || userId.startsWith("guest_")) {
    throw new Error("Please sign in with Google to upvote community cursors.");
  }

  const cursorRef = doc(db, COMMUNITY_COLLECTION, cursorId);
  const voteRef = doc(db, COMMUNITY_COLLECTION, cursorId, "votes", userId);

  try {
    return await runTransaction(db, async (tx) => {
      const [cursorSnap, voteSnap] = await Promise.all([
        tx.get(cursorRef),
        tx.get(voteRef),
      ]);

      if (!cursorSnap.exists()) {
        throw new Error("This cursor is no longer available.");
      }

      const currentVotes = Math.max(0, Number(cursorSnap.data().upvotes) || 0);
      if (voteSnap.exists()) {
        const nextVotes = Math.max(0, currentVotes - 1);
        tx.delete(voteRef);
        tx.update(cursorRef, { upvotes: nextVotes });
        return { upvoted: false, upvotes: nextVotes };
      } else {
        const nextVotes = currentVotes + 1;
        tx.set(voteRef, {
          user_id: userId,
          created_at: new Date().toISOString().slice(0, 50),
        });
        tx.update(cursorRef, { upvotes: nextVotes });
        return { upvoted: true, upvotes: nextVotes };
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COMMUNITY_COLLECTION}/${cursorId}`);
  }
}

/**
 * Forks / remixes a published community cursor directly into a new editable ProjectData
 * ready to load inside the Studio Timeline.
 */
export async function forkCommunityCursor(
  item: CommunityCursor,
  currentUserId?: string | null
): Promise<ProjectData> {
  let frames: ProjectFrame[] = [];
  let mode: "auto" | "manual" = "manual";
  let easing: ProjectData["easing"] = "linear";
  let effectPreset: ProjectData["effect_preset"] = null;
  let palette: string[] | undefined;

  if (item.bundle_url && isSafeHttpsUrl(item.bundle_url)) {
    const bundle = await downloadCursorBundle(item.bundle_url);
    frames = bundle.frames;
    mode = bundle.mode || "manual";
    easing = bundle.easing || "linear";
    effectPreset = bundle.effect_preset ?? null;
    palette = bundle.palette;
  } else if (Array.isArray(item.inline_frames) && item.inline_frames.length > 0) {
    frames = item.inline_frames;
  } else if (item.preview_url) {
    frames = [
      {
        frame_index: 0,
        duration_ms: Math.max(16, Math.round(1000 / Math.max(1, item.fps || 10))),
        width: 32,
        height: 32,
        hotspot_x: item.hotspot_x || 0,
        hotspot_y: item.hotspot_y || 0,
        image_data: item.preview_url,
      },
    ];
  }

  if (frames.length === 0) {
    throw new Error("Could not load frames for this cursor.");
  }

  const now = new Date().toISOString();
  const forkId = `fork_${Math.random().toString(36).substring(2, 10)}`;

  return {
    id: forkId,
    user_id: currentUserId || null,
    name: `${item.title} (Remix)`.slice(0, 100),
    mode,
    frame_count: frames.length,
    total_duration_ms: frames.reduce((sum, f) => sum + (Number(f.duration_ms) || 100), 0),
    effect_preset: effectPreset,
    easing,
    hotspot_x: item.hotspot_x || frames[0]?.hotspot_x || 0,
    hotspot_y: item.hotspot_y || frames[0]?.hotspot_y || 0,
    created_at: now,
    updated_at: now,
    frames: frames.map((f, idx) => ({ ...f, frame_index: idx })),
    ...(palette ? { palette } : {}),
  };
}
