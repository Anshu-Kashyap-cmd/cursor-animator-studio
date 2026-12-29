import React, { useState, useEffect, useRef, Suspense } from "react";
import { MousePointer, Images, LayoutGrid, Settings, Trash2, FolderHeart, Sparkles, Video, Film, LogIn, LogOut, Monitor, BookOpen, LifeBuoy, MoreHorizontal, Menu, X, Download, Globe } from "lucide-react";
import logoAsset from "../assets/logo.png";
import { UploadZone } from "../components/UploadZone.tsx";
import { GlassPanel } from "../components/GlassPanel.tsx";
import { openCookieSettings } from "../components/CookieConsentModal.tsx";
import { CreatorBanner } from "../components/CreatorBanner.tsx";
import { AIPresetAssistant, type AIPresetSuggestion } from "../components/AIPresetAssistant.tsx";
import { createSampleStaticCursor, createSampleManualFrames } from "../lib/sampleCursor.ts";
import type { EffectPreset } from "../engine/effects/index.ts";
import type { PolicyTab } from "../components/PolicyModal.tsx";
import { usePWAInstall } from "../hooks/usePWAInstall.ts";

const VideoToFramesExtractorModal = React.lazy(() =>
  import("../components/VideoToFramesExtractorModal.tsx").then((m) => ({
    default: m.VideoToFramesExtractorModal,
  }))
);
const PolicyModal = React.lazy(() =>
  import("../components/PolicyModal.tsx").then((m) => ({
    default: m.PolicyModal,
  }))
);
import { TypingHeroText } from "../components/TypingHeroText.tsx";
import { ThemeDialButton } from "../components/ThemeDialButton.tsx";
import { VenomButton } from "../components/ui/venom-button.tsx";
import { CursorFrame } from "../engine/curParser.ts";
import { ProjectData } from "../types.ts";
import { loadProjectsFromDb, deleteProjectFromDb } from "../db/projects.ts";

const WINDOWS_DOWNLOADS_PAGE_URL =
  "https://anshu-kashyap-cmd.github.io/cursor-animator-studio/downloads/";

interface LandingProps {
  user?: any;
  themeMode?: "dark" | "light";
  daylightProgress?: number;
  onThemeModeChange?: (next: "dark" | "light") => void;
  onDaylightProgress?: (p: number) => void;
  bgThemeId?: string;
  customBgHex?: string;
  onBgThemeChange?: (id: string) => void;
  onCustomBgHexChange?: (hex: string) => void;
  onLogin?: () => void;
  onLogout?: () => void;
  onSelectProject: (project: ProjectData) => void;
  onCreateProjectFromFrames: (
    frames: CursorFrame[],
    name: string,
    mode: "auto" | "manual",
    initialOverrides?: {
      effect_preset?: EffectPreset | null;
      total_duration_ms?: number;
      palette?: string[];
    }
  ) => void;
  onNavigateTo: (
    page: "landing" | "editor" | "dashboard" | "settings" | "gallery" | "legal" | "guidebook" | "support" | "faq",
    section?: "privacy" | "terms" | "disclaimer" | "security" | "dmca" | "about" | "changelog"
  ) => void;
}

