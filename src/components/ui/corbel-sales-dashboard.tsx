"use client";

/**
 * Corbel — стиль дашборда продаж (адаптация для Profit Tracker).
 * Все данные приходят через props; по умолчанию — нули.
 */

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  ArrowUp,
  Bell,
  ChartColumn,
  CircleHelp,
  LayoutGrid,
  Lock,
  Moon,
  MoreHorizontal,
  Package,
  Settings,
  ShoppingCart,
  Sun,
  type LucideIcon,
} from "lucide-react";

export type CorbelPalette = "mono" | "pastel" | "ocean" | "sage";
export type CorbelTheme = "light" | "dark";

export interface CorbelData {
  activeSales: number;
  activeDelta: number;
  revenue: number;
  revenueDelta: number;
  profit: number;
  costs: number;
  margin: number;
  units: number;
  unitsDelta: number;
  conversion: number;
  conversionDelta: number;
  score: number;
  scoreDelta: number;
  note: [string, string];
  monthlyRevenue: number[];
  monthlyPrev: number[];
  unitsTarget: number;
  visitsTotal: number;
  visitsParts: { label: string; value: number }[];
  heatmap: number[][];
}

const ZERO_HEAT = Array.from({ length: 4 }, () => Array.from({ length: 7 }, () => 0));
const ZERO_MONTHS = Array.from({ length: 12 }, () => 0);

export const emptyCorbelData: CorbelData = {
  activeSales: 0, activeDelta: 0,
  revenue: 0, revenueDelta: 0, profit: 0, costs: 0, margin: 0,
  units: 0, unitsDelta: 0,
  conversion: 0, conversionDelta: 0,
  score: 0, scoreDelta: 0,
  note: ["Данных пока нет", "Добавьте товары, чтобы увидеть аналитику прибыли"],
  monthlyRevenue: ZERO_MONTHS,
  monthlyPrev: ZERO_MONTHS,
  unitsTarget: 0,
  visitsTotal: 0,
  visitsParts: [{ label: "Всего", value: 0 }],
  heatmap: ZERO_HEAT,
};

export interface CorbelDashboardProps {
  storeName?: string;
  ownerName?: string;
  palette?: CorbelPalette;
  theme?: CorbelTheme;
  className?: string;
  data?: CorbelData;
  /** Показывать собственную оболочку с навигацией (для отдельного демо). */
  shell?: boolean;
}

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const BACK: [number, number, number, number] = [0.22, 1, 0.36, 1];
const IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

const money = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} ₽`;
const moneyK = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1).replace(".", ",")} тыс ₽` : `${Math.round(n)} ₽`;
const num = (n: number) => Math.round(n).toLocaleString("ru-RU");
const pct = (n: number, d = 0) => `${n.toFixed(d).replace(".", ",")}%`;
const initialsOf = (name: string) => name.replace(/&/g, "").split(/\s+/).filter(Boolean).slice(0, 2)
  .map((w) => w.charAt(0).toUpperCase()).join("");

const MONTHS = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];
const fillY = (v: number, max: number) => (1 - Math.min(1, max > 0 ? v / max : 0)) * 100;

