import { useEffect, useMemo, useRef, useState } from "react";
import { Gift, Heart, Minus, Plus, RotateCcw, Search, Sparkles, Trash2, TreePine, X } from "lucide-react";
import bgUrl from "container:///mnt/data/src/assets/00ba96ca59a695a0-image_301edd435a59.webp";

type WishColor = "red" | "gold" | "blue" | "pink" | "purple" | "silver";
type Wish = { id: string; name: string; wish: string; color: WishColor; toy?: string; likes: number; created_at?: string };

const COLORS: Record<WishColor, { label: string; bg: string; dot: string }> = {
  red:    { label: "Red",    bg: "radial-gradient(circle at 32% 28%, #ffb3ba, #e63950 45%, #8f1226)", dot: "#e63950" },
  gold:   { label: "Gold",   bg: "radial-gradient(circle at 32% 28%, #fff3b0, #f5b921 48%, #9a6a00)", dot: "#f5b921" },
  blue:   { label: "Blue",   bg: "radial-gradient(circle at 32% 28%, #bde0ff, #2f7fe0 48%, #123f7a)", dot: "#2f7fe0" },
  pink:   { label: "Pink",   bg: "radial-gradient(circle at 32% 28%, #ffe0f0, #ff6fb5 48%, #a81e63)", dot: "#ff6fb5" },
  purple: { label: "Purple", bg: "radial-gradient(circle at 32% 28%, #e6ccff, #8b4fe8 48%, #47157f)", dot: "#8b4fe8" },
  silver: { label: "Silver", bg: "radial-gradient(circle at 32% 28%, #ffffff, #c9d4e0 48%, #71808f)", dot: "#c9d4e0" },
};
const COLOR_KEYS = Object.keys(COLORS) as WishColor[];

const TOYS = [
  { id: "bunny", emoji: "🐰", label: "Bunny" },
  { id: "owl", emoji: "🦉", label: "Owl" },
  { id: "shark", emoji: "🦈", label: "Shark" },
  { id: "penguin", emoji: "🐧", label: "Penguin" },
  { id: "seal", emoji: "🦭", label: "Seal" },
  { id: "snake", emoji: "🐍", label: "Snake" },
  { id: "horse", emoji: "🐴", label: "Horse" },
  { id: "reindeer", emoji: "🦌", label: "Reindeer" },
  { id: "snowman", emoji: "⛄", label: "Snowman" },
  { id: "bauble", emoji: "🔴", label: "Bauble" },
];
const toyEmoji = (id?: string) => TOYS.find(t => t.id === id)?.emoji;

const SLOTS: [number, number][] = [
  [50,15],[41,21],[59,21],[50,25],[35,28],[65,28],[44,32],[57,33],
  [30,36],[70,36],[39,40],[61,40],[50,43],[25,45],[75,45],[34,49],
  [66,49],[44,52],[57,53],[20,55],[80,55],[30,59],[70,59],[40,62],
  [60,62],[50,65],[24,67],[76,67],[34,71],[66,71],[44,74],[57,74],
  [17,71],[83,71],[28,78],[72,78],[39,81],[61,81],[50,83],[32,85],
];

