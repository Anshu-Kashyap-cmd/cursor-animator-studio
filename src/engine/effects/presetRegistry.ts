import type { EffectPreset } from "./index.ts";

export type PresetTier = "ultra" | "pro" | "new" | "classic";

export interface PresetMetadata {
  id: EffectPreset;
  title: string;
  shortTitle: string;
  description: string;
  tier: PresetTier;
  recommendedFrames: number;
  recommendedDurationMs: number;
  accentPreview: string;
}

const legacyPresets: Array<[EffectPreset, string, string]> = [
  ["spin", "Spin / Rotate", "Rotates the cursor image through 360° across frames."],
  ["pulse", "Pulse / Breathe", "Scales the cursor size up and down with organic easing."],
  ["glow", "Glow Pulse", "Soft, pulsing ambient glow around the cursor."],
  ["bounce", "Bounce & Squash", "Vertical bounce with elastic squash on landing."],
  ["colorShift", "Color Shift", "Smoothly shifts the cursor color hue across a full loop."],
  ["particleTrail", "Particle Trail", "Magical trail of sparkling particles following the hotspot."],
  ["shake", "Shake / Jitter", "Hyper-energetic seeded-random position jitter."],
  ["emberFlicker", "🔥 Ember Flicker", "Fiery flicker with warm ember sparks floating upwards."],
  ["rippleRing", "💧 Ripple Ring", "Concentric blue water ripples emanating from hotspot."],
  ["snowFlake", "❄️ Snowflake Spin", "Soft, spinning crystalline hexagonal snowflakes."],
  ["rainbowTrail", "🌈 Rainbow Trail", "Spectral trailing colors changing hue along a path."],
  ["thunderStrike", "⚡ Static Arc / Bolt", "Energetic lightning strike sparking from top to hotspot."],
  ["nebulaSwirl", "🌌 Nebula Swirl", "Cosmic purple and magenta dust particles orbiting hotspot."],
  ["synthwaveGlow", "🌴 Synthwave Neon", "Cyberpunk dual-tone pink glow with cyan laser scanline."],
  ["rgbGlitch", "👾 RGB Split Glitch", "Horizontal row displacement with retro cyan/magenta digital bars."],
  ["fairyDust", "✨ Fairy Star Dust", "Spiraling gold glitter star sparkles floating around hotspot."],
  ["bloodDrip", "🩸 Blood Drip", "Gothic, crimson red droplets dripping down from hotspot."],
  ["beatPulse", "🎵 Music Beat Pulse", "Bouncing audio equalizer bars surrounding the cursor."],
  ["fireAndIce", "🔮 Fire & Ice Aura", "Premium hybrid of orange flames and cyan ice crystal sparkles."],
  ["fire", "🔥 Cosmic Firestorm", "Roaring procedural flame storm rising behind the cursor."],
  ["dragon", "🐉 Jade Dragon Spirit", "Glow-guided emerald-jade and gold dragon coiling around the clickpoint."],
  ["laser", "⚡ Cyberpunk Laser Beam", "A white-hot futuristic pulsing laser line with high neon pink outer glow."],
  ["matrixRain", "📟 Matrix Digital Rain", "Green digital rain cascading down from the pointer."],
  ["heartBurst", "💖 Heart Burst Bubble", "Pulsing pink hearts floating upwards around the hotspot."],
  ["goldRing", "✨ Golden Orbit Ring", "Spinning rings of gold dust swirling behind the pointer."],
  ["snowBlizzard", "❄️ Snowy Blizzard Drift", "Gusts of snowy crystalline particles blowing sideways."],
  ["chromaWave", "🌈 Chroma Radial Wave", "A vibrant flowing color-cycling spectrum aura."],
  ["quantumSpark", "⚛️ Quantum Spark Orbit", "Multicolor particles spinning in 3D electron orbits."],
  ["retroPortal", "🌀 Retro Pixel Portal", "A rotating pixelated neon portal swirling behind the pointer."],
  ["glitchScanner", "📟 Neon Glitch Scanner", "A futuristic green scanning line with active horizontal row slice-shifts."],
  ["cosmicSupernova", "💥 Cosmic Supernova Blast", "An expanding energetic celestial explosion with warm star-flares."],
  ["portalVortex", "🌀 Swirling Portal Vortex", "A rotating time-space neon black-hole vortex behind the cursor."],
  ["heartbeat", "💓 Heartbeat Throb", "Double-beat physical pulse scale with a glowing red throb."],
  ["plasmaShield", "🛡️ Plasma Forcefield", "Pulsing cyan/violet energy bubble shielding the pointer."],
  ["superSaiyan", "🔥 Golden Aura Flare", "Flaming golden kinetic energy strands rising behind the cursor."],
  ["cherryBlossom", "🌸 Sakura Blossom Drift", "Soft pink cherry blossom petals spinning and falling around clickpoint."],
  ["electricSpark", "⚡ Electric Plasma Arc", "Chaotic cyan electrical arcs snapping between hotspot and boundaries."],
  ["poisonCloud", "☣️ Toxic Spore Cloud", "Green bubbling toxic spore cloud floating outwards."],
  ["waterSplash", "🌊 Tidal Wave Splash", "Blue oceanic droplets splashing up and outwards with physics."],
  ["disintegration", "🌌 Pixel Disintegration", "Dissolving pixel particles disintegrating and drifting away."],
  ["magmaCore", "🌋 Volcanic Magma Core", "Lava glow crackles and orange magma sparks rising."],
  ["goldenHalo", "😇 Celestial Golden Halo", "A divine spinning glowing golden ring orbiting above the hotspot."],
  ["dnaHelix", "🧬 DNA Helix Orbit", "Cyan and magenta double-stranded genetic helix spinning around hotspot."],
  ["discoParty", "🪩 Retro Disco Lights", "Multi-directional flashing colored disco light beams pivoting from center."],
  ["ghostPhantom", "👻 Phantom Echoes", "Multiple trailing semitransparent ghost cursors fading backwards."],
  ["vampireBats", "🦇 Haunted Vampire Bats", "Vampire bats flapping wings and flying outwards from clickpoint."],
  ["digitalMatrix", "📟 Cyber Binary Stream", "Cascading green binary 1s and 0s falling down around cursor."],
  ["bubblePop", "🫧 Fizzy Water Bubbles", "Floating translucent bubbles expanding and popping into sparkles."],
  ["blackHole", "🕳️ Gravitational Swirl", "Cosmic space-bending black hole vortex pulling everything in."],
  ["butterflyFlight", "🦋 Fluttering Butterflies", "Magical iridescent butterflies flapping wings around the pointer."],
  ["magicSpell", "🧙‍♂️ Wizard Spell Glyphs", "An ancient purple glowing runic spell shield rotating behind."],
  ["crystalShards", "💎 Prismatic Crystal Shards", "Prismatic diamond shards bursting and refracting rainbow light."],
  ["auroraBorealis", "🌌 Aurora Borealis Wave", "Flowing green-teal neon curtains waving dynamically in background."],
  ["steampunkGear", "⚙️ Steampunk Cog Gear", "Rotating physical bronze interlocking clockwork gear behind pointer."],
  ["kunaiTrail", "🗡️ Animated Kunai", "Procedural carbon-black ninja kunai blade with a swirling neon-green chakra trail."],
  ["narutoRasengan", "🌀 Swirling Rasengan", "An immersive rotating sphere of glowing blue chakra particles and energy spiral rings."],
  ["gokuSuperSaiyanBlue", "🌌 Goku Super Saiyan Blue Aura", "Cyan and indigo kinetic fire aura rising upwards with electric sparks."],
  ["ghostInTheShell", "🤖 Cyber Glitch Scan", "Holographic scanlines with horizontal shifting row slices."],
  ["phoenixRise", "🐦 Phoenix Wings Flap", "Flapping golden and crimson fire wings behind the pointer."],
  ["cosmicNebulaEye", "👁️ Cosmic Nebula Eye", "Orbiting galaxy rings swirling around cosmic dark matter."],
  ["glitchRave", "⚡ Glitch Rave Equalizer", "High-frequency pulsing neon green and pink music bars."],
  ["luffyGearFifth", "☁️ Luffy Gear 5 Cloud", "White puffy cartoon smoke rings orbiting with golden sun glow."],
  ["zenGarden", "🎋 Zen Ripple Leaf", "Calm sand ripples with floating tea leaves and cherry blossoms."],
  ["demonSlayerSlash", "⚔️ Demon Slayer Slash", "Coiling water dragon waves and fire swirls sweeping the pointer."],
  ["sonicBoom", "💨 Sonic Boom Cone", "Expanding high-velocity shockwave circles with speed trails."],
  ["pixelRain", "👾 Retro Pixel Rain", "8-bit block pixel raindrops cascading down with retro grid splashes."],
  ["magicRunicCircle", "🔮 Magic Runic Shield", "Rotating ancient runic circle glyph shields with inner hexagram stars."],
  ["laserSaber", "⚔️ Crossed Laser Sabers", "Dual green and red plasma saber bars discharging electricity."],
];