/* ── стили ──────────────────────────────────────────────────────────────── */
export const STYLE = `
.cb{
  --cb-bg:#08090a;--cb-a:#1d1d20;--cb-b:#141416;--cb-c:#18181b;
  --cb-glass:rgba(32,33,36,.55);--cb-glass-2:rgba(28,29,32,.72);--cb-glass-3:rgba(40,41,44,.9);
  --cb-rim:rgba(255,255,255,.12);--cb-float:#141416;--cb-surface:rgba(255,255,255,.04);
  --cb-well:rgba(255,255,255,.055);--cb-line:rgba(255,255,255,.1);--cb-line-2:rgba(255,255,255,.18);
  --cb-shadow:inset 0 1.5px 1.5px rgba(255,255,255,.14),0 20px 40px -16px rgba(0,0,0,.85);
  --cb-shadow-pop:0 24px 60px -18px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.08);
  --cb-text:#f4f4f5;--cb-muted:#a1a1aa;--cb-faint:#71717a;
  --cb-primary:#ffffff;--cb-primary-soft:rgba(255,255,255,.1);--cb-pill:#ffffff;--cb-on-pill:#08090a;
  --cb-sky:#16171a;--cb-mint:#141517;--cb-lemon:#17181a;--cb-coral:#161718;
  --cb-c1:#ffffff;--cb-c2:rgba(255,255,255,.45);--cb-c3:#a1a1aa;--cb-c4:#71717a;--cb-c5:#52525b;
  --cb-hatch:rgba(255,255,255,.16);--cb-hatch-bg:rgba(255,255,255,.03);
  --cb-heat-0:#18181b;--cb-heat-1:#27272a;--cb-heat-2:#3f3f46;--cb-heat-3:#71717a;--cb-heat-4:#ffffff;
  --cb-up:#86efac;--cb-up-soft:rgba(134,239,172,.12);--cb-down:#fca5a5;--cb-down-soft:rgba(252,165,165,.12);
  color-scheme:dark;color:var(--cb-text);background:transparent;
  font-family:'Space Grotesk','Urbanist','Avenir Next',ui-sans-serif,system-ui,sans-serif;
  font-size:14px;font-weight:500;line-height:1.45;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;
}
.cb[data-theme="dark"]{
  --cb-bg:#0c1216;--cb-a:rgba(70,140,200,.24);--cb-b:rgba(46,160,128,.18);--cb-c:rgba(230,120,95,.12);
  --cb-glass:rgba(255,255,255,.05);--cb-glass-2:rgba(255,255,255,.085);--cb-glass-3:#1d272e;--cb-rim:rgba(255,255,255,.075);
  --cb-float:#1a242b;--cb-surface:rgba(255,255,255,.06);
  --cb-well:rgba(255,255,255,.065);--cb-line:rgba(255,255,255,.085);--cb-line-2:rgba(255,255,255,.16);
  --cb-text:#e8eef1;--cb-muted:#a7b3bb;--cb-faint:#8d9aa3;
  --cb-primary:#e8eef1;--cb-primary-soft:rgba(255,255,255,.1);--cb-pill:#e8eef1;--cb-on-pill:#0f171c;
  --cb-sky:#1a242b;--cb-mint:#243038;--cb-lemon:#2a3338;--cb-coral:#332d2d;
  --cb-c1:#e8eef1;--cb-c2:rgba(232,238,241,.5);--cb-c3:#9aa8af;--cb-c4:#7f8d94;--cb-c5:#5e6a70;
  --cb-hatch:rgba(255,255,255,.2);--cb-hatch-bg:rgba(255,255,255,.04);
  --cb-heat-0:#172128;--cb-heat-1:#1d3a50;--cb-heat-2:#27597b;--cb-heat-3:#3e83b4;--cb-heat-4:#a9d2f1;
  --cb-up:#6fd3b0;--cb-up-soft:rgba(111,211,176,.13);--cb-down:#f2937c;--cb-down-soft:rgba(242,147,124,.13);
  color-scheme:dark;
}
.cb[data-palette="pastel"]{--cb-bg:#e6ecef;--cb-a:#bcd9f2;--cb-b:#bfe6d6;--cb-c:#f6cfc7;--cb-primary:#2a6f9a;--cb-c1:#2a6f9a;--cb-c2:#8ec3ea;--cb-c3:#2f9a7e;--cb-sky:#a9d2f1;--cb-mint:#a7e1ca;--cb-lemon:#f1e08f;--cb-coral:#f6b4a3;--cb-hatch:rgba(42,111,154,.22);--cb-heat-4:#2a6f9a}
.cb[data-palette="ocean"]{--cb-bg:#e4ebf0;--cb-a:#b4d3ef;--cb-b:#b6e2e6;--cb-c:#cfe0f3;--cb-primary:#173f5f;--cb-c1:#173f5f;--cb-c2:#9fcbef;--cb-c3:#2f9a8a;--cb-sky:#9fcbef;--cb-mint:#9fdce0;--cb-lemon:#cfe3f5;--cb-coral:#8fc6d6;--cb-hatch:rgba(23,63,95,.2);--cb-heat-4:#173f5f}
.cb[data-palette="sage"]{--cb-bg:#e9ebe4;--cb-a:#cfe3c8;--cb-b:#e6e2c6;--cb-c:#c9e2d6;--cb-primary:#2f6b4f;--cb-c1:#2f6b4f;--cb-c2:#9ccdb2;--cb-c3:#5c9a3e;--cb-sky:#bfe0c4;--cb-mint:#a9dcc6;--cb-lemon:#ece2a8;--cb-coral:#e9c9a7;--cb-hatch:rgba(47,107,79,.22);--cb-heat-4:#2f6b4f}
@layer components{
.cb *,.cb *::before,.cb *::after{box-sizing:border-box}
.cb button{cursor:pointer}
.cb :focus-visible{outline:2px solid var(--cb-text);outline-offset:2px}
.cb-muted{color:var(--cb-muted)}.cb-faint{color:var(--cb-faint)}
.cb-pane{position:relative;min-width:0;border-radius:22px;background:var(--cb-glass);box-shadow:inset 0 0 0 1px var(--cb-rim),var(--cb-shadow)}
.cb-float{background:var(--cb-float);box-shadow:var(--cb-shadow-pop),inset 0 0 0 1px var(--cb-line)}
.cb-well{background:var(--cb-well)}
.cb-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:40px;padding:0 16px;border-radius:999px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);font-weight:600;font-size:13.5px;white-space:nowrap;transition:background-color .2s}
.cb-btn:hover{background:var(--cb-glass-3)}
.cb-btn-ink{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:none}
.cb-input{width:100%;height:40px;padding:0 14px;border:0;border-radius:14px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);color:var(--cb-text);font:inherit;outline:none}
.cb-input:focus{box-shadow:inset 0 0 0 1.5px var(--cb-text)}
.cb-av{display:inline-grid;place-items:center;flex:none;border-radius:50%;font-weight:700;background:var(--cb-primary-soft);color:var(--cb-text)}
.cb-delta{display:inline-flex;align-items:center;gap:2px;height:20px;padding:0 7px 0 5px;border-radius:999px;background:var(--cb-up-soft);color:var(--cb-up);font-size:11px;font-weight:700}
.cb-delta.is-down{background:var(--cb-down-soft);color:var(--cb-down)}
.cb-delta.is-down svg{transform:rotate(180deg)}
.cb-tile{--cb-text:#f4f4f5;--cb-muted:rgba(244,244,245,.76);--cb-faint:rgba(244,244,245,.7);--cb-line:rgba(255,255,255,.12);--cb-line-2:rgba(255,255,255,.2);--cb-up:#86efac;--cb-down:#fca5a5;--cb-c1:#ffffff;--cb-c2:rgba(255,255,255,.32);color:var(--cb-text);border-radius:22px}
.cb-sky{background:var(--cb-sky)}.cb-mint{background:var(--cb-mint)}.cb-lemon{background:var(--cb-lemon)}.cb-coral{background:var(--cb-coral)}
.cb-ocean{--cb-text:#f4f4f5;--cb-muted:rgba(244,244,245,.76);--cb-faint:rgba(244,244,245,.7);--cb-line:rgba(255,255,255,.12);--cb-line-2:rgba(255,255,255,.2);--cb-up:#86efac;--cb-down:#fca5a5;--cb-c1:#ffffff;--cb-c2:rgba(255,255,255,.45);background:linear-gradient(180deg,#202124 0%,#101114 55%,#17181b 100%);color:var(--cb-text);border-radius:22px;box-shadow:inset 0 1.5px 1.5px rgba(255,255,255,.14),0 20px 40px -16px rgba(0,0,0,.85)}
.cb-hatch{background:repeating-linear-gradient(-45deg,var(--cb-hatch) 0 2px,transparent 2px 7px),var(--cb-hatch-bg)}
.cb-lens{background:linear-gradient(180deg,var(--cb-glass-3),var(--cb-text) 65%)}
.cb-tip{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:var(--cb-shadow-pop)}
.cb-mesh i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.9}
.cb-mesh i:nth-child(1){width:62vmax;height:62vmax;left:-18vmax;top:-24vmax;background:radial-gradient(closest-side,var(--cb-a),transparent);animation:cb-drift-a 26s ease-in-out infinite alternate}
.cb-mesh i:nth-child(2){width:70vmax;height:70vmax;right:-24vmax;bottom:-30vmax;background:radial-gradient(closest-side,var(--cb-b),transparent);animation:cb-drift-b 32s ease-in-out infinite alternate}
.cb-mesh i:nth-child(3){width:46vmax;height:46vmax;right:8vmax;top:-16vmax;background:radial-gradient(closest-side,var(--cb-c),transparent);animation:cb-drift-c 22s ease-in-out infinite alternate}
@keyframes cb-drift-a{to{transform:translate3d(8vmax,6vmax,0) scale(1.08)}}
@keyframes cb-drift-b{to{transform:translate3d(-7vmax,-5vmax,0) scale(1.1)}}
@keyframes cb-drift-c{to{transform:translate3d(-6vmax,7vmax,0) scale(.92)}}
.cb-ping::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid currentColor;opacity:0;animation:cb-ping 2.2s ease-out infinite}
@keyframes cb-ping{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(1.5);opacity:0}}
.cb-scroll{scrollbar-width:thin;scrollbar-color:var(--cb-line-2) transparent}
@media (prefers-reduced-motion:reduce){.cb-mesh i,.cb-ping::after{animation:none}}
}
`;

