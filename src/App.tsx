import React, { useState, useEffect } from "react";
import { ProjectData, ProjectFrame } from "./types.ts";
import { CursorFrame } from "./engine/curParser.ts";
import { Landing } from "./pages/Landing.tsx";
import { Editor } from "./pages/Editor.tsx";
import { Dashboard } from "./pages/Dashboard.tsx";
import { Settings } from "./pages/Settings.tsx";
import { CommunityGallery } from "./pages/CommunityGallery.tsx";
import { LegalCenter, LegalSectionId } from "./pages/LegalCenter.tsx";
import { Guidebook } from "./pages/Guidebook.tsx";
import { Support } from "./pages/Support.tsx";
import { AuthModal } from "./components/AuthModal.tsx";
import { OfflineIndicator } from "./components/OfflineIndicator.tsx";
import { CookieConsentManager } from "./components/CookieConsentModal.tsx";
import { VenomFloodOverlay, triggerVenomFlood } from "./components/ui/venom-button.tsx";
import { auth, signInWithGoogle, signOut } from "./db/firebase.ts";
import { onAuthStateChanged } from "firebase/auth";
import { AlertCircle, Settings as SettingsIcon, X, Key } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  buildShellGradient,
  mixHex,
  resolveBgPalette,
} from "./lib/themePalettes.ts";

