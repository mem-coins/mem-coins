import { useEffect, useRef, useState, type ReactNode } from "react";
import { TICKER } from "../lib/data";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------- scroll reveal ---------- */

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setInView(true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ---------- ticker tape ---------- */

export function TickerTape({ dark = true }: { dark?: boolean }) {
  const cells = (key: string) => (
    <div key={key} className="flex items-center" aria-hidden={key === "b"}>
      {TICKER.map((t, i) => (
        <span key={`${key}-${i}`} className="ticker-cell">
          <span className={dark ? "text-fog" : "text-night-700"}>{t.sym}</span>
          <span className={dark ? "text-snow" : "text-night-900"}>${t.price}</span>
          <span className={t.up ? "text-lime" : "text-loss"}>
            {t.up ? "▲" : "▼"} {t.chg.toFixed(1)}%
          </span>
          <span className="text-fog-dim px-1">◆</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={`overflow-hidden border-y ${
        dark ? "bg-night-950 border-line-soft" : "bg-lime border-night-900/20"
      }`}
    >
      <div className="marquee-track flex w-max py-2">
        {cells("a")}
        {cells("b")}
      </div>
    </div>
  );
}

/* ---------- count up ---------- */

interface CountUpProps {
  to: number;
  duration?: number;
  className?: string;
  suffix?: string;
}

export function CountUp({ to, duration = 1400, className = "", suffix = "" }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setVal(to);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !started.current) {
            started.current = true;
            const t0 = performance.now();
            const tick = (t: number) => {
              const p = Math.min(1, (t - t0) / duration);
              const eased = 1 - Math.pow(1 - p, 3);
              setVal(Math.round(to * eased));
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
            io.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to, duration]);

  return (
    <span ref={ref} className={className}>
      {val.toLocaleString("ru-RU")}
      {suffix}
    </span>
  );
}

/* ---------- scramble decode ---------- */

const GLYPHS = "▓▒░#$%&@ΞΔ01₽*+=";

export function Scramble({ text, className = "" }: { text: string; className?: string }) {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setOut(text);
      return;
    }
    let frame = 0;
    const total = 26;
    const id = window.setInterval(() => {
      frame++;
      const revealed = Math.floor((frame / total) * text.length);
      let s = "";
      for (let i = 0; i < text.length; i++) {
        if (i < revealed || text[i] === " ") s += text[i];
        else s += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setOut(s);
      if (frame >= total) {
        setOut(text);
        window.clearInterval(id);
      }
    }, 42);
    return () => window.clearInterval(id);
  }, [text]);

  return <span className={className}>{out}</span>;
}

/* ---------- section heading ---------- */

interface SectionHeadProps {
  kicker: string;
  title: ReactNode;
  desc?: ReactNode;
  align?: "left" | "center";
}

export function SectionHead({ kicker, title, desc, align = "left" }: SectionHeadProps) {
  return (
    <Reveal className={align === "center" ? "text-center mx-auto max-w-3xl" : "max-w-3xl"}>
      <div
        className={`flex items-center gap-3 mb-5 ${align === "center" ? "justify-center" : ""}`}
      >
        <span className="h-px w-10 bg-lime/60" />
        <span className="font-display text-[0.68rem] tracking-[0.28em] text-lime uppercase">
          {kicker}
        </span>
      </div>
      <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.08] tracking-tight">
        {title}
      </h2>
      {desc && <p className="mt-5 text-fog text-lg leading-relaxed">{desc}</p>}
    </Reveal>
  );
}