/* ── детали ─────────────────────────────────────────────────────────────── */
function Logo({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M4.5 3.5h15v4.2h-4.6v4.4h-4.4v4.4H6.6v4h-2.1z" fill="currentColor" />
  </svg>;
}

function Count({ value, format, duration = 1.2, delay = 0 }: { value: number; format: (n: number) => string; duration?: number; delay?: number }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, format);
  useEffect(() => {
    if (reduce) { mv.set(value); return; }
    const c = animate(mv, value, { duration, delay, ease: [0.33, 1, 0.68, 1] });
    return () => c.stop();
  }, [value, duration, delay, reduce, mv]);
  return <motion.span>{text}</motion.span>;
}

function Delta({ v, points = false }: { v: number; points?: boolean }) {
  const down = v < 0;
  const txt = points ? `${Math.abs(v).toFixed(1).replace(".", ",")} п.п.` : `${Math.abs(v * 100).toFixed(1).replace(".", ",")}%`;
  return <span className={`cb-delta ${down ? "is-down" : ""}`}><ArrowUp size={12} strokeWidth={2.4} aria-hidden="true" />{txt}</span>;
}

function InfoDot({ text, title }: { text: string; title?: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const pressRef = useRef<{ x: number; y: number } | null>(null);
  const draggedRef = useRef(false);

  // Закрываем по клику вне подсказки и по Escape
  useEffect(() => {
    if (!open) return;
    const onOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onOutside, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    pressRef.current = { x: event.clientX, y: event.clientY };
    draggedRef.current = false;
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!pressRef.current) return;
    if (Math.hypot(event.clientX - pressRef.current.x, event.clientY - pressRef.current.y) > 10) draggedRef.current = true;
  };
  const onPointerUp = () => { pressRef.current = null; };
  const onClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    // Прокрутка пальцем/мышью не должна открывать подсказку
    if (draggedRef.current) return;
    setOpen(v => !v);
  };

  return <span ref={rootRef} className="relative inline-flex align-middle">
    <button type="button"
      onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
      onClick={onClick}
      aria-label={title ? `${title}. ${text}` : text} aria-expanded={open}
      className="cb-faint grid h-[17px] w-[17px] flex-none touch-pan-y place-items-center rounded-full border border-[var(--cb-line-2)] text-[10px] font-bold leading-none transition-colors hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
    >i</button>
    {open && (
      <span role="tooltip" className="cb-float absolute left-1/2 top-[calc(100%+9px)] z-50 w-[250px] max-w-[70vw] -translate-x-1/2 rounded-xl p-3 text-left text-[11.5px] font-normal leading-relaxed">
        {title && <b className="mb-1 block text-[12px] text-[var(--cb-text)]">{title}</b>}
        <span className="cb-muted block">{text}</span>
      </span>
    )}
  </span>;
}


