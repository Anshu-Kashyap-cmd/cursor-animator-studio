import { get, set, keys, del } from "idb-keyval";
import { db, auth } from "./firebase.ts";
import { doc, setDoc, getDoc, collection, getDocs, query, where, deleteDoc, limit } from "firebase/firestore";
import { ProjectData, ExportHistoryEntry } from "../types.ts";

const IDB_PREFIX = "cas_project_";
const EXPORT_HISTORY_IDB_KEY = "cas_export_history";
const FIRESTORE_QUERY_LIMIT = 50;
const MAX_FIRESTORE_DOC_BYTES = 950_000;

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function sanitizeProjectForDb(project: ProjectData, userId?: string | null): ProjectData {
  const safeFrames = (project.frames || []).slice(0, 100).map((frame, idx) => ({
    frame_index: Math.max(0, Math.round(Number(frame.frame_index ?? idx) || 0)),
    duration_ms: Math.max(0, Math.round(Number(frame.duration_ms) || 0)),
    width: Math.max(1, Math.round(Number(frame.width) || 32)),
    height: Math.max(1, Math.round(Number(frame.height) || 32)),
    hotspot_x: Math.round(Number(frame.hotspot_x) || 0),
    hotspot_y: Math.round(Number(frame.hotspot_y) || 0),
    image_data: typeof frame.image_data === "string" ? frame.image_data : "",
  }));

  const safeMode = project.mode === "manual" ? "manual" : "auto";
  const cleanedId = String(project.id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const payload: ProjectData = {
    id: cleanedId || `proj_${Date.now()}`,
    user_id: userId || null,
    name: String(project.name || "Untitled Cursor").trim().slice(0, 100) || "Untitled Cursor",
    mode: safeMode,
    frame_count: safeFrames.length,
    total_duration_ms: Math.min(600000, Math.max(0, Math.round(Number(project.total_duration_ms) || 0))),
    effect_preset: project.effect_preset ?? null,
    easing: project.easing || "linear",
    hotspot_x: Math.max(-512, Math.min(512, Math.round(Number(project.hotspot_x) || 0))),
    hotspot_y: Math.max(-512, Math.min(512, Math.round(Number(project.hotspot_y) || 0))),
    created_at: String(project.created_at || new Date().toISOString()).slice(0, 50),
    updated_at: new Date().toISOString().slice(0, 50),
    frames: safeFrames,
  };

  if (Array.isArray(project.palette)) {
    payload.palette = project.palette.slice(0, 64);
  }

  return payload;
}

function estimateJsonBytes(value: unknown): number {
  try {
    return new Blob([JSON.stringify(value)]).size;
  } catch {
    return JSON.stringify(value).length;
  }
}

/**
 * Saves a project to Firestore (if signed in) or IndexedDB (if anonymous).
 */
export async function saveProjectToDb(project: ProjectData, userId?: string | null): Promise<void> {
  const updatedProject = sanitizeProjectForDb(project, userId);

  if (userId && !userId.startsWith("guest_")) {
    const path = `projects/${updatedProject.id}`;

    // Always keep a local copy if the project approaches Firestore's 1 MiB document limit
    const estimatedBytes = estimateJsonBytes(updatedProject);
    if (estimatedBytes > MAX_FIRESTORE_DOC_BYTES) {
      await set(`${IDB_PREFIX}${updatedProject.id}`, updatedProject);
      throw new Error(
        "This project exceeds the 1 MB cloud sync limit due to large frame images. It was saved safely in your browser instead — reduce frame count or resolution to sync to the cloud."
      );
    }

    try {
      const docRef = doc(db, "projects", updatedProject.id);
      await setDoc(docRef, updatedProject);
    } catch (error) {
      console.error("Failed to save project to Firestore:", error);
      await set(`${IDB_PREFIX}${updatedProject.id}`, updatedProject);
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  } else {
    await set(`${IDB_PREFIX}${updatedProject.id}`, updatedProject);
  }
}

/**
 * Loads up to 50 projects for a user. If not signed in, loads IndexedDB projects.
 */
export async function loadProjectsFromDb(userId?: string | null): Promise<ProjectData[]> {
  if (userId && !userId.startsWith("guest_")) {
    const path = "projects";
    try {
      const q = query(
        collection(db, "projects"),
        where("user_id", "==", userId),
        limit(FIRESTORE_QUERY_LIMIT)
      );
      const snapshot = await getDocs(q);
      const firestoreProjects: ProjectData[] = [];
      snapshot.forEach((docSnap) => {
        firestoreProjects.push(docSnap.data() as ProjectData);
      });
      return firestoreProjects.sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    } catch (error) {
      console.error("Failed to load projects from Firestore:", error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  const allKeys = await keys();
  const projectKeys = allKeys.filter((key) => typeof key === "string" && key.startsWith(IDB_PREFIX));
  const localProjects: ProjectData[] = [];

  for (const key of projectKeys) {
    const project = await get<ProjectData>(key);
    if (project) {
      localProjects.push(project);
    }
  }

  return localProjects.sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
}

/**
 * Fetches a single project by ID.
 */
export async function loadProjectById(projectId: string, userId?: string | null): Promise<ProjectData | null> {
  if (userId && !userId.startsWith("guest_")) {
    const path = `projects/${projectId}`;
    try {
      const docRef = doc(db, "projects", projectId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data() as ProjectData;
      }
    } catch (error) {
      console.error("Failed to fetch project from Firestore:", error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  const project = await get<ProjectData>(`${IDB_PREFIX}${projectId}`);
  return project || null;
}

/**
 * Deletes a project by ID from Firestore and/or IndexedDB.
 */
export async function deleteProjectFromDb(projectId: string, userId?: string | null): Promise<void> {
  if (userId && !userId.startsWith("guest_")) {
    const path = `projects/${projectId}`;
    try {
      const docRef = doc(db, "projects", projectId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error("Failed to delete project from Firestore:", error);
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  await del(`${IDB_PREFIX}${projectId}`);
}

/**
 * Adds an entry to export history (syncs with Firestore or IndexedDB).
 */
export async function saveExportHistory(entry: ExportHistoryEntry, userId?: string | null): Promise<void> {
  const safeImage =
    typeof entry.image_data === "string" && entry.image_data.length <= MAX_FIRESTORE_DOC_BYTES
      ? entry.image_data
      : "";

  const cleanedEntryId = String(entry.id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const cleanedProjectId = String(entry.project_id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);

  const finalEntry: ExportHistoryEntry = {
    id: cleanedEntryId || `exp_${Date.now()}`,
    project_id: cleanedProjectId || "unknown_project",
    project_name: String(entry.project_name || "Untitled Cursor").trim().slice(0, 100) || "Untitled Cursor",
    user_id: userId || null,
    exported_format: entry.exported_format,
    file_size_bytes: Math.max(0, Math.round(Number(entry.file_size_bytes) || 0)),
    total_duration_ms: Math.min(600000, Math.max(0, Math.round(Number(entry.total_duration_ms) || 0))),
    exported_at: String(entry.exported_at || new Date().toISOString()).slice(0, 50),
    image_data: safeImage,
  };

  if (userId && !userId.startsWith("guest_")) {
    const path = `export_history/${finalEntry.id}`;
    try {
      const docRef = doc(db, "export_history", finalEntry.id);
      await setDoc(docRef, finalEntry);
      return;
    } catch (error) {
      console.error("Failed to save export history to Firestore:", error);
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  const history = (await get<ExportHistoryEntry[]>(EXPORT_HISTORY_IDB_KEY)) || [];
  history.unshift(finalEntry);
  await set(EXPORT_HISTORY_IDB_KEY, history.slice(0, FIRESTORE_QUERY_LIMIT));
}

/**
 * Loads up to 50 export history entries for a user (or local).
 */
export async function loadExportHistory(userId?: string | null): Promise<ExportHistoryEntry[]> {
  if (userId && !userId.startsWith("guest_")) {
    const path = "export_history";
    try {
      const q = query(
        collection(db, "export_history"),
        where("user_id", "==", userId),
        limit(FIRESTORE_QUERY_LIMIT)
      );
      const snapshot = await getDocs(q);
      const history: ExportHistoryEntry[] = [];
      snapshot.forEach((docSnap) => {
        history.push(docSnap.data() as ExportHistoryEntry);
      });
      return history.sort(
        (a, b) => new Date(b.exported_at).getTime() - new Date(a.exported_at).getTime()
      );
    } catch (error) {
      console.error("Failed to load export history from Firestore:", error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  return (await get<ExportHistoryEntry[]>(EXPORT_HISTORY_IDB_KEY)) || [];
}