const newPresetIds = new Set<EffectPreset>([
  "matrixRain", "heartBurst", "goldRing", "snowBlizzard", "chromaWave", "quantumSpark",
  "retroPortal", "glitchScanner", "cosmicSupernova", "portalVortex", "heartbeat", "plasmaShield",
  "superSaiyan", "cherryBlossom", "electricSpark", "poisonCloud", "waterSplash", "disintegration",
  "magmaCore", "goldenHalo", "dnaHelix", "discoParty", "ghostPhantom", "vampireBats", "digitalMatrix",
  "bubblePop", "blackHole", "butterflyFlight", "magicSpell", "crystalShards", "auroraBorealis",
  "steampunkGear", "kunaiTrail", "narutoRasengan", "gokuSuperSaiyanBlue", "ghostInTheShell",
  "phoenixRise", "cosmicNebulaEye", "glitchRave", "luffyGearFifth", "zenGarden", "demonSlayerSlash",
  "sonicBoom", "pixelRain", "magicRunicCircle", "laserSaber",
]);

const proPresetIds = new Set<EffectPreset>([
  "kunaiTrail", "narutoRasengan", "gokuSuperSaiyanBlue", "ghostInTheShell", "phoenixRise",
  "cosmicNebulaEye", "glitchRave", "luffyGearFifth", "zenGarden", "demonSlayerSlash",
  "sonicBoom", "pixelRain", "magicRunicCircle", "laserSaber",
]);