function MiniBars({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  return <span className="flex h-[42px] items-stretch gap-[5px]" aria-hidden="true">
    {values.slice(-3).map((v, i, arr) => <span key={i} className="cb-well relative w-[13px] overflow-hidden rounded-[5px]">
      <motion.span className="absolute inset-0 rounded-[5px]" style={{ background: i === arr.length - 1 ? "var(--cb-primary)" : "var(--cb-c2)" }}
        initial={{ y: "100%" }} animate={{ y: `${fillY(v, max)}%` }} transition={{ duration: 1, ease: EXPO, delay: 0.45 + i * 0.08 }} />
    </span>)}
  </span>;
}

function Spark({ values }: { values: number[] }) {
  const id = useId().replace(/:/g, "");
  const pts = values.slice(-8);
  const safe = pts.length ? pts : [0];
  const lo = Math.min(...safe), hi = Math.max(...safe, lo + 1);
  const xy = safe.map((v, i) => [4 + i * (76 / Math.max(1, safe.length - 1)), 34 - ((v - lo) / (hi - lo)) * 28] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const end = xy[xy.length - 1] ?? [80, 20];
  return <svg viewBox="0 0 84 40" className="h-10 w-[84px] overflow-visible" aria-hidden="true">
    <defs><linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" style={{ stopColor: "var(--cb-c1)", stopOpacity: 0.28 }} />
      <stop offset="1" style={{ stopColor: "var(--cb-c1)", stopOpacity: 0 }} />
    </linearGradient></defs>
    <motion.path d={`${line} L80 40 L4 40 Z`} fill={`url(#${id}g)`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.9 }} />
    <motion.path d={line} fill="none" stroke="var(--cb-c1)" strokeWidth={2.2} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: IN_OUT, delay: 0.45 }} />
    <motion.circle cx={end[0]} cy={end[1]} r={3.2} fill="var(--cb-surface)" stroke="var(--cb-c1)" strokeWidth={2.2} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, ease: BACK, delay: 1.6 }} />
  </svg>;
}

function MiniRing({ share }: { share: number }) {
  return <span className="relative h-[46px] w-[46px]" aria-hidden="true">
    <svg viewBox="0 0 44 44" className="h-full w-full -rotate-90">
      <circle cx="22" cy="22" r="17" fill="none" strokeWidth={5} stroke="var(--cb-well)" />
      <motion.circle cx="22" cy="22" r="17" fill="none" strokeWidth={5} stroke="var(--cb-c3)" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: Math.min(1, share) }} transition={{ duration: 1.4, ease: IN_OUT, delay: 0.45 }} />
    </svg>
    <b className="absolute inset-0 grid place-items-center text-[11px]"><Count value={share * 100} format={(n) => `${Math.round(n)}%`} duration={1.4} delay={0.45} /></b>
  </span>;
}

