import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "./theme";
import { Sketch, sk, usePop } from "./sketch";

// Cenas da videoaula "estrutura de agentes de IA" (Designer, 10/12/2026).
// Coordenadas do palco; `start` = frame de entrada. Tempos internos chegam como {at: frame} (o pipeline converte "t").
type Base = { start: number; x: number; y: number; seed?: number };
type At = { at: number };
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = { ...clamp, easing: Easing.out(Easing.cubic) };
const back = { ...clamp, easing: Easing.out(Easing.back(1.7)) };

const Txt: React.FC<{ x?: number; y?: number; size: number; font?: string; weight?: number; fill?: string; anchor?: "start" | "middle" | "end"; opacity?: number; children: React.ReactNode }> = ({
  x = 0, y = 0, size, font = F.display, weight = 800, fill = C.ink, anchor = "middle", opacity = 1, children,
}) => (
  <text x={x} y={y} fontFamily={font} fontWeight={weight} fontSize={size} fill={fill} textAnchor={anchor} dominantBaseline="middle" opacity={opacity}>{children}</text>
);

const useT = (at: number | undefined, dur = 10, e: { extrapolateLeft: "clamp"; extrapolateRight: "clamp"; easing?: (t: number) => number } = ease) => {
  const f = useCurrentFrame();
  return at === undefined ? 0 : interpolate(f, [at, at + dur], [0, 1], e);
};

