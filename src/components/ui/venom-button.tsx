import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface VenomButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  children: React.ReactNode;
  /** Primary symbiote body color (deep obsidian by default) */
  symbioteColor?: string;
  /** Specular glint highlight color */
  accentColor?: string;
  /** Radius in px around the button where tendrils start reaching for the cursor */
  reachRadius?: number;
  /** Fire an organic liquid flood overlay when clicked */
  floodOnClick?: boolean;
  /** Visual density preset */
  size?: "sm" | "md" | "lg";
  /** Expand to container width */
  fullWidth?: boolean;
}

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_cursor;      // in px, origin bottom-left
uniform float u_proximity;  // 0..1
uniform float u_burst;      // 0..1 click ripple
uniform vec4 u_btn;         // center.x, center.y, halfW, halfH in px
uniform vec3 u_accent;
uniform vec3 u_body;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdCapsule(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

void main() {
  vec2 p = v_uv * u_res;
  vec2 pc = p - u_btn.xy;
  vec2 halfSize = u_btn.zw;
  float radius = min(halfSize.y, 14.0);

  // Base living symbiote body
  float wobble = sin(pc.x * 0.055 + u_time * 2.2) * 1.15
               + cos(pc.y * 0.09 - u_time * 1.7) * 0.85;
  float d = sdRoundBox(pc, halfSize + vec2(wobble * (0.4 + 0.6 * u_proximity)), radius);

  // Magnetic tendrils stretching organically toward cursor when in range
  if (u_proximity > 0.01) {
    vec2 curRel = u_cursor - u_btn.xy;
    vec2 anchorBase = clamp(curRel, -halfSize * 0.82, halfSize * 0.82);
    vec2 dir = normalize(curRel - anchorBase + vec2(0.0001));
    vec2 perp = vec2(-dir.y, dir.x);
    float distToCursor = min(length(curRel - anchorBase), 95.0) * u_proximity;

    // Primary thick central tendril
    vec2 tip0 = anchorBase + dir * (distToCursor * 0.96);
    float wave0 = sin(u_time * 5.2) * 4.0 * u_proximity;
    d = smin(d, sdCapsule(pc, anchorBase, tip0 + perp * wave0, 5.5 + 3.5 * u_proximity), 16.0);

    // Side grasping tendrils
    for (int i = -1; i <= 1; i += 2) {
      float fi = float(i);
      vec2 a = anchorBase + perp * (fi * 16.0);
      vec2 target = anchorBase
        + dir * (distToCursor * (0.68 + 0.14 * sin(u_time * 3.1 + fi)))
        + perp * (fi * (11.0 + 7.0 * (1.0 - u_proximity)) + sin(u_time * 4.4 + fi * 2.0) * 5.0);
      d = smin(d, sdCapsule(pc, a, target, 3.2 + 2.0 * u_proximity), 12.0);
    }

    // Small droplets detached near tip
    vec2 dropPos = tip0 + dir * (7.0 + sin(u_time * 6.0) * 2.5);
    d = smin(d, length(pc - dropPos) - (3.2 * u_proximity), 9.0);
  }

  // Click shockwave bulge
  if (u_burst > 0.001) {
    d -= sin(u_burst * 3.14159) * 14.0;
  }

  // Anti-aliased symbiote alpha mask
  float alpha = 1.0 - smoothstep(-1.2, 1.4, d);
  if (alpha < 0.003) discard;

  // Glossy liquid normal approximation from distance gradient
  float nx = dFdx(d);
  float ny = dFdy(d);
  vec3 N = normalize(vec3(-nx * 1.4, -ny * 1.4, 0.85));
  vec3 L = normalize(vec3(-0.45, 0.72, 0.75));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  float spec = pow(max(dot(N, H), 0.0), 42.0);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4);

  // Subtle flowing iridescent dark vein sheen
  float vein = 0.5 + 0.5 * sin(pc.x * 0.06 + pc.y * 0.04 - u_time * 2.5);
  vec3 baseCol = mix(u_body, u_accent * 0.24, vein * 0.35 * (0.35 + 0.65 * u_proximity));
  vec3 col = baseCol + u_accent * (rim * (0.55 + 0.45 * u_proximity)) + vec3(0.98, 0.96, 1.0) * spec * 0.78;

  // Subtle dark outer aura
  float edgeGlow = smoothstep(2.0, -3.0, d) * 0.35;
  fragColor = vec4(col * alpha, min(1.0, alpha + edgeGlow * 0.15));
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [0.91, 0.47, 0.23];
  const n = parseInt(clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);
  return reduced;
}

