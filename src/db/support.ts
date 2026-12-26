import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
} from "firebase/firestore";
import { auth, db } from "./firebase.ts";

export enum SupportOperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

interface FirestoreErrorInfo {
  error: string;
  operationType: SupportOperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

function handleFirestoreError(
  error: unknown,
  operationType: SupportOperationType,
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

export type SupportCategory =
  | "bug"
  | "windows-exe"
  | "google-signin"
  | "feature"
  | "general";

export type SupportPlatform = "web" | "windows" | "both";
export type SupportStatus = "open" | "in_progress" | "resolved";

export interface SupportTicket {
  id: string;
  user_id: string;
  name: string;
  email: string;
  category: SupportCategory;
  platform: SupportPlatform;
  subject: string;
  message: string;
  status: SupportStatus;
  created_at: string;
  updated_at: string;
}

export interface UpdateSubscription {
  id: string;
  user_id: string;
  email: string;
  display_name: string;
  subscribed: boolean;
  notify_web: boolean;
  notify_desktop: boolean;
  notify_manual: boolean;
  platform: SupportPlatform;
  created_at: string;
  updated_at: string;
}

const LOCAL_TICKETS_KEY = "cas_local_support_tickets_v1";
const LOCAL_SUB_KEY = "cas_local_update_subscription_v1";

export const SUPPORT_ADMIN_EMAIL = "mehraansh023@gmail.com";

export function isVerifiedOwnerAccount(user: any): boolean {
  return Boolean(
    user &&
      !user.uid?.startsWith("guest_") &&
      user.uid !== "local_user" &&
      user.emailVerified === true &&
      user.email?.toLowerCase() === SUPPORT_ADMIN_EMAIL
  );
}

export function isRealFirebaseUser(user: any): boolean {
  return Boolean(
    user &&
      typeof user.uid === "string" &&
      !user.uid.startsWith("guest_") &&
      user.uid !== "local_user" &&
      auth.currentUser?.uid === user.uid
  );
}

function makeTicketId(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `CAS-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export function readLocalTickets(): SupportTicket[] {
  try {
    const raw = localStorage.getItem(LOCAL_TICKETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readLocalSubscription(): Partial<UpdateSubscription> | null {
  try {
    const raw = localStorage.getItem(LOCAL_SUB_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export async function createSupportTicket(
  input: {
    name: string;
    email: string;
    category: SupportCategory;
    platform: SupportPlatform;
    subject: string;
    message: string;
  },
  user: any
): Promise<{ ticket: SupportTicket; savedToCloud: boolean }> {
  const now = new Date().toISOString();
  const safeName = input.name.trim().slice(0, 100);
  const safeEmail = input.email.trim().slice(0, 320);
  const safeSubject = input.subject.trim().slice(0, 120);
  const safeMessage = input.message.trim().slice(0, 2000);
  const id = makeTicketId();

  const canWriteCloud = isRealFirebaseUser(user) && Boolean(auth.currentUser?.emailVerified);

  const ticket: SupportTicket = {
    id,
    user_id: canWriteCloud ? auth.currentUser!.uid : "guest_local",
    name: safeName,
    email: safeEmail,
    category: input.category,
    platform: input.platform,
    subject: safeSubject,
    message: safeMessage,
    status: "open",
    created_at: now,
    updated_at: now,
  };

  if (!canWriteCloud) {
    try {
      const existing = readLocalTickets();
      localStorage.setItem(LOCAL_TICKETS_KEY, JSON.stringify([ticket, ...existing].slice(0, 20)));
    } catch {
      // Ignore storage quota issues
    }
    return { ticket, savedToCloud: false };
  }

  const path = `support_tickets/${id}`;
  try {
    await setDoc(doc(db, "support_tickets", id), ticket);
    return { ticket, savedToCloud: true };
  } catch (error) {
    handleFirestoreError(error, SupportOperationType.CREATE, path);
  }
}

export async function loadSupportTickets(user: any): Promise<SupportTicket[]> {
  if (!isRealFirebaseUser(user)) {
    return readLocalTickets();
  }
  const path = "support_tickets";
  try {
    const q = isVerifiedOwnerAccount(user)
      ? query(collection(db, path), orderBy("created_at", "desc"), limit(50))
      : query(
          collection(db, path),
          where("user_id", "==", auth.currentUser!.uid),
          limit(25)
        );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => d.data() as SupportTicket);
    list.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
    return list;
  } catch (error) {
    handleFirestoreError(error, SupportOperationType.LIST, path);
  }
}

export async function updateSupportTicketStatus(
  ticketId: string,
  status: SupportStatus
): Promise<void> {
  const path = `support_tickets/${ticketId}`;
  try {
    await updateDoc(doc(db, "support_tickets", ticketId), {
      status,
      updated_at: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, SupportOperationType.UPDATE, path);
  }
}

export async function loadUpdateSubscription(user: any): Promise<UpdateSubscription | null> {
  if (!isRealFirebaseUser(user)) {
    const local = readLocalSubscription();
    if (!local) return null;
    return {
      id: "guest_local",
      user_id: "guest_local",
      email: String(local.email || ""),
      display_name: String(local.display_name || "Guest"),
      subscribed: Boolean(local.subscribed),
      notify_web: Boolean(local.notify_web ?? true),
      notify_desktop: Boolean(local.notify_desktop ?? true),
      notify_manual: Boolean(local.notify_manual ?? true),
      platform: (local.platform as SupportPlatform) || "both",
      created_at: String(local.created_at || new Date().toISOString()),
      updated_at: String(local.updated_at || new Date().toISOString()),
    };
  }
  const uid = auth.currentUser!.uid;
  const path = `update_subscribers/${uid}`;
  try {
    const snap = await getDoc(doc(db, "update_subscribers", uid));
    return snap.exists() ? (snap.data() as UpdateSubscription) : null;
  } catch (error) {
    handleFirestoreError(error, SupportOperationType.GET, path);
  }
}

export async function saveUpdateSubscription(
  input: {
    email: string;
    display_name: string;
    subscribed: boolean;
    notify_web: boolean;
    notify_desktop: boolean;
    notify_manual: boolean;
    platform: SupportPlatform;
  },
  user: any,
  existingCreatedAt?: string
): Promise<{ subscription: UpdateSubscription; savedToCloud: boolean }> {
  const now = new Date().toISOString();
  const canWriteCloud = isRealFirebaseUser(user) && Boolean(auth.currentUser?.emailVerified);
  const uid = canWriteCloud ? auth.currentUser!.uid : "guest_local";

  const subscription: UpdateSubscription = {
    id: uid,
    user_id: uid,
    email: input.email.trim().slice(0, 320),
    display_name: (input.display_name.trim() || "Creator").slice(0, 100),
    subscribed: Boolean(input.subscribed),
    notify_web: Boolean(input.notify_web),
    notify_desktop: Boolean(input.notify_desktop),
    notify_manual: Boolean(input.notify_manual),
    platform: input.platform,
    created_at: existingCreatedAt || now,
    updated_at: now,
  };

  // Always mirror locally so in-app alerts work cleanly across reloads & offline desktop app
  try {
    localStorage.setItem(LOCAL_SUB_KEY, JSON.stringify(subscription));
  } catch {
    // Ignore storage issues
  }

  if (!canWriteCloud) {
    return { subscription, savedToCloud: false };
  }

  const path = `update_subscribers/${uid}`;
  try {
    await setDoc(doc(db, "update_subscribers", uid), subscription);
    return { subscription, savedToCloud: true };
  } catch (error) {
    handleFirestoreError(error, SupportOperationType.WRITE, path);
  }
}

export async function removeUpdateSubscription(user: any): Promise<void> {
  try {
    localStorage.removeItem(LOCAL_SUB_KEY);
  } catch {
    // Ignore
  }
  if (!isRealFirebaseUser(user)) return;
  const uid = auth.currentUser!.uid;
  const path = `update_subscribers/${uid}`;
  try {
    await deleteDoc(doc(db, "update_subscribers", uid));
  } catch (error) {
    handleFirestoreError(error, SupportOperationType.DELETE, path);
  }
}

export interface EmailNotifyPayload {
  type: "support" | "subscribe" | "comment";
  name: string;
  email: string;
  subject?: string;
  message?: string;
  ticketId?: string;
  platform?: SupportPlatform;
  category?: SupportCategory;
  channels?: {
    web?: boolean;
    desktop?: boolean;
    manual?: boolean;
  };
}

export interface EmailNotifyResult {
  delivered: boolean;
  provider?: string;
  reason?: string;
}

/**
 * Best-effort relay to the Express server route `/api/notify`.
 * Returns `{ delivered: false }` silently on static hosts (GitHub Pages) or offline desktop builds.
 */
export async function sendEmailNotification(
  payload: EmailNotifyPayload
): Promise<EmailNotifyResult> {
  if (typeof window === "undefined" || typeof fetch !== "function") {
    return { delivered: false, reason: "no_fetch" };
  }
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller
    ? window.setTimeout(() => controller.abort("Request timed out"), 5000)
    : null;
  try {
    const resp = await fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller?.signal,
    });
    const contentType = resp.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return { delivered: false, reason: "no_backend" };
    }
    const data = (await resp.json()) as EmailNotifyResult;
    return {
      delivered: Boolean(data?.delivered),
      provider: data?.provider,
      reason: data?.reason,
    };
  } catch {
    return { delivered: false, reason: "unreachable" };
  } finally {
    if (timeoutId !== null) window.clearTimeout(timeoutId);
  }
}

