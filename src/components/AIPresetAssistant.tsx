import React, { useState } from "react";
import { Sparkles, Loader2, Check, AlertCircle, Wand2, Zap, Palette } from "lucide-react";
import type { EffectPreset } from "../engine/effects/index.ts";

export const AI_PRESET_WORKER_URL = "https://cursorstudio.prompthink.workers.dev";

export interface AIPresetSuggestion {
  rawSpeed: string | number;
  rawEffect: string;
  rawColor: string;
  mappedPreset: EffectPreset | null;
  mappedSpeed: number; // playback speed multiplier (0.25x - 3x)
  mappedDurationMs: number; // total cycle duration in ms
  mappedColor: string | null; // validated #RRGGBB hex
}

interface AIPresetAssistantProps {
  onApplySuggestion: (suggestion: AIPresetSuggestion) => void;
  compact?: boolean;
  applyButtonLabel?: string;
}

const VALID_PRESETS: readonly EffectPreset[] = [
  "spin",
  "pulse",
  "glow",
  "bounce",
  "colorShift",
  "particleTrail",
  "shake",
  "emberFlicker",
  "rippleRing",
  "snowFlake",
  "rainbowTrail",
  "thunderStrike",
  "nebulaSwirl",
  "synthwaveGlow",
  "rgbGlitch",
  "fairyDust",
  "bloodDrip",
  "beatPulse",
  "fireAndIce",
  "fire",
  "dragon",
  "laser",
  "matrixRain",
  "heartBurst",
  "goldRing",
  "snowBlizzard",
  "chromaWave",
  "quantumSpark",
  "retroPortal",
  "glitchScanner",
  "cosmicSupernova",
  "portalVortex",
  "heartbeat",
  "plasmaShield",
  "superSaiyan",
  "cherryBlossom",
  "electricSpark",
  "poisonCloud",
  "waterSplash",
  "disintegration",
  "magmaCore",
  "goldenHalo",
  "dnaHelix",
  "discoParty",
  "ghostPhantom",
  "vampireBats",
  "digitalMatrix",
  "bubblePop",
  "blackHole",
  "butterflyFlight",
  "magicSpell",
  "crystalShards",
  "auroraBorealis",
  "steampunkGear",
  "kunaiTrail",
  "narutoRasengan",
  "gokuSuperSaiyanBlue",
  "ghostInTheShell",
  "phoenixRise",
  "cosmicNebulaEye",
  "glitchRave",
  "luffyGearFifth",
  "zenGarden",
  "demonSlayerSlash",
  "sonicBoom",
  "pixelRain",
  "magicRunicCircle",
  "laserSaber",
  "contourElectric",
  "moltenGoldFoil",
  "prismGlassRefract",
  "cyberOutlineScan",
  "plasmaEdgeBurn",
  "glitchVHSPro",
  "velvetShadowLift",
  "magneticParticles",
  "waterCaustics",
  "radarPulseLock",
  "frostCrystalGrow",
  "obsidianPulse",
  "christmasAurora",
  "spiralizedVortex",
  "starlightGlitter",
  "rainbowComet",
  "neonPulseRibbon",
];

const COLOR_NAME_MAP: Record<string, string> = {
  red: "#EF4444",
  crimson: "#DC2626",
  orange: "#E8793A",
  amber: "#F59E0B",
  gold: "#FACC15",
  yellow: "#EAB308",
  lime: "#84CC16",
  green: "#10B981",
  emerald: "#10B981",
  mint: "#2DD4BF",
  cyan: "#06B6D4",
  aqua: "#22D3EE",
  teal: "#14B8A6",
  blue: "#3B82F6",
  indigo: "#6366F1",
  purple: "#A855F7",
  violet: "#8B5CF6",
  magenta: "#D946EF",
  pink: "#EC4899",
  rose: "#F43F5E",
  white: "#F8FAFC",
  silver: "#CBD5E1",
  neon: "#00F5FF",
  cyberpunk: "#FF00AA",
  ice: "#38BDF8",
  fire: "#F97316",
  frost: "#7DD3FC",
};