function Equaliser() {
  const values = [0.2, 0.3, 0.25, 0.4, 0.35, 0.5, 0.45, 0.6, 0.55, 0.7];
  return <span className="flex h-[42px] items-stretch gap-[3px]" aria-hidden="true">
    {values.map((v, i) => <span key={i} className="cb-well relative w-[5px] overflow-hidden rounded-[3px]">
      <motion.span className="absolute inset-0 rounded-[3px]" style={{ background: "var(--cb-c2)" }}
        initial={{ y: "100%" }} animate={{ y: `${fillY(v, 1)}%` }} transition={{ duration: 0.9, ease: EXPO, delay: 0.45 + i * 0.04 }} />
    </span>)}
  </span>;
}

/* ── простая прибыль за месяц ─────────────────────────────────────────── */
function ProfitPanel({ profit, costs, margin }: { profit: number; costs: number; margin: number }) {
  return <div className="flex h-full flex-col justify-center gap-4">
    <div>
      <p className="cb-muted text-[12.5px] font-semibold">Прибыль за месяц</p>
      <p className={`text-[40px] font-extrabold leading-tight ${profit < 0 ? "text-[var(--cb-down)]" : ""}`}>
        <Count value={profit} format={money} duration={1.2} />
      </p>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="cb-well rounded-xl p-3">
        <p className="cb-faint text-[11.5px]">Затраты на закупку и доставку</p>
        <p className="mt-1 text-[18px] font-bold"><Count value={costs} format={money} duration={1.2} /></p>
      </div>
      <div className="cb-well rounded-xl p-3">
        <p className="cb-faint text-[11.5px]">Маржа</p>
        <p className="mt-1 text-[18px] font-bold"><Count value={margin} format={(n) => pct(n, 1)} duration={1.2} /></p>
      </div>
    </div>
  </div>;
}