export const Landing: React.FC<LandingProps> = ({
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
  onLogout,
  onSelectProject,
  onCreateProjectFromFrames,
  onNavigateTo,
}) => {
  const isLight = daylightProgress > 0.55;
  const [mode, setMode] = useState<"auto" | "manual" | "video">("auto");
  const [recentProjects, setRecentProjects] = useState<ProjectData[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Video Extractor Modal state
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);

  // Policy Modal state
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [policyModalTab, setPolicyModalTab] = useState<PolicyTab>("privacy");

  // In-app delete confirmation modal state
  const [pendingDeleteProject, setPendingDeleteProject] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Header More dropdown (desktop) & collapsible menu (mobile)
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMoreMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleInstallAction = async () => {
    setIsMoreMenuOpen(false);
    setIsMobileMenuOpen(false);
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      showToast("On iPhone/iPad: tap Share → Add to Home Screen to install CursorStudio.");
    }
  };

  useEffect(() => {
    const fetchRecent = async () => {
      const projects = await loadProjectsFromDb(user?.uid);
      setRecentProjects(projects.slice(0, 4)); // Get last 4 projects
    };
    fetchRecent();
  }, [user]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleDeleteProject = (e: React.MouseEvent, projId: string, projName: string) => {
    e.stopPropagation();
    setPendingDeleteProject({ id: projId, name: projName });
  };

  const confirmDeleteProject = async () => {
    if (!pendingDeleteProject) return;
    setIsDeleting(true);
    try {
      await deleteProjectFromDb(pendingDeleteProject.id, user?.uid);
      setRecentProjects((prev) => prev.filter((p) => p.id !== pendingDeleteProject.id));
      showToast("Deleted project successfully.");
    } catch (err) {
      console.error("Delete project failed:", err);
      showToast("Failed to delete project. Please try again.");
    } finally {
      setIsDeleting(false);
      setPendingDeleteProject(null);
    }
  };

  const handleFramesLoaded = (frames: CursorFrame[], fileName: string) => {
    onCreateProjectFromFrames(frames, fileName, mode === "video" ? "manual" : mode);
  };

  const handleVideoFileSelected = (file: File) => {
    setSelectedVideoFile(file);
    setIsVideoModalOpen(true);
  };

  const handleVideoExtractedFrames = (frames: CursorFrame[], projectName: string) => {
    onCreateProjectFromFrames(frames, projectName, "manual");
  };

  const handleApplyLandingAiPreset = (suggestion: AIPresetSuggestion) => {
    const targetMode: "auto" | "manual" = mode === "manual" ? "manual" : "auto";
    const sampleFrames =
      targetMode === "manual" ? createSampleManualFrames() : createSampleStaticCursor();
    const projectName = `AI ${suggestion.rawEffect || "Cursor"} Preset`;
    onCreateProjectFromFrames(sampleFrames, projectName, targetMode, {
      effect_preset:
        targetMode === "auto" ? (suggestion.mappedPreset ?? "spin") : null,
      total_duration_ms: suggestion.mappedDurationMs,
      palette: suggestion.mappedColor ? [suggestion.mappedColor] : undefined,
    });
  };

  return (
    <div
      className={`min-h-screen flex flex-col justify-between py-8 px-4 transition-colors duration-200 ${
        isLight ? "text-[#1C1917]" : "text-[#F3EDE7]"
      }`}
    >
      {/* Header bar — single horizontal row on desktop, collapsible menu on mobile */}
      <header className="max-w-6xl mx-auto w-full mb-8 relative z-30">
        <div className="flex items-center justify-between gap-2 sm:gap-3 flex-nowrap">
          <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#2A1810] via-[#1C1512] to-[#2E1838] flex items-center justify-center shadow-lg shadow-[#E8793A]/20 border border-[#E8793A]/40 overflow-hidden shrink-0">
              <img src={logoAsset} alt="Cursor Animator Studio Logo" width={36} height={36} decoding="async" className="w-full h-full object-contain p-1" />
            </div>
            <span
              className={`font-bold text-base sm:text-lg tracking-tight bg-clip-text text-transparent whitespace-nowrap truncate ${
                isLight
                  ? "bg-gradient-to-r from-[#1C1512] via-[#3A2B22] to-[#6B5444]"
                  : "bg-gradient-to-r from-white via-[#F3EDE7] to-[#B8ADA3]"
              }`}
            >
              Cursor Animator Studio
            </span>
          </div>

          {/* Desktop single-line navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-end gap-1.5 flex-nowrap shrink-0"
          >
            <button
              type="button"
              onClick={() => onNavigateTo("guidebook")}
              className="flex items-center space-x-1.5 px-2.5 py-2 rounded-lg bg-[#2B201C] hover:bg-[#3A2B25] text-xs font-bold text-[#F5E6D3] border border-[#E8793A]/35 transition-all cursor-pointer whitespace-nowrap shrink-0"
              title="Open Interactive 3D Field Manual"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#FFA873]" />
              <span>Guidebook</span>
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

            <button
              type="button"
              onClick={() => onNavigateTo("gallery")}
              className={`flex items-center space-x-1.5 px-2.5 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                isLight
                  ? "bg-[#E8793A]/15 hover:bg-[#E8793A]/25 text-[#9A3412] border-[#E8793A]/40"
                  : "bg-[#E8793A]/15 hover:bg-[#E8793A]/25 text-[#FFA873] border-[#E8793A]/35"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E8793A]" />
              <span>Gallery</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTo("dashboard")}
              className={`flex items-center space-x-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                isLight
                  ? "bg-black/[0.05] hover:bg-black/[0.1] border-black/10 text-[#1C1917]"
                  : "bg-white/[0.04] hover:bg-[#6E5A7B]/40 border-white/5"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#E8793A]" />
              <span>My Projects</span>
            </button>

            {/* More Dropdown Menu (Settings, Support, Install App, Windows Installer, Live Web App) */}
            <div ref={moreMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                aria-expanded={isMoreMenuOpen}
                aria-haspopup="menu"
                aria-label="More options"
                title="More: Settings, Support & Downloads"
                className={`flex items-center space-x-1 px-2.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                  isMoreMenuOpen
                    ? "bg-[#E8793A]/20 border-[#E8793A]/50 text-white"
                    : isLight
                    ? "bg-black/[0.05] hover:bg-black/[0.1] border-black/10 text-[#1C1917]"
                    : "bg-white/[0.04] hover:bg-white/[0.08] border-white/5 text-[#F3EDE7]"
                }`}
              >
                <MoreHorizontal className="w-4 h-4" />
                <span>More</span>
              </button>

              {isMoreMenuOpen && (
                <div
                  role="menu"
                  className={`absolute right-0 mt-2 w-56 rounded-xl border shadow-2xl p-1.5 z-50 backdrop-blur-xl ${
                    isLight
                      ? "bg-[#FAF5EC]/95 border-black/15 text-[#1C1917]"
                      : "bg-[#1C1512]/95 border-white/10 text-[#F3EDE7]"
                  }`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onNavigateTo("settings");
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isLight ? "hover:bg-black/[0.06]" : "hover:bg-white/[0.08]"
                    }`}
                  >
                    <Settings className="w-3.5 h-3.5 text-[#E8793A]" />
                    <span>Settings</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onNavigateTo("support");
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isLight ? "hover:bg-black/[0.06]" : "hover:bg-white/[0.08]"
                    }`}
                  >
                    <LifeBuoy className="w-3.5 h-3.5 text-[#E8793A]" />
                    <span>Support &amp; Updates</span>
                  </button>

                  <div className={`my-1 border-t ${isLight ? "border-black/10" : "border-white/10"}`} />

                  <a
                    role="menuitem"
                    href={WINDOWS_DOWNLOADS_PAGE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMoreMenuOpen(false)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      isLight ? "hover:bg-sky-600/10 text-sky-900" : "hover:bg-sky-500/15 text-sky-300"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Windows Installer (.EXE)</span>
                  </a>

                  {!isInstalled && (isInstallable || isIOS) && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleInstallAction}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isLight ? "hover:bg-[#E8793A]/15 text-[#9A3412]" : "hover:bg-[#E8793A]/15 text-[#FFA873]"
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Install Web App (PWA)</span>
                    </button>
                  )}

                  <a
                    role="menuitem"
                    href="https://anshu-kashyap-cmd.github.io/cursor-animator-studio/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMoreMenuOpen(false)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      isLight ? "hover:bg-emerald-600/10 text-emerald-800" : "hover:bg-emerald-500/15 text-emerald-300"
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Live Web App</span>
                  </a>
                </div>
              )}
            </div>

            {user && !user.uid?.startsWith("guest_") && user.uid !== "local_user" ? (
              <div className="flex items-center gap-2 pl-2 ml-0.5 border-l border-white/10 shrink-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "User"}
                    width={28}
                    height={28}
                    decoding="async"
                    className="w-7 h-7 rounded-full border border-[#E8793A]/50 object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#E8793A]/20 border border-[#E8793A]/40 flex items-center justify-center text-[#FFA873] text-xs font-bold">
                    {user.displayName ? user.displayName[0].toUpperCase() : "G"}
                  </div>
                )}
                <span className={`text-xs font-medium max-w-[100px] truncate ${isLight ? "text-[#1C1917]" : "text-white"}`}>
                  {user.displayName || user.email}
                </span>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/15 text-[#B8ADA3] hover:text-red-400 transition-colors cursor-pointer"
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div className="ml-0.5 shrink-0 whitespace-nowrap">
                <VenomButton
                  onClick={onLogin}
                  size="sm"
                  symbioteColor="#120E14"
                  accentColor="#E8793A"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#FFA873]" />
                  <span>Google Sign-In</span>
                </VenomButton>
              </div>
            )}
          </nav>

          {/* Mobile compact controls */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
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
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isLight
                  ? "bg-black/[0.05] hover:bg-black/[0.1] border-black/15 text-[#1C1917]"
                  : "bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-[#F3EDE7]"
              }`}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile collapsible drawer */}
        {isMobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className={`lg:hidden mt-3 p-3 rounded-2xl border shadow-2xl space-y-1.5 backdrop-blur-xl ${
              isLight
                ? "bg-[#FAF5EC]/95 border-black/15 text-[#1C1917]"
                : "bg-[#1C1512]/95 border-white/10 text-[#F3EDE7]"
            }`}
          >
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateTo("gallery");
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  isLight
                    ? "bg-[#E8793A]/15 text-[#9A3412] border-[#E8793A]/40"
                    : "bg-[#E8793A]/15 text-[#FFA873] border-[#E8793A]/35"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E8793A]" />
                <span>Gallery</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateTo("dashboard");
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  isLight
                    ? "bg-black/[0.05] border-black/10 text-[#1C1917]"
                    : "bg-white/[0.04] border-white/10"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#E8793A]" />
                <span>My Projects</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateTo("guidebook");
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#2B201C] text-xs font-bold text-[#F5E6D3] border border-[#E8793A]/35 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#FFA873]" />
                <span>Guidebook</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateTo("settings");
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  isLight
                    ? "bg-black/[0.05] border-black/10 text-[#1C1917]"
                    : "bg-white/[0.04] border-white/10"
                }`}
              >
                <Settings className="w-3.5 h-3.5 text-[#E8793A]" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateTo("support");
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  isLight
                    ? "bg-black/[0.05] border-black/10 text-[#1C1917]"
                    : "bg-white/[0.04] border-white/10"
                }`}
              >
                <LifeBuoy className="w-3.5 h-3.5 text-[#E8793A]" />
                <span>Support</span>
              </button>
              <a
                href={WINDOWS_DOWNLOADS_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border ${
                  isLight
                    ? "bg-sky-600/12 text-sky-900 border-sky-700/25"
                    : "bg-sky-500/15 text-sky-300 border-sky-500/35"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Windows .EXE</span>
              </a>
            </div>

            {!isInstalled && (isInstallable || isIOS) && (
              <button
                type="button"
                onClick={handleInstallAction}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  isLight
                    ? "bg-[#E8793A]/15 text-[#9A3412] border-[#E8793A]/40"
                    : "bg-[#E8793A]/15 text-[#FFA873] border-[#E8793A]/40"
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install App (PWA)</span>
              </button>
            )}

            <div className={`pt-2 border-t flex items-center justify-between gap-2 ${isLight ? "border-black/10" : "border-white/10"}`}>
              {user && !user.uid?.startsWith("guest_") && user.uid !== "local_user" ? (
                <>
                  <div className="flex items-center gap-2 min-w-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || "User"}
                        width={28}
                        height={28}
                        decoding="async"
                        className="w-7 h-7 rounded-full border border-[#E8793A]/50 object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-[#E8793A]/20 border border-[#E8793A]/40 flex items-center justify-center text-[#FFA873] text-xs font-bold shrink-0">
                        {user.displayName ? user.displayName[0].toUpperCase() : "G"}
                      </div>
                    )}
                    <span className="text-xs font-medium truncate">{user.displayName || user.email}</span>
                  </div>
                  {onLogout && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        onLogout();
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 text-xs font-semibold cursor-pointer shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </>
              ) : (
                <VenomButton
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onLogin?.();
                  }}
                  fullWidth
                  size="sm"
                  symbioteColor="#120E14"
                  accentColor="#E8793A"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#FFA873]" />
                  <span>Google Sign-In (Optional)</span>
                </VenomButton>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* Main Area */}
      <main className="max-w-4xl mx-auto w-full flex-1 flex flex-col items-center justify-center my-6 space-y-10">
        <div className="text-center space-y-4 max-w-xl flex flex-col items-center">
          {/* Official Logo Display */}
          <div className="relative group mb-1">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-[#E8793A] via-[#FFA873] to-[#A855F7] rounded-3xl blur-lg opacity-70 group-hover:opacity-100 transition duration-500"></div>
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-b from-[#2A1810] to-[#1C1512] border-2 border-[#E8793A]/60 p-2 shadow-2xl flex items-center justify-center overflow-hidden">
              <img src={logoAsset} alt="Cursor Animator Studio Logo" width={80} height={80} fetchPriority="high" decoding="async" className="w-full h-full object-contain filter drop-shadow-md" />
            </div>
          </div>

          <TypingHeroText />
        </div>

        {/* Upload card panel */}
        <GlassPanel className="w-full max-w-xl p-6" intensity="medium">
          {/* Mode Selector Pill */}
          <div className="flex flex-wrap justify-center gap-1 bg-neutral-950/40 p-1 rounded-xl mb-6 border border-white/5 w-fit mx-auto">
            <button
              onClick={() => setMode("auto")}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mode === "auto"
                  ? "bg-[#E8793A] text-[#1C1512] shadow-md shadow-[#E8793A]/15"
                  : "text-[#B8ADA3] hover:text-white"
              }`}
            >
              <MousePointer className="w-3.5 h-3.5" />
              <span>Auto-Animate</span>
            </button>
            <button
              onClick={() => setMode("manual")}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mode === "manual"
                  ? "bg-[#E8793A] text-[#1C1512] shadow-md shadow-[#E8793A]/15"
                  : "text-[#B8ADA3] hover:text-white"
              }`}
            >
              <Images className="w-3.5 h-3.5" />
              <span>Manual Frames</span>
            </button>
            <button
              onClick={() => {
                setMode("video");
                setIsVideoModalOpen(true);
              }}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mode === "video"
                  ? "bg-[#E8793A] text-[#1C1512] shadow-md shadow-[#E8793A]/15"
                  : "text-[#B8ADA3] hover:text-white"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video to Cursor 🎥</span>
            </button>
          </div>

          {/* Draggable Drop Upload Zone */}
          <UploadZone 
            mode={mode} 
            onFramesLoaded={handleFramesLoaded} 
            onVideoFileSelected={handleVideoFileSelected}
            onError={showToast} 
            user={user}
            onLogin={onLogin}
          />

          {(mode === "auto" || mode === "manual") && (
            <div className="mt-4 w-full">
              <AIPresetAssistant
                compact
                applyButtonLabel="Apply & Open Studio"
                onApplySuggestion={handleApplyLandingAiPreset}
              />
            </div>
          )}
        </GlassPanel>

        {/* Video to Cursor Feature Banner */}
        <div
          className={`w-full max-w-xl p-4 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
            isLight
              ? "bg-gradient-to-r from-[#E8793A]/12 via-[#FAF5EC] to-[#E6D9C7] border-[#E8793A]/35"
              : "bg-gradient-to-r from-[#E8793A]/10 via-[#1C1512] to-[#6E5A7B]/20 border-[#E8793A]/30"
          }`}
        >
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-[#E8793A]/20 text-[#E8793A] border border-[#E8793A]/30">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h2
                className={`text-xs font-bold flex items-center gap-1.5 ${
                  isLight ? "text-[#1C1512]" : "text-white"
                }`}
              >
                Convert Any Video into Cursor (.ANI)
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#E8793A] text-[#1C1512] font-bold">
                  NEW
                </span>
              </h2>
              <p className={`text-[11px] ${isLight ? "text-[#57493C]" : "text-[#B8ADA3]"}`}>
                Extract video frames, remove backgrounds (Chroma key), and apply color FX.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedVideoFile(null);
              setIsVideoModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] font-bold text-xs transition-all shadow-md shadow-[#E8793A]/15 cursor-pointer whitespace-nowrap"
          >
            Open Video Extractor
          </button>
        </div>

        {/* Recent projects carousel */}
        {recentProjects.length > 0 && (
          <div className="w-full max-w-3xl space-y-3">
            <div className="flex items-center space-x-2 text-xs font-bold text-[#B8ADA3] uppercase tracking-wider pl-1">
              <FolderHeart className="w-4 h-4 text-[#E8793A]" />
              <span>Recent Projects</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentProjects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onSelectProject(p)}
                  className="group relative p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-[#E8793A] hover:bg-white/[0.04] transition-all cursor-pointer select-none overflow-hidden"
                >
                  {/* Thumbnail */}
                  <div className="w-full aspect-square rounded-lg bg-neutral-950/40 flex items-center justify-center p-3 mb-3 border border-white/5 relative">
                    {/* Checkerboard */}
                    <div className="absolute inset-0 bg-neutral-950/10 pointer-events-none" style={{
                      backgroundImage: "linear-gradient(45deg, #111 25%, transparent 25%), linear-gradient(-45deg, #111 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #111 75%), linear-gradient(-45deg, transparent 75%, #111 75%)",
                      backgroundSize: "4px 4px",
                    }} />
                    {p.frames[0]?.image_data ? (
                      <img
                        src={p.frames[0].image_data}
                        alt={p.name}
                        width={40}
                        height={40}
                        loading="lazy"
                        decoding="async"
                        className="w-10 h-10 object-contain relative z-10 select-none pointer-events-none transform group-hover:scale-110 duration-200"
                      />
                    ) : (
                      <MousePointer className="w-6 h-6 text-neutral-600 relative z-10" />
                    )}

                    {/* Mode tag */}
                    <span className="absolute bottom-1.5 right-1.5 text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-black/60 text-[#B8ADA3]">
                      {p.mode}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-[#F3EDE7] truncate group-hover:text-[#E8793A] transition-colors">
                    {p.name}
                  </h3>
                  
                  <div className="flex items-center justify-between mt-1 text-[10px] text-[#B8ADA3] font-mono">
                    <span>{p.frames.length} frames</span>
                    <span>{(p.total_duration_ms / 1000).toFixed(1)}s</span>
                  </div>

                  {/* Delete button always visible and highly clickable */}
                  <button
                    onClick={(e) => handleDeleteProject(e, p.id, p.name)}
                    className="absolute top-2.5 right-2.5 z-20 p-2 rounded-lg bg-black/70 hover:bg-red-500/15 border border-white/10 hover:border-red-500/30 text-red-400 hover:text-red-300 transition-all cursor-pointer shadow-md shadow-black/40"
                    title="Delete project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Google Authentication banner notification */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#E8793A]/10 via-black/40 to-[#6E5A7B]/10 border border-[#E8793A]/25 max-w-xl text-center flex items-center justify-center space-x-2.5 shadow-md">
          <Sparkles className="w-4.5 h-4.5 text-[#E8793A] animate-pulse flex-shrink-0" />
          <p className="text-xs text-[#D6CAC0]">
            <strong className="text-white font-bold">Guest Export + Cloud Sync:</strong> Create and export{" "}
            <span className="font-mono text-[#E8793A]">.CUR / .ANI / .ZIP</span> freely without signing in. Sign in with Google to save to the cloud and publish to the Community Gallery!
          </p>
        </div>
      </main>

      {/* Video Extractor Modal (lazy-loaded on demand) */}
      {isVideoModalOpen && (
        <Suspense fallback={null}>
          <VideoToFramesExtractorModal
            isOpen={isVideoModalOpen}
            onClose={() => setIsVideoModalOpen(false)}
            onFramesExtracted={handleVideoExtractedFrames}
            initialFile={selectedVideoFile}
          />
        </Suspense>
      )}

      {/* Creator & Portal Showcase Banner */}
      <section className="max-w-6xl mx-auto w-full px-2">
        <CreatorBanner variant="full" />
      </section>

      {/* Footer */}
      <footer
        className={`max-w-6xl mx-auto w-full text-xs pt-6 pb-4 border-t flex flex-col gap-3 transition-colors ${
          isLight
            ? "text-[#5E5042] border-black/10"
            : "text-[#B8ADA3] border-white/10"
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
            <span className={isLight ? "text-[#1C1917]" : "text-[#F3EDE7]"}>
              © 2026 Cursor Animator Studio.
            </span>
            <span className={isLight ? "hidden sm:inline text-black/20" : "hidden sm:inline text-white/20"}>•</span>
            <span className={isLight ? "text-[#4A3E33]" : "text-[#D6CAC0]"}>
              Crafted with passion by{" "}
              <strong
                className={`font-black bg-clip-text text-transparent text-sm tracking-wide px-1 ${
                  isLight
                    ? "bg-gradient-to-r from-[#9A3412] to-[#D97706]"
                    : "bg-gradient-to-r from-[#FFA873] to-[#FFD1A4]"
                }`}
              >
                Anshu Kashyap
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border font-extrabold text-xs transition-all shadow-sm shadow-[#E8793A]/10 ${
                isLight
                  ? "bg-[#E8793A]/15 hover:bg-[#E8793A]/25 border-[#E8793A]/45 text-[#9A3412]"
                  : "bg-[#E8793A]/15 hover:bg-[#E8793A]/30 border-[#E8793A]/50 text-[#FFA873] hover:text-white"
              }`}
            >
              <span>Project Page</span>
              <span className="text-[10px]">&rarr;</span>
            </a>
            <a
              href="https://anshukashyapdev.blogspot.com"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border font-bold text-xs transition-all ${
                isLight
                  ? "bg-black/[0.04] hover:bg-black/[0.08] border-black/15 text-[#4A3D31]"
                  : "bg-white/[0.04] hover:bg-white/[0.09] border-white/15 text-[#D6CAC0] hover:text-white"
              }`}
            >
              <span>More Projects</span>
              <span className="text-[10px]">&rarr;</span>
            </a>
            <span className="font-mono text-[10px] text-neutral-500 hidden md:inline">
              CUR • ICO • ANI
            </span>
          </div>
        </div>

        {/* Security & Legal Links */}
        <div
          className={`flex flex-wrap items-center justify-center sm:justify-start gap-x-3.5 gap-y-2 pt-2 border-t text-[11px] ${
            isLight
              ? "border-black/10 text-[#5E5042]"
              : "border-white/5 text-[#B8ADA3]"
          }`}
        >
          <span className="text-neutral-500 font-mono uppercase tracking-wider text-[10px]">Legal &amp; Docs:</span>
          <button
            type="button"
            onClick={() => onNavigateTo("legal", "privacy")}
            className="hover:text-[#FFA873] transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={() => onNavigateTo("legal", "terms")}
            className="hover:text-[#FFA873] transition-colors cursor-pointer"
          >
            Terms of Service
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={() => onNavigateTo("legal", "security")}
            className="hover:text-[#FFA873] transition-colors cursor-pointer"
          >
            Security Policy
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={() => onNavigateTo("legal", "disclaimer")}
            className="hover:text-[#FFA873] transition-colors cursor-pointer"
          >
            Disclaimer
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={() => onNavigateTo("legal", "dmca")}
            className="hover:text-[#FFA873] transition-colors cursor-pointer"
          >
            DMCA
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={() => onNavigateTo("legal", "about")}
            className="hover:text-[#FFA873] transition-colors cursor-pointer"
          >
            About &amp; FAQ
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={() => onNavigateTo("legal", "changelog")}
            className="hover:text-[#FFA873] transition-colors cursor-pointer"
          >
            Version Log
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={() => onNavigateTo("guidebook")}
            className="hover:text-[#FFA873] text-[#F5E6D3] font-semibold transition-colors cursor-pointer"
          >
            3D Field Manual
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={() => onNavigateTo("faq")}
            className="hover:text-[#FFA873] text-[#F5E6D3] font-semibold transition-colors cursor-pointer"
          >
            Guides &amp; FAQ
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={() => onNavigateTo("support")}
            className="hover:text-[#E8793A] font-semibold transition-colors cursor-pointer"
          >
            Support &amp; Updates
          </button>
          <span className="text-white/10">•</span>
          <button
            type="button"
            onClick={openCookieSettings}
            className="hover:text-[#FFA873] transition-colors cursor-pointer"
          >
            Cookie Settings
          </button>
        </div>
      </footer>

      {/* Policy Modal (lazy-loaded on demand) */}
      {isPolicyModalOpen && (
        <Suspense fallback={null}>
          <PolicyModal
            isOpen={isPolicyModalOpen}
            onClose={() => setIsPolicyModalOpen(false)}
            initialTab={policyModalTab}
          />
        </Suspense>
      )}

      {/* In-App Delete Confirmation Modal */}
      {pendingDeleteProject && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => !isDeleting && setPendingDeleteProject(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#241A22] to-[#1C1512] border border-white/10 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/25 text-red-400 flex-shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white">Delete project?</h3>
                <p className="text-xs text-[#B8ADA3] mt-1 leading-relaxed">
                  Are you sure you want to permanently delete{" "}
                  <span className="text-white font-semibold break-words">
                    “{pendingDeleteProject.name}”
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPendingDeleteProject(null)}
                className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteProject}
                className="px-3.5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notice */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50 p-4 rounded-xl bg-neutral-900 border border-white/10 text-xs font-medium text-[#F3EDE7] shadow-xl max-w-sm flex items-center space-x-2">
          <div className="p-1 rounded-full bg-[#E8793A]/10 text-[#E8793A]">
            <MousePointer className="w-3.5 h-3.5" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