/** Dispatch a dramatic fullscreen Venom symbiote flood transition (e.g. after Google Sign-In) */
export function triggerVenomFlood(origin?: { x: number; y: number }): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("cas-venom-flood", { detail: origin || null }));
}

/**
 * Fullscreen organic symbiote liquid flood overlay triggered on Google Sign-In.
 * Renders cleanly in a body portal and retracts automatically in ~1.25s.
 */
export const VenomFloodOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const originRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onFlood = (e: Event) => {
      if (reducedMotion) return;
      const detail = (e as CustomEvent).detail as { x?: number; y?: number } | null;
      originRef.current = {
        x: detail?.x ? detail.x / Math.max(1, window.innerWidth) : 0.5,
        y: detail?.y ? detail.y / Math.max(1, window.innerHeight) : 0.5,
      };
      setActive(true);
    };
    window.addEventListener("cas-venom-flood", onFlood);
    return () => window.removeEventListener("cas-venom-flood", onFlood);
  }, [reducedMotion]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setActive(false);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const totalMs = 1150;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = () => {
      const t = Math.min(1, (performance.now() - start) / totalMs);
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Expand quickly (0..0.46), hold briefly, retract cleanly (0.58..1.0)
      const expand =
        t < 0.48
          ? 1 - Math.pow(1 - t / 0.48, 3)
          : t < 0.58
          ? 1
          : 1 - Math.pow((t - 0.58) / 0.42, 2.2);

      const ox = originRef.current.x * w;
      const oy = originRef.current.y * h;
      const maxR = Math.hypot(w, h) * 1.15;
      const r = expand * maxR;

      // Symbiote irregular organic blob
      ctx.save();
      ctx.beginPath();
      const lobes = 44;
      for (let i = 0; i <= lobes; i++) {
        const ang = (i / lobes) * Math.PI * 2;
        const ripple =
          Math.sin(ang * 7 + t * 14) * 34 * Math.sin(expand * Math.PI) +
          Math.cos(ang * 11 - t * 18) * 18 * expand;
        const rr = Math.max(0, r + ripple);
        const px = ox + Math.cos(ang) * rr;
        const py = oy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      const grad = ctx.createRadialGradient(ox, oy, Math.max(10, r * 0.15), ox, oy, Math.max(20, r));
      grad.addColorStop(0, "rgba(10, 8, 14, 0.96)");
      grad.addColorStop(0.75, "rgba(22, 14, 24, 0.94)");
      grad.addColorStop(0.95, "rgba(232, 121, 58, 0.42)");
      grad.addColorStop(1, "rgba(148, 153, 240, 0)");
      ctx.fillStyle = grad;
      ctx.fill();

      // Glossy rim specular lines
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = `rgba(255, 190, 140, ${(1 - t) * 0.45})`;
      ctx.stroke();
      ctx.restore();

      if (t < 1) {
        rafId = requestAnimationFrame(draw);
      } else {
        setActive(false);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  if (!active || typeof document === "undefined") return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9995] pointer-events-none"
      style={{ width: "100vw", height: "100vh" }}
    />,
    document.body
  );
};

/**
 * Interactive WebGL2 symbiote "Venom Button" inspired by @apfertkz/venom-button.
 * Liquid tendrils stretch magnetically toward the mouse within reachRadius and
 * trigger a brief symbiote burst/flood on click. Falls back cleanly without WebGL2.
 */
