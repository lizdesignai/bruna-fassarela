"use client";

import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_pointer;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = vec2(uv.x * aspect, uv.y);

    vec2 drift = (u_pointer - 0.5) * 0.14;
    float t = u_time * 0.065;

    // Domain-warped organic silk dunes (Slide 5)
    vec2 q = vec2(
      fbm(p * 1.35 + vec2(t * 0.7, -t * 0.4) + drift),
      fbm(p * 1.35 + vec2(4.2, 1.7) - vec2(t * 0.45, t * 0.35))
    );
    float silk = fbm(p * 1.65 + 1.45 * q + vec2(t * 0.25, 0.0));

    // Official palette normalized
    vec3 deepEspresso = vec3(0.137, 0.082, 0.059); // #23150F
    vec3 espresso     = vec3(0.204, 0.129, 0.094); // #342118
    vec3 cocoa        = vec3(0.337, 0.200, 0.122); // #56331F
    vec3 bronze       = vec3(0.537, 0.376, 0.302); // #89604D
    vec3 sand         = vec3(0.910, 0.847, 0.784); // #E8D8C8

    vec3 col = mix(deepEspresso, espresso, smoothstep(0.18, 0.62, silk));
    col = mix(col, cocoa, smoothstep(0.52, 0.92, silk) * 0.78);

    // Architectural diagonal sunlight shafts (Slide 23)
    float diag = (uv.x * 0.85 + (1.0 - uv.y) * 0.65) + (u_pointer.x - 0.5) * 0.08;
    float shaft1 = exp(-pow((diag - 0.52 + sin(t * 1.4) * 0.04) * 5.2, 2.0));
    float shaft2 = exp(-pow((diag - 0.96 + cos(t * 1.1) * 0.03) * 6.5, 2.0));
    float lightMask = (shaft1 * 0.24 + shaft2 * 0.14) * (0.65 + 0.35 * silk);

    col += mix(bronze, sand, 0.38) * lightMask;

    // Gentle vignette for editorial framing
    float vignette = smoothstep(1.25, 0.25, length(uv - vec2(0.5, 0.45)));
    col *= mix(0.68, 1.0, vignette);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function AtmosphericShader({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) {
      setFallbackMode(true);
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      setFallbackMode(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setFallbackMode(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setFallbackMode(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallbackMode(true);
      return;
    }

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, "u_resolution");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const ptrLoc = gl.getUniformLocation(program, "u_pointer");

    let pointerX = 0.5;
    let pointerY = 0.5;
    let targetX = 0.5;
    let targetY = 0.5;
    let isVisible = true;
    let rafId = 0;
    const startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      targetX = ev.clientX / Math.max(window.innerWidth, 1);
      targetY = 1.0 - ev.clientY / Math.max(window.innerHeight, 1);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible) return;

      resize();
      pointerX += (targetX - pointerX) * 0.04;
      pointerY += (targetY - pointerY) * 0.04;

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (now - startTime) * 0.001);
      gl.uniform2f(ptrLoc, pointerX, pointerY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none ${className}`}
        style={{
          background:
            "radial-gradient(110% 80% at 15% 15%, rgba(137,96,77,0.22) 0%, transparent 55%), linear-gradient(132deg, #23150f 0%, #342118 46%, #56331f 85%, #23150f 100%)",
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
