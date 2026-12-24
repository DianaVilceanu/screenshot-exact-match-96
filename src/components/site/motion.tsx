import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Headline whose words rise out of a mask one after another. */
export function Words({ text, className, start = 0, step = 80 }: { text: string; className?: string; start?: number; step?: number }) {
  const words = text.split(/(\s+)/);
  let i = 0;
  return (
    <>
      {words.map((w, k) =>
        /^\s+$/.test(w) ? (
          " "
        ) : w ? (
          <span key={k} className="word-mask" aria-hidden>
            <span className={cn("word-rise", className)} style={{ animationDelay: `${start + i++ * step}ms` }}>
              {w}
            </span>
          </span>
        ) : null,
      )}
    </>
  );
}

/** Pointer parallax and a soft spotlight for the hero. Children opt in with data-depth. */
export function HeroStage({ children, className, "data-theme": theme }: { children: ReactNode; className?: string; "data-theme"?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]"));
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      raf = 0;
    const loop = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      for (const l of layers) {
        const d = Number(l.dataset["depth"]);
        l.style.transform = `translate3d(${x * d * -1}px, ${y * d * -1}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const leave = () => {
      tx = 0;
      ty = 0;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <section ref={ref} className={className} data-theme={theme}>
      {children}
    </section>
  );
}

/** Slim progress bar at the top and a velocity skew on the brand marquee. */
export function ScrollEffects() {
  useEffect(() => {
    if (reduced()) return;
    const bar = document.getElementById("scroll-progress");
    let last = window.scrollY,
      skew = 0,
      raf = 0;
    const tick = () => {
      const y = window.scrollY;
      const v = y - last;
      last = y;
      skew += (Math.max(-9, Math.min(9, v * 0.35)) - skew) * 0.12;
      document.documentElement.style.setProperty("--skew", `${skew.toFixed(2)}deg`);
      if (bar) {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.style.removeProperty("--skew");
    };
  }, []);
  return <div id="scroll-progress" aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-coral" />;
}
