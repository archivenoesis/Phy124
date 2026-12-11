import React, { useEffect, useState } from 'react';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
import { ExampleAnimationType } from '../types/study';
import { nCr, normalCdf, normalPdf, poissonPmf } from '../utils/probabilityMath';

interface ExampleAnimationProps {
  type: ExampleAnimationType;
  params: Record<string, number>;
}

export const ExampleAnimation: React.FC<ExampleAnimationProps> = ({ type, params }) => {
  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#2A2F3A] dark:bg-[#14171C]">
      {type === 'urn-draw' && (
        <UrnDrawAnim
          red={params.red ?? 7}
          white={params.white ?? 3}
          draw={params.draw ?? 3}
        />
      )}
      {type === 'die-roll' && <DieRollAnim params={params} />}
      {type === 'card-draw' && <CardDrawAnim params={params} />}
      {type === 'traffic-roads' && <TrafficRoadsAnim params={params} />}
      {type === 'bayes-cohort' && <BayesCohortAnim params={params} />}
      {type === 'birthday-sim' && <BirthdaySimAnim k={params.k ?? 23} />}
      {type === 'lighthouse-beam' && <LighthouseAnim L={params.L ?? 2} yMax={params.yMax ?? 2} />}
      {type === 'buffon-needle' && <BuffonAnim l={params.l ?? 2} D={params.D ?? 4} />}
      {type === 'poisson-timeline' && (
        <PoissonTimelineAnim lam1={params.lam1 ?? 0.4} lam2={params.lam2 ?? 0.8} />
      )}
      {type === 'gaussian-board' && <GaussianBoardAnim params={params} />}
    </div>
  );
};

