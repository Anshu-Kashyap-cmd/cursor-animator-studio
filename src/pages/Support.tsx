import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Bell,
  BellOff,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  HelpCircle,
  Loader2,
  Mail,
  MessageSquare,
  Monitor,
  Reply,
  Send,
  ShieldCheck,
  Sparkles,
  Globe,
  AlertCircle,
} from "lucide-react";
import logoAsset from "../assets/logo.png";
import { ThemeDialButton } from "../components/ThemeDialButton.tsx";
import { VenomButton } from "../components/ui/venom-button.tsx";
import { readCookieConsent } from "../components/CookieConsentModal.tsx";
import {
  SupportCategory,
  SupportPlatform,
  SupportStatus,
  SupportTicket,
  UpdateSubscription,
  SUPPORT_ADMIN_EMAIL,
  createSupportTicket,
  loadSupportTickets,
  updateSupportTicketStatus,
  loadUpdateSubscription,
  saveUpdateSubscription,
  removeUpdateSubscription,
  isRealFirebaseUser,
  isVerifiedOwnerAccount,
  sendEmailNotification,
} from "../db/support.ts";

interface SupportProps {
  user?: any;
  themeMode?: "dark" | "light";
  daylightProgress?: number;
  onThemeModeChange?: (next: "dark" | "light") => void;
  onDaylightProgress?: (p: number) => void;
  bgThemeId?: string;
  customBgHex?: string;
  onBgThemeChange?: (id: string) => void;
  onCustomBgHexChange?: (hex: string) => void;
  onLogin: () => void;
  onNavigateHome: () => void;
  onNavigateTo: (
    page: "landing" | "gallery" | "dashboard" | "settings" | "legal" | "guidebook" | "support",
    section?: string
  ) => void;
}

const RELEASES_URL = "https://github.com/anshu-kashyap-cmd/cursor-animator-studio/releases";

const CATEGORY_LABELS: Record<SupportCategory, string> = {
  bug: "Bug Report",
  "windows-exe": "Windows .EXE Issue",
  "google-signin": "Google Sign-In Help",
  feature: "Feature Request",
  general: "General Question",
};

const STATUS_BADGE: Record<SupportStatus, { label: string; dark: string; light: string }> = {
  open: {
    label: "Open",
    dark: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    light: "bg-amber-600/12 text-amber-900 border-amber-700/25",
  },
  in_progress: {
    label: "In Progress",
    dark: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    light: "bg-sky-600/12 text-sky-900 border-sky-700/25",
  },
  resolved: {
    label: "Resolved",
    dark: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    light: "bg-emerald-600/12 text-emerald-900 border-emerald-700/25",
  },
};

function syncCookieUpdateAlerts(enabled: boolean): void {
  try {
    const existing = readCookieConsent();
    const next = {
      essential: true as const,
      preferences: existing ? existing.preferences : true,
      updateAlerts: enabled,
      decidedAt: new Date().toISOString(),
    };
    localStorage.setItem("cas_cookie_consent_v1", JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("cookie-consent-changed", { detail: next }));
  } catch {
    // Ignore storage quota errors
  }
}