// ---------- robozinho (agente) ----------
export const Bot: React.FC<{ x: number; y: number; s?: number; color?: string; seed?: number; blink?: boolean; mood?: "ok" | "neutro" }> = ({ x, y, s = 1, color = C.white, seed = 900, mood = "neutro" }) => {
  const f = useCurrentFrame();
  const eye = (f + seed) % 90 < 4 ? 1.5 : 9; // pisca de vez em quando
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sketch paths={sk.line(0, -46, 0, -30, { seed, strokeWidth: 4 })} />
      <circle cx={0} cy={-50} r={7} fill={C.alert} stroke={C.ink} strokeWidth={3} />
      <Sketch paths={sk.rect(-34, -30, 68, 56, { seed: seed + 1, fill: color, roughness: 0.7 })} />
      <Sketch paths={sk.rect(-34, -30, 68, 56, { seed: seed + 2, strokeWidth: 4, roughness: 0.9 })} />
      <ellipse cx={-13} cy={-4} rx={6} ry={eye / 1.4} fill={C.ink} />
      <ellipse cx={13} cy={-4} rx={6} ry={eye / 1.4} fill={C.ink} />
      <path d={mood === "ok" ? "M -11 11 Q 0 19 11 11" : "M -9 13 L 9 13"} stroke={C.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------- 1. o time de agentes do SaaS ----------
export const AgentTeam: React.FC<Base & { count?: number; title?: string; groups?: (At & { label: string; color: string; idx: number[] })[] }> = ({
  start, x, y, count = 13, title, groups = [],
}) => {
  const f = useCurrentFrame();
  const cols = 5, gx = 108, gy = 112;
  const rows = Math.ceil(count / cols);
  const colorOf = (i: number) => {
    let c: string = C.white;
    for (const g of groups) if (f >= g.at && g.idx.includes(i)) c = g.color;
    return c;
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      {title && <Txt y={-rows * gy / 2 - 46} size={38} opacity={useT(start, 8)}>{title}</Txt>}
      {Array.from({ length: count }).map((_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const inRow = Math.min(cols, count - r * cols);
        const bx = (c - (inRow - 1) / 2) * gx, by = (r - (rows - 1) / 2) * gy + 10;
        const s = interpolate(f, [start + 3 + i * 2, start + 9 + i * 2], [0, 1], back);
        if (s <= 0) return null;
        return <Bot key={i} x={bx} y={by} s={0.95 * s} color={colorOf(i)} seed={900 + i * 3} />;
      })}
      {groups.map((g, k) => {
        const t = useT(g.at, 8, back);
        if (t <= 0) return null;
        const w = 168, gxp = (k - (groups.length - 1) / 2) * (w + 14);
        return (
          <g key={k} transform={`translate(${gxp} ${rows * gy / 2 + 50}) scale(${t})`}>
            <Sketch paths={sk.rect(-w / 2, -26, w, 52, { seed: 950 + k, fill: g.color, roughness: 0.6 })} />
            <Sketch paths={sk.rect(-w / 2, -26, w, 52, { seed: 960 + k, strokeWidth: 3 })} />
            <Txt size={g.label.length > 10 ? 22 : 26}>{g.label}</Txt>
          </g>
        );
      })}
    </g>
  );
};

// ---------- 2. harness: o maestro dos agentes ----------
// fases: inicio (hub + agentes + fios), talk (conversam entre si), skills (pedem skills), context (camada de contexto), llm (chamadas de LLM)
export const HarnessHub: React.FC<Base & { label?: string; talk?: At; skills?: At; context?: At; llm?: At; notes?: { talk?: string; skills?: string; context?: string; llm?: string; start?: string } }> = ({
  start, x, y, label = "HARNESS", talk, skills, context, llm, notes = {},
}) => {
  const f = useCurrentFrame();
  const { scale, visible } = usePop(start);
  void visible;
  const wire = interpolate(f, [start + 6, start + 20], [0, 1], ease);
  const ag: [number, number][] = [[-215, -95], [215, -95], [-215, 135], [215, 135]];
  const phase = [talk, skills, context, llm].reduce((p, a, i) => (a && f >= a.at ? i + 1 : p), 0);
  const noteTxt = [notes.start ?? "orquestra os agentes", notes.talk ?? "conversam entre si", notes.skills ?? "pedem skills", notes.context ?? "camada de contexto", notes.llm ?? "chamadas de LLM"][phase];
  const noteAt = [start + 10, talk?.at, skills?.at, context?.at, llm?.at][phase] ?? start;
  const nt = interpolate(f, [noteAt, noteAt + 8], [0, 1], ease);
  // mensagens: bolinhas viajando agente -> hub -> agente
  const msg = (from: number, to: number, off: number) => {
    if (!talk || f < talk.at) return null;
    const p = ((f - talk.at + off) % 30) / 30;
    const a = ag[from], b = ag[to];
    const vy = a[1] < 0 ? -64 : 112; // contorna o hub por cima ou por baixo
    const pt = [a[0] + (b[0] - a[0]) * p, (1 - p) * (1 - p) * a[1] + 2 * (1 - p) * p * (vy * 2 - (a[1] + b[1]) / 2) + p * p * b[1]];
    return <circle cx={pt[0]} cy={pt[1]} r={10} fill={C.pen} stroke={C.ink} strokeWidth={2.5} />;
  };
  const sk1 = useT(skills?.at, 14);
  const ctx = useT(context?.at, 10, back);
  const llmT = useT(llm?.at, 10, back);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* fios */}
      {ag.map(([ax, ay], i) => (
        <Sketch key={i} draw={wire} paths={sk.line(ax * 0.72, ay * 0.72 + 6, ax * 0.3, ay * 0.3 + 14, { seed: 970 + i, strokeWidth: 4, stroke: phase >= 1 ? C.pen : C.inkSoft })} />
      ))}
      {/* hub */}
      <Sketch paths={sk.rect(-110, -30, 220, 96, { seed: 980, fill: C.marker, roughness: 0.6 })} />
      <Sketch paths={sk.rect(-110, -30, 220, 96, { seed: 981, strokeWidth: 5 })} />
      <Txt y={6} size={38}>{label}</Txt>
      <Txt y={44} size={22} font={F.hand} weight={700} fill={C.inkSoft}>o maestro</Txt>
      {/* agentes */}
      {ag.map(([ax, ay], i) => {
        const s = interpolate(f, [start + 4 + i * 3, start + 12 + i * 3], [0, 1], back);
        return <Bot key={i} x={ax} y={ay} s={0.95 * s} seed={990 + i * 5} mood={phase >= 2 ? "ok" : "neutro"} color={i === 2 && ctx > 0 ? C.postitBlue : C.white} />;
      })}
      {msg(0, 1, 0)}{msg(3, 2, 15)}{msg(1, 0, 15)}{msg(2, 3, 0)}
      {/* skills: cartas saindo da gaveta e entrando no agente da direita */}
      {skills && f >= skills.at && (
        <g>
          {["e-mail", "planilha", "site"].map((s, i) => {
            const k = interpolate(f, [skills.at + i * 6, skills.at + i * 6 + 14], [0, 1], ease);
            const x0 = -110 + i * 110, y0 = -240, x1 = 215 + 2, y1 = -168 - i * 38;
            const px = x0 + (x1 - x0) * k, py = y0 + (y1 - y0) * k;
            return (
              <g key={i} transform={`translate(${px} ${py}) scale(${1 - 0.35 * k})`}>
                <Sketch paths={sk.rect(-48, -20, 96, 40, { seed: 1000 + i, fill: C.postitGreen, roughness: 0.5 })} />
                <Sketch paths={sk.rect(-48, -20, 96, 40, { seed: 1003 + i, strokeWidth: 3 })} />
                <Txt size={20} font={F.mono} weight={700}>{s}</Txt>
              </g>
            );
          })}
          <g opacity={sk1}>
            <Txt x={-110} y={-268} size={22} font={F.mono} weight={700} fill={C.inkSoft} anchor="start">SKILLS</Txt>
          </g>
        </g>
      )}
      {/* camada de contexto: pasta azul envolvendo um agente */}
      {ctx > 0 && (
        <g transform={`translate(-215 135) scale(${ctx})`}>
          <Sketch paths={sk.ellipse(0, -6, 150, 140, { seed: 1010, strokeWidth: 4, stroke: C.pen })} />
          <g transform="translate(66 -52) rotate(8)">
            <Sketch paths={sk.rect(-26, -32, 52, 64, { seed: 1011, fill: C.white, roughness: 0.6 })} />
            <Sketch paths={sk.rect(-26, -32, 52, 64, { seed: 1012, strokeWidth: 3 })} />
            {[-16, -4, 8, 20].map((ly, i) => <line key={i} x1={-16} x2={16 - (i % 2) * 8} y1={ly} y2={ly} stroke={C.inkSoft} strokeWidth={3} />)}
          </g>
        </g>
      )}
      {/* chamadas de LLM: chip acima do hub ligado ao contexto */}
      {llmT > 0 && (
        <g>
          <g transform={`translate(0 -150) scale(${llmT})`}>
            <Sketch paths={sk.rect(-64, -34, 128, 68, { seed: 1020, fill: C.ink, roughness: 0.6 })} />
            <Txt size={30} font={F.mono} weight={700} fill={C.marker}>LLM</Txt>
            {[-44, -14, 16, 46].map((px, i) => <line key={i} x1={px} x2={px} y1={-34} y2={-46} stroke={C.ink} strokeWidth={4} />)}
          </g>
          <Sketch draw={llmT} paths={sk.line(0, -116, 0, -34, { seed: 1021, strokeWidth: 4, stroke: C.pen })} />
        </g>
      )}
      <g transform={`translate(0 ${255 + (1 - nt) * 12})`} opacity={nt}>
        <Txt size={36} font={F.hand} weight={700} fill={C.pen}>{noteTxt}</Txt>
      </g>
    </g>
  );
};

