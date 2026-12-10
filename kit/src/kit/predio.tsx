import React from "react";
import { Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { F } from "./theme";

// Visual "predio dos agentes" (Designer, 10/12/2026): fundo escuro, formas limpas, 13 robozinhos com personalidade.
// Coordenadas do palco (1080x860). No modo animacao a area segura e x 260..820, y 260..760.
// Tempos internos chegam como {at: frame}.

export const D = {
  bg: "#0E1116", panel: "#171C26", panel2: "#1F2633", line: "#2B3445", text: "#F2F4F8", soft: "#8B95A7",
  yellow: "#FFD23F", blue: "#4DA3FF", purple: "#A78BFA", gray: "#A3AEC0", white: "#FFFFFF", green: "#34D399",
  red: "#FF5A5F", orange: "#FF9F43", pink: "#FF7AB6", cyan: "#5EEAD4",
} as const;
export const ROOM = { harness: D.yellow, contexto: D.blue, central: D.purple, github: D.gray, vercel: D.white, vps: D.green } as const;

type At = { at: number };
type Base = { start: number; x: number; y: number };
const cl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const out = { ...cl, easing: Easing.out(Easing.cubic) };
const spring = { ...cl, easing: Easing.out(Easing.back(1.8)) };
const io = { ...cl, easing: Easing.inOut(Easing.cubic) };
type Ease = { extrapolateLeft: "clamp"; extrapolateRight: "clamp"; easing?: (t: number) => number };
const useK = (at: number | undefined, dur = 10, e: Ease = out) => {
  const f = useCurrentFrame();
  return at === undefined ? 0 : interpolate(f, [at, at + dur], [0, 1], e);
};

export const T: React.FC<{ x?: number; y?: number; s: number; c?: string; f?: string; w?: number; a?: "start" | "middle" | "end"; o?: number; children: React.ReactNode; ls?: number }> = ({
  x = 0, y = 0, s, c = D.text, f = F.display, w = 800, a = "middle", o = 1, children, ls = 0,
}) => (
  <text x={x} y={y} fontFamily={f} fontWeight={w} fontSize={s} fill={c} textAnchor={a} dominantBaseline="middle" opacity={o} letterSpacing={ls}>{children}</text>
);

// ---------- robozinho ----------
export type Expr = "normal" | "feliz" | "confuso" | "susto" | "triste" | "fechado";
export const Robo: React.FC<{ x: number; y: number; s?: number; c?: string; expr?: Expr; seed?: number; rot?: number; tie?: boolean; dim?: number; eyesOnly?: boolean }> = ({
  x, y, s = 1, c = D.blue, expr = "normal", seed = 1, rot = 0, tie, dim = 1, eyesOnly,
}) => {
  const f = useCurrentFrame();
  const blink = (f + seed * 37) % 96 < 4;
  const eyeH = expr === "fechado" || blink ? 2 : expr === "susto" ? 15 : 11;
  const eyeW = expr === "susto" ? 12 : 9;
  const bob = Math.sin((f + seed * 11) / 9) * 1.5;
  const eyeC = expr === "triste" ? D.blue : D.cyan;
  const eyes = (
    <g>
      {expr === "feliz" && !blink ? (
        <>
          <path d="M -17 -4 Q -11 -12 -5 -4" stroke={eyeC} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 5 -4 Q 11 -12 17 -4" stroke={eyeC} strokeWidth={4} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x={-11 - eyeW / 2} y={-6 - eyeH / 2} width={eyeW} height={eyeH} rx={3} fill={eyeC} />
          <rect x={11 - eyeW / 2 + (expr === "confuso" ? 1 : 0)} y={-6 - (expr === "confuso" ? eyeH * 0.8 : eyeH) / 2} width={eyeW} height={expr === "confuso" ? eyeH * 0.8 : eyeH} rx={3} fill={eyeC} />
        </>
      )}
      {expr === "triste" && <path d="M -7 8 Q 0 3 7 8" stroke={eyeC} strokeWidth={3} fill="none" strokeLinecap="round" />}
      {expr === "susto" && <ellipse cx={0} cy={9} rx={4} ry={5} fill={eyeC} />}
      {expr === "confuso" && <path d="M -6 8 L 6 6" stroke={eyeC} strokeWidth={3} strokeLinecap="round" />}
    </g>
  );
  if (eyesOnly) return <g transform={`translate(${x} ${y}) scale(${s})`}>{eyes}</g>;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${s})`} opacity={dim}>
      <line x1={0} y1={-30} x2={0} y2={-42} stroke={D.soft} strokeWidth={3} />
      <circle cx={0} cy={-45} r={5} fill={c} />
      <rect x={-21} y={26} width={12} height={10} rx={4} fill={D.line} />
      <rect x={9} y={26} width={12} height={10} rx={4} fill={D.line} />
      <rect x={-32} y={-30} width={64} height={58} rx={16} fill={c} />
      <rect x={-24} y={-22} width={48} height={32} rx={10} fill={D.bg} />
      {eyes}
      {tie && <path d="M 0 12 L -6 18 L 0 30 L 6 18 Z" fill={D.red} />}
    </g>
  );
};

// cachorrinha (o Pepeu brincando com a cachorra enquanto os agentes trabalham)
export const Dog: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const wag = Math.sin(f / 2.2) * 22;
  const hop = Math.abs(Math.sin(f / 7)) * -8;
  return (
    <g transform={`translate(${x} ${y + hop}) scale(${s})`}>
      <path d={`M 40 -8 q 18 -6 22 -22`} transform={`rotate(${wag} 40 -8)`} stroke="#C98B4E" strokeWidth={9} fill="none" strokeLinecap="round" />
      <ellipse cx={8} cy={0} rx={42} ry={24} fill="#C98B4E" />
      <rect x={-26} y={12} width={11} height={26} rx={5} fill="#A8703D" />
      <rect x={26} y={12} width={11} height={26} rx={5} fill="#A8703D" />
      <circle cx={-40} cy={-22} r={24} fill="#C98B4E" />
      <ellipse cx={-56} cy={-38} rx={9} ry={16} fill="#8A5A2E" transform="rotate(-25 -56 -38)" />
      <circle cx={-48} cy={-26} r={4} fill={D.bg} />
      <ellipse cx={-62} cy={-16} rx={6} ry={4.5} fill={D.bg} />
      <path d="M -58 -8 q 6 6 12 0" stroke={D.bg} strokeWidth={2.5} fill="none" />
      <circle cx={-92} cy={30 + hop * 1.6} r={11} fill={D.green} />
    </g>
  );
};

// ---------- hook: 13 robos caem e se empilham ----------
export const RobotRain: React.FC<Base & { count?: number; label?: string; dog?: At }> = ({ start, x, y, count = 13, label = "AGENTES", dog }) => {
  const f = useCurrentFrame();
  const cols = [5, 5, 3];
  const colors = [D.blue, D.yellow, D.purple, D.green, D.orange, D.pink, D.cyan];
  let k = 0;
  const bots: React.ReactNode[] = [];
  cols.forEach((n, r) => {
    for (let i = 0; i < n; i++) {
      const idx = k++;
      const late = idx === count - 1;
      const t0 = start + (late ? 26 : 2 + idx * 1.6);
      const p = interpolate(f, [t0, t0 + 9], [0, 1], { ...cl, easing: Easing.bounce });
      if (f < t0) continue;
      const bx = (i - (n - 1) / 2) * 92, by = 150 - r * 86;
      bots.push(
        <Robo key={idx} x={bx} y={by - (1 - p) * 520} s={0.95} c={colors[idx % colors.length]} seed={idx} expr={late && f > t0 + 14 ? "feliz" : late ? "susto" : "normal"} rot={late ? Math.sin(f / 3) * (f < t0 + 14 ? 8 : 0) : 0} />,
      );
    }
  });
  const num = useK(start + 4, 10, spring);
  const dg = useK(dog?.at, 10, spring);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`translate(0 -200) scale(${num})`}>
        <T y={0} s={120} c={D.yellow}>13</T>
        <T y={74} s={40} ls={4}>{label}</T>
      </g>
      {bots}
      {dg > 0 && (
        <g transform={`translate(230 210) scale(${dg})`}>
          <Dog x={0} y={0} s={0.8} />
        </g>
      )}
    </g>
  );
};

// ---------- o predio dos agentes ----------
const ROOMS: { id: keyof typeof ROOM; label: string; x: number; y: number; w: number; h: number; icon: string }[] = [
  { id: "harness", label: "GERENTE", x: -200, y: -250, w: 400, h: 110, icon: "👔" },
  { id: "contexto", label: "MEMÓRIA", x: -200, y: -130, w: 195, h: 110, icon: "🗄️" },
  { id: "central", label: "ESPECIALISTAS", x: 5, y: -130, w: 195, h: 110, icon: "🎓" },
  { id: "github", label: "COFRE DE VERSÕES", x: -200, y: -10, w: 400, h: 110, icon: "📦" },
  { id: "vercel", label: "VITRINE", x: -200, y: 110, w: 400, h: 110, icon: "🏪" },
];
const RoomIcon: React.FC<{ id: string; c: string }> = ({ id, c }) => {
  if (id === "harness") return <Robo x={0} y={0} s={0.55} c={c} tie seed={4} />;
  if (id === "contexto") return <g>{[0, 1, 2].map((i) => <g key={i}><rect x={-22} y={-26 + i * 18} width={44} height={15} rx={3} fill={c} /><rect x={-5} y={-21 + i * 18} width={10} height={4} rx={2} fill={D.bg} /></g>)}</g>;
  if (id === "central") return <g>{[-18, 0, 18].map((dx, i) => <Robo key={i} x={dx} y={4} s={0.32} c={[D.purple, D.pink, D.cyan][i]} seed={20 + i} />)}</g>;
  if (id === "github") return <g>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={-46 + i * 24} y={-12} width={20} height={22} rx={3} fill={c} /><T x={-36 + i * 24} y={-1} s={10} c={D.bg} f={F.mono} w={700}>v{i + 1}</T></g>)}</g>;
  return <g><rect x={-40} y={-22} width={80} height={42} rx={4} fill="none" stroke={c} strokeWidth={4} /><rect x={-26} y={-10} width={52} height={18} rx={3} fill={c} /></g>;
};
export const Predio: React.FC<Base & { lit?: (At & { room: keyof typeof ROOM })[]; all?: At; vps?: At; focus?: keyof typeof ROOM; scale?: number; walker?: At }> = ({
  start, x, y, lit = [], all, vps, focus, scale = 1, walker,
}) => {
  const f = useCurrentFrame();
  const e = useK(start, 12, spring);
  const allK = useK(all?.at, 30, cl);
  const vpsK = useK(vps?.at, 10, out);
  const night = 0.5 + 0.5 * Math.sin(f / 14);
  const walk = useK(walker?.at, 50, io);
  return (
    <g transform={`translate(${x} ${y}) scale(${e * scale})`}>
      {/* chao e silhueta */}
      <rect x={-250} y={-330} width={500} height={590} rx={20} fill={D.panel} stroke={vpsK > 0 ? D.green : D.line} strokeWidth={vpsK > 0 ? 6 : 4} />
      <rect x={-130} y={-372} width={260} height={46} rx={12} fill={D.panel2} stroke={D.line} strokeWidth={3} />
      <T y={-349} s={24} c={vpsK > 0 ? D.green : D.soft} f={F.mono} w={700} ls={2}>{vpsK > 0 ? "VPS · 24H" : "MEU SAAS"}</T>
      {vpsK > 0 && <circle cx={110} cy={-349} r={7} fill={D.green} opacity={night} />}
      {ROOMS.map((r, i) => {
        const l = lit.find((q) => q.room === r.id);
        const own = l ? interpolate(f, [l.at, l.at + 6], [0, 1], cl) : 0;
        const auto = all ? interpolate(allK, [i / ROOMS.length, (i + 1) / ROOMS.length], [0, 1], cl) : 0;
        const on = Math.max(own, auto);
        const col = ROOM[r.id];
        const isFocus = focus === r.id;
        const flick = l && f < l.at + 6 ? (Math.floor(f / 2) % 2 ? 1 : 0.3) : 1;
        return (
          <g key={r.id} transform={`translate(${r.x} ${r.y})`}>
            <rect x={0} y={0} width={r.w} height={r.h} rx={12} fill={on > 0 ? col : D.bg} opacity={on > 0 ? 0.16 * flick + 0.02 : 1} />
            <rect x={0} y={0} width={r.w} height={r.h} rx={12} fill="none" stroke={on > 0 ? col : D.line} strokeWidth={isFocus && on > 0 ? 6 : 3} opacity={on > 0 ? flick : 1} />
            {on > 0 ? (
              <g opacity={on}>
                <g transform={`translate(${r.w / 2} ${r.h / 2 - 14})`}><RoomIcon id={r.id} c={col} /></g>
                <T x={r.w / 2} y={r.h - 18} s={r.w > 300 ? 22 : 17} c={col} f={F.mono} w={700} ls={1}>{r.label}</T>
              </g>
            ) : (
              <T x={r.w / 2} y={r.h / 2} s={44} c={D.line}>?</T>
            )}
          </g>
        );
      })}
      {/* porta e calcada */}
      <rect x={-30} y={226} width={60} height={34} rx={6} fill={D.panel2} />
      <line x1={-300} y1={262} x2={300} y2={262} stroke={D.line} strokeWidth={4} />
      {walker && walk > 0 && walk < 1 && (
        <g>
          <circle cx={0} cy={240 - walk * 450} r={12} fill={D.yellow} />
          <circle cx={0} cy={240 - walk * 450} r={22} fill={D.yellow} opacity={0.25} />
        </g>
      )}
    </g>
  );
};

// ---------- harness: do caos ao gerente ----------
const GRID13 = Array.from({ length: 12 }).map((_, i) => [((i % 4) - 1.5) * 118, Math.floor(i / 4) * 105 - 20] as [number, number]);
export const CaosGerente: React.FC<Base & { chefe: At; skills?: At; conversa?: At; cafe?: At }> = ({ start, x, y, chefe, skills, conversa, cafe }) => {
  const f = useCurrentFrame();
  const org = useK(chefe.at + 8, 18, io);
  const strings = useK(chefe.at + 4, 10, out);
  const boss = useK(chefe.at, 10, spring);
  const sk = skills?.at;
  const colors = [D.blue, D.purple, D.green, D.orange, D.pink, D.cyan];
  const shake = f < chefe.at ? Math.sin(f * 1.7) * 3 : 0;
  return (
    <g transform={`translate(${x + shake} ${y})`}>
      {/* gerente */}
      <g transform={`translate(0 -220) scale(${boss})`}>
        <rect x={-110} y={-48} width={220} height={96} rx={18} fill={D.yellow} opacity={0.12} stroke={D.yellow} strokeWidth={3} />
        <Robo x={-50} y={2} s={1.1} c={D.yellow} tie expr={f > chefe.at + 26 ? "feliz" : "normal"} seed={3} />
        <T x={40} y={-10} s={26} c={D.yellow} f={F.mono} w={700}>HARNESS</T>
        <T x={40} y={20} s={20} c={D.soft} f={F.mono} w={500}>o gerente</T>
      </g>
      {GRID13.map(([gx, gy], i) => {
        const r1 = random(`cx${i}`) * 2 - 1, r2 = random(`cy${i}`) * 2 - 1;
        const wx = r1 * 250 + Math.sin((f + i * 13) / (6 + i % 4)) * 40;
        const wy = r2 * 140 + 60 + Math.cos((f + i * 7) / (5 + i % 3)) * 30;
        const px = wx + (gx - wx) * org, py = wy + (gy + 40 - wy) * org;
        const clumsy = i === 9;
        const card = sk !== undefined ? interpolate(f, [sk + i * 1.2, sk + i * 1.2 + 10], [0, 1], out) : 0;
        const toss = cafe && clumsy ? interpolate(f, [cafe.at, cafe.at + 14], [0, 1], out) : 0;
        return (
          <g key={i}>
            {strings > 0 && <line x1={0} y1={-172} x2={px} y2={py - 40} stroke={D.yellow} strokeWidth={2} opacity={0.5 * strings} strokeDasharray={`${strings * 400} 400`} />}
            <Robo x={px} y={py} s={0.82} c={colors[i % colors.length]} seed={i + 30} rot={org < 1 ? Math.sin((f + i * 5) / 3) * 10 * (1 - org) : 0} expr={org < 0.5 ? (i % 3 === 0 ? "confuso" : "susto") : clumsy && toss > 0 ? "confuso" : "normal"} />
            {card > 0 && (
              <g transform={`translate(${px + 26 + (clumsy ? toss * 120 : 0)} ${py - 30 - (1 - card) * 180 - (clumsy ? toss * 80 : 0)}) rotate(${clumsy ? toss * 200 : -8})`} opacity={clumsy ? 1 - toss * 0.9 : 1}>
                <rect x={-22} y={-13} width={44} height={26} rx={5} fill={clumsy ? D.orange : D.green} />
                <T y={1} s={11} c={D.bg} f={F.mono} w={700}>{clumsy ? "CAFÉ" : "SKILL"}</T>
              </g>
            )}
          </g>
        );
      })}
      {conversa && f >= conversa.at && (
        <g>
          {[0, 1].map((k) => {
            const p = ((f - conversa.at + k * 14) % 28) / 28;
            const [ax, ay] = GRID13[1], [bx] = GRID13[2];
            return <circle key={k} cx={ax + (bx - ax) * p} cy={ay + 40 - 50 - Math.sin(p * Math.PI) * 40} r={7} fill={D.cyan} />;
          })}
        </g>
      )}
    </g>
  );
};

// ---------- cartoes de marca (escuro) ----------
export const Marcas: React.FC<Base & { items: (At & { name: string; sub?: string; img?: string; imgH?: number; color?: string; main?: boolean })[]; w?: number; h?: number; cols?: number; title?: string }> = ({
  start, x, y, items, w = 250, h = 130, cols = 2, title,
}) => {
  const f = useCurrentFrame();
  const rows = Math.ceil(items.length / cols), gap = 20;
  const tk = useK(start, 8);
  return (
    <g transform={`translate(${x} ${y})`}>
      {title && <T y={-rows * (h + gap) / 2 - 36} s={26} c={D.soft} f={F.mono} w={700} o={tk} ls={2}>{title}</T>}
      {items.map((it, i) => {
        const s = interpolate(f, [it.at, it.at + 8], [0, 1], spring);
        if (s <= 0) return null;
        const r = Math.floor(i / cols), c = i % cols;
        const inRow = Math.min(cols, items.length - r * cols);
        const cx = (c - (inRow - 1) / 2) * (w + gap), cy = (r - (rows - 1) / 2) * (h + gap);
        const col = it.color ?? D.text;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={D.panel} stroke={it.main ? D.yellow : D.line} strokeWidth={it.main ? 5 : 3} />
            {it.img ? (
              <foreignObject x={-w / 2 + 14} y={-h / 2 + 12} width={w - 28} height={it.imgH ?? 60}>
                <Img src={staticFile(it.img)} style={{ display: "block", width: w - 28, height: it.imgH ?? 60, objectFit: "contain" }} />
              </foreignObject>
            ) : (
              <T y={it.sub ? -12 : 0} s={Math.min(38, (w - 30) / (it.name.length * 0.6))} c={col}>{it.name}</T>
            )}
            {it.sub && <T y={h / 2 - 26} s={19} c={it.main ? D.yellow : D.soft} f={F.mono} w={500}>{it.sub}</T>}
          </g>
        );
      })}
    </g>
  );
};

// ---------- contexto: memoria de peixinho x memoria de verdade ----------
export const Memoria: React.FC<Base & { right?: At; learn?: At; again?: At }> = ({ start, x, y, right, learn, again }) => {
  const f = useCurrentFrame();
  const l = useK(start, 10, spring);
  const r = useK(right?.at, 10, spring);
  const ln = useK(learn?.at, 16, io);
  const ag = useK(again?.at, 8, spring);
  const bubbles = [0, 1, 2].map((i) => interpolate(f, [start + 10 + i * 16, start + 16 + i * 16], [0, 1], spring));
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={-250} x2={0} y2={250} stroke={D.line} strokeWidth={3} strokeDasharray="10 10" />
      {/* sem memoria */}
      <g transform={`translate(-150 0) scale(${l})`} style={{ filter: "grayscale(1)" }}>
        <T y={-230} s={22} c={D.soft} f={F.mono} w={700}>SEM CONTEXTO</T>
        <Robo x={0} y={60} s={1.3} c={D.gray} expr="confuso" seed={50} />
        {bubbles.map((b, i) => b > 0 && (
          <g key={i} transform={`translate(${(i - 1) * 20} ${-40 - i * 52}) scale(${b * (0.8 + i * 0.25)})`}>
            <rect x={-80} y={-22} width={160} height={44} rx={14} fill={D.panel2} stroke={D.line} strokeWidth={2} />
            <T s={20} c={D.text} f={F.mono} w={700}>quem é você?</T>
          </g>
        ))}
        <g transform="translate(0 170)">
          <path d="M -40 0 Q -10 -22 20 0 Q -10 22 -40 0 Z M 20 0 L 40 -14 L 40 14 Z" fill={D.orange} />
          <circle cx={-26} cy={-3} r={3} fill={D.bg} />
          <T y={40} s={19} c={D.orange} f={F.mono} w={700}>memória de peixinho</T>
        </g>
      </g>
      {/* com memoria */}
      {r > 0 && (
        <g transform={`translate(150 0) scale(${r})`}>
          <T y={-230} s={22} c={D.blue} f={F.mono} w={700}>COM CONTEXTO</T>
          <Robo x={-10} y={60} s={1.3} c={D.blue} expr={ag > 0 ? "feliz" : "normal"} seed={51} />
          <g transform="translate(0 175)">
            {[0, 1, 2].map((i) => <g key={i}><rect x={-46} y={-30 + i * 22} width={92} height={18} rx={4} fill={D.blue} opacity={0.9} /><rect x={-8} y={-24 + i * 22} width={16} height={5} rx={2} fill={D.bg} /></g>)}
          </g>
          {ln > 0 && ln < 1 && (
            <g transform={`translate(${30 - ln * 30} ${20 + ln * 150})`}>
              <rect x={-30} y={-18} width={60} height={36} rx={4} fill={D.yellow} />
              <T s={13} c={D.bg} f={F.mono} w={700}>como resolvi</T>
            </g>
          )}
          {ag > 0 && (
            <g transform={`translate(0 -60) scale(${ag})`}>
              <rect x={-96} y={-36} width={192} height={72} rx={14} fill={D.blue} />
              <T y={-10} s={17} c={D.bg} f={F.mono} w={700}>problema X de novo?</T>
              <T y={14} s={17} c={D.bg} f={F.mono} w={700}>já sei resolver ✓</T>
            </g>
          )}
        </g>
      )}
    </g>
  );
};

// ---------- grafo: varre tudo x segue o caminho ----------
const GP: [number, number][] = [[0, 0], [-120, -90], [130, -100], [110, 120], [-220, 20], [-240, -170], [-30, -210], [250, -210], [260, 20], [-120, 170], [20, 210], [-250, 200], [230, 200]];
const GE2: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [1, 6], [2, 7], [2, 8], [3, 10], [4, 9], [9, 11], [3, 12], [6, 2], [8, 12]];
export const Grafo: React.FC<Base & { scan?: At; path?: At; title?: string }> = ({ start, x, y, scan, path, title }) => {
  const f = useCurrentFrame();
  const sc = useK(scan?.at, 40, cl);
  const pt = useK(path?.at, 18, io);
  const near = [1, 2, 3];
  const noteK = useK(path ? path.at + 12 : undefined, 8);
  return (
    <g transform={`translate(${x} ${y})`}>
      {title && <T y={-280} s={24} c={D.soft} f={F.mono} w={700} ls={2}>{title}</T>}
      {GE2.map(([a, b], i) => {
        const d = interpolate(f, [start + i, start + i + 10], [0, 1], out);
        const hot = pt > 0 && a === 0 && near.includes(b);
        return <line key={i} x1={GP[a][0]} y1={GP[a][1]} x2={GP[a][0] + (GP[b][0] - GP[a][0]) * d} y2={GP[a][1] + (GP[b][1] - GP[a][1]) * d} stroke={hot ? D.green : D.line} strokeWidth={hot ? 6 : 3} />;
      })}
      {GP.map(([px, py], i) => {
        const s = interpolate(f, [start + 2 + i * 1.5, start + 9 + i * 1.5], [0, 1], spring);
        const scanned = scan && sc > 0 && sc < 1 && px < -300 + sc * 600;
        const lit = pt > 0 && (i === 0 || near.includes(i));
        const dim = pt > 0 && !lit;
        const col = i === 0 ? D.yellow : lit ? D.green : scanned ? D.red : D.panel2;
        return (
          <g key={i} transform={`translate(${px} ${py}) scale(${s})`} opacity={dim ? 0.3 : 1}>
            <circle r={i === 0 ? 38 : 26} fill={col} stroke={i === 0 ? D.yellow : D.line} strokeWidth={3} />
            {i !== 0 && <g>{[-7, 0, 7].map((ly) => <line key={ly} x1={-9} x2={9} y1={ly} y2={ly} stroke={lit || scanned ? D.bg : D.soft} strokeWidth={2.5} />)}</g>}
            {i === 0 && <T s={22} c={D.bg} f={F.mono} w={700}>IA</T>}
          </g>
        );
      })}
      {scan && sc > 0 && sc < 1 && (
        <g>
          <rect x={-300 + sc * 600} y={-250} width={8} height={500} fill={D.red} opacity={0.8} />
          <T y={265} s={26} c={D.red} f={F.mono} w={700}>sem grafo: lê tudo</T>
        </g>
      )}
      {pt > 0 && !(scan && sc > 0 && sc < 1) && <g opacity={noteK}><T y={265} s={26} c={D.green} f={F.mono} w={700}>com grafo: segue o caminho</T></g>}
    </g>
  );
};

// ---------- central de modelos: cada tarefa ao especialista certo ----------
export const Especialistas: React.FC<Base & { label?: string; models: { name: string; badge: string; c: string }[]; routes: (At & { task: string; to: number })[]; gag?: At & { task: string; wrong: number; right: number } }> = ({
  start, x, y, label = "CENTRAL", models, routes, gag,
}) => {
  const f = useCurrentFrame();
  const e = useK(start, 10, spring);
  const mx = (i: number) => (i - (models.length - 1) / 2) * 170;
  const cur = [...routes].reverse().find((r) => f >= r.at);
  const g = gag && f >= gag.at ? interpolate(f, [gag.at, gag.at + 60], [0, 1], cl) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      {/* balcao da central */}
      <rect x={-130} y={-260} width={260} height={70} rx={16} fill={D.purple} opacity={0.15} stroke={D.purple} strokeWidth={3} />
      <T y={-225} s={26} c={D.purple} f={F.mono} w={700}>{label}</T>
      {models.map((m, i) => {
        const on = (cur && cur.to === i && f < cur.at + 50) || (g > 0 && ((g < 0.6 && gag!.wrong === i) || (g >= 0.6 && gag!.right === i)));
        return (
          <g key={i} transform={`translate(${mx(i)} 90)`}>
            {on && <ellipse cx={0} cy={60} rx={70} ry={14} fill={m.c} opacity={0.35} />}
            <rect x={-70} y={-110} width={140} height={190} rx={18} fill={D.panel} stroke={on ? m.c : D.line} strokeWidth={on ? 5 : 3} />
            <Robo x={0} y={-30} s={1.05} c={m.c} seed={60 + i} expr={on ? "feliz" : "normal"} />
            <rect x={-56} y={30} width={112} height={36} rx={8} fill={m.c} />
            <T y={48} s={m.name.length > 7 ? 18 : 22} c={D.bg}>{m.name}</T>
            <T y={-128} s={17} c={D.soft} f={F.mono} w={500}>{m.badge}</T>
          </g>
        );
      })}
      {routes.map((r, i) => {
        const p = interpolate(f, [r.at, r.at + 16], [0, 1], io);
        if (p <= 0 || p >= 1) return null;
        const tx = mx(r.to) * p, ty = -190 + (-20 + 190) * p;
        return (
          <g key={i} transform={`translate(${tx} ${ty})`}>
            <rect x={-70} y={-20} width={140} height={40} rx={8} fill={D.yellow} />
            <T s={17} c={D.bg} f={F.mono} w={700}>{r.task}</T>
          </g>
        );
      })}
      {g > 0 && (
        <g>
          {/* o robo atrapalhado leva a tarefa ao especialista errado: sai um cadeado fofo */}
          {g < 0.6 && (
            <g transform={`translate(${mx(gag!.wrong)} -150)`}>
              <Robo x={-90 + g * 120} y={40} s={0.7} c={D.orange} expr="feliz" seed={77} rot={Math.sin(f / 2) * 6} />
              <g transform={`translate(${-40 + g * 120} 0)`}><rect x={-60} y={-16} width={120} height={32} rx={7} fill={D.yellow} /><T s={14} c={D.bg} f={F.mono} w={700}>{gag!.task}</T></g>
              {g > 0.3 && (
                <g transform={`translate(0 -50) scale(${Math.min(1, (g - 0.3) * 6)})`}>
                  <path d="M -16 -2 V -14 A 16 16 0 0 1 16 -14 V -2" stroke={D.pink} strokeWidth={6} fill="none" />
                  <path d="M 0 30 C -40 4 -30 -18 0 -4 C 30 -18 40 4 0 30 Z" fill={D.pink} />
                  <T x={70} y={0} s={16} c={D.pink} f={F.mono} w={700}>?!</T>
                </g>
              )}
            </g>
          )}
          {g >= 0.6 && (
            <g transform={`translate(${mx(gag!.right)} -150)`}>
              <rect x={-60} y={-16} width={120} height={32} rx={7} fill={D.yellow} />
              <T s={14} c={D.bg} f={F.mono} w={700}>{gag!.task}</T>
              <T y={-34} s={18} c={D.green} f={F.mono} w={700}>corrigido ✓</T>
            </g>
          )}
        </g>
      )}
    </g>
  );
};

// ---------- VPS: apagao em casa x predio 24h ----------
export const Apagao: React.FC<Base & { blackout: At; move: At; sign?: At }> = ({ start, x, y, blackout, move, sign }) => {
  const f = useCurrentFrame();
  const e = useK(start, 10, spring);
  const dark = useK(blackout.at, 3, cl);
  const mv = useK(move.at, 26, io);
  const sg = useK(sign?.at, 8, spring);
  const flash = f >= blackout.at && f < blackout.at + 3;
  const houseX = -150, srvX = 160;
  const bots = [0, 1, 2];
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      {/* casa */}
      <g transform={`translate(${houseX} 40)`} opacity={1 - mv * 0.6}>
        <path d="M -130 -60 L 0 -170 L 130 -60 Z" fill={D.panel2} stroke={D.line} strokeWidth={3} />
        <rect x={-110} y={-60} width={220} height={200} rx={8} fill={dark > 0 ? "#05070A" : "#2A3A55"} stroke={D.line} strokeWidth={3} />
        <T y={170} s={20} c={D.soft} f={F.mono} w={700}>SEU PC EM CASA</T>
        {dark > 0 && <g transform="translate(60 -120)"><path d="M 6 -22 L -10 4 L 2 4 L -6 24 L 12 -4 L 0 -4 Z" fill={D.yellow} /></g>}
      </g>
      {/* predio de servidores */}
      <g transform={`translate(${srvX} 10)`} opacity={0.35 + mv * 0.65}>
        <rect x={-100} y={-170} width={200} height={340} rx={12} fill={D.panel} stroke={mv > 0.9 ? D.green : D.line} strokeWidth={mv > 0.9 ? 5 : 3} />
        {Array.from({ length: 5 }).map((_, k) => (
          <g key={k} transform={`translate(0 ${-130 + k * 62})`}>
            <rect x={-80} y={-20} width={160} height={40} rx={6} fill={D.bg} />
            {[0, 1, 2].map((q) => <circle key={q} cx={-58 + q * 18} cy={0} r={5} fill={D.green} opacity={(Math.floor((f + k * 5 + q * 9) / 8) % 3) ? 1 : 0.3} />)}
          </g>
        ))}
        {sg > 0 && (
          <g transform={`translate(70 -190) rotate(8) scale(${sg})`}>
            <rect x={-48} y={-24} width={96} height={48} rx={12} fill={D.green} />
            <T s={28} c={D.bg}>24h</T>
          </g>
        )}
        <T y={200} s={20} c={D.green} f={F.mono} w={700}>VPS ALUGADA</T>
      </g>
      {/* robos: trabalham em casa, caem no apagao, mudam para a VPS */}
      {bots.map((i) => {
        const fromX = houseX - 60 + i * 60, toX = srvX - 60 + i * 60;
        const bx = fromX + (toX - fromX) * mv;
        const by = mv > 0 && mv < 1 ? 120 - Math.abs(Math.sin(mv * Math.PI * 3)) * 30 : 120;
        if (dark > 0 && mv === 0) {
          return <Robo key={i} x={bx} y={by + 10} s={0.8} eyesOnly expr={(f + i * 9) % 40 < 20 ? "susto" : "normal"} seed={90 + i} />;
        }
        return <Robo key={i} x={bx} y={by} s={0.8} c={[D.blue, D.purple, D.orange][i]} seed={90 + i} expr={mv >= 1 ? "feliz" : "normal"} />;
      })}
      {flash && <rect x={-600} y={-500} width={1200} height={1000} fill="#000" opacity={0.85} />}
    </g>
  );
};

// ---------- balanca de custo (escuro) ----------
export const Balanca: React.FC<Base & { left: string; right: string; leftSub?: string; rightSub?: string; verdict: string; settle: At }> = ({ start, x, y, left, right, leftSub, rightSub, verdict, settle }) => {
  const f = useCurrentFrame();
  const e = useK(start, 10, spring);
  const st = useK(settle.at, 22, { ...cl, easing: Easing.out(Easing.elastic(1.1)) });
  const tilt = 12 * (1 - st);
  const pan = (side: -1 | 1, label: string, sub: string | undefined, c: string) => (
    <g transform={`translate(${side * 170} ${side * Math.sin((tilt * Math.PI) / 180) * 170})`}>
      <line x1={-50} y1={0} x2={0} y2={-80} stroke={D.soft} strokeWidth={3} />
      <line x1={50} y1={0} x2={0} y2={-80} stroke={D.soft} strokeWidth={3} />
      <path d="M -80 0 Q 0 40 80 0 Z" fill={c} />
      <T y={-120} s={28} c={c}>{label}</T>
      {sub && <T y={-92} s={17} c={D.soft} f={F.mono} w={500}>{sub}</T>}
    </g>
  );
  void f;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <path d="M -50 160 L 0 -60 L 50 160 Z" fill={D.panel2} />
      <g transform={`translate(0 -60) rotate(${tilt})`}><rect x={-190} y={-5} width={380} height={10} rx={5} fill={D.soft} /></g>
      <g transform="translate(0 10)">{pan(-1, left, leftSub, D.green)}{pan(1, right, rightSub, D.yellow)}</g>
      <g opacity={st}><T y={210} s={30} c={D.green}>{verdict}</T></g>
    </g>
  );
};

// ---------- GitHub: cofre de versoes, quebra e desfaz ----------
export const Cofre: React.FC<Base & { saves: At[]; quebra?: At; volta?: At; aprova?: At; label?: string }> = ({ start, x, y, saves, quebra, volta, aprova, label = "GITHUB" }) => {
  const f = useCurrentFrame();
  const e = useK(start, 10, spring);
  const qb = quebra && f >= quebra.at;
  const vt = useK(volta?.at, 14, io);
  const ap = useK(aprova?.at, 8, spring);
  const n = saves.filter((s) => f >= s.at).length;
  const bx = (i: number) => (i - 1.5) * 120;
  const glitch = qb && vt === 0 ? (random(`g${Math.floor(f / 2)}`) - 0.5) * 16 : 0;
  return (
    <g transform={`translate(${x + glitch} ${y}) scale(${e})`}>
      <T y={-260} s={26} c={D.gray} f={F.mono} w={700} ls={2}>{label} · HISTÓRICO</T>
      <rect x={-260} y={40} width={520} height={14} rx={6} fill={D.line} />
      {saves.map((s, i) => {
        const k = interpolate(f, [s.at, s.at + 10], [0, 1], { ...cl, easing: Easing.bounce });
        if (k <= 0) return null;
        const bad = i === 3 && qb;
        const gone = bad && vt > 0;
        return (
          <g key={i} transform={`translate(${bx(i)} ${-20 - (1 - k) * 300})`} opacity={gone ? 1 - vt : 1}>
            <rect x={-48} y={-52} width={96} height={110} rx={10} fill={bad ? D.red : D.gray} />
            <rect x={-20} y={-40} width={40} height={8} rx={3} fill={D.bg} />
            <T y={12} s={30} c={D.bg} f={F.mono} w={700}>v{i + 1}</T>
            {bad && <T y={-80} s={22} c={D.red} f={F.mono} w={700}>site quebrou</T>}
          </g>
        );
      })}
      {/* robo que salvou a v4 se esconde */}
      {qb && (
        <g transform={`translate(${bx(3) + 120} 10)`}>
          <Robo x={-vt * 0} y={0} s={0.9} c={D.orange} expr={vt > 0 ? "triste" : "susto"} seed={88} rot={-10} />
        </g>
      )}
      {vt > 0 && ap === 0 && (
        <g transform={`translate(${bx(2)} 150)`}>
          <path d="M 60 0 A 60 30 0 1 1 -60 0" stroke={D.green} strokeWidth={6} fill="none" strokeDasharray={`${vt * 300} 300`} />
          <T y={60} s={26} c={D.green} f={F.mono} w={700}>desfazer: volta pra v3</T>
        </g>
      )}
      {n > 0 && !qb && f < (aprova?.at ?? 1e9) && <T y={170} s={22} c={D.soft} f={F.mono} w={500}>cada mudança vira uma versão</T>}
      {ap > 0 && (
        <g transform={`translate(0 190) scale(${ap})`}>
          <rect x={-170} y={-34} width={340} height={68} rx={16} fill={D.panel} stroke={D.yellow} strokeWidth={4} />
          <T x={-20} s={24} c={D.yellow} f={F.mono} w={700}>mudança sensível?</T>
          <g transform="translate(130 0) rotate(-10)"><rect x={-38} y={-18} width={76} height={36} rx={6} fill="none" stroke={D.green} strokeWidth={4} /><T s={16} c={D.green} f={F.mono} w={700}>EU APROVO</T></g>
        </g>
      )}
    </g>
  );
};

// ---------- Vercel: esteira ate a vitrine ----------
export const Esteira: React.FC<Base & { go: At; done?: At; peek?: At }> = ({ start, x, y, go, done, peek }) => {
  const f = useCurrentFrame();
  const e = useK(start, 10, spring);
  const p = useK(go.at, 40, io);
  const dn = useK(done?.at, 8, spring);
  const pk = useK(peek?.at, 10, spring);
  const belt = f * 4 % 40;
  const boxX = -230 + p * 300;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <T y={-260} s={26} c={D.white} f={F.mono} w={700} ls={2}>VERCEL · PUBLICAÇÃO</T>
      {/* esteira */}
      <rect x={-270} y={40} width={360} height={26} rx={13} fill={D.panel2} />
      {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={-260 + i * 40 + belt} y1={44} x2={-270 + i * 40 + belt} y2={62} stroke={D.line} strokeWidth={4} />)}
      {/* maquina vercel */}
      <g transform="translate(-20 -20)">
        <rect x={-50} y={-60} width={100} height={110} rx={12} fill={D.panel} stroke={D.white} strokeWidth={3} />
        <path d="M 0 -30 L 26 14 L -26 14 Z" fill={D.white} />
      </g>
      {/* caixa do github */}
      {p < 0.98 && (
        <g transform={`translate(${boxX} 8)`} opacity={boxX > -60 && boxX < 20 ? 0 : 1}>
          <rect x={-30} y={-30} width={60} height={60} rx={8} fill={D.gray} />
          <T s={15} c={D.bg} f={F.mono} w={700}>v5</T>
        </g>
      )}
      {/* vitrine */}
      <g transform="translate(190 -10)">
        <rect x={-90} y={-130} width={180} height={200} rx={14} fill={D.panel} stroke={dn > 0 ? D.green : D.line} strokeWidth={4} />
        <rect x={-74} y={-110} width={148} height={110} rx={8} fill={dn > 0 ? "#203047" : D.bg} />
        {dn > 0 && (
          <g transform={`scale(${dn})`} >
            <rect x={-60} y={-98} width={120} height={14} rx={4} fill={D.blue} />
            <rect x={-60} y={-76} width={80} height={10} rx={4} fill={D.soft} />
            <rect x={-60} y={-60} width={100} height={10} rx={4} fill={D.soft} />
            <rect x={-60} y={-40} width={50} height={22} rx={6} fill={D.green} />
          </g>
        )}
        <T y={30} s={18} c={D.soft} f={F.mono} w={700}>SITE NO AR</T>
        {dn > 0 && <g transform={`translate(70 -130) scale(${dn})`}><circle r={24} fill={D.green} /><path d="M -10 0 L -3 8 L 11 -8" stroke={D.bg} strokeWidth={5} fill="none" strokeLinecap="round" /></g>}
        {pk > 0 && <g transform={`translate(-30 ${-40 + (1 - pk) * 60})`}><Robo x={0} y={0} s={0.75} c={D.pink} expr="feliz" seed={99} /></g>}
      </g>
      <T x={-230} y={110} s={18} c={D.soft} f={F.mono} w={500}>do GitHub</T>
      <T x={190} y={110} s={18} c={D.soft} f={F.mono} w={500}>pro cliente</T>
    </g>
  );
};

// ---------- fechamento: 13 robos acenando ----------
export const Tchau: React.FC<Base & { late?: At; dog?: boolean }> = ({ start, x, y, late, dog }) => {
  const f = useCurrentFrame();
  const colors = [D.blue, D.yellow, D.purple, D.green, D.orange, D.pink, D.cyan];
  const lt = useK(late?.at, 8, spring);
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 12 }).map((_, i) => {
        const s = interpolate(f, [start + i * 1.5, start + 8 + i * 1.5], [0, 1], spring);
        const r = Math.floor(i / 6), c = i % 6;
        return <Robo key={i} x={(c - 2.5) * 88} y={r * 90} s={0.85 * s} c={colors[i % 7]} seed={i + 120} expr="feliz" rot={Math.sin((f + i * 4) / 4) * 8} />;
      })}
      {lt > 0 && <Robo x={300} y={90} s={0.85 * lt} c={D.orange} expr="feliz" seed={140} rot={Math.sin(f / 3) * 14} />}
      {dog && <Dog x={-300} y={190} s={0.7} />}
    </g>
  );
};