/** Generate a crisp 64×64 starter pointer arrow so "Try in Editor" opens instantly offline */
function createStarterCursorFrame(): CursorFrame {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.moveTo(6, 4);
    ctx.lineTo(44, 34);
    ctx.lineTo(27, 36);
    ctx.lineTo(36, 56);
    ctx.lineTo(27, 60);
    ctx.lineTo(18, 40);
    ctx.lineTo(6, 48);
    ctx.closePath();

    ctx.fillStyle = "#FAF5EC";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1C1512";
    ctx.stroke();

    // Subtle amber inner highlight stripe
    ctx.beginPath();
    ctx.moveTo(10, 12);
    ctx.lineTo(33, 30);
    ctx.lineTo(23, 31.5);
    ctx.closePath();
    ctx.fillStyle = "#E8793A";
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const imageData = ctx
    ? ctx.getImageData(0, 0, size, size)
    : new ImageData(size, size);

  return {
    width: size,
    height: size,
    hotspotX: 6,
    hotspotY: 4,
    imageData,
    dataUrl: canvas.toDataURL("image/png"),
    durationMs: 120,
  };
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<"landing" | "editor" | "dashboard" | "settings" | "gallery" | "legal" | "guidebook" | "support">("landing");
  const [legalSection, setLegalSection] = useState<LegalSectionId>("privacy");
  const [user, setUser] = useState<any>(() => auth.currentUser);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Adjustable Daylight Dial theme state (persists exact 0..1 percentage + background color palette)
  const [daylightProgress, setDaylightProgress] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("cas_daylight_progress");
      if (saved !== null) {
        const parsed = parseFloat(saved);
        if (Number.isFinite(parsed)) {
          return Math.max(0, Math.min(1, parsed));
        }
      }
      return localStorage.getItem("cas_theme_mode") === "light" ? 1 : 0;
    } catch {
      return 0;
    }
  });
  const [themeMode, setThemeMode] = useState<"dark" | "light">(() =>
    daylightProgress > 0.55 ? "light" : "dark"
  );
  const [bgThemeId, setBgThemeId] = useState<string>(() => {
    try {
      return localStorage.getItem("cas_bg_theme_id") || "espresso";
    } catch {
      return "espresso";
    }
  });
  const [customBgHex, setCustomBgHex] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("cas_bg_custom_hex");
      return saved && /^#[0-9a-fA-F]{6}$/.test(saved) ? saved : "#6366F1";
    } catch {
      return "#6366F1";
    }
  });

  // Global settings
  const [accentColor, setAccentColor] = useState<string>("#E8793A");
  const [defaultDurationMs, setDefaultDurationMs] = useState<number>(5500);
  const [defaultFrameCount, setDefaultFrameCount] = useState<number>(18);

  const [activeProject, setActiveProject] = useState<ProjectData | null>(null);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  // Global API Key error notification state
  const [globalApiError, setGlobalApiError] = useState<{ message: string; isWarning?: boolean } | null>(null);

  // Listen to Custom api-key-error events
  useEffect(() => {
    const handleApiKeyError = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        setGlobalApiError({
          message: detail.message,
          isWarning: detail.isWarning,
        });
      }
    };
    window.addEventListener("api-key-error", handleApiKeyError);
    return () => {
      window.removeEventListener("api-key-error", handleApiKeyError);
    };
  }, []);

  // Update root element custom CSS variables based on accentColor
  useEffect(() => {
    document.documentElement.style.setProperty("--accent-orange", accentColor);
    // Darken/hover version of accent
    const hoverColor = accentColor === "#E8793A" ? "#F2925C" : `${accentColor}cc`;
    document.documentElement.style.setProperty("--accent-orange-hover", hoverColor);
  }, [accentColor]);

  // Keep root data-theme attribute, CSS variables, and localStorage synced with Daylight Dial & palette
  const activePalette = resolveBgPalette(bgThemeId, customBgHex);

  useEffect(() => {
    const derivedMode: "dark" | "light" = daylightProgress > 0.55 ? "light" : "dark";
    if (derivedMode !== themeMode) {
      setThemeMode(derivedMode);
    }
    document.documentElement.dataset.theme = derivedMode;
    document.documentElement.style.setProperty("--daylight", daylightProgress.toFixed(3));
    document.documentElement.style.setProperty(
      "--cas-bg-0",
      mixHex(activePalette.dark[0], activePalette.light[0], daylightProgress)
    );
    document.documentElement.style.setProperty(
      "--cas-bg-1",
      mixHex(activePalette.dark[1], activePalette.light[1], daylightProgress)
    );
    document.documentElement.style.setProperty(
      "--cas-bg-2",
      mixHex(activePalette.dark[2], activePalette.light[2], daylightProgress)
    );
    try {
      localStorage.setItem("cas_daylight_progress", daylightProgress.toFixed(3));
      localStorage.setItem("cas_theme_mode", derivedMode);
    } catch {
      // Ignore storage restrictions
    }
  }, [daylightProgress, themeMode, activePalette]);

  useEffect(() => {
    try {
      localStorage.setItem("cas_bg_theme_id", bgThemeId);
      localStorage.setItem("cas_bg_custom_hex", customBgHex);
    } catch {
      // Ignore storage restrictions
    }
  }, [bgThemeId, customBgHex]);

  const handleGoogleSignIn = async () => {
    try {
      const loggedUser = await signInWithGoogle();
      setUser(loggedUser);
      setIsAuthModalOpen(false);
      triggerVenomFlood();
    } catch (err) {
      console.error("Google sign in error:", err);
      throw err;
    }
  };

  const handleGuestSignIn = (name: string) => {
    const guestUser = {
      uid: `guest_${Date.now()}`,
      displayName: name,
      email: `${name.toLowerCase().replace(/\s+/g, "")}@guest.local`,
      photoURL: null,
    };
    setUser(guestUser);
    setIsAuthModalOpen(false);
  };

  const handleSignOut = async () => {
    try {
      if (user?.uid && !user.uid.startsWith("guest_") && user.uid !== "local_user") {
        await signOut();
      }
    } catch (err) {
      console.error("Sign out error:", err);
    } finally {
      setUser(null);
      setActiveProject(null);
      setCurrentPage("landing");
    }
  };

  const handleSelectProject = (project: ProjectData) => {
    setActiveProject(project);
    setCurrentPage("editor");
  };

  const handleCreateProjectFromFrames = (frames: CursorFrame[], name: string, mode: "auto" | "manual") => {
    const projectFrames: ProjectFrame[] = frames.map((f, idx) => ({
      frame_index: idx,
      duration_ms: f.durationMs,
      width: f.width,
      height: f.height,
      hotspot_x: f.hotspotX,
      hotspot_y: f.hotspotY,
      image_data: f.dataUrl,
    }));

    const newProject: ProjectData = {
      id: Math.random().toString(36).substring(2, 9),
      user_id: user?.uid || "google_user",
      name: name || "Untitled Cursor",
      mode: mode,
      frame_count: projectFrames.length,
      total_duration_ms: projectFrames.reduce((sum, f) => sum + f.duration_ms, 0),
      effect_preset: mode === "auto" ? "spin" : null,
      easing: "linear",
      hotspot_x: projectFrames[0]?.hotspot_x || 0,
      hotspot_y: projectFrames[0]?.hotspot_y || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      frames: projectFrames,
    };

    setActiveProject(newProject);
    setCurrentPage("editor");
  };

  const handleTryInEditor = (target: "editor" | "upload" = "editor") => {
    if (target === "upload") {
      setCurrentPage("landing");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const starterFrame = createStarterCursorFrame();
    handleCreateProjectFromFrames([starterFrame], "Field Manual Starter Pointer", "auto");
  };

  const isLightShell = daylightProgress > 0.55;
  const shellBackground = buildShellGradient(activePalette, daylightProgress);

  return (
    <div
      className={`min-h-screen font-sans antialiased transition-colors duration-150 ${
        isLightShell ? "text-[#1C1917]" : "text-[#F3EDE7]"
      }`}
      style={{ background: shellBackground }}
    >
      {currentPage === "landing" && (
        <Landing
          user={user}
          themeMode={themeMode}
          daylightProgress={daylightProgress}
          onThemeModeChange={setThemeMode}
          onDaylightProgress={setDaylightProgress}
          bgThemeId={bgThemeId}
          customBgHex={customBgHex}
          onBgThemeChange={setBgThemeId}
          onCustomBgHexChange={setCustomBgHex}
          onLogin={() => setIsAuthModalOpen(true)}
          onLogout={handleSignOut}
          onSelectProject={handleSelectProject}
          onCreateProjectFromFrames={handleCreateProjectFromFrames}
          onNavigateTo={(page, section) => {
            if (section) {
              setLegalSection(section as LegalSectionId);
            }
            setCurrentPage(page);
          }}
        />
      )}

      {currentPage === "gallery" && (
        <CommunityGallery
          user={user}
          onLogin={() => setIsAuthModalOpen(true)}
          onForkProject={(forked) => {
            setActiveProject(forked);
            setCurrentPage("editor");
          }}
          onNavigateHome={() => setCurrentPage("landing")}
        />
      )}

      {currentPage === "editor" && activeProject && (
        <Editor
          user={user}
          initialProject={activeProject}
          onLogin={() => setIsAuthModalOpen(true)}
          onNavigateHome={() => {
            setActiveProject(null);
            setCurrentPage("landing");
          }}
        />
      )}

      {currentPage === "dashboard" && (
        <Dashboard
          user={user}
          onSelectProject={handleSelectProject}
          onNavigateHome={() => setCurrentPage("landing")}
        />
      )}

      {currentPage === "settings" && (
        <Settings
          user={user}
          onNavigateHome={() => setCurrentPage("landing")}
          accentColor={accentColor}
          setAccentColor={setAccentColor}
          defaultDurationMs={defaultDurationMs}
          setDefaultDurationMs={setDefaultDurationMs}
          defaultFrameCount={defaultFrameCount}
          setDefaultFrameCount={setDefaultFrameCount}
          onLogout={handleSignOut}
        />
      )}

      {currentPage === "legal" && (
        <LegalCenter
          initialSection={legalSection}
          onNavigateHome={() => setCurrentPage("landing")}
        />
      )}

      {currentPage === "guidebook" && (
        <Guidebook
          themeMode={themeMode}
          daylightProgress={daylightProgress}
          onThemeModeChange={setThemeMode}
          onDaylightProgress={setDaylightProgress}
          bgThemeId={bgThemeId}
          customBgHex={customBgHex}
          onBgThemeChange={setBgThemeId}
          onCustomBgHexChange={setCustomBgHex}
          onTryInEditor={handleTryInEditor}
          onNavigateHome={() => setCurrentPage("landing")}
          onNavigateTo={(page, section) => {
            if (section) {
              setLegalSection(section as LegalSectionId);
            }
            setCurrentPage(page);
          }}
        />
      )}

      {currentPage === "support" && (
        <Support
          user={user}
          themeMode={themeMode}
          daylightProgress={daylightProgress}
          onThemeModeChange={setThemeMode}
          onDaylightProgress={setDaylightProgress}
          bgThemeId={bgThemeId}
          customBgHex={customBgHex}
          onBgThemeChange={setBgThemeId}
          onCustomBgHexChange={setCustomBgHex}
          onLogin={() => setIsAuthModalOpen(true)}
          onNavigateHome={() => setCurrentPage("landing")}
          onNavigateTo={(page, section) => {
            if (section) {
              setLegalSection(section as LegalSectionId);
            }
            setCurrentPage(page);
          }}
        />
      )}

      {/* Auth Modal for Google Sign In */}
      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onGoogleSignIn={handleGoogleSignIn}
          onGuestSignIn={handleGuestSignIn}
        />
      )}

      {/* Global API Key error notification overlay */}
      <AnimatePresence>
        {globalApiError && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4"
          >
            <div className="bg-gradient-to-r from-[#241A22] to-[#1C1512] border border-red-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden backdrop-blur-xl">
              {/* Colored left bar indicator */}
              <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500"></div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400 flex-shrink-0">
                  <AlertCircle className="w-5.5 h-5.5" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                    <Key className="w-4 h-4 text-[#E8793A]" />
                    <span>API Authentication Issue</span>
                  </h3>
                  <p className="text-xs text-[#B8ADA3] leading-relaxed mt-1.5 whitespace-pre-line">
                    {globalApiError.message}
                  </p>

                  <div className="flex items-center gap-3 mt-4">
                    <button
                      onClick={() => {
                        setCurrentPage("settings");
                        setGlobalApiError(null);
                      }}
                      className="px-3.5 py-1.5 bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] font-bold rounded-lg text-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
                    >
                      <SettingsIcon className="w-3.5 h-3.5" />
                      <span>Configure API Key</span>
                    </button>
                    <button
                      onClick={() => setGlobalApiError(null)}
                      className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => setGlobalApiError(null)}
                  className="p-1 rounded-lg hover:bg-white/5 text-[#B8ADA3] hover:text-white transition-colors flex-shrink-0 cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Privacy-First Cookie Preferences & Opt-In Feature Updates */}
      <CookieConsentManager
        onOpenPrivacy={() => {
          setLegalSection("privacy");
          setCurrentPage("legal");
        }}
        onOpenGuidebook={() => setCurrentPage("guidebook")}
      />

      {/* Fullscreen Venom Symbiote Flood Transition (Google Sign-In) */}
      <VenomFloodOverlay />
    </div>
  );
}
