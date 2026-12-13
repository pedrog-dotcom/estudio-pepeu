import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { F } from "./theme";
import { D, Robo, T } from "./predio";

// Videoaula "IA pela metade" (Designer, 12/12/2026): mesmo visual escuro do predio, com a equipe real do Cajui
// (avatares em public/equipe/<nome>.png, recortados em circulo). Coordenadas do palco 1080x860, area segura x 260..820.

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
const k = (f: number, at: number | undefined, dur = 10, e: Ease = out) => (at === undefined ? 0 : interpolate(f, [at, at + dur], [0, 1], e));

const Avatar: React.FC<{ who: string; x: number; y: number; r: number; ring?: string; o?: number }> = ({ who, x, y, r, ring, o = 1 }) => (
  <g opacity={o}>
    {ring && <circle cx={x} cy={y} r={r + 6} fill="none" stroke={ring} strokeWidth={5} />}
    <foreignObject x={x - r} y={y - r} width={r * 2} height={r * 2}>
      <Img src={staticFile(`equipe/${who}.png`)} style={{ display: "block", width: r * 2, height: r * 2 }} />
    </foreignObject>
  </g>
);

const Check: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = D.green }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={18} fill={c} />
    <path d="M -8 0 L -2 7 L 9 -7" stroke={D.bg} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// ---------- abertura: contador de alteracoes + a equipe aparecendo ----------
const EQUIPE = ["caju", "robson", "max", "pipoca", "toto", "cacau", "mel", "pacoca", "rex", "belinha", "bolota"];
export const AulaAbertura: React.FC<Base & { count: At; equipe: At; total?: number }> = ({ start, x, y, count, equipe, total = 300 }) => {
  const f = useCurrentFrame();
  const e = useK(start, 8, spring);
  const c = useK(count.at, 30, io);
  const up = useK(equipe.at, 14, io);
  const n = Math.round(c * total);
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <g transform={`translate(0 ${-60 - up * 150}) scale(${1 - up * 0.35})`}>
        <T y={-40} s={150} c={D.yellow} f={F.display} w={900}>{`${n}${c >= 1 ? "+" : ""}`}</T>
        <T y={60} s={34} c={D.text} w={800}>alterações no sistema</T>
        <T y={108} s={24} c={D.soft} f={F.mono} w={600} ls={1}>em menos de 1 mês · feito com IA</T>
      </g>
      {EQUIPE.map((who, i) => {
        const s = k(f, equipe.at + 6 + i * 2.5, 8, spring);
        if (s <= 0) return null;
        const row = i < 4 ? 0 : i < 8 ? 1 : 2;
        const inRow = row === 2 ? 3 : 4;
        const col = row === 0 ? i : row === 1 ? i - 4 : i - 8;
        const cx = (col - (inRow - 1) / 2) * 128, cy = 70 + row * 122;
        return (
          <g key={who} transform={`translate(${cx} ${cy}) scale(${s})`}>
            <Avatar who={who} x={0} y={0} r={52} ring={who === "caju" ? D.yellow : D.line} />
          </g>
        );
      })}
      {up > 0 && <T y={400} s={24} c={D.soft} f={F.mono} w={700} o={up} ls={2}>EQUIPE DE AGENTES</T>}
    </g>
  );
};