const advancedPresets: Array<[EffectPreset, string, string, string]> = [
  ["contourElectric", "Contour Electric", "Neon lightning arcs travel along the real uploaded cursor silhouette.", "#22D3EE"],
  ["moltenGoldFoil", "Molten Gold Foil", "Liquid-gold specular sweep with glints tracing the cursor edge.", "#FBBF24"],
  ["prismGlassRefract", "Prism Glass Refract", "Chromatic glass refraction and a moving holographic highlight.", "#A78BFA"],
  ["cyberOutlineScan", "Cyber Outline Scan", "A dual-color laser trace walks the cursor's actual contour.", "#22D3EE"],
  ["plasmaEdgeBurn", "Plasma Edge Burn", "Violet and cyan plasma rim with rising micro embers.", "#A855F7"],
  ["glitchVHSPro", "Glitch VHS Pro", "Analog scanline displacement with real RGB channel separation.", "#F472B6"],
  ["velvetShadowLift", "Velvet Shadow Lift", "Soft ambient shadow, hovering depth, and a subtle traveling rim.", "#F8FAFC"],
  ["magneticParticles", "Magnetic Particles", "Seeded micro-sparks orbit and cling to the cursor contour.", "#60A5FA"],
  ["waterCaustics", "Water Caustics", "Shimmering animated caustic web clipped inside the cursor.", "#67E8F9"],
  ["radarPulseLock", "Radar Pulse Lock", "Seamless sonar rings radiate from the exact cursor hotspot.", "#22D3EE"],
  ["frostCrystalGrow", "Frost Crystal Grow", "Icy contour glow and rotating micro-crystal facets.", "#67E8F9"],
  ["obsidianPulse", "Obsidian Pulse", "Dark metallic sheen with a crimson and amber breathing rim.", "#B91C1C"],
  ["christmasAurora", "Christmas Aurora", "Northern Lights emerald, cyan, and violet shimmer with twinkling festive stars.", "#34D399"],
  ["spiralizedVortex", "Spiralized Vortex", "Hand-drawn monochrome and vivid orange spiral ribbons swirling around the pointer.", "#FB923C"],
  ["starlightGlitter", "Starlight Glitter", "Pearlescent pastel diamond glitters sparkling along the cursor silhouette.", "#F9A8D4"],
  ["rainbowComet", "Rainbow Comet", "Flowing spectrum wave across the pointer with dual orbiting pastel comet arcs.", "#38BDF8"],
  ["neonPulseRibbon", "Neon Pulse Ribbon", "Electric magenta-cyan contour trace with radiating diamond hotspot pulses.", "#E879F9"],
];

export const EFFECT_PRESETS: PresetMetadata[] = [
  ...legacyPresets.map(([id, title, description]): PresetMetadata => {
    const tier = proPresetIds.has(id) ? "pro" : newPresetIds.has(id) ? "new" : "classic";
    return {
      id,
      title,
      shortTitle: title,
      description,
      tier,
      recommendedFrames: 24,
      recommendedDurationMs: 1200,
      accentPreview: tier === "pro" ? "#A78BFA" : "#E8793A",
    };
  }),
  ...advancedPresets.map(([id, title, description, accentPreview]): PresetMetadata => ({
    id,
    title,
    shortTitle: title,
    description,
    tier: "ultra",
    recommendedFrames: 24,
    recommendedDurationMs: 1200,
    accentPreview,
  })),
];

export const ULTRA_PRESET_IDS = EFFECT_PRESETS.filter((preset) => preset.tier === "ultra").map(({ id }) => id);
export const PRO_PRESET_IDS = EFFECT_PRESETS.filter((preset) => preset.tier === "pro").map(({ id }) => id);