const EFFECT_KEYWORD_MAP: Array<[RegExp, EffectPreset]> = [
  [/neon\s*pulse|ribbon|cyber\s*pulse/i, "neonPulseRibbon"],
  [/cyber\s*outline|outline\s*scan|cyberpunk\s*scan/i, "cyberOutlineScan"],
  [/cyberpunk|synthwave|vaporwave/i, "synthwaveGlow"],
  [/rainbow\s*comet|comet/i, "rainbowComet"],
  [/rainbow|pride/i, "rainbowTrail"],
  [/starlight|glitter|sparkle|shimmer/i, "starlightGlitter"],
  [/christmas\s*aurora|aurora/i, "christmasAurora"],
  [/spiral|vortex|swirl/i, "spiralizedVortex"],
  [/vhs|retro\s*glitch/i, "glitchVHSPro"],
  [/rave/i, "glitchRave"],
  [/rgb\s*glitch|glitch/i, "rgbGlitch"],
  [/matrix|code\s*rain/i, "matrixRain"],
  [/pixel\s*rain/i, "pixelRain"],
  [/thunder|lightning/i, "thunderStrike"],
  [/electric|volt|contour\s*electric/i, "contourElectric"],
  [/plasma\s*edge|edge\s*burn/i, "plasmaEdgeBurn"],
  [/plasma/i, "plasmaShield"],
  [/laser\s*saber|lightsaber/i, "laserSaber"],
  [/laser/i, "laser"],
  [/fire\s*and\s*ice/i, "fireAndIce"],
  [/magma|lava/i, "magmaCore"],
  [/ember|flicker/i, "emberFlicker"],
  [/fire|flame|blaze/i, "fire"],
  [/phoenix/i, "phoenixRise"],
  [/dragon/i, "dragon"],
  [/frost|crystal\s*grow/i, "frostCrystalGrow"],
  [/snow|blizzard/i, "snowBlizzard"],
  [/water|splash|caustic/i, "waterCaustics"],
  [/bubble/i, "bubblePop"],
  [/heart|love/i, "heartBurst"],
  [/cherry|blossom|sakura/i, "cherryBlossom"],
  [/fairy|dust/i, "fairyDust"],
  [/magic|spell|runic/i, "magicRunicCircle"],
  [/black\s*hole/i, "blackHole"],
  [/supernova|cosmic|nebula/i, "cosmicSupernova"],
  [/portal/i, "portalVortex"],
  [/gold\s*foil|molten\s*gold/i, "moltenGoldFoil"],
  [/gold\s*ring|halo|gold/i, "goldenHalo"],
  [/radar/i, "radarPulseLock"],
  [/magnetic/i, "magneticParticles"],
  [/ghost|phantom/i, "ghostPhantom"],
  [/blood/i, "bloodDrip"],
  [/poison|toxic/i, "poisonCloud"],
  [/prism|glass/i, "prismGlassRefract"],
  [/chroma|hue|color\s*shift/i, "chromaWave"],
  [/ripple|ring/i, "rippleRing"],
  [/particle|trail/i, "particleTrail"],
  [/bounce|hop|jump/i, "bounce"],
  [/shake|vibrate|jitter/i, "shake"],
  [/heartbeat|beat/i, "beatPulse"],
  [/spin|rotate/i, "spin"],
  [/pulse|breathe/i, "pulse"],
  [/glow|soft/i, "glow"],
];

function sanitizeColor(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed.split("");
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  const lower = trimmed.toLowerCase();
  for (const [keyword, hex] of Object.entries(COLOR_NAME_MAP)) {
    if (lower.includes(keyword)) return hex;
  }
  return null;
}

function mapEffectToPreset(raw: unknown): EffectPreset | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Direct exact/case-insensitive match against built-in preset IDs
  const direct = VALID_PRESETS.find((id) => id.toLowerCase() === trimmed.toLowerCase());
  if (direct) return direct;

  // Fuzzy keyword match
  for (const [pattern, presetId] of EFFECT_KEYWORD_MAP) {
    if (pattern.test(trimmed)) return presetId;
  }
  return null;
}