/* ── график выручки ─────────────────────────────────────────────────────── */
function RevenueChart({ cur, prev }: { cur: number[]; prev: number[] }) {
  const [pinned, setPinned] = useState(11);
  const [shown, setShown] = useState(11);
  const colsRef = useRef<HTMLDivElement>(null);
  const max = Math.max(...cur, ...prev, 1) * 1.04;
  const step = [5, 10, 15, 20, 25, 30, 50].find((s) => s * 4 >= max / 1000) ?? 50;
  const axis = step * 4 * 1000;
  const total = cur.reduce((a, b) => a + b, 0);
  const avg = cur.length ? total / cur.length : 0;
  const v = cur[shown] ?? 0;
  const near = (x: number) => {
    const box = colsRef.current?.getBoundingClientRect();
    if (!box?.width) return shown;
    return Math.max(0, Math.min(11, Math.floor(((x - box.left) / box.width) * 12)));
  };
  const onKey = (i: number) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? 11 : -1;
    if (n < 0 || n > 11) return;
    e.preventDefault();
    setPinned(n); setShown(n);
    colsRef.current?.querySelectorAll<HTMLButtonElement>("button")[n]?.focus();
  };
  return <div className="flex h-full min-h-0 flex-col">
    <header className="mb-3.5 flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1">
      <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">Выручка по месяцам <InfoDot title="Выручка по месяцам" text="Деньги от продаж по месяцам. Наведите на столбец, чтобы посмотреть сумму за месяц." /></h2>
      <span className="cb-faint text-[12.5px] max-sm:order-3 max-sm:w-full">{money(total)} за всё время</span>
    </header>
    <div className="relative min-h-0 flex-1 pb-7">
      <div className="relative h-full min-h-[180px] max-sm:min-h-[230px]">
        <div className="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => <div key={i} className="relative h-0 pl-11 max-sm:pl-[38px]">
            <motion.i className="block origin-left border-t border-dashed border-[var(--cb-line-2)]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, ease: EXPO, delay: 0.55 + i * 0.06 }} />
            <span className="cb-faint absolute left-0 -top-2 w-11 text-right text-[11px]">{moneyK(axis * (1 - i / 4))}</span>
          </div>)}
        </div>
        <div className="pointer-events-none absolute left-11 right-0 z-[2] h-0 border-t-[1.5px] border-dashed border-[var(--cb-c4)] max-sm:left-[38px]"
          style={{ top: `${(1 - avg / axis) * 100}%` }} aria-hidden="true">
          <span className="absolute -top-[21px] right-0 rounded-md bg-[var(--cb-well)] px-[7px] py-px text-[11px] font-semibold">среднее {moneyK(avg)}</span>
        </div>
        <div ref={colsRef} role="group" aria-label="Выручка по месяцам"
          className="absolute inset-y-0 left-11 right-0 grid grid-cols-12 max-sm:left-[38px]"
          onPointerMove={(e) => { if (e.pointerType === "mouse") { const i = near(e.clientX); if (i !== shown) setShown(i); } }}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") setShown(pinned); }}>
          <motion.div className="pointer-events-none absolute inset-y-0 left-0 z-[1] flex justify-center" style={{ width: "calc(100% / 12)" }}
            initial={{ x: "0%", opacity: 0 }} animate={{ x: `${shown * 100}%`, opacity: 1 }} transition={{ x: { duration: 0.55, ease: EXPO }, opacity: { duration: 0.3, delay: 1.4 } }} aria-hidden="true">
            <span className="relative h-full w-[min(30px,66%)] overflow-hidden rounded-full">
              <motion.span className="cb-lens absolute inset-0 rounded-full" initial={{ y: "100%" }} animate={{ y: `${fillY(v, axis)}%` }} transition={{ duration: 0.8, ease: EXPO, delay: 1.5 }} />
            </span>
          </motion.div>
          {MONTHS.map((m, i) => <button key={m} type="button" tabIndex={i === pinned ? 0 : -1}
            aria-label={`${m}: ${money(cur[i] ?? 0)}`} onFocus={() => setShown(i)} onBlur={() => setShown(pinned)} onKeyDown={onKey(i)}
            onClick={() => { setPinned(i); setShown(i); }} className="relative flex h-full justify-center rounded-[10px] focus-visible:outline-offset-[-2px]">
            <span className="relative h-full w-[min(30px,66%)] overflow-hidden rounded-full">
              <motion.span className="cb-hatch absolute inset-0 rounded-full" initial={{ y: "100%" }} animate={{ y: `${fillY(cur[i] ?? 0, axis)}%` }}
                transition={{ duration: 1.1, ease: EXPO, delay: 0.55 + i * 0.045 }} />
            </span>
            <motion.span className={`absolute -bottom-[25px] text-[11px] ${i === shown ? "font-semibold" : "cb-faint"}`}
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 + i * 0.03 }}>{m}</motion.span>
          </button>)}
          <motion.div className="pointer-events-none absolute left-0 top-0 z-[3]" style={{ width: "calc(100% / 12)" }}
            initial={{ x: "0%", y: -10, opacity: 0 }} animate={{ x: `${shown * 100}%`, y: Math.max(-10, (fillY(v, axis) / 100) * 238 - 110), opacity: 1 }}
            transition={{ x: { duration: 0.55, ease: EXPO }, y: { duration: 0.55, ease: EXPO }, opacity: { duration: 0.4, delay: 1.95 } }} aria-hidden="true">
            <div className="cb-tip absolute left-1/2 top-0 min-w-[164px] -translate-x-1/2 rounded-xl px-3 py-2.5 text-xs">
              <p className="mb-[7px] font-semibold">{MONTHS[shown]}</p>
              <dl className="m-0 grid gap-1">
                <div className="flex justify-between gap-[18px]"><dt className="opacity-70">Выручка</dt><dd className="m-0 font-semibold">{money(v)}</dd></div>
                <div className="flex justify-between gap-[18px]"><dt className="opacity-70">Прошлый год</dt><dd className="m-0 font-semibold">{money(prev[shown] ?? 0)}</dd></div>
              </dl>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  </div>;
}

/* ── тепловая карта и донат ─────────────────────────────────────────────── */


/* ── плитки ─────────────────────────────────────────────────────────────── */
function KpiTile({ i, tone, label, tip, value, format, delta, points, children, onMore }: {
  i: number; tone: "sky" | "mint" | "lemon" | "coral"; label: string; tip: string; value: number
  format: (n: number) => string; delta: number; points?: boolean; children?: ReactNode; onMore?: () => void;
}) {
  return <motion.article className={`cb-tile cb-${tone} flex min-h-0 min-w-0 flex-col gap-3 px-5 pb-4 pt-[18px] max-sm:min-h-[156px] max-sm:gap-2.5 max-sm:p-4`}
    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: BACK, delay: 0.27 + i * 0.08 }}
    whileHover={{ y: -3, transition: { duration: 0.45, ease: BACK } }}>
    <h2 className="cb-muted flex items-center gap-1 text-[12.5px] font-semibold max-sm:text-[12px]">{label} <InfoDot title={label} text={tip} /></h2>
    <div className="flex min-h-[60px] flex-1 items-end justify-between gap-3">
      <div className="grid min-w-0 gap-2">
        <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] max-sm:text-[23px]"><Count value={value} format={format} duration={1.3} delay={0.45} /></p>
        {delta !== 0 && <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12.5px]"><Delta v={delta} points={points} /><span className="max-sm:hidden">к прошлому месяцу</span></p>}
      </div>
      <div className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden" aria-hidden="true">{children}</div>
    </div>
    <button type="button" onClick={onMore} className="cb-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--cb-line-2)] pt-2.5 text-left text-[12.5px] font-semibold hover:text-[var(--cb-text)]">
      Подробнее <ArrowRight size={13} />
    </button>
  </motion.article>;
}