// 1. Animated Urn Ball-Pulling Simulation (e.g. 7 Red, 3 White, pull 3 without replacement)
const UrnDrawAnim: React.FC<{ red: number; white: number; draw: number }> = ({
  red,
  white,
  draw,
}) => {
  const [drawnBalls, setDrawnBalls] = useState<('R' | 'W')[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hist, setHist] = useState<number[]>(() => new Array(draw + 1).fill(0));
  const [trials, setTrials] = useState(0);

  // Reset when parameters change
  useEffect(() => {
    setDrawnBalls([]);
    setIsAnimating(false);
    setHist(new Array(draw + 1).fill(0));
    setTrials(0);
  }, [red, white, draw]);

  const total = red + white;
  const remRed = red - drawnBalls.filter((b) => b === 'R').length;
  const remWhite = white - drawnBalls.filter((b) => b === 'W').length;
  const remTotal = remRed + remWhite;

  const startSingleDraw = () => {
    if (isAnimating) return;
    setDrawnBalls([]);
    setIsAnimating(true);

    let r = red;
    let w = white;
    const sequence: ('R' | 'W')[] = [];
    for (let i = 0; i < draw; i++) {
      const pickRed = Math.random() < r / (r + w);
      if (pickRed) {
        r--;
        sequence.push('R');
      } else {
        w--;
        sequence.push('W');
      }
    }

    sequence.forEach((ball, idx) => {
      window.setTimeout(() => {
        setDrawnBalls((prev) => [...prev, ball]);
        if (idx === sequence.length - 1) {
          setIsAnimating(false);
          const redCount = sequence.filter((b) => b === 'R').length;
          setHist((h) => h.map((v, i) => (i === redCount ? v + 1 : v)));
          setTrials((t) => t + 1);
        }
      }, (idx + 1) * 420);
    });
  };

  const runBatch = () => {
    const nextHist = [...hist];
    for (let t = 0; t < 200; t++) {
      let r = red;
      let w = white;
      let redCount = 0;
      for (let i = 0; i < draw; i++) {
        if (Math.random() < r / (r + w)) {
          r--;
          redCount++;
        } else {
          w--;
        }
      }
      nextHist[redCount]++;
    }
    setHist(nextHist);
    setTrials((t) => t + 200);
  };

  // Compute running conditional fraction string
  let rTemp = red;
  let wTemp = white;
  const stepFactors = drawnBalls.map((b) => {
    const num = b === 'R' ? rTemp : wTemp;
    const den = rTemp + wTemp;
    if (b === 'R') rTemp--;
    else wTemp--;
    return `${num}/${den}`;
  });

  const denomComb = nCr(total, draw);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Animated Urn Simulation · Without Replacement ({red} Red, {white} White → Draw {draw})
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isAnimating}
            onClick={startSingleDraw}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {isAnimating ? 'Drawing...' : `Draw ${draw} Balls`}
          </button>
          <button
            type="button"
            onClick={runBatch}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-200 dark:hover:bg-[#232730]"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            +200 Draws
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Urn & Tray Visual */}
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Inside Bag ({remTotal} left: {remRed}R, {remWhite}W)</span>
            <span className="font-mono">Drawn ({drawnBalls.length}/{draw})</span>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Remaining balls inside urn */}
            <div className="flex flex-wrap gap-1.5 rounded-lg border border-dashed border-slate-300 p-2.5 dark:border-slate-700">
              {Array.from({ length: remRed }).map((_, i) => (
                <span
                  key={`r-${i}`}
                  className="h-5 w-5 rounded-full bg-rose-500 shadow-xs transition-transform duration-300"
                  title="Red ball"
                />
              ))}
              {Array.from({ length: remWhite }).map((_, i) => (
                <span
                  key={`w-${i}`}
                  className="h-5 w-5 rounded-full border border-slate-300 bg-slate-100 shadow-xs transition-transform duration-300 dark:border-slate-500 dark:bg-slate-200"
                  title="White ball"
                />
              ))}
            </div>

            {/* Drawn sequence tray */}
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2.5 dark:bg-[#14171C]">
              {Array.from({ length: draw }).map((_, idx) => {
                const ball = drawnBalls[idx];
                return (
                  <div
                    key={idx}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300 ${
                      ball === 'R'
                        ? 'scale-100 bg-rose-500 text-white shadow-sm'
                        : ball === 'W'
                          ? 'scale-100 border border-slate-300 bg-white text-slate-800 shadow-sm'
                          : 'scale-90 border border-dashed border-slate-300 text-slate-400 dark:border-slate-700'
                    }`}
                  >
                    {ball ?? idx + 1}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
            {drawnBalls.length > 0
              ? `Sequence prob = ${stepFactors.join(' × ')} = ${(
                  stepFactors.reduce((acc, s) => {
                    const [a, b] = s.split('/').map(Number);
                    return acc * (a / b);
                  }, 1)
                ).toFixed(4)} · Red count X = ${drawnBalls.filter((b) => b === 'R').length}`
              : 'Click "Draw Balls" to watch conditional fractions update as each ball leaves the bag.'}
          </div>
        </div>

        {/* Empirical vs Exact Bar Comparison */}
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Empirical vs. Exact f(x)</span>
            <span className="font-mono tabular-nums">{trials} trials</span>
          </div>

          <div className="mt-2.5 space-y-2">
            {Array.from({ length: draw + 1 }).map((_, x) => {
              const exact = (nCr(red, x) * nCr(white, draw - x)) / denomComb;
              const emp = trials > 0 ? hist[x] / trials : 0;
              return (
                <div key={x} className="space-y-0.5 text-[11px] font-mono tabular-nums">
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>X = {x} red</span>
                    <span>
                      Sim {(emp * 100).toFixed(1)}% · Exact {(exact * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="relative h-2.5 w-full overflow-hidden rounded-sm bg-slate-100 dark:bg-[#14171C]">
                    <div
                      style={{ width: `${Math.min(100, exact * 100)}%` }}
                      className="absolute inset-y-0 left-0 bg-slate-300/70 dark:bg-slate-600/50"
                    />
                    <div
                      style={{ width: `${Math.min(100, emp * 100)}%` }}
                      className="relative h-full bg-sky-600 transition-all duration-200 dark:bg-sky-400"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. Animated Die Roller (Single / Biased / Binomial multi-roll)
const DieRollAnim: React.FC<{ params: Record<string, number> }> = ({ params }) => {
  const isBinomial = params.n !== undefined;
  const sides = params.sides ?? 6;
  const [rolls, setRolls] = useState<number[]>([]);
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    setRolls([]);
    setRolling(false);
  }, [params]);

  const rollNow = () => {
    if (rolling) return;
    setRolling(true);
    window.setTimeout(() => {
      if (isBinomial) {
        const n = params.n ?? 5;
        setRolls(Array.from({ length: n }, () => Math.floor(Math.random() * 6) + 1));
      } else if (params.w1 !== undefined && params.w6 !== undefined) {
        const w = [params.w1, 1, 1, 1, 1, params.w6];
        const sum = w.reduce((a, b) => a + b, 0);
        let r = Math.random() * sum;
        let face = 6;
        for (let i = 0; i < 6; i++) {
          r -= w[i];
          if (r <= 0) {
            face = i + 1;
            break;
          }
        }
        setRolls((prev) => [face, ...prev].slice(0, 14));
      } else {
        setRolls((prev) => [Math.floor(Math.random() * sides) + 1, ...prev].slice(0, 12));
      }
      setRolling(false);
    }, 240);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          {isBinomial
            ? `Animated ${params.n}-Roll Trial (Target: ${params.k} sixes)`
            : `Animated ${sides}-Sided Die Simulator`}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {rolls.length === 0 ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Press Roll to animate outcomes.
            </span>
          ) : (
            rolls.map((val, i) => (
              <span
                key={i}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-transform ${
                  rolling ? 'scale-90 opacity-60' : 'scale-100'
                } ${
                  isBinomial && val === 6
                    ? 'border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-300'
                    : 'border-slate-300 bg-white text-slate-900 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-100'
                }`}
              >
                {val}
              </span>
            ))
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={rollNow}
        className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
      >
        <Play className="h-3.5 w-3.5" />
        {isBinomial ? `Roll ${params.n} Dice` : 'Roll Die'}
      </button>
    </div>
  );
};