function mapSpeedSettings(raw: unknown): { speed: number; durationMs: number } {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    if (raw > 50) {
      // Looks like milliseconds
      const clampedMs = Math.max(400, Math.min(8000, Math.round(raw)));
      return { speed: 1, durationMs: clampedMs };
    }
    const clampedMult = Math.max(0.5, Math.min(3, Number(raw.toFixed(2))));
    return {
      speed: clampedMult,
      durationMs: Math.max(600, Math.min(6000, Math.round(2400 / clampedMult))),
    };
  }

  const text = String(raw ?? "").toLowerCase();
  if (/ultra|hyper|blazing|very\s*fast|turbo/.test(text)) {
    return { speed: 2.0, durationMs: 900 };
  }
  if (/fast|quick|snappy|rapid|energetic|high/.test(text)) {
    return { speed: 1.5, durationMs: 1200 };
  }
  if (/slow|calm|chill|gentle|smooth|relaxed|low/.test(text)) {
    return { speed: 0.75, durationMs: 3600 };
  }
  const numericMatch = text.match(/(\d+(?:\.\d+)?)/);
  if (numericMatch) {
    const val = parseFloat(numericMatch[1]);
    if (Number.isFinite(val)) {
      if (val >= 300) {
        return { speed: 1, durationMs: Math.max(400, Math.min(8000, Math.round(val))) };
      }
      if (val > 0 && val <= 4) {
        return {
          speed: Math.max(0.5, Math.min(3, Number(val.toFixed(2)))),
          durationMs: Math.max(600, Math.min(6000, Math.round(2400 / val))),
        };
      }
    }
  }
  return { speed: 1, durationMs: 2200 };
}

function extractJsonObject(input: unknown): Record<string, unknown> {
  if (input && typeof input === "object" && !Array.isArray(input)) {
    const obj = input as Record<string, unknown>;

    // Already a direct { speed, effect, color } object
    if ("speed" in obj || "effect" in obj || "color" in obj) {
      return obj;
    }

    // OpenAI / Cloudflare chat-completions wrapper: choices[0].message.content
    const choices = obj.choices;
    if (Array.isArray(choices) && choices.length > 0) {
      const first = choices[0] as Record<string, unknown> | undefined;
      const msg = first?.message as Record<string, unknown> | undefined;
      if (msg?.content !== undefined) {
        return extractJsonObject(msg.content);
      }
      if (first?.text !== undefined) {
        return extractJsonObject(first.text);
      }
    }

    // Standard Cloudflare Workers AI wrapper: result.response
    const result = obj.result as Record<string, unknown> | undefined;
    if (result?.response !== undefined) {
      return extractJsonObject(result.response);
    }
    if (obj.response !== undefined) {
      return extractJsonObject(obj.response);
    }
  }

  if (typeof input === "string") {
    const trimmed = input.trim();
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    const cleaned = (fenceMatch ? fenceMatch[1] : trimmed)
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    // Direct JSON.parse attempt
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return extractJsonObject(parsed);
      }
    } catch {
      // Fall through to first {...} block extraction
    }

    const match = cleaned.match(/\{[\s\S]*\}/) || trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return extractJsonObject(parsed);
      }
    }
  }

  throw new Error("AI response did not contain valid JSON preset fields.");
}