/** Содержимое дашборда без собственной оболочки — используется в приложении. */
export function CorbelDashboardContent({ data, className = "" }: { data?: CorbelData; className?: string }) {
  const d = data ?? emptyCorbelData;
  const [scope, setScope] = useState<"all" | "online" | "store">("all");
  const [detail, setDetail] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const revenue = scope === "all" ? d.revenue : 0;
  void scope; void setScope;
  useEffect(() => {
    if (detail && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [detail]);
  return <div className={`cb flex h-full min-h-0 flex-col gap-4 max-xl:h-auto max-xl:gap-5 ${className}`}>
    <style>{STYLE}</style>
    <div className="@container grid min-h-0 flex-1 grid-cols-12 grid-rows-[minmax(150px,0.85fr)_minmax(240px,1.6fr)] gap-4 max-xl:flex-none max-xl:grid-rows-none max-xl:gap-5 max-sm:gap-3">
      <section aria-label="Ключевые показатели" className="col-span-12 grid grid-cols-2 gap-4 max-sm:gap-2.5 @[760px]:grid-cols-4">
        <KpiTile onMore={() => setDetail("Выручка за месяц")} i={0} tone="mint" label="Выручка за месяц" tip="Все деньги, которые вы получили за продажи за месяц. Затраты ещё не вычтены." value={revenue} format={money} delta={d.revenueDelta}>
          <MiniBars values={d.monthlyRevenue} />
        </KpiTile>
        <KpiTile onMore={() => setDetail("Прибыль")} i={1} tone="mint" label="Прибыль" tip="Выручка минус закупка товаров и доставка. Это то, что остаётся вам." value={d.profit} format={money} delta={0}>
          <Spark values={d.monthlyRevenue} />
        </KpiTile>
        <KpiTile onMore={() => setDetail("Затраты")} i={2} tone="mint" label="Затраты" tip="Сколько ушло на закупку и доставку товаров за месяц." value={d.costs} format={money} delta={0}>
          <MiniRing share={revenue > 0 ? Math.min(1, d.costs / revenue) : 0} />
        </KpiTile>
        <KpiTile onMore={() => setDetail("Маржа")} i={3} tone="mint" label="Маржа" tip="Сколько процентов от выручки остаётся прибылью. Чем выше, тем лучше." value={d.margin} format={(n) => pct(n, 1)} delta={0} points>
          <Equaliser />
        </KpiTile>
      </section>
      <motion.section aria-label="Сколько вы заработали" className="cb-ocean col-span-12 flex min-h-0 flex-col gap-2 p-4 max-xl:min-h-[310px] max-sm:p-5 @[1100px]:col-span-4"
        initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EXPO, delay: 0.18 }}>
        <header className="mb-3.5 flex min-h-8 items-center"><h2 className="flex items-center gap-1.5 text-[15px] font-semibold">Сколько вы заработали <InfoDot title="Сколько вы заработали" text="Прибыль за месяц = выручка минус закупка и доставка. Маржа показывает, какая часть выручки остаётся вам." /></h2></header>
        <ProfitPanel profit={d.profit} costs={d.costs} margin={d.margin} />
      </motion.section>
      <motion.section aria-label="Выручка" className="cb-pane col-span-12 flex min-h-0 flex-col p-5 max-sm:p-4 @[1100px]:col-span-8"
        initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EXPO, delay: 0.25 }}>
        <RevenueChart cur={d.monthlyRevenue} prev={d.monthlyPrev} />
      </motion.section>

      <AnimatePresence>
        {detail && (
          <motion.section
            ref={detailRef}
            key={detail}
            aria-label={`Подробное: ${detail}`}
            className="cb-pane col-span-12 p-5 max-sm:p-4"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: BACK }}
          >
            <header className="mb-4 flex items-center gap-3">
              <h2 className="text-[16px] font-bold">Подробное · {detail}</h2>
              <button type="button" onClick={() => setDetail(null)} className="cb-faint ml-auto grid h-8 w-8 place-items-center rounded-full hover:bg-[var(--cb-well)]" aria-label="Закрыть">✕</button>
            </header>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { k: "Текущее значение", v: detail === "Маржа" ? pct(d.margin, 1) : detail === "Прибыль" ? money(d.profit) : detail === "Затраты" ? money(d.costs) : money(revenue) },
                { k: "Изменение", v: detail === "Маржа" || detail === "Прибыль" || detail === "Затраты" ? "—" : pct(d.revenueDelta, 1) },
                { k: "За месяцев", v: String(d.monthlyRevenue.length) },
                { k: "Источник", v: "Данные приложения" },
              ].map(x => (
                <div key={x.k} className="cb-well rounded-[14px] p-3.5">
                  <p className="cb-faint text-[11.5px]">{x.k}</p>
                  <p className="mt-1 text-[18px] font-bold">{x.v}</p>
                </div>
              ))}
            </div>
            <p className="cb-faint mt-4 text-[12.5px]">{detail === "Прибыль" ? "Выручка минус закупка и доставка — то, что остаётся вам." : detail === "Затраты" ? "Деньги, потраченные на закупку товаров и доставку." : detail === "Маржа" ? "Какая часть выручки остаётся прибылью." : "Все деньги, полученные за продажи товаров за месяц."}</p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  </div>;
}