// ---------- licao 1: chat x agente ----------
export const ChatVsAgente: React.FC<Base & { chat: At; copia?: At; agente: At; steps: (At & { label: string })[]; pronto?: At }> = ({ start, x, y, chat, copia, agente, steps = [], pronto }) => {
  const f = useCurrentFrame();
  const e = useK(start, 8, spring);
  const q = useK(chat.at, 8, spring);
  const a = useK(chat.at + 14, 8, spring);
  const cp = useK(copia?.at, 8, spring);
  const ag = useK(agente.at, 10, spring);
  const pr = useK(pronto?.at, 10, spring);
  const W = 540;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      {/* CHAT */}
      <g transform="translate(0 -150)" opacity={ag > 0 ? 1 - ag * 0.45 : 1}>
        <rect x={-W / 2} y={-110} width={W} height={220} rx={20} fill={D.panel} stroke={D.line} strokeWidth={3} />
        <T x={-W / 2 + 24} y={-84} s={20} c={D.soft} f={F.mono} w={700} a="start" ls={2}>CHAT</T>
        {q > 0 && (
          <g transform={`translate(${W / 2 - 30} -36) scale(${q})`}>
            <rect x={-250} y={-24} width={250} height={48} rx={16} fill={D.blue} />
            <T x={-125} s={21} c={D.bg} w={800}>como faço isso?</T>
          </g>
        )}
        {a > 0 && (
          <g transform={`translate(${-W / 2 + 30} 30) scale(${a})`}>
            <rect x={0} y={-26} width={300} height={52} rx={16} fill={D.panel2} />
            <rect x={18} y={-10} width={200} height={8} rx={4} fill={D.soft} />
            <rect x={18} y={6} width={140} height={8} rx={4} fill={D.soft} />
          </g>
        )}
        {cp > 0 && (
          <g transform={`translate(${W / 2 - 110} 62) scale(${cp})`}>
            <rect x={-70} y={-22} width={150} height={44} rx={12} fill={D.bg} stroke={D.orange} strokeWidth={3} />
            <T x={5} s={20} c={D.orange} f={F.mono} w={700}>⧉ copiar</T>
          </g>
        )}
        {cp > 0 && <T x={-W / 2 + 30} y={88} s={19} c={D.soft} f={F.mono} w={500} a="start" o={cp}>e o resto é com você</T>}
      </g>
      {/* AGENTE */}
      {ag > 0 && (
        <g transform={`translate(0 ${120 + (1 - ag) * 40})`} opacity={ag}>
          <rect x={-W / 2} y={-120} width={W} height={260} rx={20} fill={D.panel} stroke={pr > 0 ? D.green : D.yellow} strokeWidth={4} />
          <T x={-W / 2 + 24} y={-94} s={20} c={D.yellow} f={F.mono} w={700} a="start" ls={2}>AGENTE</T>
          <Robo x={-W / 2 + 90} y={20} s={1.15} c={D.yellow} expr={pr > 0 ? "feliz" : "normal"} seed={3} />
          {steps.map((st, i) => {
            const s = k(f, st.at, 8, spring);
            if (s <= 0) return null;
            return (
              <g key={i} transform={`translate(${-W / 2 + 190} ${-52 + i * 50})`} opacity={Math.min(1, s)}>
                <Check x={0} y={0} s={0.7 * s} />
                <T x={26} s={25} c={D.text} w={700} a="start">{st.label}</T>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

// ---------- licao 2: o caminho de um relato (equipe real) ----------
type Passo = At & { who: string; name: string; role: string };
export const FluxoEquipe: React.FC<Base & { steps: Passo[]; done?: At; title?: string }> = ({ start, x, y, steps, done, title = "UM CLIENTE RELATA UM ERRO" }) => {
  const f = useCurrentFrame();
  const e = useK(start, 8, spring);
  const dn = useK(done?.at, 10, spring);
  const gap = 108;
  const top = -((steps.length - 1) * gap) / 2 + 10;
  // indice do passo ativo
  let act = -1;
  steps.forEach((s, i) => { if (f >= s.at) act = i; });
  // ficha que desce de um passo para o outro
  const prev = Math.max(0, act - 1);
  const mv = act >= 0 ? k(f, steps[act].at, 10, io) : 0;
  const tokY = top + (act <= 0 ? 0 : prev * gap + mv * gap);
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <T y={top - 92} s={24} c={D.soft} f={F.mono} w={700} ls={2}>{title}</T>
      {steps.map((st, i) => {
        if (i === 0) return null;
        const s = k(f, st.at, 8, out);
        return <line key={`l${i}`} x1={-170} y1={top + (i - 1) * gap + 46} x2={-170} y2={top + (i - 1) * gap + 46 + (gap - 92) * s + (s > 0 ? 0 : 0)} stroke={D.yellow} strokeWidth={5} strokeLinecap="round" opacity={s} />;
      })}
      {steps.map((st, i) => {
        const s = k(f, st.at, 8, spring);
        if (s <= 0) return null;
        const on = i === act;
        const cy = top + i * gap;
        return (
          <g key={i} transform={`translate(0 ${cy})`}>
            <g transform={`translate(-170 0) scale(${s})`}>
              {st.who === "cliente" ? (
                <g>
                  <circle r={44} fill={D.panel2} stroke={on ? D.yellow : D.line} strokeWidth={5} />
                  <circle cy={-10} r={13} fill={D.soft} />
                  <path d="M -22 24 Q 0 0 22 24" fill={D.soft} />
                </g>
              ) : (
                <Avatar who={st.who} x={0} y={0} r={42} ring={on ? D.yellow : D.line} o={act >= i ? 1 : 0.5} />
              )}
            </g>
            <g opacity={Math.min(1, s)}>
              <T x={-100} y={-14} s={32} c={on ? D.yellow : D.text} w={900} a="start">{st.name}</T>
              <T x={-100} y={22} s={21} c={D.soft} f={F.mono} w={600} a="start">{st.role}</T>
            </g>
          </g>
        );
      })}
      {act >= 0 && dn <= 0 && (
        <g transform={`translate(250 ${tokY})`}>
          <rect x={-46} y={-30} width={92} height={60} rx={10} fill={D.panel} stroke={D.yellow} strokeWidth={3} />
          <rect x={-30} y={-14} width={60} height={7} rx={3} fill={D.soft} />
          <rect x={-30} y={0} width={40} height={7} rx={3} fill={D.soft} />
          <T y={44} s={15} c={D.yellow} f={F.mono} w={700}>tarefa</T>
        </g>
      )}
      {dn > 0 && (
        <g transform={`translate(250 ${top + (steps.length - 1) * gap}) scale(${dn})`}>
          <Check x={0} y={0} s={1.8} />
          <T y={56} s={20} c={D.green} f={F.mono} w={700}>no ar</T>
        </g>
      )}
    </g>
  );
};

// ---------- licao 3: semaforo de risco ----------
export const Semaforo: React.FC<Base & { verde: At; vermelho: At; verdeTxt?: [string, string]; vermelhoTxt?: [string, string] }> = ({
  start, x, y, verde, vermelho, verdeTxt = ["Ajuste pequeno", "a equipe resolve"], vermelhoTxt = ["Pagamento e dado de cliente", "só eu aprovo"],
}) => {
  const f = useCurrentFrame();
  const e = useK(start, 8, spring);
  const g = useK(verde.at, 8, spring);
  const r = useK(vermelho.at, 8, spring);
  const gOn = f >= verde.at && f < vermelho.at;
  const rOn = f >= vermelho.at;
  const st = useK(vermelho.at + 14, 8, spring);
  const card = (s: number, cy: number, c: string, t: [string, string], on: boolean) =>
    s > 0 && (
      <g transform={`translate(70 ${cy}) scale(${s})`} opacity={on ? 1 : 0.55}>
        <rect x={-150} y={-62} width={330} height={124} rx={18} fill={D.panel} stroke={c} strokeWidth={4} />
        <T x={-128} y={-20} s={t[0].length > 18 ? 22 : 27} c={D.text} w={800} a="start">{t[0]}</T>
        <T x={-128} y={22} s={24} c={c} w={900} a="start">{t[1]}</T>
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      {/* semaforo */}
      <g transform="translate(-210 0)">
        <rect x={-48} y={-200} width={96} height={400} rx={30} fill={D.panel} stroke={D.line} strokeWidth={4} />
        <circle cy={-118} r={34} fill={rOn ? D.red : "#3A2326"} />
        <circle cy={0} r={34} fill="#3A3420" />
        <circle cy={118} r={34} fill={gOn ? D.green : "#1D3A30"} />
        {rOn && <circle cy={-118} r={50} fill={D.red} opacity={0.18 + Math.sin(f / 4) * 0.06} />}
        {gOn && <circle cy={118} r={50} fill={D.green} opacity={0.18 + Math.sin(f / 4) * 0.06} />}
        <rect x={-8} y={200} width={16} height={60} fill={D.line} />
      </g>
      {card(g, 118, D.green, verdeTxt, gOn || !rOn)}
      {card(r, -118, D.red, vermelhoTxt, rOn)}
      {st > 0 && (
        <g transform={`translate(150 -196) rotate(-8) scale(${1.6 - st * 0.6})`} opacity={st}>
          <rect x={-110} y={-24} width={220} height={48} rx={8} fill="none" stroke={D.red} strokeWidth={4} />
          <T s={22} c={D.red} f={F.mono} w={800} ls={2}>APROVAÇÃO HUMANA</T>
        </g>
      )}
    </g>
  );
};

// ---------- fecho: de buscador para trabalho ----------
export const BuscadorTrabalho: React.FC<Base & { risca: At; trabalho: At }> = ({ start, x, y, risca, trabalho }) => {
  const f = useCurrentFrame();
  const e = useK(start, 8, spring);
  const rs = useK(risca.at, 8, out);
  const tb = useK(trabalho.at, 10, spring);
  const typed = "como fazer…".slice(0, Math.max(0, Math.floor((f - start) / 2)));
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <g transform="translate(0 -120)" opacity={1 - tb * 0.5}>
        <rect x={-260} y={-40} width={520} height={80} rx={40} fill={D.panel} stroke={D.line} strokeWidth={3} />
        <circle cx={-215} cy={-4} r={13} fill="none" stroke={D.soft} strokeWidth={4} />
        <line x1={-205} y1={6} x2={-196} y2={15} stroke={D.soft} strokeWidth={4} strokeLinecap="round" />
        <T x={-180} s={28} c={D.soft} w={600} a="start">{typed}</T>
        {rs > 0 && <line x1={-270} y1={0} x2={-270 + 540 * rs} y2={0} stroke={D.red} strokeWidth={7} strokeLinecap="round" />}
        <T y={70} s={20} c={D.soft} f={F.mono} w={700} ls={2}>IA COMO BUSCADOR</T>
      </g>
      {tb > 0 && (
        <g transform={`translate(0 110) scale(${tb})`}>
          <rect x={-260} y={-90} width={520} height={180} rx={20} fill={D.panel} stroke={D.yellow} strokeWidth={4} />
          <T x={-230} y={-56} s={20} c={D.yellow} f={F.mono} w={700} a="start" ls={2}>TAREFA</T>
          <rect x={-230} y={-22} width={300} height={12} rx={6} fill={D.text} />
          <rect x={-230} y={4} width={220} height={10} rx={5} fill={D.soft} />
          <rect x={-230} y={26} width={260} height={10} rx={5} fill={D.soft} />
          <Robo x={170} y={14} s={1} c={D.yellow} expr="feliz" seed={7} />
          <T y={128} s={20} c={D.yellow} f={F.mono} w={700} ls={2}>IA COM UM TRABALHO</T>
        </g>
      )}
    </g>
  );
};

// ================= Serie "Agentes de IA do zero" =================

// ---------- ep1: a equacao do agente ----------
export const EquacaoAgente: React.FC<Base & { sc?: number; llm: At; objetivo: At; ferramentas: At; loop: At; igual?: At }> = ({ start, x, y, sc = 1, llm, objetivo, ferramentas, loop, igual }) => {
  const f = useCurrentFrame();
  const e = useK(start, 8, spring);
  const parts: { at: number; label: string; c: string; icon: string }[] = [
    { at: objetivo.at, label: "objetivo", c: D.orange, icon: "🎯" },
    { at: ferramentas.at, label: "ferramentas", c: D.blue, icon: "🛠" },
    { at: loop.at, label: "loop", c: D.purple, icon: "↻" },
  ];
  const l = k(f, llm.at, 8, spring);
  const ig = k(f, igual?.at, 10, spring);
  return (
    <g transform={`translate(${x} ${y}) scale(${e * sc})`}>
      {l > 0 && (
        <g transform={`translate(0 -200) scale(${l})`}>
          <rect x={-130} y={-56} width={260} height={112} rx={22} fill={D.panel} stroke={D.text} strokeWidth={4} />
          <T y={-6} s={52} c={D.text} w={900}>LLM</T>
          <T y={34} s={18} c={D.soft} f={F.mono} w={600}>só gera texto</T>
        </g>
      )}
      {parts.map((p, i) => {
        const s = k(f, p.at, 8, spring);
        if (s <= 0) return null;
        const cy = -60 + i * 100;
        return (
          <g key={i} transform={`translate(0 ${cy}) scale(${s})`}>
            <T x={-200} s={50} c={D.yellow} w={900}>+</T>
            <rect x={-150} y={-38} width={330} height={76} rx={18} fill={D.panel} stroke={p.c} strokeWidth={4} />
            <T x={-110} s={34} c={p.c} w={800}>{p.icon}</T>
            <T x={-70} s={32} c={D.text} w={800} a="start">{p.label}</T>
          </g>
        );
      })}
      {ig > 0 && (
        <g transform={`translate(0 290) scale(${ig})`}>
          <rect x={-180} y={-46} width={360} height={92} rx={22} fill={D.yellow} />
          <Robo x={-115} y={4} s={0.75} c={D.bg} expr="feliz" seed={4} />
          <T x={30} s={40} c={D.bg} w={900}>= AGENTE</T>
        </g>
      )}
    </g>
  );
};

// ---------- ep1: o loop do agente ----------
export const LoopAgente: React.FC<Base & { sc?: number; objetivo: At; loop: At; ferramenta?: At; fim?: At; voce?: At; texto?: string }> = ({ start, x, y, sc = 1, objetivo, loop, ferramenta, fim, voce, texto = "corrige esse erro no sistema" }) => {
  const f = useCurrentFrame();
  const e = useK(start, 8, spring);
  const ob = k(f, objetivo.at, 8, spring);
  const lp = k(f, loop.at, 12, out);
  const fm = k(f, fim?.at, 10, spring);
  const vc = k(f, voce?.at, 10, spring);
  const R = 170;
  const nodes = [
    { a: -90, label: "pensa", c: D.purple },
    { a: 0, label: "ferramenta", c: D.blue },
    { a: 90, label: "resultado", c: D.green },
    { a: 180, label: "decide", c: D.orange },
  ];
  const running = f >= loop.at && (fim === undefined || f < fim.at);
  const ang = running ? ((f - loop.at) * 4.5) % 360 - 90 : -90;
  const tools = ["📄 ler arquivo", "🧪 rodar teste", "🔎 buscar na web"];
  const ti = ferramenta && f >= ferramenta.at ? Math.floor((f - ferramenta.at) / 18) % tools.length : -1;
  const cyc = running ? Math.floor((f - loop.at) / 80) + 1 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${e * sc})`}>
      {ob > 0 && (
        <g transform={`translate(0 -300) scale(${ob})`}>
          <rect x={-250} y={-40} width={500} height={80} rx={18} fill={D.panel} stroke={D.orange} strokeWidth={4} />
          <T x={-225} y={-14} s={16} c={D.orange} f={F.mono} w={700} a="start" ls={2}>OBJETIVO</T>
          <T x={-225} y={14} s={27} c={D.text} w={800} a="start">“{texto}”</T>
        </g>
      )}
      {lp > 0 && (
        <g transform="translate(0 40)" opacity={lp}>
          <circle r={R} fill="none" stroke={D.line} strokeWidth={10} strokeDasharray={`${2 * Math.PI * R * lp} 9999`} transform="rotate(-90)" />
          {running && <circle cx={Math.cos((ang * Math.PI) / 180) * R} cy={Math.sin((ang * Math.PI) / 180) * R} r={13} fill={D.yellow} />}
          {nodes.map((n, i) => {
            const px = Math.cos((n.a * Math.PI) / 180) * R, py = Math.sin((n.a * Math.PI) / 180) * R;
            const near = running && Math.abs((((ang - n.a) % 360) + 540) % 360 - 180) < 25;
            return (
              <g key={i} transform={`translate(${px} ${py}) scale(${near ? 1.12 : 1})`}>
                <rect x={-88} y={-30} width={176} height={60} rx={16} fill={D.panel} stroke={n.c} strokeWidth={near ? 5 : 3} />
                <T s={25} c={near ? n.c : D.text} w={800}>{n.label}</T>
              </g>
            );
          })}
          <Robo x={0} y={-6} s={1.1} c={D.yellow} expr={fm > 0 ? "feliz" : "normal"} seed={5} />
          {ti >= 0 && !fm && (
            <g transform={`translate(${R - 40} 80)`}>
              <rect x={-110} y={-22} width={220} height={44} rx={12} fill={D.bg} stroke={D.blue} strokeWidth={2} />
              <T s={19} c={D.blue} f={F.mono} w={700}>{tools[ti]}</T>
            </g>
          )}
          {running && <T y={R + 70} s={20} c={D.soft} f={F.mono} w={700}>{`volta ${cyc}`}</T>}
        </g>
      )}
      {fm > 0 && (
        <g transform={`translate(${vc > 0 ? -130 : 0} 330) scale(${fm})`}>
          <Check x={-60} y={0} s={1.2} />
          <T x={-30} s={30} c={D.green} w={900} a="start">terminou</T>
        </g>
      )}
      {vc > 0 && (
        <g transform={`translate(150 330) scale(${vc})`}>
          <circle cx={-60} r={22} fill={D.orange} />
          <T x={-60} s={24} c={D.bg} w={900}>!</T>
          <T x={-28} s={30} c={D.orange} w={900} a="start">chama você</T>
        </g>
      )}
    </g>
  );
};

// ---------- ep1: a moldura do harness ----------
export const HarnessMoldura: React.FC<Base & { sc?: number; moldura: At; itens: (At & { label: string })[]; exemplos?: (At & { name: string; sub?: string })[] }> = ({ start, x, y, sc = 1, moldura, itens, exemplos = [] }) => {
  const f = useCurrentFrame();
  const e = useK(start, 8, spring);
  const m = k(f, moldura.at, 14, io);
  const W = 520, H = 400;
  const per = 2 * (W + H);
  const exOn = exemplos.length > 0 && f >= exemplos[0].at;
  const shrink = k(f, exemplos[0]?.at, 12, io);
  return (
    <g transform={`translate(${x} ${y}) scale(${e * sc})`}>
      <g transform={`translate(0 ${-shrink * 110}) scale(${1 - shrink * 0.35})`}>
        <Robo x={0} y={-70} s={1.5} c={D.yellow} seed={6} />
        <T y={0} s={22} c={D.yellow} f={F.mono} w={700} ls={2}>LLM</T>
        {m > 0 && (
          <>
            <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={30} fill="none" stroke={D.cyan} strokeWidth={6} strokeDasharray={`${per * m} ${per}`} />
            <rect x={-110} y={-H / 2 - 22} width={220} height={44} rx={22} fill={D.cyan} opacity={m} />
            <T y={-H / 2} s={24} c={D.bg} f={F.mono} w={800} o={m} ls={2}>HARNESS</T>
          </>
        )}
        {itens.map((it, i) => {
          const s = k(f, it.at, 8, spring);
          if (s <= 0) return null;
          const pos = [[-130, 98], [130, 98], [0, 158]][i] ?? [0, 0];
          return (
            <g key={i} transform={`translate(${pos[0]} ${pos[1]}) scale(${s})`}>
              <rect x={-105} y={-26} width={210} height={52} rx={14} fill={D.panel} stroke={D.cyan} strokeWidth={3} />
              <T s={22} c={D.text} w={800}>{it.label}</T>
            </g>
          );
        })}
      </g>
      {exOn && exemplos.map((ex, i) => {
        const s = k(f, ex.at, 8, spring);
        if (s <= 0) return null;
        return (
          <g key={i} transform={`translate(${(i - (exemplos.length - 1) / 2) * 270} 250) scale(${s})`}>
            <rect x={-120} y={-56} width={240} height={112} rx={18} fill={D.panel} stroke={D.cyan} strokeWidth={4} />
            <T y={-10} s={32} c={D.text} w={900}>{ex.name}</T>
            {ex.sub && <T y={30} s={18} c={D.soft} f={F.mono} w={600}>{ex.sub}</T>}
          </g>
        );
      })}
    </g>
  );
};

// ---------- resumo em linhas ----------
export const Resumo: React.FC<Base & { sc?: number; title?: string; itens: (At & { k: string; v: string; c?: string })[]; next?: At & { text: string } }> = ({ start, x, y, sc = 1, title, itens, next }) => {
  const f = useCurrentFrame();
  const e = useK(start, 8, spring);
  const nx = k(f, next?.at, 10, spring);
  const top = -((itens.length - 1) * 110) / 2 - 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${e * sc})`}>
      {title && <T y={top - 90} s={24} c={D.soft} f={F.mono} w={700} ls={2}>{title}</T>}
      {itens.map((it, i) => {
        const s = k(f, it.at, 8, spring);
        if (s <= 0) return null;
        const c = it.c ?? D.yellow;
        return (
          <g key={i} transform={`translate(0 ${top + i * 110}) scale(${s})`}>
            <rect x={-260} y={-42} width={520} height={84} rx={18} fill={D.panel} stroke={c} strokeWidth={4} />
            <T x={-230} s={36} c={c} w={900} a="start">{it.k}</T>
            <T x={230} s={32} c={D.text} w={800} a="end">{it.v}</T>
          </g>
        );
      })}
      {nx > 0 && next && (
        <g transform={`translate(0 ${top + itens.length * 110 + 30}) scale(${nx})`}>
          <T s={20} c={D.soft} f={F.mono} w={700} ls={2}>PRÓXIMO EPISÓDIO</T>
          <T y={40} s={28} c={D.text} w={800}>{next.text}</T>
        </g>
      )}
    </g>
  );
};
