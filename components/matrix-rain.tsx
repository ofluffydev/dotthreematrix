"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const isPausedRef = useRef(false);
  const isHiddenRef = useRef(false);

  useEffect(() => {
    isPausedRef.current = isPaused;
    isHiddenRef.current = isHidden;
  }, [isPaused, isHidden]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "h") {
        setIsHidden((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const fontSize = 16;
    const columns = Math.floor(canvas.width / fontSize);

    const drops: number[] = Array(columns)
      .fill(0)
      .map(() => Math.random() * -20);
    const speeds: number[] = Array(columns)
      .fill(0)
      .map(() => Math.random() * 0.4 + 0.3);
    const brightness: number[] = Array(columns)
      .fill(0)
      .map(() => Math.random());

    const draw = () => {
      if (isPausedRef.current) return;

      ctx.fillStyle = "rgba(0, 0, 0, 0.04)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `bold ${fontSize}px monospace`;
      ctx.textAlign = "center";

      for (let i = 0; i < columns; i++) {
        const x = i * fontSize + fontSize / 2;
        const y = drops[i] * fontSize;

        const isSpecial = Math.random() < 0.05;
        const char = isSpecial ? ":3" : Math.random() < 0.5 ? "0" : "1";

        if (isSpecial) {
          ctx.fillStyle = "#ff66cc";
          ctx.shadowColor = "#ff99dd";
          ctx.shadowBlur = 30;
        } else {
          const b = brightness[i];
          if (b > 0.7) {
            ctx.fillStyle = "#ffffff";
            ctx.shadowColor = "#d946ef";
            ctx.shadowBlur = 20;
          } else if (b > 0.4) {
            ctx.fillStyle = "#d946ef";
            ctx.shadowColor = "#d946ef";
            ctx.shadowBlur = 12;
          } else {
            ctx.fillStyle = "#a855f7";
            ctx.shadowColor = "#a855f7";
            ctx.shadowBlur = 8;
          }
        }

        ctx.fillText(char, x, y);
        ctx.shadowBlur = 0;

        const trailLength = 20;
        for (let j = 1; j < trailLength; j++) {
          if (y - j * fontSize > 0 && Math.random() > 0.6) {
            const trailChar = Math.random() < 0.5 ? "0" : "1";
            const alpha = 1 - j / trailLength;
            ctx.fillStyle = `hsla(280, 70%, ${45 - j}%, ${alpha * 0.4})`;
            ctx.fillText(trailChar, x, y - j * fontSize);
          }
        }

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
          brightness[i] = Math.random();
        }

        drops[i] += speeds[i];
      }
    };

    const interval = setInterval(draw, 33);

    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      <canvas ref={canvasRef} className="absolute inset-0" />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `repeating-linear-gradient(
            0deg,
            rgba(0, 0, 0, 0.15) 0px,
            rgba(0, 0, 0, 0.15) 1px,
            transparent 1px,
            transparent 2px
          )`,
        }}
      />

      <div
        className="pointer-events-none absolute inset-0 animate-scanline"
        style={{
          background: `linear-gradient(
            to bottom,
            transparent 0%,
            rgba(147, 51, 234, 0.03) 50%,
            transparent 100%
          )`,
          height: "100px",
          animationPlayState: isPaused ? "paused" : "running",
        }}
      />

      <div
        className="pointer-events-none absolute inset-0 bg-purple-500/2"
        style={{
          animation: isPaused ? "none" : "flicker 0.15s infinite",
        }}
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(
            ellipse at center,
            transparent 0%,
            transparent 50%,
            rgba(0, 0, 0, 0.5) 100%
          )`,
        }}
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: `inset 0 0 100px rgba(147, 51, 234, 0.1), 
                      inset 0 0 200px rgba(0, 0, 0, 0.3)`,
        }}
      />

      <div
        className="pointer-events-none absolute inset-0 mix-blend-screen opacity-30"
        style={{
          background: `
            linear-gradient(90deg, rgba(255,0,128,0.1) 0%, transparent 5%, transparent 95%, rgba(0,255,255,0.1) 100%)
          `,
        }}
      />

      {!isHidden && (
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="absolute bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-purple-500/30 bg-black/50 text-purple-400 backdrop-blur-sm transition-all hover:border-purple-400/50 hover:bg-black/70 hover:text-purple-300"
          aria-label={isPaused ? "Play animation" : "Pause animation"}
        >
          {isPaused ? (
            <Play className="h-5 w-5" />
          ) : (
            <Pause className="h-5 w-5" />
          )}
        </button>
      )}
    </div>
  );
}