function formatPresetLabel(preset: EffectPreset): string {
  return preset
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

export const AIPresetAssistant: React.FC<AIPresetAssistantProps> = ({
  onApplySuggestion,
  compact = false,
  applyButtonLabel = "Apply Suggestion",
}) => {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<AIPresetSuggestion | null>(null);
  const [applied, setApplied] = useState(false);

  const handleAskAI = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    setApplied(false);

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller
      ? window.setTimeout(() => controller.abort("Request timed out"), 15000)
      : null;

    try {
      const res = await fetch(AI_PRESET_WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed }),
        signal: controller?.signal,
      });

      if (!res.ok) {
        throw new Error(`Worker returned status ${res.status}.`);
      }

      const data = (await res.json()) as Record<string, any>;
      const rawText = data?.response ?? data?.choices?.[0]?.message?.content ?? data;
      const parsed = extractJsonObject(rawText);

      const rawSpeed =
        typeof parsed.speed === "string" || typeof parsed.speed === "number"
          ? parsed.speed
          : "medium";
      const rawEffect = typeof parsed.effect === "string" ? parsed.effect : "pulse";
      const rawColor = typeof parsed.color === "string" ? parsed.color : "#E8793A";

      const { speed, durationMs } = mapSpeedSettings(rawSpeed);
      const mappedPreset = mapEffectToPreset(rawEffect);
      const mappedColor = sanitizeColor(rawColor);

      setSuggestion({
        rawSpeed,
        rawEffect,
        rawColor,
        mappedPreset,
        mappedSpeed: speed,
        mappedDurationMs: durationMs,
        mappedColor,
      });
    } catch (err) {
      const message =
        err instanceof Error && err.name === "AbortError"
          ? "Request timed out. Please try again."
          : err instanceof SyntaxError
          ? "Received invalid JSON from AI backend."
          : err instanceof Error
          ? err.message
          : "Could not reach AI assistant right now.";
      setError(message);
      setSuggestion(null);
    } finally {
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!suggestion) return;
    onApplySuggestion(suggestion);
    setApplied(true);
    window.setTimeout(() => setApplied(false), 2500);
  };

  return (
    <div
      className={`rounded-xl border border-[#E8793A]/30 bg-gradient-to-br from-[#231712]/90 via-[#1C1512]/95 to-[#22162A]/90 ${
        compact ? "p-3" : "p-3.5"
      } space-y-2.5 shadow-lg shadow-black/25`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="p-1 rounded-md bg-[#E8793A]/20 text-[#E8793A] shrink-0">
            <Wand2 className="w-3.5 h-3.5" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5E6D3] truncate">
            AI Preset Assistant
          </span>
        </div>
        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#E8793A]/15 text-[#FFA873] border border-[#E8793A]/25 shrink-0">
          AI
        </span>
      </div>

      <form onSubmit={handleAskAI} className="flex items-center gap-1.5">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your cursor vibe (e.g., fast cyberpunk neon pulse)..."
          disabled={loading}
          aria-label="Describe your cursor vibe"
          className="flex-1 min-w-0 px-2.5 py-2 rounded-lg bg-black/40 border border-white/10 focus:border-[#E8793A]/60 focus:outline-none text-xs text-[#F3EDE7] placeholder:text-[#8E8176] disabled:opacity-60 transition-colors"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] disabled:bg-[#E8793A]/40 disabled:cursor-not-allowed text-[#1C1512] text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Thinking...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI</span>
            </>
          )}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 px-2.5 py-2 rounded-lg bg-red-500/10 border border-red-500/25 text-[11px] text-red-300 leading-snug"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {suggestion && (
        <div className="rounded-lg bg-black/35 border border-white/10 p-2.5 space-y-2.5">
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="rounded-md bg-white/[0.03] border border-white/5 px-2 py-1.5 min-w-0">
              <div className="flex items-center gap-1 text-[9px] uppercase tracking-wider text-[#9E9185] font-semibold">
                <Zap className="w-2.5 h-2.5 text-[#E8793A]" />
                <span>Speed</span>
              </div>
              <div className="font-semibold text-[#F3EDE7] truncate mt-0.5" title={String(suggestion.rawSpeed)}>
                {String(suggestion.rawSpeed)}
              </div>
            </div>

            <div className="rounded-md bg-white/[0.03] border border-white/5 px-2 py-1.5 min-w-0">
              <div className="flex items-center gap-1 text-[9px] uppercase tracking-wider text-[#9E9185] font-semibold">
                <Sparkles className="w-2.5 h-2.5 text-[#E8793A]" />
                <span>Effect</span>
              </div>
              <div
                className="font-semibold text-[#F3EDE7] truncate mt-0.5"
                title={
                  suggestion.mappedPreset
                    ? `${suggestion.rawEffect} → ${formatPresetLabel(suggestion.mappedPreset)}`
                    : suggestion.rawEffect
                }
              >
                {suggestion.mappedPreset ? formatPresetLabel(suggestion.mappedPreset) : suggestion.rawEffect}
              </div>
            </div>

            <div className="rounded-md bg-white/[0.03] border border-white/5 px-2 py-1.5 min-w-0">
              <div className="flex items-center gap-1 text-[9px] uppercase tracking-wider text-[#9E9185] font-semibold">
                <Palette className="w-2.5 h-2.5 text-[#E8793A]" />
                <span>Color</span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                  style={{ backgroundColor: suggestion.mappedColor || "#E8793A" }}
                  aria-hidden="true"
                />
                <span className="font-semibold text-[#F3EDE7] truncate" title={suggestion.rawColor}>
                  {suggestion.mappedColor || suggestion.rawColor}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApply}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
              applied
                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                : "bg-[#E8793A]/20 hover:bg-[#E8793A]/30 border-[#E8793A]/45 text-[#FFD1A4] hover:text-white"
            }`}
          >
            {applied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Applied to Controls!</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#E8793A]" />
                <span>{applyButtonLabel}</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