/** Полная оболочка Corbel (для отдельного демо). */
const NAV: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Дашборд", icon: LayoutGrid },
  { id: "orders", label: "Заказы", icon: ShoppingCart },
  { id: "products", label: "Товары", icon: Package },
];

export default function CorbelDashboard(props: CorbelDashboardProps) {
  const { storeName = "Profit Tracker", ownerName = "Продавец", palette = "mono", theme = "light", className = "", data, shell = true } = props;
  const [view, setView] = useState("dashboard");
  const [live, setLive] = useState(0);
  const [themeState, setThemeState] = useState<CorbelTheme>(theme);
  useEffect(() => { setThemeState(theme); }, [theme]);
  useEffect(() => {
    let seed = 172;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const t = window.setInterval(() => setLive((n) => Math.max(0, Math.min(1490, n + Math.round((rand() - 0.46) * 42)))), 2600);
    return () => window.clearInterval(t);
  }, []);
  const dock: { id: string; label: string; icon: LucideIcon; onClick: () => void }[] = [
    { id: "settings", label: "Настройки", icon: Settings, onClick: () => setView("settings") },
    { id: "analytics", label: "Аналитика", icon: ChartColumn, onClick: () => setView("analytics") },
    { id: "help", label: "Помощь", icon: CircleHelp, onClick: () => setView("help") },
    { id: "more", label: "Ещё", icon: MoreHorizontal, onClick: () => setView("more") },
    { id: "bell", label: "Уведомления", icon: Bell, onClick: () => setView("notifications") },
    { id: "theme", label: "Сменить тему", icon: themeState === "dark" ? Sun : Moon, onClick: () => setThemeState(themeState === "dark" ? "light" : "dark") },
  ];
  const content = useMemo(() => <CorbelDashboardContent data={data} />, [data]);
  if (!shell) return <div className={`cb ${className}`} data-theme={themeState} data-palette={palette}><style>{STYLE}</style>{content}</div>;
  return <MotionConfig reducedMotion="user">
    <div className={`cb relative isolate min-h-screen w-full ${className}`} data-theme={themeState} data-palette={palette}>
      <style>{STYLE}</style>
      <div className="cb-mesh pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true"><i /><i /><i /></div>
      <div className="mx-auto flex w-full max-w-[100rem] flex-col">
        <header className="flex flex-wrap items-center gap-3 px-4 pb-3 pt-4 sm:px-6">
          <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"><Logo className="h-5 w-5" /></span>
          <b className="text-[17px]">{storeName}</b>
          <nav className="mx-auto flex gap-1 rounded-full bg-[var(--cb-glass)] p-1">
            {NAV.map((n) => <button key={n.id} type="button" onClick={() => setView(n.id)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold ${view === n.id ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]" : "cb-muted"}`}>
              <n.icon size={15} />{n.label}
            </button>)}
          </nav>
          <span className="cb-av grid h-9 w-9 place-items-center text-[12px]" title={ownerName}>{initialsOf(ownerName) || "П"}</span>
          <span className="inline-flex h-[34px] items-center gap-2 rounded-full bg-[var(--cb-mint)] px-3 text-[13px] font-semibold">
            <span className="cb-ping relative h-[7px] w-[7px] rounded-full bg-current" />{num(live)} сейчас онлайн
          </span>
        </header>
        <main className="flex-1 px-4 pb-24 sm:px-6">
          <h1 className="mb-5 text-[30px] font-semibold tracking-tight">{NAV.find((n) => n.id === view)?.label ?? "Дашборд"}</h1>
          {view === "dashboard" ? content : <div className="cb-pane grid min-h-[320px] place-items-center p-8 text-center">
            <div className="grid gap-2"><Lock size={22} className="mx-auto cb-muted" /><p className="font-semibold">Доступно в полной версии</p></div>
          </div>}
        </main>
      </div>
      <div className="fixed bottom-3 left-3 z-40 flex flex-col gap-1 rounded-full bg-[var(--cb-pill)] p-2 text-[var(--cb-on-pill)] max-lg:flex-row">
        {dock.map((b) => <button key={b.id} type="button" onClick={b.onClick} aria-label={b.label} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/15"><b.icon size={18} /></button>)}
      </div>
    </div>
  </MotionConfig>;
}