async function api(action: string, args: Record<string, unknown>) {
  const res = await fetch("actions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, args }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || "Something went wrong. Try again!");
  return json.data;
}

function ToyFace({ wish, big = false }: { wish: Wish; big?: boolean }) {
  const emoji = toyEmoji(wish.toy);
  if (!emoji || wish.toy === "bauble") {
    return (
      <span className={`block rounded-full border border-white/50 ${big ? "h-24 w-24" : "h-10 w-10 sm:h-12 sm:w-12"}`}
        style={{ background: COLORS[wish.color].bg, boxShadow: `0 0 ${big ? 30 : 16}px ${COLORS[wish.color].dot}, 0 8px 16px rgba(0,0,0,.45)` }} />
    );
  }
  return (
    <span aria-hidden="true" className={`toy-glow block leading-none ${big ? "text-[5.5rem]" : "text-[2.35rem] sm:text-[2.9rem]"}`}>{emoji}</span>
  );
}

function TreeSvg() {
  const lights: [number, number, string][] = [];
  const palette = ["#ffd34d", "#ffb35c", "#ff5a6e", "#ffe9a8", "#ffd34d", "#ff9f6e"];
  let seed = 11;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 110; i++) {
    const y = 66 + rand() * 410;
    const half = 16 + ((y - 56) / 440) * 172;
    lights.push([250 + (rand() * 2 - 1) * half, y, palette[i % palette.length]]);
  }
  const branch = (cx: number, y: number, w: number, h: number, fill: string) => (
    <path d={`M ${cx} ${y} L ${cx + w} ${y + h} Q ${cx + w * 0.78} ${y + h * 0.74} ${cx + w * 0.58} ${y + h * 0.96}
      Q ${cx + w * 0.4} ${y + h * 0.78} ${cx + w * 0.22} ${y + h * 0.98}
      Q ${cx + w * 0.1} ${y + h * 0.82} ${cx} ${y + h * 0.94}
      Q ${cx - w * 0.1} ${y + h * 0.82} ${cx - w * 0.22} ${y + h * 0.98}
      Q ${cx - w * 0.4} ${y + h * 0.78} ${cx - w * 0.58} ${y + h * 0.96}
      Q ${cx - w * 0.78} ${y + h * 0.74} ${cx - w} ${y + h} Z`} fill={fill} />
  );
  const pinecones: [number, number][] = [[168,238],[332,252],[128,348],[372,338],[205,428],[300,442],[250,318],[152,452],[356,452]];
  const decoBaubles: [number, number, string][] = [[205,180,"#e63950"],[298,168,"#c22540"],[150,292,"#e63950"],[352,288,"#f5b921"],[110,410,"#c22540"],[392,404,"#e63950"],[228,382,"#f5b921"],[282,472,"#e63950"]];
  const flakes: [number, number][] = [[238,128],[318,214],[182,318],[330,392],[140,472],[368,478]];
  return (
    <svg className="tree-svg pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 500 560" aria-hidden="true">
      <ellipse cx="250" cy="534" rx="198" ry="22" fill="rgba(60,30,10,.35)" />
      <rect x="228" y="468" width="44" height="58" rx="7" fill="#6b3f22" />
      <rect x="228" y="468" width="14" height="58" rx="7" fill="#85552f" />
      {branch(250, 318, 218, 182, "#062f1c")}
      {branch(250, 262, 196, 178, "#083d24")}
      {branch(250, 208, 172, 172, "#0a4d2c")}
      {branch(250, 156, 146, 162, "#0e5b34")}
      {branch(250, 108, 118, 150, "#12703f")}
      {branch(250, 66, 88, 132, "#158047")}
      {branch(250, 34, 58, 112, "#1a8f52")}
      {[140, 212, 288, 366, 438].map((y, i) => (
        <path key={y} d={`M ${250 - 48 - i * 34} ${y} Q 250 ${y + 54} ${250 + 48 + i * 34} ${y}`}
          fill="none" stroke="#ffd34d" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 13" opacity=".95" />
      ))}
      {lights.map(([x, y, c], i) => (
        <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 6 : 4} fill={c} className="twinkle"
          style={{ animationDelay: `${(i % 9) * 0.22}s`, filter: `drop-shadow(0 0 7px ${c})` }} />
      ))}
      {pinecones.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i % 2 ? 14 : -14})`}>
          <ellipse rx="9" ry="14" fill="#7a4a24" />
          <path d="M-8 -5 Q0 0 8 -5 M-9 3 Q0 8 9 3 M-6 10 Q0 14 6 10" stroke="#4d2c12" strokeWidth="2.4" fill="none" />
        </g>
      ))}
      {decoBaubles.map(([x, y, c], i) => (
        <g key={i}>
          <line x1={x} y1={y - 22} x2={x} y2={y - 9} stroke="#ffe9a8" strokeWidth="1.6" />
          <circle cx={x} cy={y} r="10" fill={c} style={{ filter: `drop-shadow(0 0 8px ${c})` }} />
          <circle cx={x - 3.5} cy={y - 3.5} r="3" fill="rgba(255,255,255,.85)" />
        </g>
      ))}
      {flakes.map(([x, y], i) => (
        <text key={i} x={x} y={y} fontSize="19" fill="rgba(255,255,255,.92)" textAnchor="middle">❄</text>
      ))}
      <g className="star-pulse">
        <path d="M250 2 L261 30 L291 31 L267 49 L276 78 L250 61 L224 78 L233 49 L209 31 L239 30 Z"
          fill="#ffd34d" stroke="#fff3b0" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
      <g className="presents">
        <rect x="92" y="492" width="66" height="48" rx="5" fill="#e63950" />
        <rect x="118" y="492" width="13" height="48" fill="#ffd34d" />
        <rect x="86" y="482" width="78" height="14" rx="5" fill="#c22540" />
        <rect x="342" y="496" width="58" height="44" rx="5" fill="#2f7fe0" />
        <rect x="364" y="496" width="12" height="44" fill="#fff" />
        <rect x="337" y="487" width="68" height="13" rx="5" fill="#1f63b5" />
        <rect x="168" y="508" width="48" height="34" rx="5" fill="#8b4fe8" />
        <rect x="187" y="508" width="10" height="34" fill="#ffd34d" />
        <rect x="292" y="512" width="42" height="30" rx="5" fill="#ff6fb5" />
        <rect x="308" y="512" width="9" height="30" fill="#fff" />
      </g>
    </svg>
  );
}

export default function App() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [welcome, setWelcome] = useState(true);
  const [welcomeFading, setWelcomeFading] = useState(false);
  const [writeOpen, setWriteOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [name, setName] = useState("");
  const [wishText, setWishText] = useState("");
  const [color, setColor] = useState<WishColor>("red");
  const [toy, setToy] = useState("bunny");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [burst, setBurst] = useState(0);
  const [newId, setNewId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [heartPop, setHeartPop] = useState("");
  const [combo, setCombo] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [confetti, setConfetti] = useState<any[]>([]);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const likingRef = useRef<Record<string, boolean>>({});
  const comboCountRef = useRef(0);
  const lastShakeRef = useRef(0);
  const shakeTimersRef = useRef<number[]>([]);
  const audioRef = useRef<any>(null);
  const motionArmedRef = useRef(false);
  const motionTriedRef = useRef(false);
  const lastAccelRef = useRef(0);
  const wishesRef = useRef<Wish[]>([]);
  const shakeRef = useRef<() => void>(() => {});
  const attempt = useRef<{ key: string; payload: string } | null>(null);

  const selected = wishes.find(w => w.id === selectedId) ?? null;

  const sparkles = useMemo(() => Array.from({ length: 36 }, (_, i) => ({
    left: (i * 37.7) % 100,
    size: 6 + ((i * 13) % 10),
    duration: 9 + ((i * 7) % 9),
    delay: -((i * 11) % 14),
    drift: ((i * 29) % 60) - 30,
    opacity: 0.25 + ((i * 17) % 40) / 100,
  })), []);

  const particles = useMemo(() => {
    if (burst === 0) return [];
    const total = 42 + combo * 30;
    return Array.from({ length: total }, (_, i) => {
      const angle = (i / total) * Math.PI * 2;
      const dist = 110 + combo * 24 + ((i * 53) % 210);
      return {
        x: Math.cos(angle) * dist, y: Math.sin(angle) * dist - 60,
        ch: ["✨", "⭐", "❄️", "🎄", "❤️", "🟡", "🎁", "🔔"][i % 8], size: 14 + ((i * 7) % 20),
      };
    });
  }, [burst, combo]);

  async function load() {
    try {
      const data = await api("records.list", { collection: "wishes" });
      const rows = (data?.records ?? []).map((r: any) => ({
        id: r.id, name: String(r.value?.name ?? ""), wish: String(r.value?.wish ?? ""),
        color: (COLOR_KEYS.includes(r.value?.color) ? r.value.color : "red") as WishColor,
        toy: TOYS.some(t => t.id === r.value?.toy) ? String(r.value.toy) : undefined,
        likes: Math.max(0, Number(r.value?.likes) || 0),
        created_at: r.created_at,
      }));
      setWishes(rows);
      setLoadError("");
    } catch {
      setLoadError("The tree couldn't load wishes just now — try again in a moment.");
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  function begin() {
    setWelcomeFading(true);
    setTimeout(() => setWelcome(false), 480);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim(), w = wishText.trim();
    if (!n) { setFormError("Tell Santa your name first! 🎅"); return; }
    if (!w) { setFormError("Write your wish — Santa is listening! ✨"); return; }
    setFormError(""); setSaving(true);
    const value = { name: n, wish: w, color, toy, likes: 0 };
    const payload = JSON.stringify(value);
    if (!attempt.current || attempt.current.payload !== payload) {
      attempt.current = { key: `wish-${Date.now()}-${Math.random().toString(36).slice(2)}`, payload };
    }
    try {
      const rec = await api("records.create", {
        collection: "wishes", value,
        idempotency_key: attempt.current.key,
      });
      attempt.current = null;
      const created: Wish = { id: rec.id, name: n, wish: w, color, toy, likes: 0, created_at: rec.created_at };
      setWishes(prev => prev.some(p => p.id === created.id) ? prev : [...prev, created]);
      setNewId(created.id);
      setWriteOpen(false); setName(""); setWishText(""); setColor("red"); setToy("bunny");
      setBurst(b => b + 1);
      setToast(`Your wish is on the tree! Merry Christmas, ${n} 🎅`);
      setTimeout(() => setNewId(null), 1600);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Couldn't hang your wish. Try again!");
    } finally { setSaving(false); }
  }

  async function toggleLike(wish: Wish) {
    if (likingRef.current[wish.id]) return;
    likingRef.current[wish.id] = true;
    const wasLiked = !!liked[wish.id];
    const nextLikes = Math.max(0, wish.likes + (wasLiked ? -1 : 1));
    setLiked(prev => ({ ...prev, [wish.id]: !wasLiked }));
    setWishes(prev => prev.map(w => w.id === wish.id ? { ...w, likes: nextLikes } : w));
    setHeartPop(`${wish.id}-${Date.now()}`);
    try {
      const value: Record<string, unknown> = { name: wish.name, wish: wish.wish, color: wish.color, likes: nextLikes };
      if (wish.toy) value.toy = wish.toy;
      await api("records.replace", { collection: "wishes", id: wish.id, value });
    } catch {
      setLiked(prev => ({ ...prev, [wish.id]: wasLiked }));
      setWishes(prev => prev.map(w => w.id === wish.id ? { ...w, likes: wish.likes } : w));
      setToast("Couldn't save that heart — try again ❤️");
    } finally {
      likingRef.current[wish.id] = false;
    }
  }

  async function removeWish(id: string) {
    try {
      await api("records.delete", { collection: "wishes", id });
      setWishes(prev => prev.filter(w => w.id !== id));
      setConfirmDelete(null);
      if (selectedId === id) setSelectedId(null);
      setToast("Wish taken off the tree 🎄");
    } catch {
      setToast("Couldn't remove that wish — try again.");
    }
  }

  function playShakeSound(mult: number) {
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      if (!audioRef.current) audioRef.current = new AC();
      const ctx = audioRef.current;
      void ctx.resume();
      const t0 = ctx.currentTime + 0.02;
      const bell = (freq: number, at: number, dur = 0.38, vol = 0.05) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle"; o.frequency.value = freq;
        g.gain.setValueAtTime(0, t0 + at);
        g.gain.linearRampToValueAtTime(vol, t0 + at + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0 + at); o.stop(t0 + at + dur + 0.05);
      };
      // jingle bells!
      const tune = [1318, 1318, 1318, 1318, 1318, 1318, 1568, 1046, 1174, 1318, 1568, 1568];
      tune.forEach((f, i) => bell(f, i * 0.14));
      if (mult >= 2) tune.forEach((f, i) => bell(f * 1.5, 0.7 + i * 0.1, 0.3, 0.035));
      if (mult >= 3) tune.forEach((f, i) => bell(f * 2, 1.3 + i * 0.08, 0.26, 0.03));
      // boing!
      const boing = ctx.createOscillator();
      const bg = ctx.createGain();
      boing.type = "sine";
      boing.frequency.setValueAtTime(150, t0);
      boing.frequency.exponentialRampToValueAtTime(580, t0 + 0.18);
      boing.frequency.exponentialRampToValueAtTime(170, t0 + 0.45);
      bg.gain.setValueAtTime(0.045, t0);
      bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
      boing.connect(bg); bg.connect(ctx.destination);
      boing.start(t0); boing.stop(t0 + 0.55);
      // pops!
      for (let i = 0; i < 6 + mult * 4; i++) {
        bell(650 + Math.random() * 1100, Math.random() * 0.9, 0.13, 0.028);
      }
    } catch { /* silent if audio is unavailable */ }
  }

  async function armMotion() {
    if (motionArmedRef.current || motionTriedRef.current) return;
    motionTriedRef.current = true;
    try {
      const DME = (window as any).DeviceMotionEvent;
      if (DME && typeof DME.requestPermission === "function") {
        const res = await DME.requestPermission();
        if (res === "granted") motionArmedRef.current = true;
      } else if (DME) {
        motionArmedRef.current = true;
      }
    } catch { /* denied is fine — the button still works */ }
  }

  function shake() {
    void armMotion();
    const now = Date.now();
    comboCountRef.current = now - lastShakeRef.current < 4500 ? comboCountRef.current + 1 : 1;
    lastShakeRef.current = now;
    const count = comboCountRef.current;
    const mult = count >= 4 ? 5 : count === 3 ? 3 : count === 2 ? 2 : 1;
    setCombo(mult);
    setSpotlightId(null);
    setShaking(true);
    setShakeKey(k => k + 1);
    setBurst(b => b + 1);
    playShakeSound(mult);
    const palette = ["#e63950", "#ffd34d", "#1a9e57", "#2f7fe0", "#ff6fb5", "#8b4fe8", "#ffffff"];
    const chars = ["❄️", "⭐", "❤️", "✨", "🎄", "🔔", "🎁"];
    const total = Math.min(230, 70 + (mult - 1) * 42);
    setConfetti(Array.from({ length: total }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const isChar = i % 3 === 0;
      return {
        id: `${now}-${i}`,
        left: side < 0 ? 2 + Math.random() * 7 : 91 + Math.random() * 7,
        cx: -side * (90 + Math.random() * 340),
        cy: -(240 + Math.random() * 460),
        rot: (Math.random() * 720 - 360),
        delay: Math.random() * 0.55,
        duration: 2.3 + Math.random() * 1.3,
        size: isChar ? 17 + Math.random() * 20 : 7 + Math.random() * 8,
        ch: isChar ? chars[i % chars.length] : "",
        bg: palette[i % palette.length],
        round: i % 4 === 0,
      };
    }));
    shakeTimersRef.current.forEach(t => window.clearTimeout(t));
    shakeTimersRef.current = [
      window.setTimeout(() => {
        setShaking(false);
        const list = wishesRef.current;
        if (list.length > 0) {
          const pick = list[Math.floor(Math.random() * list.length)];
          setSpotlightId(pick.id);
          setToast(`✨ Santa picked ${pick.name}'s wish! Tap it to read`);
          shakeTimersRef.current.push(window.setTimeout(() => setSpotlightId(null), 9000));
        } else {
          setToast("Shake again after hanging a wish! 🎈");
        }
      }, 3350),
      window.setTimeout(() => {
        comboCountRef.current = 0;
        setCombo(0);
        setConfetti([]);
      }, 5800),
    ];
  }
  wishesRef.current = wishes;
  shakeRef.current = shake;

  useEffect(() => {
    const onMotion = (e: DeviceMotionEvent) => {
      if (!motionArmedRef.current) return;
      const a = e.accelerationIncludingGravity;
      if (!a || a.x == null || a.y == null || a.z == null) return;
      const mag = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
      const delta = Math.abs(mag - lastAccelRef.current);
      lastAccelRef.current = mag;
      if (delta > 24 && Date.now() - lastShakeRef.current > 1700) shakeRef.current();
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, []);

  const filtered = [...wishes].reverse().filter(w =>
    (w.name + " " + w.wish).toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div data-safe-area-inset-root className="relative min-h-[100dvh] overflow-x-clip bg-[#2a1a12]"
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      <img src={bgUrl} alt="" className="pointer-events-none fixed inset-0 h-full w-full object-cover object-center" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[rgba(43,20,8,.38)] via-transparent to-[rgba(43,20,8,.45)]" />

      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {sparkles.map((s, i) => (
          <span key={i} className="snowflake" style={{
            left: `${s.left}%`, fontSize: s.size, opacity: s.opacity,
            animationDuration: `${s.duration}s`, animationDelay: `${s.delay}s`,
            ["--drift" as any]: `${s.drift}px`,
          }}>✦</span>
        ))}
      </div>

      {shaking && <div className="disco-glow pointer-events-none fixed inset-0 z-[15]" aria-hidden="true" />}

      {confetti.length > 0 && (
        <div className="pointer-events-none fixed inset-0 z-[65] overflow-hidden" aria-hidden="true">
          {confetti.map(p => (
            <span key={p.id} className="confetti-piece" style={{
              left: `${p.left}%`,
              fontSize: p.ch ? p.size : undefined,
              width: p.ch ? undefined : p.size,
              height: p.ch ? undefined : p.size * 1.7,
              background: p.ch ? undefined : p.bg,
              borderRadius: p.round ? "9999px" : "2px",
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              ["--cx" as any]: `${p.cx}px`,
              ["--cy" as any]: `${p.cy}px`,
              ["--rot" as any]: `${p.rot}deg`,
            }}>{p.ch}</span>
          ))}
        </div>
      )}

      {shaking && (
        <div key={`santa-${shakeKey}`} className="santa-fly pointer-events-none fixed left-0 top-[max(3.2rem,var(--safe-area-inset-top))] z-[66]" aria-hidden="true">
          <div className="relative whitespace-nowrap text-[clamp(2.4rem,9vw,4rem)] leading-none [filter:drop-shadow(0_8px_14px_rgba(0,0,0,.5))]">
            <span className="santa-trail absolute -left-16 top-3 text-2xl" style={{ animationDelay: ".3s" }}>✨</span>
            <span className="santa-trail absolute -left-10 top-9 text-xl" style={{ animationDelay: ".1s" }}>⭐</span>
            <span className="santa-trail absolute -left-5 top-1 text-lg" style={{ animationDelay: ".45s" }}>✨</span>
            🎅🛷🦌🦌
            <span className="santa-bubble absolute -top-9 left-2 rounded-full bg-white px-3.5 py-1.5 text-base font-black text-[#c22540] shadow-xl sm:text-lg">
              Ho Ho Ho! 🎅
            </span>
          </div>
        </div>
      )}

      {shaking && (
        <div key={`banner-${shakeKey}`} className="pointer-events-none fixed inset-x-0 top-[21%] z-[67] flex justify-center px-3" aria-hidden="true">
          <div className={`crazy-banner max-w-[94vw] rounded-[1.6rem] px-6 py-4 text-center font-display text-[clamp(2.1rem,9.5vw,4.2rem)] font-bold leading-none text-white shadow-2xl ring-4 ${combo >= 3 ? "bg-gradient-to-b from-[#ff8a3d] to-[#c22540] ring-[#ffd34d]" : "bg-gradient-to-b from-[#1a9e57] to-[#0a4d2c] ring-[#ffd34d]"}`}>
            {combo >= 3 ? `🔥 CRAZY MODE x${combo} 🔥` : "🎄 MERRY CHRISTMAS! 🎄"}
          </div>
        </div>
      )}

      <main className={`relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-3 pb-10 pt-3 sm:px-4 ${shaking ? "screen-shaking" : ""}`}>
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[rgba(255,248,231,.94)] px-4 py-1.5 text-sm font-black text-[#8f1226] shadow-lg">
            {wishes.length} {wishes.length === 1 ? "wish" : "wishes"} on the tree 🎄
          </span>
          <button onClick={() => setListOpen(true)}
            className="rounded-full bg-[rgba(43,20,8,.72)] px-4 py-1.5 text-sm font-black text-[#ffe9a8] shadow-lg backdrop-blur-sm active:scale-95">
            🎅 See All Wishes
          </button>
        </div>

        <div className="mt-2 rounded-3xl bg-[rgba(43,20,8,.55)] px-5 py-2.5 text-center shadow-2xl backdrop-blur-sm">
          <h1 className="font-display text-[clamp(2rem,8vw,3.4rem)] font-bold leading-none text-[var(--cream)] [overflow-wrap:anywhere]">
            🎄 The Christmas Wish Tree
          </h1>
          <p className="mt-1 text-[clamp(.88rem,3.4vw,1.05rem)] font-bold text-[#ffe9a8]">
            Hang your wish on the tree... tap a toy to read the wish inside ✨
          </p>
        </div>

        {loadError && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-[rgba(143,18,38,.92)] px-4 py-2 text-sm font-bold text-white">
            <span>{loadError}</span>
            <button onClick={() => { setLoading(true); setLoadError(""); load(); }} className="rounded-full bg-white px-3 py-1 font-black text-[#8f1226]">Retry</button>
          </div>
        )}

        {/* tree stage */}
        <div className="relative mt-1 w-[min(96vw,540px)]">
          <div className="relative w-full overflow-hidden rounded-[2rem]" style={{ aspectRatio: "500/560" }}>
            <div className={`absolute inset-0 ${shaking ? "shaking" : ""}`}
              style={{ transform: `scale(${zoom})`, transformOrigin: "50% 46%", transition: "transform .55s ease" }}>
              <TreeSvg />
              <button aria-label="Shake the tree by tapping the star" onClick={shake}
                className="absolute left-1/2 top-0 z-20 h-[15%] w-[26%] -translate-x-1/2 cursor-pointer rounded-full" />
              <button aria-label="Shake the tree by tapping the trunk" onClick={shake}
                className="absolute bottom-[1%] left-1/2 z-20 h-[16%] w-[22%] -translate-x-1/2 cursor-pointer rounded-3xl" />
              {wishes.map((w, i) => {
                const [x, y] = SLOTS[i % SLOTS.length];
                const wrap = Math.floor(i / SLOTS.length);
                const isLiked = !!liked[w.id];
                return (
                  <div key={w.id} className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center ${w.id === spotlightId ? "z-40" : "z-30"}`}
                    style={{ left: `${x + wrap * 1.6}%`, top: `${y}%` }}>
                    <div className={`ornament-bounce relative flex flex-col items-center ${w.id === spotlightId ? "spotlight" : ""}`}
                      style={{ animationDelay: `${(i % 6) * 0.09}s`, animationDuration: `${0.65 + (i % 5) * 0.1}s` }}>
                      {w.id === spotlightId && <span className="spotlight-ring" aria-hidden="true" />}
                    <button aria-label={`Read the wish from ${w.name}`} onClick={() => { setSpotlightId(null); setSelectedId(w.id); }}
                      className="flex cursor-pointer flex-col items-center p-0.5 transition-transform duration-150 hover:scale-110 active:scale-105">
                      <span className="block h-4 w-px bg-[rgba(255,217,102,.95)]" aria-hidden="true" />
                      <span className={`sway block ${w.id === newId ? "pop-in" : ""}`} style={{ animationDelay: `${(i % 7) * 0.35}s` }}>
                        <span className="bauble-inner block"><ToyFace wish={w} /></span>
                      </span>
                    </button>
                    <div className="-mt-0.5 flex items-center gap-1">
                      <button aria-label={`Read the wish from ${w.name}`} title={w.name} onClick={() => { setSpotlightId(null); setSelectedId(w.id); }}
                        className="max-w-[68px] truncate rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-black leading-tight text-[#4a2c14] shadow active:scale-95 sm:max-w-[84px] sm:text-xs">
                        {w.name}
                      </button>
                      <button aria-label={isLiked ? `Unlike the wish from ${w.name}` : `Love the wish from ${w.name}`}
                        aria-pressed={isLiked}
                        onClick={e => { e.stopPropagation(); toggleLike(w); }}
                        className="flex min-h-[24px] min-w-[24px] items-center justify-center gap-0.5 rounded-full bg-white/95 px-1 text-[12px] leading-none shadow active:scale-90">
                        <span key={heartPop.startsWith(w.id) ? heartPop : "heart"}
                          className={heartPop.startsWith(w.id) ? "heart-pop inline-block" : "inline-block"}>
                          {isLiked ? "❤️" : "♡"}
                        </span>
                        {w.likes > 0 && <span className="text-[11px] font-black text-[#c22540]">{w.likes}</span>}
                      </button>
                    </div>
                    </div>
                  </div>
                );
              })}

              {!loading && wishes.length === 0 && (
                <div className="floaty absolute left-0 right-0 top-[46%] z-20 mx-auto w-max max-w-[86%] rounded-full bg-[rgba(255,248,231,.95)] px-5 py-2.5 text-center font-black text-[#8f1226] shadow-2xl">
                  ✨ Be the first to hang a wish!
                </div>
              )}
              {loading && (
                <div className="absolute left-1/2 top-[46%] z-20 -translate-x-1/2 rounded-full bg-[rgba(43,20,8,.85)] px-5 py-2.5 font-black text-[#ffe9a8]">
                  Decorating the tree… 🎄
                </div>
              )}
              {particles.map((p, i) => (
                <span key={`${burst}-${i}`} className="burst-particle" style={{
                  fontSize: p.size, ["--bx" as any]: `${p.x}px`, ["--by" as any]: `${p.y}px`,
                }}>{p.ch}</span>
              ))}
            </div>
          </div>

          {/* zoom controls */}
          <div className="absolute right-1 top-1/2 z-40 flex -translate-y-1/2 flex-col gap-2">
            <button aria-label="Zoom in on the branches" onClick={() => setZoom(z => Math.min(1.9, +(z + 0.3).toFixed(2)))}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/92 text-[#4a2c14] shadow-xl active:scale-90">
              <Plus size={22} strokeWidth={3} />
            </button>
            <button aria-label="Zoom out" onClick={() => setZoom(z => Math.max(1, +(z - 0.3).toFixed(2)))}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/92 text-[#4a2c14] shadow-xl active:scale-90">
              <Minus size={22} strokeWidth={3} />
            </button>
            {zoom > 1 && (
              <button aria-label="Reset zoom" onClick={() => setZoom(1)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0e5b34] text-white shadow-xl active:scale-90">
                <RotateCcw size={19} strokeWidth={2.6} />
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <button onClick={() => { setFormError(""); setWriteOpen(true); }}
            className="glow-btn rounded-full bg-gradient-to-b from-[#ff5a6e] to-[#c22540] px-8 py-4 text-xl font-black text-white active:scale-95">
            ✨ Make a Wish
          </button>
          <button onClick={shake}
            className="glow-btn rounded-full bg-gradient-to-b from-[#ffd34d] to-[#f08c00] px-8 py-4 text-xl font-black text-[#5c2e00] active:scale-95">
            🫨 Shake the Tree!
          </button>
          {combo > 1 && (
            <span className="combo-badge rounded-full bg-gradient-to-b from-[#ff8a3d] to-[#c22540] px-5 py-2.5 text-lg font-black text-white shadow-2xl ring-2 ring-[#ffd34d]">
              🔥 Combo x{combo}{combo >= 3 ? " CRAZY MODE" : ""}
            </span>
          )}
        </div>
        <p className="mt-3 text-center text-sm font-bold text-white [text-shadow:0_1px_8px_rgba(0,0,0,.85)]">
          Tap a toy on the tree to read the wish inside 🎈
        </p>
      </main>

      {toast && (
        <div className="toast-in fixed bottom-5 left-1/2 z-[70] w-max max-w-[92vw] -translate-x-1/2 rounded-full bg-[var(--cream)] px-6 py-3.5 text-center font-black text-[#8f1226] shadow-2xl [overflow-wrap:anywhere]">
          {toast}
        </div>
      )}

      {/* welcome overlay */}
      {welcome && (
        <div className={`fixed inset-0 z-[60] overflow-y-auto bg-[rgba(30,15,5,.45)] px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))] transition-opacity duration-500 ${welcomeFading ? "pointer-events-none opacity-0" : "opacity-100"}`}>
          <div className="flex min-h-full items-center justify-center">
            <div className="modal-in w-full max-w-md rounded-[1.8rem] bg-[rgba(255,248,231,.96)] p-7 text-center text-[var(--ink)] shadow-2xl">
              <div className="text-6xl" aria-hidden="true">🎄</div>
              <h2 className="font-display mt-2 text-[clamp(2.2rem,9vw,3.2rem)] font-bold leading-tight text-[#0e5b34]">
                Welcome to Wish Tree 🎄
              </h2>
              <p className="mt-3 text-lg font-black">Create a collaborative tree!</p>
              <p className="mt-1 font-bold text-[#6b4a2a]">Hang your wish and leave a message.</p>
              <p className="font-bold text-[#6b4a2a]">Invite your friends to leave wishes too.</p>
              <button onClick={begin}
                className="mt-6 w-full rounded-full bg-gradient-to-b from-[#1a9e57] to-[#0a5c30] px-6 py-4 text-xl font-black text-white shadow-xl active:scale-[.98]">
                Let's begin ✨
              </button>
            </div>
          </div>
        </div>
      )}

      {/* wish card */}
      {selected && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[rgba(30,15,5,.72)] px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]"
          onClick={() => setSelectedId(null)} role="dialog" aria-modal="true" aria-label={`Wish from ${selected.name}`}>
          <div className="flex min-h-full items-center justify-center">
            <div className="modal-in relative w-full max-w-md rounded-[1.6rem] bg-[rgba(255,248,231,.98)] p-6 text-center text-[var(--ink)] shadow-2xl"
              onClick={e => e.stopPropagation()}>
              <button aria-label="Close" onClick={() => setSelectedId(null)}
                className="absolute right-3 top-3 rounded-full bg-[#e63950] p-2 text-white active:scale-90"><X size={18} /></button>
              <div className="mx-auto flex w-max flex-col items-center" aria-hidden="true">
                <span className="block h-8 w-px bg-[rgba(217,164,65,.95)]" />
                <span className="pop-in block"><ToyFace wish={selected} big /></span>
              </div>
              <h2 className="font-display mt-3 text-5xl font-bold leading-tight text-[#0e5b34] [overflow-wrap:anywhere]">{selected.name}</h2>
              <blockquote className="paper mx-auto mt-3 max-h-[38vh] overflow-y-auto rounded-2xl border-2 border-[#d9c39a] px-5 py-4 text-left text-lg font-semibold leading-relaxed [overflow-wrap:anywhere]">
                <span className="mr-1 text-2xl text-[#e63950]">“</span>{selected.wish}<span className="ml-1 text-2xl text-[#e63950]">”</span>
              </blockquote>
              <button onClick={() => toggleLike(selected)} aria-pressed={!!liked[selected.id]}
                className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-black text-[#c22540] shadow ring-2 ring-[#ffd3da] active:scale-95">
                <Heart size={20} fill={liked[selected.id] ? "#e63950" : "none"} className="text-[#e63950]" />
                {selected.likes} {selected.likes === 1 ? "heart" : "hearts"}
              </button>
              {selected.created_at && (
                <p className="mt-3 text-sm font-bold text-[#7a5a3a]">
                  Hung on the tree · {new Date(selected.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                </p>
              )}
              <button onClick={() => setSelectedId(null)}
                className="mt-4 w-full rounded-full bg-gradient-to-b from-[#ff5a6e] to-[#c22540] px-6 py-3.5 text-lg font-black text-white active:scale-[.98]">
                Close 🎈
              </button>
            </div>
          </div>
        </div>
      )}

      {/* writing tab */}
      {writeOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[rgba(30,15,5,.66)] px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]">
          <div className="flex min-h-full items-center justify-center">
            <form onSubmit={submit} className="modal-in paper relative w-full max-w-md rounded-[1.6rem] border-4 border-[#e63950] p-6 text-[var(--ink)] shadow-2xl">
              <button type="button" aria-label="Close" onClick={() => setWriteOpen(false)}
                className="absolute right-3 top-3 rounded-full bg-[#e63950] p-2 text-white active:scale-90"><X size={18} /></button>
              <div className="text-center">
                <div className="text-4xl" aria-hidden="true">💌</div>
                <h2 className="font-display text-4xl font-bold text-[#0e5b34]">A Letter to Santa</h2>
                <p className="text-sm font-bold text-[#7a5a3a]">Write it, hang it, believe it ✨</p>
              </div>

              <label className="mt-5 block font-black" htmlFor="wish-name">Your name</label>
              <input id="wish-name" value={name} onChange={e => setName(e.target.value)} maxLength={60}
                placeholder="e.g. Nokashi" autoComplete="name"
                className="mt-1 w-full rounded-xl border-2 border-[#d9c39a] bg-white/85 px-4 py-3 text-lg font-bold outline-none focus:border-[#e63950]" />

              <label className="mt-4 block font-black" htmlFor="wish-text">What do you wish for this Christmas?</label>
              <textarea id="wish-text" value={wishText} onChange={e => setWishText(e.target.value)} maxLength={600} rows={4}
                placeholder="Dear Santa, I wish for…"
                className="mt-1 w-full resize-none rounded-xl border-2 border-[#d9c39a] bg-white/85 px-4 py-3 text-lg font-semibold outline-none focus:border-[#e63950]" />

              <p className="mt-4 font-black">Pick your toy ornament</p>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {TOYS.map(t => (
                  <button key={t.id} type="button" aria-label={`${t.label} toy ornament`} aria-pressed={toy === t.id}
                    onClick={() => setToy(t.id)}
                    className={`flex flex-col items-center gap-0.5 rounded-2xl px-1 py-2 transition ${toy === t.id ? "scale-105 bg-[#ffe9a8] ring-4 ring-[#f5b921]" : "bg-white/60"}`}>
                    <span className="text-3xl leading-none" aria-hidden="true">{t.emoji}</span>
                    <span className="text-[11px] font-black leading-tight">{t.label}</span>
                  </button>
                ))}
              </div>

              <p className="mt-4 font-black">Pick your ornament color</p>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {COLOR_KEYS.map(c => (
                  <button key={c} type="button" aria-label={`${COLORS[c].label} ornament`} aria-pressed={color === c}
                    onClick={() => setColor(c)}
                    className={`flex flex-col items-center gap-1 rounded-2xl p-2 transition ${color === c ? "scale-105 bg-[#ffe9a8] ring-4 ring-[#f5b921]" : "bg-white/60"}`}>
                    <span className="block h-10 w-10 rounded-full border border-black/10" style={{ background: COLORS[c].bg }} />
                    <span className="text-xs font-black">{COLORS[c].label}</span>
                  </button>
                ))}
              </div>

              {formError && <p className="mt-4 rounded-xl bg-[#ffe0e5] px-4 py-2.5 font-black text-[#8f1226] [overflow-wrap:anywhere]">{formError}</p>}

              <button type="submit" disabled={saving}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#17804a] to-[#0a4d2c] px-6 py-4 text-lg font-black text-white shadow-xl active:scale-[.98] disabled:opacity-60">
                <TreePine size={22} /> {saving ? "Hanging your wish…" : "Hang My Wish on the Tree 🎄"}
              </button>
              <button type="button" onClick={() => setWriteOpen(false)} className="mt-2 w-full py-2 font-black text-[#7a5a3a]">Cancel</button>
            </form>
          </div>
        </div>
      )}

      {/* all wishes panel */}
      {listOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[rgba(30,15,5,.72)] px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]">
          <div className="flex min-h-full items-center justify-center">
            <div className="modal-in relative w-full max-w-lg rounded-[1.6rem] bg-[#2e1c10] p-5 shadow-2xl ring-2 ring-[#ffd34d]/60 sm:p-6">
              <button aria-label="Close" onClick={() => setListOpen(false)}
                className="absolute right-3 top-3 rounded-full bg-[#e63950] p-2 text-white active:scale-90"><X size={18} /></button>
              <h2 className="font-display flex items-center gap-2 text-4xl font-bold text-[var(--cream)]">
                <Gift className="text-[var(--gold)]" /> All the Wishes
              </h2>
              <p className="mt-1 font-bold text-[#ffe9a8]">{wishes.length} {wishes.length === 1 ? "wish" : "wishes"} hanging on the tree 🎄</p>

              <label className="mt-4 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 ring-1 ring-white/25">
                <Search size={18} className="shrink-0 text-[#ffe9a8]" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or wish…"
                  className="w-full bg-transparent font-bold text-white outline-none placeholder:text-white/60" />
              </label>

              <div className="mt-4 space-y-3">
                {filtered.length === 0 && (
                  <p className="rounded-2xl bg-white/10 px-4 py-5 text-center font-bold text-white/85">
                    {wishes.length === 0 ? "No wishes yet — be the first! ✨" : "No wishes match that search 🔍"}
                  </p>
                )}
                {filtered.map(w => (
                  <article key={w.id} className="rounded-2xl bg-[rgba(255,248,231,.97)] p-4 text-[var(--ink)] shadow">
                    <div className="flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center text-3xl leading-none" aria-hidden="true">
                        {toyEmoji(w.toy) && w.toy !== "bauble"
                          ? toyEmoji(w.toy)
                          : <span className="block h-9 w-9 rounded-full border border-black/10" style={{ background: COLORS[w.color].bg }} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-black [overflow-wrap:anywhere]">{w.name}</p>
                        <p className="font-semibold [overflow-wrap:anywhere]">{w.wish}</p>
                        <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold text-[#7a5a3a]">
                          <span className="text-[#c22540]">❤️ {w.likes}</span>
                          {w.created_at && <span>{new Date(w.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</span>}
                        </p>
                      </div>
                      {confirmDelete === w.id ? (
                        <span className="flex shrink-0 flex-col gap-1.5">
                          <button onClick={() => removeWish(w.id)} className="rounded-full bg-[#e63950] px-3 py-1.5 text-sm font-black text-white">Remove?</button>
                          <button onClick={() => setConfirmDelete(null)} className="rounded-full bg-black/10 px-3 py-1.5 text-sm font-black">Keep</button>
                        </span>
                      ) : (
                        <button aria-label={`Delete wish from ${w.name}`} onClick={() => setConfirmDelete(w.id)}
                          className="shrink-0 rounded-full bg-[#ffe0e5] p-2 text-[#c22540] active:scale-90"><Trash2 size={17} /></button>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              <button onClick={() => { setListOpen(false); setWriteOpen(true); }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#ff5a6e] to-[#c22540] px-6 py-3.5 font-black text-white active:scale-[.98]">
                <Sparkles size={19} /> Add Your Wish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
