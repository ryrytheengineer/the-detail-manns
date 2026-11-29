"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

/**
 * The 50/50, live. A WebGL shader draws one panel of black paint under a
 * single light. Left of the line the paint is swirled and hazy; right of it
 * the paint is corrected: deep, with a clean reflection. Drag the line.
 *
 * It is an illustration, not a photograph, and the caption says so.
 *
 * Kind to phones: nothing animates on its own. The panel is redrawn only
 * when the line moves, the pointer moves, the page scrolls while the panel
 * is on screen, or the size changes. Pixel density is capped at 2.
 */

const VERT = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_split;
uniform vec2 u_light;
uniform float u_px;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  uv.y = 1.0 - uv.y;
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 L = vec2(u_light.x * aspect, u_light.y);
  vec2 q = p - L;
  float r = length(q);

  // Black paint over a gently curved panel, with a strip of sky in it.
  vec3 base = mix(vec3(0.016, 0.018, 0.022), vec3(0.045, 0.05, 0.06), smoothstep(1.0, 0.0, uv.y) * 0.7);
  float sky = smoothstep(0.02, 0.22, uv.y) * smoothstep(0.5, 0.26, uv.y);
  vec3 skyCol = vec3(0.5, 0.56, 0.66);

  // ── Corrected: the light is a hard point with a tight glow, and the
  //    strip light above it has a crisp edge.
  float coreC = smoothstep(0.022, 0.0, r) * 1.7 + exp(-r * r * 160.0) * 0.45 + exp(-r * 7.0) * 0.05;
  float tube = smoothstep(0.004, 0.0, abs(uv.y - (u_light.y - 0.17)) - 0.012);
  tube *= smoothstep(0.62, 0.18, abs(uv.x - u_light.x));
  vec3 colC = base + skyCol * sky * 0.2 + vec3(1.0, 0.99, 0.97) * coreC + vec3(0.85, 0.92, 1.0) * tube * 0.55;

  // ── Swirled: fine circular scratches catch the light in rings around
  //    it, the highlight smears, and a grey haze sits over everything.
  // direction from the light as a point on a circle, so the pattern has no seam
  vec2 dir = q / max(r, 0.0001);
  float rings = 0.0;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float freq = 150.0 + fi * 95.0;
    // each family of scratches is a set of true circles around the light,
    // only slightly uneven, and only present along some arcs
    float wob = noise(dir * 2.2 + vec2(fi * 9.0, r * 6.0 + fi * 2.0));
    float line = pow(abs(sin(r * freq + wob * 1.6 + fi * 1.7)), 34.0);
    float arc = smoothstep(0.42, 0.7, noise(dir * (2.0 + fi * 0.9) + vec2(fi * 5.3, r * 9.0 + fi * 4.0)));
    rings += line * arc;
  }
  float nearLight = exp(-r * 2.1) * smoothstep(0.02, 0.09, r);
  float swirl = rings * nearLight * 0.62;
  float smear = exp(-r * r * 46.0) * 0.5;
  float haze = exp(-r * r * 3.0) * 0.13 + 0.028;
  float tubeS = smoothstep(0.05, 0.0, abs(uv.y - (u_light.y - 0.17)) - 0.012) * smoothstep(0.62, 0.18, abs(uv.x - u_light.x));
  vec3 colS = base * 1.5 + skyCol * sky * 0.11 + vec3(1.0, 0.98, 0.94) * (smear + swirl)
            + vec3(0.62, 0.64, 0.68) * haze + vec3(0.8, 0.86, 0.95) * tubeS * 0.16;

  float side = smoothstep(-u_px, u_px, uv.x - u_split);
  vec3 col = mix(colS, colC, side);

  // The line itself, in the van's amber.
  float ln = smoothstep(u_px * 2.2, u_px * 0.6, abs(uv.x - u_split));
  col = mix(col, vec3(0.941, 0.639, 0.122), ln);

  col += (hash(gl_FragCoord.xy) - 0.5) * 0.014;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function PaintLab() {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<() => void>(() => {});
  const state = useRef({ split: 0.5, lx: 0.5, ly: 0.34 });
  const [split, setSplit] = useState(50);
  const [supported, setSupported] = useState(true);
  const id = useId();

  useEffect(() => {
    const el = canvas.current;
    const box = frame.current;
    if (!el || !box) return;
    const gl = el.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) {
      setSupported(false);
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setSupported(false);
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uSplit = gl.getUniformLocation(prog, "u_split");
    const uLight = gl.getUniformLocation(prog, "u_light");
    const uPx = gl.getUniformLocation(prog, "u_px");

    let queued = 0;
    const render = () => {
      queued = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(box.clientWidth * dpr);
      const h = Math.round(box.clientHeight * dpr);
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uSplit, state.current.split);
      gl.uniform2f(uLight, state.current.lx, state.current.ly);
      gl.uniform1f(uPx, 1 / w);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    draw.current = () => {
      if (!queued) queued = requestAnimationFrame(render);
    };
    draw.current();

    // The reflection shifts a little as the panel moves up the screen, the
    // way a real one does when you walk past a car. No free-running loop.
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { threshold: 0 });
    io.observe(box);
    const onScroll = () => {
      if (!onScreen) return;
      const r = box.getBoundingClientRect();
      const t = (r.top + r.height / 2) / window.innerHeight; // 0 top of screen … 1 bottom
      state.current.ly = 0.28 + Math.min(1, Math.max(0, t)) * 0.14;
      draw.current();
    };
    const ro = new ResizeObserver(() => draw.current());
    ro.observe(box);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      cancelAnimationFrame(queued);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function move(e: React.PointerEvent<HTMLDivElement>, dragging: boolean) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    if (dragging) {
      state.current.split = x;
      setSplit(Math.round(x * 100));
    } else if (e.pointerType === "mouse") {
      // With a mouse, the light follows the cursor.
      state.current.lx = 0.3 + x * 0.4;
    }
    draw.current();
  }

  return (
    <figure>
      <div
        ref={frame}
        className="relative aspect-[4/5] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden bg-[#0a0b0d] sm:aspect-[16/9] lg:aspect-[21/9]"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e, true);
        }}
        onPointerMove={(e) => move(e, e.currentTarget.hasPointerCapture(e.pointerId))}
      >
        {supported ? (
          <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,#3a3d42_0%,#0d0e10_45%)]" />
        )}

        <span className="label pointer-events-none absolute left-4 top-4 bg-ink/80 px-2.5 py-1 text-paper">
          Swirled
        </span>
        <span className="label pointer-events-none absolute right-4 top-4 bg-amber px-2.5 py-1 font-medium text-ink">
          Corrected
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-amber text-ink"
          style={{ left: `${split}%` }}
        >
          <MoveHorizontal size={18} strokeWidth={1.75} />
        </span>

        <label htmlFor={id} className="sr-only">
          Move the line between swirled and corrected paint
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => {
            const v = Number(e.target.value);
            state.current.split = v / 100;
            setSplit(v);
            draw.current();
          }}
          className="absolute bottom-0 left-0 h-3 w-full opacity-0 focus-visible:opacity-100"
        />
      </div>
      <figcaption className="label mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-silver">
        <span>Drag the line across the paint</span>
        <span>An illustration, drawn live. Not a photograph.</span>
      </figcaption>
    </figure>
  );
}