export const Support: React.FC<SupportProps> = ({
  user,
  themeMode = "dark",
  daylightProgress = 0,
  onThemeModeChange,
  onDaylightProgress,
  bgThemeId,
  customBgHex,
  onBgThemeChange,
  onCustomBgHexChange,
  onLogin,
  onNavigateHome,
  onNavigateTo,
}) => {
  const isLight = daylightProgress > 0.55;
  const isCloudUser = isRealFirebaseUser(user);
  const isOwner = isVerifiedOwnerAccount(user);

  // Support form state
  const [name, setName] = useState<string>(user?.displayName || "");
  const [email, setEmail] = useState<string>(
    user?.email && !user.email.endsWith("@guest.local") ? user.email : ""
  );
  const [category, setCategory] = useState<SupportCategory>("general");
  const [platform, setPlatform] = useState<SupportPlatform>(() =>
    typeof navigator !== "undefined" && navigator.userAgent.includes("Electron")
      ? "windows"
      : "web"
  );
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<{
    ticket: SupportTicket;
    savedToCloud: boolean;
    emailDelivered: boolean;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Existing tickets list
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Update subscription state
  const [subEmail, setSubEmail] = useState<string>(
    user?.email && !user.email.endsWith("@guest.local") ? user.email : ""
  );
  const [subName, setSubName] = useState<string>(user?.displayName || "");
  const [subNote, setSubNote] = useState<string>("");
  const [notifyWeb, setNotifyWeb] = useState(true);
  const [notifyDesktop, setNotifyDesktop] = useState(true);
  const [notifyManual, setNotifyManual] = useState(true);
  const [subPlatform, setSubPlatform] = useState<SupportPlatform>("both");
  const [currentSub, setCurrentSub] = useState<UpdateSubscription | null>(null);
  const [subSaving, setSubSaving] = useState(false);
  const [subFeedback, setSubFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported"
  );

  const copyText = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(key);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const requestBrowserNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifPerm("unsupported");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifPerm(result);
      if (result === "granted") {
        new Notification("Cursor Animator Studio", {
          body: "Release alerts are enabled! You'll be notified first when updates drop.",
        });
      }
    } catch {
      // Ignore permission dialog issues in sandboxed frames
    }
  };

  useEffect(() => {
    if (user?.displayName && !name) setName(user.displayName);
    if (user?.email && !user.email.endsWith("@guest.local")) {
      if (!email) setEmail(user.email);
      if (!subEmail) setSubEmail(user.email);
    }
    if (user?.displayName && !subName) setSubName(user.displayName);
  }, [user, name, email, subEmail, subName]);

  const refreshTickets = useCallback(async () => {
    setLoadingTickets(true);
    try {
      const list = await loadSupportTickets(user);
      setTickets(list);
    } catch {
      // Keep UI responsive even if offline
    } finally {
      setLoadingTickets(false);
    }
  }, [user]);

  useEffect(() => {
    refreshTickets();
  }, [refreshTickets]);

  useEffect(() => {
    let active = true;
    loadUpdateSubscription(user)
      .then((sub) => {
        if (!active || !sub) return;
        setCurrentSub(sub);
        if (sub.email) setSubEmail(sub.email);
        if (sub.display_name) setSubName(sub.display_name);
        setNotifyWeb(sub.notify_web);
        setNotifyDesktop(sub.notify_desktop);
        setNotifyManual(sub.notify_manual);
        setSubPlatform(sub.platform);
      })
      .catch(() => {
        // Ignore offline lookup issues
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmittedTicket(null);

    if (!name.trim()) {
      setSubmitError("Please enter your name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSubmitError("Please enter a valid email address so we can reply.");
      return;
    }
    if (!subject.trim()) {
      setSubmitError("Please enter a brief subject.");
      return;
    }
    if (message.trim().length < 10) {
      setSubmitError("Please write at least 10 characters describing your issue or question.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createSupportTicket(
        { name, email, category, platform, subject, message },
        user
      );
      const emailRes = await sendEmailNotification({
        type: "support",
        name: res.ticket.name,
        email: res.ticket.email,
        subject: res.ticket.subject,
        message: res.ticket.message,
        ticketId: res.ticket.id,
        platform: res.ticket.platform,
        category: res.ticket.category,
      });
      setSubmittedTicket({ ...res, emailDelivered: emailRes.delivered });
      setSubject("");
      setMessage("");
      await refreshTickets();
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message.includes("Missing or insufficient permissions")
          ? "Please sign in with a verified Google account or use the email button below."
          : "Could not submit your request right now. Please try the direct email button below."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (ticketId: string, nextStatus: SupportStatus) => {
    try {
      await updateSupportTicketStatus(ticketId, nextStatus);
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: nextStatus } : t))
      );
    } catch {
      // Ignore quietly
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubFeedback(null);
    const trimmedEmail = subEmail.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setSubFeedback({ type: "err", text: "Please enter a valid email address." });
      return;
    }
    if (!notifyWeb && !notifyDesktop && !notifyManual) {
      setSubFeedback({
        type: "err",
        text: "Select at least one update channel (Web, Desktop, or Manual).",
      });
      return;
    }

    setSubSaving(true);
    try {
      const displayName = subName.trim() || user?.displayName || "Creator";
      const trimmedNote = subNote.trim();
      const res = await saveUpdateSubscription(
        {
          email: trimmedEmail,
          display_name: displayName,
          subscribed: true,
          notify_web: notifyWeb,
          notify_desktop: notifyDesktop,
          notify_manual: notifyManual,
          platform: subPlatform,
        },
        user,
        currentSub?.created_at
      );
      setCurrentSub(res.subscription);
      syncCookieUpdateAlerts(true);

      // Save optional subscriber comment as a full ticket so owner sees it inside the ticket list too
      let noteTicketId: string | undefined;
      if (trimmedNote.length > 0) {
        const paddedNote =
          trimmedNote.length >= 10
            ? trimmedNote
            : `Subscriber note: ${trimmedNote}`;
        try {
          const noteRes = await createSupportTicket(
            {
              name: displayName,
              email: trimmedEmail,
              category: "feature",
              platform: subPlatform,
              subject: "Update Subscriber Comment",
              message: paddedNote,
            },
            user
          );
          noteTicketId = noteRes.ticket.id;
          await refreshTickets();
        } catch {
          // Keep subscription active even if comment ticket could not be mirrored
        }
      }

      const emailRes = await sendEmailNotification({
        type: trimmedNote.length > 0 ? "comment" : "subscribe",
        name: displayName,
        email: trimmedEmail,
        subject:
          trimmedNote.length > 0
            ? "New Subscriber with Comment"
            : "New Feature Update Subscriber",
        message: trimmedNote,
        ticketId: noteTicketId,
        platform: subPlatform,
        channels: {
          web: notifyWeb,
          desktop: notifyDesktop,
          manual: notifyManual,
        },
      });

      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        try {
          new Notification("Subscribed to Cursor Animator Studio", {
            body: trimmedNote
              ? `Alerts active for ${trimmedEmail}. Your comment was also saved!`
              : `Release alerts active for ${trimmedEmail}.`,
          });
        } catch {
          // Ignore browser notification errors
        }
      }

      setSubNote("");
      const selectedList = [
        notifyWeb ? "Web" : "",
        notifyDesktop ? "Windows .EXE" : "",
        notifyManual ? "3D Manual" : "",
      ]
        .filter(Boolean)
        .join(", ");

      setSubFeedback({
        type: "ok",
        text: `${
          res.savedToCloud ? "Subscribed & synced to cloud!" : "Subscribed on this device!"
        } Alerts: ${selectedList}.${
          trimmedNote ? " Your full comment has been recorded." : ""
        }${
          emailRes.delivered
            ? " Confirmation email alert sent to the owner."
            : ""
        }`,
      });
    } catch {
      setSubFeedback({
        type: "err",
        text: "Could not save subscription right now. Please check your connection.",
      });
    } finally {
      setSubSaving(false);
    }
  };

  const handleUnsubscribe = async () => {
    setSubSaving(true);
    setSubFeedback(null);
    try {
      await removeUpdateSubscription(user);
      setCurrentSub(null);
      syncCookieUpdateAlerts(false);
      setSubFeedback({
        type: "ok",
        text: "You have been unsubscribed from feature update notifications.",
      });
    } catch {
      setSubFeedback({ type: "err", text: "Could not unsubscribe right now." });
    } finally {
      setSubSaving(false);
    }
  };

  const mailtoUrl = (() => {
    const mailSubject = encodeURIComponent(
      `[Cursor Animator Support] ${subject.trim() || CATEGORY_LABELS[category]}`
    );
    const mailBody = encodeURIComponent(
      `Name: ${name.trim() || "—"}\nEmail: ${email.trim() || "—"}\nCategory: ${
        CATEGORY_LABELS[category]
      }\nPlatform: ${platform}\n\nMessage:\n${message.trim() || "(Write your question here)"}`
    );
    return `mailto:${SUPPORT_ADMIN_EMAIL}?subject=${mailSubject}&body=${mailBody}`;
  })();

  const cardSurface = isLight
    ? "bg-[#FAF5EC]/95 border-black/12 text-[#1C1917] shadow-[0_12px_32px_-14px_rgba(45,34,24,0.18)]"
    : "bg-white/[0.035] border-white/10 text-[#F3EDE7] shadow-[0_18px_45px_-16px_rgba(0,0,0,0.6)]";

  const inputClass = isLight
    ? "w-full px-3.5 py-2.5 rounded-xl text-xs bg-white border border-black/15 text-[#1C1917] placeholder:text-[#8C7B6B] outline-none focus:border-[#E8793A]"
    : "w-full px-3.5 py-2.5 rounded-xl text-xs bg-black/35 border border-white/12 text-[#F3EDE7] placeholder:text-[#8C7F74] outline-none focus:border-[#E8793A]/70";

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isLight ? "text-[#1C1917]" : "text-[#F3EDE7]"
      }`}
    >
      {/* Header */}
      <header
        className={`w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 border-b ${
          isLight ? "border-black/10" : "border-white/10"
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
              isLight
                ? "bg-black/[0.05] hover:bg-black/[0.1] border-black/12 text-[#1C1917]"
                : "bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-[#D6CAC0]"
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <div className="w-8 h-8 rounded-lg bg-[#1C1512] border border-[#E8793A]/40 p-1 overflow-hidden shrink-0">
            <img src={logoAsset} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <span className="font-bold text-sm tracking-tight">Support &amp; Updates</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTo("guidebook")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              isLight
                ? "bg-[#2B201C] hover:bg-[#3A2B25] text-[#F5E6D3] border-[#E8793A]/40"
                : "bg-white/[0.05] hover:bg-white/[0.1] text-[#F3EDE7] border-white/10"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#FFA873]" />
            <span className="hidden sm:inline">3D Manual</span>
          </button>
          {onThemeModeChange && onDaylightProgress && (
            <ThemeDialButton
              theme={themeMode}
              progress={daylightProgress}
              onThemeChange={onThemeModeChange}
              onProgressChange={onDaylightProgress}
              bgThemeId={bgThemeId}
              customBgHex={customBgHex}
              onBgThemeChange={onBgThemeChange}
              onCustomBgHexChange={onCustomBgHexChange}
              lightSurface={isLight}
            />
          )}
          {!isCloudUser && (
            <VenomButton size="sm" accentColor="#E8793A" onClick={onLogin}>
              <span>Sign In</span>
            </VenomButton>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero Intro */}
        <section className="max-w-2xl space-y-3">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold border ${
              isLight
                ? "bg-[#E8793A]/15 border-[#E8793A]/40 text-[#9A3412]"
                : "bg-[#E8793A]/15 border-[#E8793A]/35 text-[#FFA873]"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Email response within 48–72 hours</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
            How can we help you today?
          </h1>
          <p className={`text-sm leading-relaxed ${isLight ? "text-[#57493C]" : "text-[#B8ADA3]"}`}>
            Send a support request for either the <strong>Web Studio</strong> or{" "}
            <strong>Windows Desktop (.EXE)</strong> app, track your submitted tickets, and
            subscribe to get notified first whenever new features ship.
          </p>
        </section>

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Support Ticket Form */}
          <section className={`lg:col-span-7 rounded-2xl border p-5 sm:p-6 space-y-5 ${cardSurface}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2">
                  <MessageSquare className="w-4.5 h-4.5 text-[#E8793A]" />
                  <span>Submit a Support Request</span>
                </h2>
                <p className={`text-xs mt-1 ${isLight ? "text-[#635446]" : "text-[#A89A8C]"}`}>
                  We review every ticket and reply by email within{" "}
                  <strong>48 to 72 hours</strong>.
                </p>
              </div>
              <a
                href={mailtoUrl}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                  isLight
                    ? "bg-black/[0.05] hover:bg-black/[0.1] border-black/15 text-[#1C1917]"
                    : "bg-white/[0.06] hover:bg-white/[0.12] border-white/12 text-[#F3EDE7]"
                }`}
                title="Open your email app directly"
              >
                <Mail className="w-3.5 h-3.5 text-[#E8793A]" />
                <span>Direct Email</span>
              </a>
            </div>

            {!isCloudUser && (
              <div
                className={`rounded-xl border p-3 text-[11.5px] flex flex-wrap items-center justify-between gap-2 ${
                  isLight
                    ? "bg-amber-600/10 border-amber-700/20 text-amber-950"
                    : "bg-[#E8793A]/[0.08] border-[#E8793A]/25 text-[#E6D6C7]"
                }`}
              >
                <span>
                  Sign in with Google to save your ticket to the cloud &amp; track replies online —
                  or submit below and click <strong>Direct Email</strong>.
                </span>
                <button
                  type="button"
                  onClick={onLogin}
                  className="font-bold text-[#E8793A] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Google Sign-In →
                </button>
              </div>
            )}

            {submitError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {submittedTicket && (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-2.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {submittedTicket.savedToCloud
                      ? "Support ticket received with your full message!"
                      : "Ticket draft saved on this device"}
                  </span>
                </div>
                <p className={isLight ? "text-[#1C1917]" : "text-[#E6DDD4]"}>
                  Reference ID:{" "}
                  <strong className="font-mono text-[#E8793A]">
                    {submittedTicket.ticket.id}
                  </strong>
                  .{" "}
                  {submittedTicket.emailDelivered
                    ? "Your full message was also emailed to the owner. Expect a reply within 48–72 hours."
                    : submittedTicket.savedToCloud
                    ? "Your full message is saved in the cloud dashboard. You can also send a copy directly via email below."
                    : "Because you are in Guest Mode, please click below to send your full message directly via your email app."}
                </p>
                <div
                  className={`rounded-lg p-2.5 border text-[11px] whitespace-pre-wrap break-words ${
                    isLight
                      ? "bg-white/80 border-black/10 text-[#1C1917]"
                      : "bg-black/30 border-white/10 text-[#F3EDE7]"
                  }`}
                >
                  <div className="font-bold text-[10.5px] opacity-70 mb-1">
                    {submittedTicket.ticket.subject}
                  </div>
                  {submittedTicket.ticket.message}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${SUPPORT_ADMIN_EMAIL}?subject=${encodeURIComponent(
                      `[${submittedTicket.ticket.id}] ${submittedTicket.ticket.subject}`
                    )}&body=${encodeURIComponent(
                      `Ticket ID: ${submittedTicket.ticket.id}\nName: ${submittedTicket.ticket.name}\nReply Email: ${submittedTicket.ticket.email}\nCategory: ${CATEGORY_LABELS[submittedTicket.ticket.category]}\nPlatform: ${submittedTicket.ticket.platform}\n\nMessage:\n${submittedTicket.ticket.message}`
                    )}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] font-bold text-[11px] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Full Message via Email</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `[${submittedTicket.ticket.id}] ${submittedTicket.ticket.subject}\nFrom: ${submittedTicket.ticket.name} (${submittedTicket.ticket.email})\n\n${submittedTicket.ticket.message}`,
                        `confirm-${submittedTicket.ticket.id}`
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                      isLight
                        ? "bg-white/80 border-black/15 text-[#1C1917] hover:bg-white"
                        : "bg-white/[0.06] border-white/15 text-[#F3EDE7] hover:bg-white/[0.12]"
                    }`}
                  >
                    {copiedId === `confirm-${submittedTicket.ticket.id}` ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitTicket} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-semibold opacity-80">Your Name</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Verma"
                    className={inputClass}
                  />
                </label>
                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-semibold opacity-80">Reply Email</span>
                  <input
                    type="email"
                    required
                    maxLength={320}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-semibold opacity-80">Category</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SupportCategory)}
                    className={inputClass}
                  >
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k} className="text-[#1C1917]">
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-semibold opacity-80">Platform</span>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as SupportPlatform)}
                    className={inputClass}
                  >
                    <option value="web" className="text-[#1C1917]">
                      Web Studio (Browser / PWA)
                    </option>
                    <option value="windows" className="text-[#1C1917]">
                      Windows Desktop (.EXE)
                    </option>
                    <option value="both" className="text-[#1C1917]">
                      Both Web &amp; Windows
                    </option>
                  </select>
                </label>
              </div>

              <label className="space-y-1.5 block">
                <span className="text-[11px] font-semibold opacity-80">Subject</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Short summary of your issue or suggestion"
                  className={inputClass}
                />
              </label>

              <label className="space-y-1.5 block">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold opacity-80">Message</span>
                  <span className="opacity-55 tabular-nums">{message.length} / 2000</span>
                </div>
                <textarea
                  required
                  rows={5}
                  minLength={10}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share steps to reproduce, your Windows/browser version, or what feature you would love to see..."
                  className={`${inputClass} resize-y`}
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] ${
                    isLight ? "text-[#635446]" : "text-[#A89A8C]"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Private per-account ticket storage</span>
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8793A] hover:bg-[#F2925C] disabled:opacity-60 text-[#1C1512] text-xs font-bold transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* RIGHT: Subscribe for Feature Update Notifications + Quick Links */}
          <div className="lg:col-span-5 space-y-6">
            <section className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${cardSurface}`}>
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <Bell className="w-4.5 h-4.5 text-[#E8793A]" />
                    <span>Subscribe to Updates</span>
                  </h2>
                  {currentSub?.subscribed && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Active
                    </span>
                  )}
                </div>
                <p className={`text-xs leading-relaxed ${isLight ? "text-[#635446]" : "text-[#A89A8C]"}`}>
                  Be the first to know when new cursor effects, 3D Field Manual pages, or Windows{" "}
                  <span className="font-mono">.EXE</span> releases drop.
                </p>
              </div>

              <form onSubmit={handleSubscribe} className="space-y-3">
                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold opacity-80">Name</span>
                  <input
                    type="text"
                    maxLength={100}
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    placeholder="Your display name"
                    className={inputClass}
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold opacity-80">Email Address</span>
                  <input
                    type="email"
                    required
                    maxLength={320}
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </label>

                <div className="space-y-2 pt-1">
                  <span className="text-[11px] font-semibold opacity-80 block">
                    Notify me about:
                  </span>
                  {[
                    {
                      label: "Web Studio Features & Effects",
                      checked: notifyWeb,
                      set: setNotifyWeb,
                      icon: Globe,
                    },
                    {
                      label: "Windows .EXE Installer Releases",
                      checked: notifyDesktop,
                      set: setNotifyDesktop,
                      icon: Monitor,
                    },
                    {
                      label: "3D Field Manual & GIF Guides",
                      checked: notifyManual,
                      set: setNotifyManual,
                      icon: BookOpen,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <label
                        key={item.label}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                          isLight
                            ? "border-black/10 hover:bg-black/[0.03]"
                            : "border-white/10 hover:bg-white/[0.03]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5 text-[#E8793A]" />
                          <span>{item.label}</span>
                        </span>
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={(e) => item.set(e.target.checked)}
                          className="accent-[#E8793A] w-3.5 h-3.5"
                        />
                      </label>
                    );
                  })}
                </div>

                <label className="space-y-1 block pt-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold opacity-80">Comment / Feature Request (optional)</span>
                    <span className="opacity-55 tabular-nums">{subNote.length} / 1000</span>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={subNote}
                    onChange={(e) => setSubNote(e.target.value)}
                    placeholder="Tell us what cursor effects or features you want next..."
                    className={`${inputClass} resize-y`}
                  />
                </label>

                {notifPerm !== "unsupported" && (
                  <button
                    type="button"
                    onClick={requestBrowserNotifications}
                    className={`w-full px-3 py-2 rounded-lg border text-[11px] font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      notifPerm === "granted"
                        ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-400"
                        : isLight
                        ? "border-black/12 bg-black/[0.03] hover:bg-black/[0.06] text-[#1C1917]"
                        : "border-white/12 bg-white/[0.03] hover:bg-white/[0.06] text-[#F3EDE7]"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Bell className="w-3.5 h-3.5 text-[#E8793A]" />
                      <span>
                        {notifPerm === "granted"
                          ? "Browser Notifications Enabled"
                          : notifPerm === "denied"
                          ? "Browser Notifications Blocked in Settings"
                          : "Enable Instant Browser Alerts"}
                      </span>
                    </span>
                    <span className="text-[10px] opacity-80">
                      {notifPerm === "granted" ? "On" : notifPerm === "denied" ? "Off" : "Allow →"}
                    </span>
                  </button>
                )}

                {subFeedback && (
                  <div
                    className={`rounded-lg px-3 py-2 text-[11px] border ${
                      subFeedback.type === "ok"
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                        : "bg-red-500/10 border-red-500/30 text-red-400"
                    }`}
                  >
                    {subFeedback.text}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={subSaving}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E8793A] hover:bg-[#F2925C] disabled:opacity-60 text-[#1C1512] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{currentSub?.subscribed ? "Update Preferences" : "Subscribe First"}</span>
                  </button>
                  {currentSub?.subscribed && (
                    <button
                      type="button"
                      disabled={subSaving}
                      onClick={handleUnsubscribe}
                      className={`inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        isLight
                          ? "border-black/15 hover:bg-black/[0.06] text-[#4A3E33]"
                          : "border-white/12 hover:bg-white/[0.08] text-[#B8ADA3]"
                      }`}
                      title="Unsubscribe"
                    >
                      <BellOff className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </form>

              <div
                className={`pt-3 border-t flex items-center justify-between gap-2 text-[11px] ${
                  isLight ? "border-black/10 text-[#635446]" : "border-white/10 text-[#A89A8C]"
                }`}
              >
                <span>Instant release emails via GitHub:</span>
                <a
                  href={RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#E8793A] hover:underline whitespace-nowrap"
                >
                  <span>Watch Releases</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </section>

            {/* Quick Help Links */}
            <section className={`rounded-2xl border p-5 space-y-3 ${cardSurface}`}>
              <h3 className="text-xs font-bold uppercase tracking-wider opacity-70 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-[#E8793A]" />
                <span>Quick Help Resources</span>
              </h3>
              <div className="space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => onNavigateTo("guidebook")}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
                    isLight
                      ? "border-black/10 hover:bg-black/[0.04]"
                      : "border-white/10 hover:bg-white/[0.05]"
                  }`}
                >
                  <span>Interactive 3D Field Manual (16 GIFs)</span>
                  <span className="text-[#E8793A] font-semibold">Open →</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTo("legal", "about")}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
                    isLight
                      ? "border-black/10 hover:bg-black/[0.04]"
                      : "border-white/10 hover:bg-white/[0.05]"
                  }`}
                >
                  <span>FAQ, SmartScreen &amp; SHA-256 Guide</span>
                  <span className="text-[#E8793A] font-semibold">Read →</span>
                </button>
              </div>
            </section>
          </div>
        </div>

        {/* Submitted Tickets List */}
        {(loadingTickets || tickets.length > 0) && (
          <section className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${cardSurface}`}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">
                {isOwner ? "All Support Tickets (Owner View)" : "Your Submitted Requests"}
              </h2>
              <span className="text-[11px] opacity-65 tabular-nums">
                {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"}
              </span>
            </div>

            {loadingTickets ? (
              <div className="py-6 flex items-center justify-center gap-2 text-xs opacity-70">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading tickets...</span>
              </div>
            ) : (
              <div className="divide-y divide-current/10">
                {tickets.map((t) => {
                  const badge = STATUS_BADGE[t.status] || STATUS_BADGE.open;
                  return (
                    <div
                      key={t.id}
                      className="py-4 flex flex-col gap-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                        <div className="min-w-0 space-y-1 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10.5px] font-bold text-[#E8793A]">
                              {t.id}
                            </span>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                isLight ? badge.light : badge.dark
                              }`}
                            >
                              {badge.label}
                            </span>
                            <span className="text-[10.5px] opacity-60">
                              {CATEGORY_LABELS[t.category] || t.category} · {t.platform}
                            </span>
                          </div>
                          <h3 className="text-xs font-bold break-words">{t.subject}</h3>
                        </div>

                        {isOwner && (
                          <select
                            value={t.status}
                            onChange={(e) =>
                              handleStatusChange(t.id, e.target.value as SupportStatus)
                            }
                            className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] border ${
                              isLight
                                ? "bg-white border-black/15 text-[#1C1917]"
                                : "bg-black/40 border-white/15 text-[#F3EDE7]"
                            }`}
                            aria-label={`Update status for ${t.id}`}
                          >
                            <option value="open" className="text-[#1C1917]">
                              Open
                            </option>
                            <option value="in_progress" className="text-[#1C1917]">
                              In Progress
                            </option>
                            <option value="resolved" className="text-[#1C1917]">
                              Resolved
                            </option>
                          </select>
                        )}
                      </div>

                      <div
                        className={`rounded-lg px-3 py-2.5 border text-[11.5px] leading-relaxed whitespace-pre-wrap break-words ${
                          isLight
                            ? "bg-black/[0.025] border-black/10 text-[#2A221B]"
                            : "bg-black/25 border-white/10 text-[#E6DDD4]"
                        }`}
                      >
                        {t.message}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                        <span className="font-mono opacity-65">
                          {isOwner ? `From: ${t.name} (${t.email})` : `Sent: ${new Date(t.created_at).toLocaleString()}`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                `[${t.id}] ${t.subject}\nFrom: ${t.name} (${t.email})\n\n${t.message}`,
                                t.id
                              )
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10.5px] font-semibold cursor-pointer transition-colors ${
                              isLight
                                ? "bg-black/[0.04] hover:bg-black/[0.08] border-black/12 text-[#1C1917]"
                                : "bg-white/[0.05] hover:bg-white/[0.1] border-white/12 text-[#F3EDE7]"
                            }`}
                          >
                            {copiedId === t.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy Message</span>
                              </>
                            )}
                          </button>

                          {isOwner && (
                            <a
                              href={`mailto:${t.email}?subject=${encodeURIComponent(
                                `Re: [${t.id}] ${t.subject}`
                              )}&body=${encodeURIComponent(
                                `Hi ${t.name},\n\nThanks for reaching out to Cursor Animator Studio!\n\n---\nYour original message:\n${t.message}`
                              )}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-[10.5px] font-bold transition-colors"
                            >
                              <Reply className="w-3 h-3" />
                              <span>Reply</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      <footer
        className={`w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
          isLight
            ? "border-black/10 text-[#5D5043]"
            : "border-white/10 text-[#A89A8C]"
        }`}
      >
        <span>© 2026 Cursor Animator Studio · Anshu Kashyap</span>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://anshukashyapdev.blogspot.com/p/support.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#E8793A] hover:underline font-semibold"
          >
            Official Support Portal
          </a>
          <span>·</span>
          <span>Response SLA: 48–72 Hours · Web &amp; Windows Desktop</span>
        </div>
      </footer>
    </div>
  );
};