// 3. Animated Card Draw Simulator
const CardDrawAnim: React.FC<{ params: Record<string, number> }> = ({ params }) => {
  const [drawn, setDrawn] = useState<string[]>([]);
  const suits = ['♠', '♥', '♦', '♣'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  useEffect(() => {
    setDrawn([]);
  }, [params]);

  const drawTwo = () => {
    const deck: string[] = [];
    suits.forEach((s) => ranks.forEach((r) => deck.push(`${r}${s}`)));
    const idx1 = Math.floor(Math.random() * deck.length);
    const first = deck.splice(idx1, 1)[0];
    const idx2 = Math.floor(Math.random() * deck.length);
    const second = deck[idx2];
    setDrawn([first, second]);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Live 52-Card Deck Sampler (Without Replacement)
        </p>
        <div className="mt-2 flex items-center gap-2">
          {drawn.length === 0 ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">Draw two cards to inspect suit &amp; rank events.</span>
          ) : (
            drawn.map((card, i) => {
              const isRed = card.includes('♥') || card.includes('♦');
              return (
                <span
                  key={i}
                  className={`inline-flex h-11 w-9 items-center justify-center rounded-md border border-slate-300 bg-white font-mono text-xs font-bold shadow-xs dark:border-slate-600 dark:bg-[#1B1E24] ${
                    isRed ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {card}
                </span>
              );
            })
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={drawTwo}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
      >
        <Play className="h-3.5 w-3.5" />
        Draw Cards
      </button>
    </div>
  );
};

// 4. Animated Traffic Islands Figure 16.5
const TrafficRoadsAnim: React.FC<{ params: Record<string, number> }> = ({ params }) => {
  const [island, setIsland] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<'B' | 'dead' | null>(null);
  const [stats, setStats] = useState({ total: 0, reachedB: 0 });

  useEffect(() => {
    setIsland(null);
    setOutcome(null);
    setStats({ total: 0, reachedB: 0 });
  }, [params]);

  const sendCar = () => {
    const pick = Math.floor(Math.random() * 4) + 1;
    setIsland(pick);
    setOutcome(null);
    window.setTimeout(() => {
      const exits =
        pick === 1 ? params.roadsA1 : pick === 2 ? params.roadsA2 : pick === 3 ? 0 : params.roadsA4;
      const reaches = exits > 0 && Math.random() < 1 / exits;
      setOutcome(reaches ? 'B' : 'dead');
      setStats((s) => ({ total: s.total + 1, reachedB: s.reachedB + (reaches ? 1 : 0) }));
    }, 320);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Figure 16.5 Animated One-Way Road Routing
        </p>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
            Arrived B: {stats.reachedB}/{stats.total} {stats.total > 0 ? `(${(stats.reachedB / stats.total).toFixed(3)})` : ''}
          </span>
          <button
            type="button"
            onClick={sendCar}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Play className="h-3.5 w-3.5" />
            Drive Car
          </button>
        </div>
      </div>

      <svg viewBox="0 0 420 130" className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        {/* Nodes O, A1..A4, B */}
        {[1, 2, 3, 4].map((idx) => {
          const y = 18 + (idx - 1) * 30;
          const active = island === idx;
          return (
            <g key={idx}>
              <line x1="55" y1="65" x2="190" y2={y} className={active ? 'stroke-sky-500' : 'stroke-slate-300 dark:stroke-slate-700'} strokeWidth={active ? 2.5 : 1.5} />
              {idx !== 3 && (
                <line
                  x1="218"
                  y1={y}
                  x2="355"
                  y2="65"
                  className={active && outcome === 'B' ? 'stroke-emerald-500' : 'stroke-slate-300 dark:stroke-slate-700'}
                  strokeWidth={active && outcome === 'B' ? 2.5 : 1.5}
                />
              )}
              <circle cx="204" cy={y} r="12" className={active ? 'fill-sky-600' : 'fill-slate-200 dark:fill-slate-700'} />
              <text x="204" y={y + 4} textAnchor="middle" className={`font-mono text-[10px] font-bold ${active ? 'fill-white' : 'fill-slate-700 dark:fill-slate-200'}`}>
                A{idx}
              </text>
            </g>
          );
        })}
        <circle cx="42" cy="65" r="14" className="fill-slate-800 dark:fill-slate-200" />
        <text x="42" y="69" textAnchor="middle" className="fill-white font-mono text-xs font-bold dark:fill-slate-900">O</text>

        <circle cx="368" cy="65" r="14" className={outcome === 'B' ? 'fill-emerald-600' : 'fill-slate-300 dark:fill-slate-700'} />
        <text x="368" y="69" textAnchor="middle" className={`font-mono text-xs font-bold ${outcome === 'B' ? 'fill-white' : 'fill-slate-700 dark:fill-slate-200'}`}>B</text>
      </svg>
    </div>
  );
};

// 5. Bayes Cohort 100-dot grid
const BayesCohortAnim: React.FC<{ params: Record<string, number> }> = ({ params }) => {
  const pD = (params.prevPer10k ?? 50) / 10000;
  const sens = (params.sensPct ?? 95) / 100;
  const fp = (params.fpPct ?? 1) / 100;
  const truePos = pD * sens;
  const falsePos = (1 - pD) * fp;
  const post = truePos / (truePos + falsePos);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          Positive Test Breakdown (Posterior Pr(D | +) = {(post * 100).toFixed(1)}%)
        </span>
        <span className="font-mono text-slate-500 dark:text-slate-400">
          Sky = True Positive · Amber = False Positive
        </span>
      </div>
      <div className="flex h-5 w-full overflow-hidden rounded-lg border border-slate-200 dark:border-[#2A2F3A]">
        <div style={{ width: `${post * 100}%` }} className="bg-sky-600 transition-all duration-300" />
        <div style={{ width: `${(1 - post) * 100}%` }} className="bg-amber-500/80 transition-all duration-300" />
      </div>
    </div>
  );
};

// 6. Birthday Simulation
const BirthdaySimAnim: React.FC<{ k: number }> = ({ k }) => {
  const [matches, setMatches] = useState<number | null>(null);
  const [trials, setTrials] = useState(0);
  const [hits, setHits] = useState(0);

  useEffect(() => {
    setMatches(null);
    setTrials(0);
    setHits(0);
  }, [k]);

  const sampleRoom = () => {
    const seen = new Set<number>();
    let collisionCount = 0;
    for (let i = 0; i < k; i++) {
      const day = Math.floor(Math.random() * 365);
      if (seen.has(day)) collisionCount++;
      seen.add(day);
    }
    setMatches(collisionCount);
    setTrials((t) => t + 1);
    if (collisionCount > 0) setHits((h) => h + 1);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="text-xs">
        <p className="font-semibold text-slate-800 dark:text-slate-200">
          Live {k}-Person Room Simulator
        </p>
        <p className="mt-1 font-mono text-slate-600 dark:text-slate-300">
          {matches === null
            ? 'Sample a random room of k people.'
            : matches > 0
              ? `Collision found! (${matches} shared birthday pair${matches > 1 ? 's' : ''})`
              : 'All birthdays distinct in this room.'}{' '}
          {trials > 0 && `· Empirical: ${hits}/${trials} (${((hits / trials) * 100).toFixed(1)}%)`}
        </p>
      </div>

      <button
        type="button"
        onClick={sampleRoom}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
      >
        <Play className="h-3.5 w-3.5" />
        Sample Room
      </button>
    </div>
  );
};

// 7. Rotating Lighthouse Beam Sweep
const LighthouseAnim: React.FC<{ L: number; yMax: number }> = ({ L, yMax }) => {
  const [angle, setAngle] = useState(0.35);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setAngle((a) => {
        const next = a + 0.06;
        return next > 1.25 ? -1.25 : next;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [running]);

  const yPos = L * Math.tan(angle);
  const svgHitX = 180 + Math.max(-150, Math.min(150, (yPos / (L * 2)) * 120));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          Rotating Lighthouse Beam (L = {L} km, y = L tan θ = {yPos.toFixed(2)} km)
        </span>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-200"
        >
          {running ? 'Pause' : 'Rotate'}
        </button>
      </div>
      <svg viewBox="0 0 360 115" className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <line x1="20" y1="95" x2="340" y2="95" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2" />
        {/* Target band [-yMax, yMax] */}
        <line
          x1={180 - Math.min(140, (yMax / (L * 2)) * 120)}
          y1="95"
          x2={180 + Math.min(140, (yMax / (L * 2)) * 120)}
          y2="95"
          className="stroke-sky-500"
          strokeWidth="5"
        />
        <line x1="180" y1="22" x2={svgHitX} y2="95" className="stroke-amber-500" strokeWidth="2" />
        <circle cx="180" cy="22" r="6" className="fill-amber-500" />
        <circle cx={svgHitX} cy="95" r="4" className="fill-rose-500" />
        <text x="186" y="25" className="fill-slate-500 font-mono text-[10px]">Lighthouse</text>
        <text x="180" y="109" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">O (y = 0)</text>
      </svg>
    </div>
  );
};

// 8. Buffon's Needle Animated Dropper
const BuffonAnim: React.FC<{ l: number; D: number }> = ({ l, D }) => {
  const [needles, setNeedles] = useState<{ x1: number; y1: number; x2: number; y2: number; hit: boolean }[]>([]);
  const [hits, setHits] = useState(0);

  useEffect(() => {
    setNeedles([]);
    setHits(0);
  }, [l, D]);

  const dropBatch = (count: number) => {
    const lineYs = [25, 65, 105];
    const spacingPx = 40;
    const lenPx = (l / D) * spacingPx;
    const added: typeof needles = [];
    let newHits = 0;

    for (let i = 0; i < count; i++) {
      const cx = 30 + Math.random() * 300;
      const cy = 15 + Math.random() * 100;
      const theta = Math.random() * Math.PI;
      const dx = (lenPx / 2) * Math.cos(theta);
      const dy = (lenPx / 2) * Math.sin(theta);
      const yMin = cy - Math.abs(dy);
      const yMax = cy + Math.abs(dy);
      const hit = lineYs.some((ly) => yMin <= ly && ly <= yMax);
      if (hit) newHits++;
      added.push({ x1: cx - dx, y1: cy - dy, x2: cx + dx, y2: cy + dy, hit });
    }
    setNeedles((prev) => [...prev, ...added].slice(-80));
    setHits((h) => h + newHits);
  };

  const totalDropped = needles.length;
  const estPi = hits > 0 ? (2 * l * totalDropped) / (D * hits) : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs">
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            Buffon’s Needle Table (l = {l}, D = {D})
          </p>
          <p className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            Crossings: {hits}/{totalDropped} {estPi ? `· π estimate ≈ ${estPi.toFixed(3)}` : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => dropBatch(15)}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Play className="h-3 w-3" />
            Drop 15 Needles
          </button>
          <button
            type="button"
            onClick={() => { setNeedles([]); setHits(0); }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      <svg viewBox="0 0 360 130" className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        {[25, 65, 105].map((y) => (
          <line key={y} x1="12" y1={y} x2="348" y2={y} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
        ))}
        {needles.map((n, i) => (
          <line
            key={i}
            x1={n.x1}
            y1={n.y1}
            x2={n.x2}
            y2={n.y2}
            className={n.hit ? 'stroke-amber-500' : 'stroke-sky-600/75 dark:stroke-sky-400/75'}
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </svg>
    </div>
  );
};

// 9. Poisson Arrival Timeline
const PoissonTimelineAnim: React.FC<{ lam1: number; lam2: number }> = ({ lam1, lam2 }) => {
  const [events, setEvents] = useState<{ t: number; src: 1 | 2 }[]>([]);

  const simulateWindow = () => {
    const samplePo = (lam: number) => {
      const L = Math.exp(-lam);
      let k = 0;
      let p = 1;
      do {
        k++;
        p *= Math.random();
      } while (p > L);
      return k - 1;
    };
    const n1 = samplePo(lam1);
    const n2 = samplePo(lam2);
    const evs: { t: number; src: 1 | 2 }[] = [];
    for (let i = 0; i < n1; i++) evs.push({ t: Math.random(), src: 1 });
    for (let i = 0; i < n2; i++) evs.push({ t: Math.random(), src: 2 });
    setEvents(evs.sort((a, b) => a.t - b.t));
  };

  const lam = +(lam1 + lam2).toFixed(2);
  const pGe2 = 1 - poissonPmf(0, lam) - poissonPmf(1, lam);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            2-Minute Arrival Stream (Z ∼ Po({lam}), Pr(Z ≥ 2) = {(pGe2 * 100).toFixed(1)}%)
          </span>
        </div>
        <button
          type="button"
          onClick={simulateWindow}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
        >
          <Play className="h-3 w-3" />
          Simulate 2-Min Window ({events.length} arrived)
        </button>
      </div>
      <div className="relative h-9 rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <div className="absolute inset-x-3 top-1/2 h-0.5 -translate-y-1/2 bg-slate-200 dark:bg-slate-700" />
        {events.map((ev, idx) => (
          <span
            key={idx}
            style={{ left: `${6 + ev.t * 88}%` }}
            className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${
              ev.src === 1 ? 'bg-sky-500' : 'bg-amber-500'
            }`}
            title={ev.src === 1 ? 'External email' : 'Internal email'}
          />
        ))}
      </div>
    </div>
  );
};

// 10. Gaussian Curve Visual for Chips / Sawmill / Packet / Executive Commute
const GaussianBoardAnim: React.FC<{ params: Record<string, number> }> = ({ params }) => {
  const isChips = params.n !== undefined;
  const isCommute = params.muTrain !== undefined;
  const isPacket = params.upperMs !== undefined;

  const mu = isChips
    ? (params.n * (params.pPct ?? 10)) / 100
    : isCommute
      ? (params.muTrain ?? 52) + (params.muBike ?? 8)
      : isPacket
        ? (params.lowerMs + params.upperMs) / 2
        : params.muA ?? 209.4;

  const sigma = isChips
    ? Math.sqrt(mu * (1 - (params.pPct ?? 10) / 100))
    : isCommute
      ? Math.hypot(params.sigmaTrain ?? 1.8, params.sigmaBike ?? 2.6)
      : isPacket
        ? (params.upperMs - params.lowerMs) / 3.37
        : params.sigma ?? 5.0;

  const cutoff = isChips
    ? (params.cutoff ?? 15) + 0.5
    : isCommute
      ? params.limit ?? 65
      : isPacket
        ? params.upperMs
        : params.minLen ?? 200;

  const minX = mu - 3.5 * sigma;
  const maxX = mu + 3.5 * sigma;
  const pts = Array.from({ length: 72 }, (_, i) => {
    const x = minX + (i / 71) * (maxX - minX);
    return { x, y: normalPdf(x, mu, sigma) };
  });
  const maxY = Math.max(...pts.map((p) => p.y));
  const toX = (x: number) => 20 + ((x - minX) / (maxX - minX)) * 320;
  const toY = (y: number) => 92 - (y / maxY) * 76;

  const path = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
    .join(' ');

  const upperTail = isChips || isCommute || isPacket;
  const tailPts = upperTail
    ? pts.filter((p) => p.x >= cutoff)
    : pts.filter((p) => p.x <= cutoff);
  const tailPath =
    tailPts.length > 1
      ? `${tailPts
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
          .join(' ')} L ${toX(tailPts[tailPts.length - 1].x).toFixed(1)} 92 L ${toX(tailPts[0].x).toFixed(1)} 92 Z`
      : '';

  const lowTailPts = isPacket ? pts.filter((p) => p.x <= params.lowerMs) : [];
  const lowTailPath =
    lowTailPts.length > 1
      ? `${lowTailPts
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
          .join(' ')} L ${toX(lowTailPts[lowTailPts.length - 1].x).toFixed(1)} 92 L ${toX(lowTailPts[0].x).toFixed(1)} 92 Z`
      : '';

  const prob = upperTail
    ? 1 - normalCdf((cutoff - mu) / sigma)
    : normalCdf((cutoff - mu) / sigma);

  const label = isChips
    ? `Shaded Tail Pr(X_cont > ${cutoff}) = ${(prob * 100).toFixed(2)}%`
    : isCommute
      ? `Late Tail Pr(T > ${cutoff} min) = ${(prob * 100).toFixed(2)}%`
      : isPacket
        ? `Two Tails: < ${params.lowerMs} ms & > ${params.upperMs} ms`
        : `Rejection Tail Pr(X < ${cutoff} cm) = ${(prob * 100).toFixed(2)}%`;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-800 dark:text-slate-200">{label}</span>
        <span className="font-mono text-slate-500 dark:text-slate-400">
          μ = {mu.toFixed(1)}, σ = {sigma.toFixed(2)}
        </span>
      </div>
      <svg
        viewBox="0 0 360 105"
        className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
      >
        <line x1="20" y1="92" x2="340" y2="92" className="stroke-slate-300 dark:stroke-slate-700" />
        {tailPath && <path d={tailPath} className="fill-sky-500/30" />}
        {lowTailPath && <path d={lowTailPath} className="fill-amber-500/30" />}
        <path d={path} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
        <line
          x1={toX(cutoff)}
          y1="14"
          x2={toX(cutoff)}
          y2="92"
          strokeDasharray="4 3"
          className="stroke-amber-500"
          strokeWidth="1.5"
        />
        {isPacket && (
          <line
            x1={toX(params.lowerMs)}
            y1="14"
            x2={toX(params.lowerMs)}
            y2="92"
            strokeDasharray="4 3"
            className="stroke-amber-500"
            strokeWidth="1.5"
          />
        )}
      </svg>
    </div>
  );
};