export const VenomButton: React.FC<VenomButtonProps> = ({
  children,
  symbioteColor = "#120F14",
  accentColor = "#E8793A",
  reachRadius = 110,
  floodOnClick = false,
  size = "md",
  fullWidth = false,
  className = "",
  onClick,
  disabled,
  ...rest
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef(0);
  const pointerRef = useRef<{ x: number; y: number; inside: boolean }>({
    x: 0,
    y: 0,
    inside: false,
  });
  const [webglReady, setWebglReady] = useState(true);
  const reducedMotion = useReducedMotion();

  // Padding around button so tendrils have room to stretch outside button bounds
  const PAD = 42;

  useEffect(() => {
    if (reducedMotion) {
      setWebglReady(false);
      return;
    }

    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) {
      setWebglReady(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      setWebglReady(false);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setWebglReady(false);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      setWebglReady(false);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uCursor = gl.getUniformLocation(prog, "u_cursor");
    const uProximity = gl.getUniformLocation(prog, "u_proximity");
    const uBurst = gl.getUniformLocation(prog, "u_burst");
    const uBtn = gl.getUniformLocation(prog, "u_btn");
    const uAccent = gl.getUniformLocation(prog, "u_accent");
    const uBody = gl.getUniformLocation(prog, "u_body");

    const accentRgb = hexToRgbNorm(accentColor);
    const bodyRgb = hexToRgbNorm(symbioteColor);

    const onWindowMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.inside = true;
    };
    window.addEventListener("pointermove", onWindowMove, { passive: true });

    let smoothProx = 0;
    let smoothCurX = 0;
    let smoothCurY = 0;
    let rafId = 0;
    const t0 = performance.now();

    const render = () => {
      const rect = wrap.getBoundingClientRect();
      const cssW = Math.max(40, rect.width + PAD * 2);
      const cssH = Math.max(28, rect.height + PAD * 2);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const pxW = Math.round(cssW * dpr);
      const pxH = Math.round(cssH * dpr);

      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }

      // Compute proximity from pointer to button bounding box
      let targetProx = 0;
      let targetCx = cssW / 2;
      let targetCy = cssH / 2;

      if (pointerRef.current.inside && !disabled) {
        const lx = pointerRef.current.x - rect.left;
        const ly = pointerRef.current.y - rect.top;
        const clampedX = Math.max(0, Math.min(rect.width, lx));
        const clampedY = Math.max(0, Math.min(rect.height, ly));
        const dist = Math.hypot(lx - clampedX, ly - clampedY);
        if (dist < reachRadius) {
          targetProx = 1 - dist / reachRadius;
          targetCx = lx + PAD;
          targetCy = cssH - (ly + PAD);
        }
      }

      smoothProx += (targetProx - smoothProx) * 0.14;
      smoothCurX += (targetCx - smoothCurX) * 0.22;
      smoothCurY += (targetCy - smoothCurY) * 0.22;

      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - 0.04);
      }

      gl.viewport(0, 0, pxW, pxH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      gl.uniform2f(uRes, cssW, cssH);
      gl.uniform1f(uTime, (performance.now() - t0) / 1000);
      gl.uniform2f(uCursor, smoothCurX, smoothCurY);
      gl.uniform1f(uProximity, smoothProx);
      gl.uniform1f(uBurst, burstRef.current);
      gl.uniform4f(uBtn, cssW / 2, cssH / 2, Math.max(10, rect.width / 2 - 1), Math.max(10, rect.height / 2 - 1));
      gl.uniform3f(uAccent, accentRgb[0], accentRgb[1], accentRgb[2]);
      gl.uniform3f(uBody, bodyRgb[0], bodyRgb[1], bodyRgb[2]);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onWindowMove);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [accentColor, symbioteColor, reachRadius, disabled, reducedMotion]);

  const sizeClass =
    size === "sm"
      ? "px-3 py-2 text-xs rounded-lg"
      : size === "lg"
      ? "py-3.5 px-5 text-xs rounded-xl"
      : "px-4 py-2.5 text-xs rounded-xl";

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    burstRef.current = 1;
    if (floodOnClick && !disabled) {
      triggerVenomFlood({ x: e.clientX, y: e.clientY });
    }
    onClick?.(e);
  };

  return (
    <div
      ref={wrapRef}
      className={`relative inline-flex items-center justify-center overflow-visible ${
        fullWidth ? "w-full" : ""
      }`}
    >
      {webglReady && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: -PAD,
            top: -PAD,
            width: `calc(100% + ${PAD * 2}px)`,
            height: `calc(100% + ${PAD * 2}px)`,
            zIndex: 0,
          }}
        />
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        className={`relative z-10 inline-flex items-center justify-center gap-2 font-bold text-[#FAF5EC] transition-transform duration-150 active:scale-[0.97] disabled:opacity-60 cursor-pointer whitespace-nowrap ${
          fullWidth ? "w-full" : ""
        } ${sizeClass} ${
          webglReady
            ? "bg-transparent"
            : "bg-[#120F14] border border-[#E8793A]/50 shadow-lg hover:bg-[#1B151D]"
        } ${className}`}
        {...rest}
      >
        {children}
      </button>
    </div>
  );
};