// ---------- 3. cartoes de marca (logo oficial quando existe, nome escrito quando nao) ----------
export const BrandCards: React.FC<Base & { items: (At & { name: string; sub?: string; img?: string; bg?: string; imgH?: number })[]; cols?: number; w?: number; h?: number; title?: string }> = ({
  x, y, items, cols = 2, w = 250, h = 150, title, start,
}) => {
  const f = useCurrentFrame();
  const rows = Math.ceil(items.length / cols), gap = 22;
  return (
    <g transform={`translate(${x} ${y})`}>
      {title && <Txt y={-rows * (h + gap) / 2 - 40} size={34} fill={C.inkSoft} opacity={useT(start, 8)}>{title}</Txt>}
      {items.map((it, i) => {
        const s = interpolate(f, [it.at, it.at + 8], [0, 1], back);
        if (s <= 0) return null;
        const r = Math.floor(i / cols), c = i % cols;
        const inRow = Math.min(cols, items.length - r * cols);
        const cx = (c - (inRow - 1) / 2) * (w + gap), cy = (r - (rows - 1) / 2) * (h + gap);
        const rot = ((i * 37) % 5) - 2;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s})`}>
            <rect x={-w / 2 + 6} y={-h / 2 + 7} width={w} height={h} fill={C.shade} />
            <Sketch paths={sk.rect(-w / 2, -h / 2, w, h, { seed: 1100 + i, fill: it.bg ?? C.white, roughness: 0.5 })} />
            {it.img ? (
              <foreignObject x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={(it.imgH ?? h - 20)}>
                <Img src={staticFile(it.img)} style={{ display: "block", width: w - 20, height: it.imgH ?? h - 20, objectFit: "contain" }} />
              </foreignObject>
            ) : (
              <Txt y={it.sub ? -12 : 0} size={Math.min(40, (w - 30) / (it.name.length * 0.62))} fill={it.bg && it.bg !== C.white ? C.white : C.ink}>{it.name}</Txt>
            )}
            {it.sub && <Txt y={it.img ? h / 2 - 24 : 34} size={24} font={F.hand} weight={700} fill={it.bg && it.bg !== C.white ? C.white : C.inkSoft}>{it.sub}</Txt>}
            <Sketch paths={sk.rect(-w / 2, -h / 2, w, h, { seed: 1120 + i, strokeWidth: 3.5 })} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- 4. contexto no atendimento: resolve, guarda, resolve o parecido mais rapido ----------
export const MemoryLoop: React.FC<Base & { learn?: At; again?: At; happy?: At; label?: string }> = ({ start, x, y, learn, again, happy, label = "MEMÓRIA" }) => {
  const f = useCurrentFrame();
  const { scale, visible } = usePop(start);
  void visible;
  const t1 = interpolate(f, [start + 4, start + 14], [0, 1], ease);
  const solved1 = interpolate(f, [start + 22, start + 28], [0, 1], back);
  const l = useT(learn?.at, 14);
  const a = useT(again?.at, 10, back);
  const pull = useT(again ? again.at + 10 : undefined, 10);
  const h = useT(happy?.at, 24);
  const Bubble: React.FC<{ bx: number; by: number; text: string; k: number; ok: number }> = ({ bx, by, text, k, ok }) =>
    k <= 0 ? null : (
      <g transform={`translate(${bx} ${by}) scale(${k})`}>
        <Sketch paths={sk.rect(-110, -30, 220, 60, { seed: 1200 + by, fill: C.white, roughness: 0.5 })} />
        <Sketch paths={sk.rect(-110, -30, 220, 60, { seed: 1201 + by, strokeWidth: 3 })} />
        <Txt size={24} font={F.hand} weight={700}>{text}</Txt>
        {ok > 0 && (
          <g transform={`translate(122 0) scale(${ok})`}>
            <circle r={22} fill={C.gain} stroke={C.ink} strokeWidth={3} />
            <path d="M -10 0 L -3 8 L 11 -8" stroke={C.white} strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Bot x={-150} y={-30} s={1.15} seed={1230} mood={h > 0 ? "ok" : "neutro"} />
      <Txt x={-150} y={40} size={22} font={F.hand} weight={700} fill={C.inkSoft}>agente de atendimento</Txt>
      <Bubble bx={110} by={-170} text="cliente: problema X" k={t1} ok={solved1} />
      {/* memoria */}
      <g transform="translate(110 130)">
        <Sketch paths={sk.rect(-110, -50, 220, 100, { seed: 1240, fill: C.postitBlue, roughness: 0.6 })} />
        <Sketch paths={sk.rect(-110, -50, 220, 100, { seed: 1241, strokeWidth: 4 })} />
        <Txt y={-24} size={26}>{label}</Txt>
        {l > 0 && (
          <g transform={`translate(${-40 + 40 * l} ${-160 * (1 - l) + 14})`}>
            <Sketch paths={sk.rect(-60, -16, 120, 32, { seed: 1242, fill: C.postitYellow, roughness: 0.5 })} />
            <Txt size={18} font={F.hand} weight={700}>como resolvi X</Txt>
          </g>
        )}
      </g>
      {l > 0 && <Sketch draw={l} paths={sk.line(110, -132, 110, 74, { seed: 1243, strokeWidth: 4, stroke: C.pen })} />}
      <Bubble bx={110} by={-40} text="cliente: problema X'" k={a} ok={useT(again ? again.at + 18 : undefined, 6, back)} />
      {pull > 0 && <Sketch draw={pull} paths={sk.curve([[0, 120], [-60, 90], [-120, 30]], { seed: 1244, strokeWidth: 4, stroke: C.gain })} />}
      {/* satisfacao */}
      {h > 0 && (
        <g transform="translate(-150 150)">
          <Txt y={-34} size={22} font={F.hand} weight={700} fill={C.inkSoft}>satisfação</Txt>
          <Sketch paths={sk.rect(-90, -14, 180, 28, { seed: 1250, fill: C.white, roughness: 0.4 })} />
          <rect x={-88} y={-12} width={176 * (0.35 + 0.6 * h)} height={24} fill={C.gain} />
          <Sketch paths={sk.rect(-90, -14, 180, 28, { seed: 1251, strokeWidth: 3 })} />
        </g>
      )}
    </g>
  );
};

// ---------- 5. grafo de conhecimento: a IA segue um caminho em vez de varrer tudo ----------
const GN: { p: [number, number]; kind: "main" | "doc" | "txt" | "file"; near?: boolean; label?: string }[] = [
  { p: [40, 10], kind: "main", label: "nó principal" },
  { p: [-90, -90], kind: "doc", near: true, label: "documento" },
  { p: [170, -80], kind: "txt", near: true, label: "texto" },
  { p: [150, 130], kind: "file", near: true, label: "arquivo" },
  { p: [-200, 30], kind: "file" }, { p: [-230, -170], kind: "txt" }, { p: [-40, -210], kind: "doc" },
  { p: [250, -200], kind: "file" }, { p: [270, 30], kind: "doc" }, { p: [-110, 170], kind: "txt" }, { p: [40, 210], kind: "doc" }, { p: [-250, 190], kind: "doc" },
];
const GE: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [1, 6], [2, 7], [2, 8], [3, 10], [4, 9], [9, 11], [3, 8], [6, 2]];
export const KnowledgeGraph: React.FC<Base & { scan?: At; path?: At; note?: At; title?: string }> = ({ start, x, y, scan, path, note, title }) => {
  const f = useCurrentFrame();
  const { scale, visible } = usePop(start);
  void visible;
  const sc = useT(scan?.at, 26, clamp);
  const scanOff = scan && f > scan.at + 34;
  const pth = useT(path?.at, 16);
  const pathNote = useT(note ? note.at : path ? path.at + 14 : undefined, 8);
  const qx = -270, qy = -10;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {title && <Txt y={-270} size={32} fill={C.inkSoft}>{title}</Txt>}
      {GE.map(([a, b], i) => {
        const d = interpolate(f, [start + 4 + i, start + 14 + i], [0, 1], ease);
        const hot = pth > 0 && a === 0 && GN[b].near;
        return <Sketch key={i} draw={d} paths={sk.line(...GN[a].p, ...GN[b].p, { seed: 1300 + i, strokeWidth: hot ? 6 : 3, stroke: hot ? C.gain : C.gridStrong })} />;
      })}
      {GN.map((n, i) => {
        const s = interpolate(f, [start + 2 + i * 2, start + 9 + i * 2], [0, 1], back);
        if (s <= 0) return null;
        const lit = pth > 0 && (n.kind === "main" || n.near);
        const dim = pth > 0 && !lit;
        const fill = n.kind === "main" ? C.marker : lit ? C.postitGreen : C.white;
        const r = n.kind === "main" ? 44 : 30;
        return (
          <g key={i} transform={`translate(${n.p[0]} ${n.p[1]}) scale(${s})`} opacity={dim ? 0.35 : 1}>
            <Sketch paths={sk.circle(0, 0, r * 2, { seed: 1320 + i, fill, roughness: 0.6 })} />
            <Sketch paths={sk.circle(0, 0, r * 2, { seed: 1340 + i, strokeWidth: n.kind === "main" ? 5 : 3.5 })} />
            {n.kind === "doc" && <g>{[-10, 0, 10].map((ly) => <line key={ly} x1={-12} x2={12} y1={ly} y2={ly} stroke={C.ink} strokeWidth={3} />)}</g>}
            {n.kind === "txt" && <Txt size={22} font={F.mono} weight={700}>Aa</Txt>}
            {n.kind === "file" && <path d="M -10 -13 H 4 L 11 -6 V 13 H -10 Z" stroke={C.ink} strokeWidth={3} fill="none" />}
            {n.kind === "main" && <Txt size={26} font={F.mono} weight={700}>★</Txt>}
            {lit && n.label && <Txt y={r + 22} size={22} font={F.hand} weight={700} fill={n.kind === "main" ? C.ink : C.gain}>{n.label}</Txt>}
          </g>
        );
      })}
      {/* varredura: sem grafo, a busca passa por tudo */}
      {scan && sc > 0 && !scanOff && (
        <g>
          <rect x={-290 + 580 * sc} y={-240} width={14} height={480} fill={C.alert} opacity={0.5} />
          <Txt y={-268} size={28} font={F.hand} weight={700} fill={C.alert}>sem grafo: varre tudo</Txt>
        </g>
      )}
      {/* pergunta da IA seguindo o caminho */}
      {pth > 0 && (
        <g>
          <g transform={`translate(${qx} ${qy})`}>
            <Sketch paths={sk.rect(-44, -26, 88, 52, { seed: 1360, fill: C.ink, roughness: 0.5 })} />
            <Txt size={26} font={F.mono} weight={700} fill={C.marker}>IA ?</Txt>
          </g>
          <Sketch draw={pth} paths={sk.curve([[qx + 44, qy], [-120, 60], [GN[0].p[0] - 44, GN[0].p[1]]], { seed: 1361, strokeWidth: 6, stroke: C.gain })} />
          <g transform={`translate(0 ${268})`} opacity={pathNote}>
            <Txt size={32} font={F.hand} weight={700} fill={C.gain}>com grafo: segue o caminho</Txt>
          </g>
        </g>
      )}
    </g>
  );
};

// ---------- 6. roteador de modelos: cada tarefa vai para o modelo certo ----------
export const ModelRouter: React.FC<Base & { label?: string; tasks: string[]; models: string[]; routes: (At & { task: number; model: number })[] }> = ({ start, x, y, label = "ROTEADOR", tasks, models, routes }) => {
  const f = useCurrentFrame();
  const { scale, visible } = usePop(start);
  void visible;
  const tY = (i: number) => (i - (tasks.length - 1) / 2) * 120;
  const mY = (i: number) => (i - (models.length - 1) / 2) * 92;
  const live = routes.filter((r) => f >= r.at);
  const cur = live[live.length - 1];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Txt x={-200} y={-tasks.length * 60 - 40} size={24} font={F.mono} weight={700} fill={C.inkSoft}>TAREFA</Txt>
      <Txt x={215} y={-models.length * 46 - 40} size={24} font={F.mono} weight={700} fill={C.inkSoft}>MODELO</Txt>
      {/* fios ativos */}
      {live.map((r, i) => {
        const d = interpolate(f, [r.at, r.at + 12], [0, 1], ease);
        const on = r === cur;
        return (
          <g key={i}>
            <Sketch draw={Math.min(1, d * 2)} paths={sk.line(-110, tY(r.task), -55, 0, { seed: 1400 + i, strokeWidth: on ? 6 : 3, stroke: on ? C.pen : C.gridStrong })} />
            <Sketch draw={Math.max(0, d * 2 - 1)} paths={sk.line(55, 0, 140, mY(r.model), { seed: 1410 + i, strokeWidth: on ? 6 : 3, stroke: on ? C.pen : C.gridStrong })} />
          </g>
        );
      })}
      {tasks.map((t, i) => {
        const s = interpolate(f, [start + 3 + i * 3, start + 10 + i * 3], [0, 1], back);
        const on = cur && cur.task === i;
        return (
          <g key={i} transform={`translate(-200 ${tY(i)}) scale(${s})`}>
            <Sketch paths={sk.rect(-92, -40, 184, 80, { seed: 1420 + i, fill: on ? C.marker : C.white, roughness: 0.5 })} />
            <Sketch paths={sk.rect(-92, -40, 184, 80, { seed: 1425 + i, strokeWidth: 3 })} />
            {t.split("|").map((ln, k, arr) => <Txt key={k} y={(k - (arr.length - 1) / 2) * 28} size={24} font={F.hand} weight={700}>{ln}</Txt>)}
          </g>
        );
      })}
      {/* roteador */}
      <g>
        <Sketch paths={sk.circle(0, 0, 120, { seed: 1430, fill: C.ink, roughness: 0.5 })} />
        <Txt y={-6} size={label.length > 9 ? 17 : 22} font={F.mono} weight={700} fill={C.marker}>{label}</Txt>
        <Txt y={20} size={16} font={F.mono} weight={700} fill={C.white}>escolhe</Txt>
      </g>
      {models.map((m, i) => {
        const s = interpolate(f, [start + 8 + i * 3, start + 15 + i * 3], [0, 1], back);
        const on = cur && cur.model === i && f >= cur.at + 8;
        return (
          <g key={i} transform={`translate(215 ${mY(i)}) scale(${s * (on ? 1.08 : 1)})`}>
            <Sketch paths={sk.rect(-74, -32, 148, 64, { seed: 1440 + i, fill: on ? C.postitGreen : C.white, roughness: 0.5 })} />
            <Sketch paths={sk.rect(-74, -32, 148, 64, { seed: 1446 + i, strokeWidth: on ? 4.5 : 3 })} />
            <Txt size={m.length > 8 ? 20 : 26}>{m}</Txt>
          </g>
        );
      })}
    </g>
  );
};

// ---------- 7. VPS: seu PC em casa x o computador alugado no servidor ----------
const Spark: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 6 -26 L -12 4 L 2 4 L -6 26 L 14 -6 L 0 -6 Z" fill={C.marker} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
);
export const VpsServer: React.FC<Base & { risks?: At; server?: At; always?: At; secure?: At; rent?: At; labelPc?: string; labelVps?: string }> = ({
  start, x, y, risks, server, always, secure, rent, labelPc = "SEU PC", labelVps = "VPS",
}) => {
  const f = useCurrentFrame();
  const { scale, visible } = usePop(start);
  void visible;
  const r = useT(risks?.at, 10, back);
  const sv = useT(server?.at, 10, back);
  const al = useT(always?.at, 10, back);
  const se = useT(secure?.at, 10, back);
  const rn = useT(rent?.at, 12);
  const blink = (k: number) => (Math.floor((f + k * 7) / 9) % 3 === 0 ? 0.35 : 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* PC em casa */}
      <g transform="translate(-150 0)">
        <Txt y={-200} size={30}>{labelPc}</Txt>
        <path d="M -90 -120 L 0 -175 L 90 -120" stroke={C.ink} strokeWidth={5} fill="none" strokeLinejoin="round" />
        <Sketch paths={sk.rect(-90, -120, 180, 170, { seed: 1500, fill: C.white, roughness: 0.5 })} />
        <Sketch paths={sk.rect(-90, -120, 180, 170, { seed: 1501, strokeWidth: 4 })} />
        <Sketch paths={sk.rect(-50, -80, 100, 66, { seed: 1502, fill: r > 0 ? C.ink : C.postitBlue, roughness: 0.5 })} />
        <Sketch paths={sk.rect(-50, -80, 100, 66, { seed: 1503, strokeWidth: 3 })} />
        <line x1={0} x2={0} y1={-14} y2={6} stroke={C.ink} strokeWidth={4} />
        <line x1={-26} x2={26} y1={8} y2={8} stroke={C.ink} strokeWidth={4} />
        {r > 0 && (
          <g opacity={r}>
            <Spark x={-80} y={-150} s={1.2 * r} />
            <g transform={`translate(84 -160) scale(${r})`}>
              {[16, 30, 44].map((rr, i) => <path key={i} d={`M ${-rr * 0.7} ${-rr * 0.2} Q 0 ${-rr} ${rr * 0.7} ${-rr * 0.2}`} stroke={C.inkSoft} strokeWidth={4} fill="none" />)}
              <line x1={-22} y1={-40} x2={22} y2={4} stroke={C.alert} strokeWidth={6} strokeLinecap="round" />
            </g>
            <Txt y={84} size={22} font={F.hand} weight={700} fill={C.alert}>queda de luz e de internet</Txt>
          </g>
        )}
      </g>
      {/* servidor alugado */}
      {sv > 0 && (
        <g transform={`translate(170 0) scale(${sv})`}>
          <Txt y={-200} size={30}>{labelVps}</Txt>
          <Sketch paths={sk.ellipse(0, -150, 210, 70, { seed: 1510, fill: C.white, roughness: 0.6, strokeWidth: 3 })} />
          <Txt y={-150} size={20} font={F.hand} weight={700} fill={C.inkSoft}>servidor</Txt>
          {[0, 1, 2].map((k) => (
            <g key={k} transform={`translate(0 ${-90 + k * 62})`}>
              <Sketch paths={sk.rect(-80, -26, 160, 52, { seed: 1520 + k, fill: C.ink, roughness: 0.5 })} />
              <circle cx={-56} cy={0} r={7} fill={C.gain} opacity={blink(k)} />
              <circle cx={-36} cy={0} r={7} fill={C.gain} opacity={blink(k + 3)} />
              {[10, 26, 42, 58].map((lx) => <line key={lx} x1={lx} x2={lx} y1={-12} y2={12} stroke={C.inkSoft} strokeWidth={4} />)}
            </g>
          ))}
          <Txt y={110} size={22} font={F.hand} weight={700} fill={C.inkSoft}>computador alugado</Txt>
          {al > 0 && (
            <g transform={`translate(96 -110) rotate(10) scale(${al})`}>
              <Sketch paths={sk.circle(0, 0, 96, { seed: 1530, fill: C.marker, roughness: 0.5 })} />
              <Txt y={2} size={28}>24/7</Txt>
            </g>
          )}
          {se > 0 && (
            <g transform={`translate(-96 60) scale(${se})`}>
              <Sketch paths={sk.rect(-24, -10, 48, 40, { seed: 1540, fill: C.gain, roughness: 0.4 })} />
              <path d="M -14 -10 V -22 A 14 14 0 0 1 14 -22 V -10" stroke={C.ink} strokeWidth={5} fill="none" />
              <Sketch paths={sk.rect(-24, -10, 48, 40, { seed: 1541, strokeWidth: 3 })} />
            </g>
          )}
        </g>
      )}
      {rn > 0 && (
        <g opacity={rn}>
          <Sketch draw={rn} paths={sk.curve([[-60, 140], [10, 175], [80, 140]], { seed: 1550, strokeWidth: 4, stroke: C.pen })} />
          <Txt y={200} size={28} font={F.hand} weight={700} fill={C.pen}>você aluga um espaço de máquina</Txt>
        </g>
      )}
    </g>
  );
};

// ---------- 8. balanca de custo: aluguel da VPS x luz do PC ligado o dia todo ----------
export const CostBalance: React.FC<Base & { left: string; right: string; leftSub?: string; rightSub?: string; verdict?: string; settle?: At }> = ({
  start, x, y, left, right, leftSub, rightSub, verdict = "≈ o mesmo custo", settle,
}) => {
  void useCurrentFrame;
  const { scale, visible } = usePop(start);
  void visible;
  const st = useT(settle?.at ?? start + 12, 18, { ...clamp, easing: Easing.out(Easing.elastic(1.2)) });
  const tilt = -9 * (1 - st);
  const pan = (side: -1 | 1, label: string, sub?: string) => (
    <g transform={`translate(${side * 180} ${side * Math.sin((tilt * Math.PI) / 180) * 180})`}>
      <line x1={-50} y1={0} x2={0} y2={-70} stroke={C.ink} strokeWidth={3} />
      <line x1={50} y1={0} x2={0} y2={-70} stroke={C.ink} strokeWidth={3} />
      <path d="M -90 0 Q 0 46 90 0 Z" fill={side < 0 ? C.postitBlue : C.postitYellow} stroke={C.ink} strokeWidth={4} />
      <Txt y={-110} size={28}>{label}</Txt>
      {sub && <Txt y={-80} size={20} font={F.hand} weight={700} fill={C.inkSoft}>{sub}</Txt>}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M -60 150 L 0 -60 L 60 150 Z" fill={C.white} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <g transform={`translate(0 -60) rotate(${tilt})`}>
        <Sketch paths={sk.line(-190, 0, 190, 0, { seed: 1600, strokeWidth: 7 })} />
      </g>
      <g transform="translate(0 10)">{pan(-1, left, leftSub)}{pan(1, right, rightSub)}</g>
      <g opacity={st}><Txt y={200} size={34} font={F.hand} weight={700} fill={C.gain}>{verdict}</Txt></g>
    </g>
  );
};

// ---------- 9. navegador com rolagem rapida de uma pagina ----------
export const BrowserScroll: React.FC<Base & { src: string; url: string; w?: number; h?: number; imgH: number; scroll?: number; dur?: number; delay?: number }> = ({
  start, x, y, src, url, w = 600, h = 470, imgH, scroll, dur = 45, delay = 8,
}) => {
  const f = useCurrentFrame();
  const { scale, visible } = usePop(start);
  void visible;
  const vh = h - 56;
  const max = Math.max(0, Math.min(scroll ?? imgH - vh, imgH - vh));
  const p = interpolate(f, [start + delay, start + delay + dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const id = `clip${start}${Math.round(x)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={14} fill={C.shade} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#1f2230" stroke={C.ink} strokeWidth={4} />
      {[0, 1, 2].map((i) => <circle key={i} cx={-w / 2 + 24 + i * 22} cy={-h / 2 + 24} r={7} fill={[C.alert, C.marker, C.gain][i]} />)}
      <rect x={-w / 2 + 96} y={-h / 2 + 10} width={w - 120} height={28} rx={14} fill="#3a3e52" />
      <Txt x={-w / 2 + 112} y={-h / 2 + 25} size={17} font={F.mono} weight={500} fill="#e6e8ef" anchor="start">{url}</Txt>
      <defs><clipPath id={id}><rect x={-w / 2 + 4} y={-h / 2 + 52} width={w - 8} height={vh} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <foreignObject x={-w / 2 + 4} y={-h / 2 + 52 - max * p} width={w - 8} height={imgH}>
          <Img src={staticFile(src)} style={{ display: "block", width: w - 8, height: imgH }} />
        </foreignObject>
      </g>
    </g>
  );
};
