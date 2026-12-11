import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ExampleAnimationType } from '../types/study';
import {
  binomialPmf,
  nCr,
  normalCdf,
  normalPdf,
  poissonPmf,
} from '../utils/probabilityMath';
import { MathDisplay } from './MathDisplay';
import {
  ExpAreaWalkthrough,
  GenFuncWalkthrough,
  JointHeatmapWalkthrough,
  LotteryWalkthrough,
  MultinomialWalkthrough,
  QuantumStatesWalkthrough,
  Radial1sWalkthrough,
  SetAlgebraWalkthrough,
  StripCalculusWalkthrough,
} from './ExampleWalkthroughs';

interface ExampleAnimationProps {
  type: ExampleAnimationType;
  params: Record<string, number>;
  exampleId?: string;
}

const gcdInt = (a: number, b: number): number => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
};

export const ExampleAnimation: React.FC<ExampleAnimationProps> = ({
  type,
  params,
  exampleId,
}) => {
  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#2A2F3A] dark:bg-[#14171C]">
      {type === 'urn-draw' && (
        <UrnDrawAnim
          red={params.red ?? 7}
          white={params.white ?? 3}
          draw={params.draw ?? 3}
        />
      )}
      {type === 'die-roll' && <DieRollAnim params={params} exampleId={exampleId} />}
      {type === 'card-draw' && <CardDrawAnim params={params} exampleId={exampleId} />}
      {type === 'traffic-roads' && <TrafficRoadsAnim params={params} />}
      {type === 'bayes-cohort' && <BayesCohortAnim params={params} />}
      {type === 'birthday-sim' && <BirthdaySimAnim k={params.k ?? 23} />}
      {type === 'lighthouse-beam' && (
        <LighthouseAnim L={params.L ?? 2} yMax={params.yMax ?? 2} />
      )}
      {type === 'buffon-needle' && <BuffonAnim l={params.l ?? 2} D={params.D ?? 4} />}
      {type === 'poisson-timeline' && (
        <PoissonTimelineAnim params={params} exampleId={exampleId} />
      )}
      {type === 'gaussian-board' && (
        <GaussianBoardAnim params={params} exampleId={exampleId} />
      )}
      {type === 'set-algebra' && <SetAlgebraWalkthrough variant={params.variant ?? 3} />}
      {type === 'quantum-states' && (
        <QuantumStatesWalkthrough
          nParticles={params.nParticles ?? 3}
          gStates={params.gStates ?? 5}
        />
      )}
      {type === 'exp-area' && <ExpAreaWalkthrough params={params} />}
      {type === 'radial-1s' && <Radial1sWalkthrough Z={params.Z ?? 1} />}
      {type === 'strip-calculus' && <StripCalculusWalkthrough zVal={params.z ?? 1.5} />}
      {type === 'gen-func' && <GenFuncWalkthrough exampleId={exampleId} params={params} />}
      {type === 'multinomial-draw' && (
        <MultinomialWalkthrough
          prizeBig={params.prizeBig ?? 100}
          prizeSmall={params.prizeSmall ?? 40}
        />
      )}
      {type === 'lottery-match' && (
        <LotteryWalkthrough
          N={params.N ?? 49}
          draw={params.draw ?? 6}
          match={params.match ?? 3}
        />
      )}
      {type === 'joint-heatmap' && <JointHeatmapWalkthrough a={params.a ?? 1} />}
    </div>
  );
};

// 1. Animated Urn Step-by-Step Solver + Random Simulation
const buildPermutations = (reds: number, draw: number): ('R' | 'W')[][] => {
  const results: ('R' | 'W')[][] = [];
  const gen = (idx: number, rLeft: number, wLeft: number, cur: ('R' | 'W')[]) => {
    if (results.length >= 6) return;
    if (idx === draw) {
      results.push(cur);
      return;
    }
    if (wLeft > 0) gen(idx + 1, rLeft, wLeft - 1, [...cur, 'W']);
    if (rLeft > 0) gen(idx + 1, rLeft - 1, wLeft, [...cur, 'R']);
  };
  gen(0, reds, draw - reds, []);
  return results;
};

const UrnDrawAnim: React.FC<{ red: number; white: number; draw: number }> = ({
  red,
  white,
  draw,
}) => {
  const [mode, setMode] = useState<'walkthrough' | 'sim'>('walkthrough');

  // Step-by-Step Solver state
  const [targetRed, setTargetRed] = useState(0);
  const [orderIdx, setOrderIdx] = useState(0);
  const [pickStep, setPickStep] = useState(1);
  const [autoPlaying, setAutoPlaying] = useState(false);

  // Random Simulation state
  const [drawnBalls, setDrawnBalls] = useState<('R' | 'W')[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hist, setHist] = useState<number[]>(() => new Array(draw + 1).fill(0));
  const [trials, setTrials] = useState(0);

  // Reset when parameters change
  useEffect(() => {
    const validFirst = Array.from({ length: draw + 1 }, (_, x) => x).find(
      (x) => x <= red && draw - x <= white
    );
    setTargetRed(validFirst ?? 0);
    setOrderIdx(0);
    setPickStep(1);
    setAutoPlaying(false);
    setDrawnBalls([]);
    setIsAnimating(false);
    setHist(new Array(draw + 1).fill(0));
    setTrials(0);
  }, [red, white, draw]);

  // Auto-play timer for step-by-step walkthrough
  useEffect(() => {
    if (!autoPlaying) return;
    const id = window.setTimeout(() => {
      setPickStep((s) => {
        if (s >= draw) {
          setAutoPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 850);
    return () => window.clearTimeout(id);
  }, [autoPlaying, pickStep, draw]);

  const validX = useMemo(
    () =>
      Array.from({ length: draw + 1 }, (_, x) => x).filter(
        (x) => x <= red && draw - x <= white
      ),
    [red, white, draw]
  );

  const safeTargetX = validX.includes(targetRed) ? targetRed : validX[0] ?? 0;
  const orderings = useMemo(
    () => buildPermutations(safeTargetX, draw),
    [safeTargetX, draw]
  );
  const activeOrder = orderings[orderIdx % Math.max(1, orderings.length)] ?? [];

  // Build step-by-step trace for activeOrder
  const trace = useMemo(() => {
    let rLeft = red;
    let wLeft = white;
    return activeOrder.map((ball, idx) => {
      const beforeR = rLeft;
      const beforeW = wLeft;
      const beforeTot = beforeR + beforeW;
      const num = ball === 'R' ? beforeR : beforeW;
      if (ball === 'R') rLeft--;
      else wLeft--;
      return {
        pickNum: idx + 1,
        ball,
        beforeR,
        beforeW,
        beforeTot,
        num,
        den: beforeTot,
        afterR: rLeft,
        afterW: wLeft,
        afterTot: rLeft + wLeft,
      };
    });
  }, [activeOrder, red, white]);

  const currentSnapshot =
    pickStep === 0
      ? {
          afterR: red,
          afterW: white,
          afterTot: red + white,
        }
      : trace[Math.min(pickStep, trace.length) - 1] ?? {
          afterR: red,
          afterW: white,
          afterTot: red + white,
        };

  const revealedSteps = trace.slice(0, pickStep);
  const multCount = nCr(draw, safeTargetX);

  const fracSeqLatex = revealedSteps
    .map((s) => `\\frac{${s.num}}{${s.den}}`)
    .join(' \\times ');

  // Reduced exact fraction for full draw (all picks * multCount)
  let seqNum = 1;
  let seqDen = 1;
  trace.forEach((s) => {
    seqNum *= s.num;
    seqDen *= s.den;
  });
  const totalCombNum = seqNum * multCount;
  const gAll = gcdInt(totalCombNum, seqDen);
  const gSeq = gcdInt(seqNum, seqDen);

  const fullLatex = (() => {
    if (pickStep === 0) {
      return `\\Pr(X = ${safeTargetX}):\\ \\text{Bag starts with } ${red}\\text{ Red} + ${white}\\text{ White} = ${red + white}\\text{ balls}`;
    }
    if (pickStep < draw) {
      return `${fracSeqLatex} \\times \\cdots`;
    }
    const baseStr = `${fracSeqLatex}`;
    const exactSingle =
      seqDen / gSeq === 1 ? `${seqNum / gSeq}` : `\\frac{${seqNum / gSeq}}{${seqDen / gSeq}}`;
    if (multCount === 1) {
      return `\\Pr(X = ${safeTargetX}) = ${baseStr} = ${exactSingle}`;
    }
    const exactMulti =
      seqDen / gAll === 1
        ? `${totalCombNum / gAll}`
        : `\\frac{${totalCombNum / gAll}}{${seqDen / gAll}}`;
    return `\\Pr(X = ${safeTargetX}) = ${baseStr} \\times ${multCount} = ${exactMulti}`;
  })();

  // Simulation controls
  const remRedSim = red - drawnBalls.filter((b) => b === 'R').length;
  const remWhiteSim = white - drawnBalls.filter((b) => b === 'W').length;
  const remTotalSim = remRedSim + remWhiteSim;
  const denomComb = nCr(red + white, draw);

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
      }, (idx + 1) * 380);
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

  let rTemp = red;
  let wTemp = white;
  const simFactors = drawnBalls.map((b) => {
    const num = b === 'R' ? rTemp : wTemp;
    const den = rTemp + wTemp;
    if (b === 'R') rTemp--;
    else wTemp--;
    return `${num}/${den}`;
  });

  const activeTraceStep = pickStep > 0 ? trace[pickStep - 1] : null;

  return (
    <div className="space-y-3.5">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Without-Replacement Bag ({red} Red, {white} White → Draw {draw})
        </p>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-[#2F3542] dark:bg-[#1B1E24]">
          <button
            type="button"
            onClick={() => setMode('walkthrough')}
            className={`min-h-[30px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              mode === 'walkthrough'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Step-by-Step Solver
          </button>
          <button
            type="button"
            onClick={() => setMode('sim')}
            className={`min-h-[30px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              mode === 'sim'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Random Simulation
          </button>
        </div>
      </div>

      {mode === 'walkthrough' ? (
        <div className="space-y-3">
          {/* Case selector (X = 0..draw) & Ordering selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Inspect case:
              </span>
              {validX.map((xVal) => (
                <button
                  key={xVal}
                  type="button"
                  onClick={() => {
                    setTargetRed(xVal);
                    setOrderIdx(0);
                    setPickStep(1);
                    setAutoPlaying(false);
                  }}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    safeTargetX === xVal
                      ? 'bg-sky-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#14171C] dark:text-slate-300'
                  }`}
                >
                  X = {xVal} ({xVal}R, {draw - xVal}W)
                </button>
              ))}
            </div>

            {orderings.length > 1 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Order ({multCount} total):
                </span>
                {orderings.map((seq, idx) => (
                  <button
                    key={seq.join('')}
                    type="button"
                    onClick={() => {
                      setOrderIdx(idx);
                      setAutoPlaying(false);
                    }}
                    className={`min-h-[28px] rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                      orderIdx % orderings.length === idx
                        ? 'bg-amber-500/20 text-amber-800 ring-1 ring-amber-500/50 dark:text-amber-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-[#14171C] dark:text-slate-400'
                    }`}
                  >
                    {seq.join('')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bag State + Drawn Tray + Step Controller */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3.5 lg:col-span-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Remaining in Bag:{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {currentSnapshot.afterTot}
                  </strong>{' '}
                  ({currentSnapshot.afterR}R, {currentSnapshot.afterW}W)
                </span>
                <span className="font-mono font-semibold text-sky-700 dark:text-sky-300">
                  Pick {pickStep}/{draw}
                </span>
              </div>

              {/* Bag balls grid */}
              <div className="flex flex-wrap gap-1.5 rounded-lg border border-dashed border-slate-300 p-2.5 dark:border-slate-700">
                {Array.from({ length: currentSnapshot.afterR }).map((_, i) => (
                  <span
                    key={`rem-r-${i}`}
                    className="h-5 w-5 rounded-full bg-rose-500 shadow-xs transition-all duration-300"
                    title="Red ball remaining"
                  />
                ))}
                {Array.from({ length: currentSnapshot.afterW }).map((_, i) => (
                  <span
                    key={`rem-w-${i}`}
                    className="h-5 w-5 rounded-full border border-slate-300 bg-slate-100 shadow-xs transition-all duration-300 dark:border-slate-500 dark:bg-slate-200"
                    title="White ball remaining"
                  />
                ))}
              </div>

              {/* Removed sequence slots */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Pulled order:
                </span>
                <div className="flex items-center gap-1.5">
                  {trace.map((st, idx) => {
                    const isPicked = idx < pickStep;
                    const isCurrent = idx === pickStep - 1;
                    return (
                      <button
                        key={st.pickNum}
                        type="button"
                        onClick={() => {
                          setAutoPlaying(false);
                          setPickStep(st.pickNum);
                        }}
                        className={`flex h-9 min-w-[44px] flex-col items-center justify-center rounded-lg border text-[10px] font-bold transition-all ${
                          isPicked
                            ? st.ball === 'R'
                              ? 'border-rose-600 bg-rose-500 text-white'
                              : 'border-slate-400 bg-white text-slate-900 dark:border-slate-300 dark:bg-slate-100'
                            : 'border-dashed border-slate-300 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-[#14171C]'
                        } ${isCurrent ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-[#1B1E24]' : ''}`}
                      >
                        <span>{isPicked ? st.ball : `#${st.pickNum}`}</span>
                        <span className="font-mono text-[9px] opacity-85">
                          {isPicked ? `${st.num}/${st.den}` : '?'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Playback controls */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlaying(false);
                    setPickStep(0);
                  }}
                  aria-label="Reset picks"
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#14171C] dark:text-slate-300"
                >
                  <RotateCcw className="h-3 w-3" />
                  Start
                </button>
                <button
                  type="button"
                  disabled={pickStep === 0}
                  onClick={() => {
                    setAutoPlaying(false);
                    setPickStep((s) => Math.max(0, s - 1));
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 disabled:opacity-40 dark:border-[#2F3542] dark:bg-[#14171C] dark:text-slate-300"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={pickStep >= draw}
                  onClick={() => {
                    setAutoPlaying(false);
                    setPickStep((s) => Math.min(draw, s + 1));
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-40"
                >
                  Next Pick
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (autoPlaying) {
                      setAutoPlaying(false);
                    } else {
                      if (pickStep >= draw) setPickStep(0);
                      setAutoPlaying(true);
                    }
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"
                >
                  {autoPlaying ? (
                    <>
                      <Pause className="h-3 w-3" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" /> Play All
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Why this fraction? + Building Formula */}
            <div className="flex flex-col justify-between space-y-3 rounded-lg border border-slate-200 bg-white p-3.5 lg:col-span-7 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                  {activeTraceStep
                    ? `Pick ${activeTraceStep.pickNum} (${
                        activeTraceStep.ball === 'R' ? 'Red Ball' : 'White Ball'
                      }): Why ${activeTraceStep.num}/${activeTraceStep.den}?`
                    : `Before Any Draw: Starting Bag`}
                </p>

                {activeTraceStep ? (
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    For <strong>X = {safeTargetX}</strong> ({activeOrder.join('')}), Pick{' '}
                    {activeTraceStep.pickNum} must be{' '}
                    <strong>{activeTraceStep.ball === 'R' ? 'Red' : 'White'}</strong>. At this moment
                    the bag holds{' '}
                    <strong>
                      {activeTraceStep.num}{' '}
                      {activeTraceStep.ball === 'R' ? 'red' : 'white'}
                    </strong>{' '}
                    balls out of <strong>{activeTraceStep.den} total</strong>, giving factor{' '}
                    <strong>
                      {activeTraceStep.num}/{activeTraceStep.den}
                    </strong>
                    .{' '}
                    {activeTraceStep.pickNum < draw
                      ? `Setting it aside leaves ${activeTraceStep.afterR} red and ${activeTraceStep.afterW} white (${activeTraceStep.afterTot} total) for Pick ${activeTraceStep.pickNum + 1}.`
                      : multCount > 1
                        ? `Notice every one of the ${multCount} orderings (${orderings.map((o) => o.join('')).join(', ')}${multCount > orderings.length ? ', …' : ''}) multiplies the same denominators ${trace.map((t) => t.den).join('×')} and same numerators in a shuffled order — so we multiply by ${multCount}!`
                        : `Only 1 ordering exists for ${safeTargetX === 0 ? 'all white' : 'all red'}, so we do not multiply by any extra permutations.`}
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    The bag begins with {red} red and {white} white balls ({red + white} total). Click{' '}
                    <strong>Next Pick</strong> or <strong>Play All</strong> to watch each fraction drop
                    as balls are removed without replacement.
                  </p>
                )}
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-sky-200">
                <MathDisplay latex={fullLatex} displayMode={true} className="text-sm sm:text-base" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Random Simulation Tab */
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              disabled={isAnimating}
              onClick={startSingleDraw}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {isAnimating ? 'Drawing...' : `Draw ${draw} Balls`}
            </button>
            <button
              type="button"
              onClick={runBatch}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-200 dark:hover:bg-[#232730]"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              +200 Draws
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Inside Bag ({remTotalSim} left: {remRedSim}R, {remWhiteSim}W)
                </span>
                <span className="font-mono">
                  Drawn ({drawnBalls.length}/{draw})
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5 rounded-lg border border-dashed border-slate-300 p-2.5 dark:border-slate-700">
                  {Array.from({ length: remRedSim }).map((_, i) => (
                    <span key={`r-${i}`} className="h-5 w-5 rounded-full bg-rose-500 shadow-xs" />
                  ))}
                  {Array.from({ length: remWhiteSim }).map((_, i) => (
                    <span
                      key={`w-${i}`}
                      className="h-5 w-5 rounded-full border border-slate-300 bg-slate-100 shadow-xs dark:border-slate-500 dark:bg-slate-200"
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2.5 dark:bg-[#14171C]">
                  {Array.from({ length: draw }).map((_, idx) => {
                    const ball = drawnBalls[idx];
                    return (
                      <div
                        key={idx}
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300 ${
                          ball === 'R'
                            ? 'bg-rose-500 text-white shadow-sm'
                            : ball === 'W'
                              ? 'border border-slate-300 bg-white text-slate-800 shadow-sm'
                              : 'border border-dashed border-slate-300 text-slate-400 dark:border-slate-700'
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
                  ? `Sequence = ${simFactors.join(' × ')} · Red X = ${drawnBalls.filter((b) => b === 'R').length}`
                  : 'Click "Draw Balls" to watch a random sample.'}
              </div>
            </div>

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
                    <div key={x} className="space-y-0.5 font-mono text-[11px] tabular-nums">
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
      )}
    </div>
  );
};

// 2. Interactive Die Explorer (Venn / Biased Weights / Binomial Sixes)
const DieRollAnim: React.FC<{
  params: Record<string, number>;
  exampleId?: string;
}> = ({ params, exampleId }) => {
  const isBinomial = params.n !== undefined;
  const isBiased = params.w1 !== undefined && params.w6 !== undefined;
  const sides = params.sides ?? 6;
  const divA = params.divA ?? 2;
  const divB = params.divB ?? 3;

  const [rolls, setRolls] = useState<number[]>([]);
  const [rolling, setRolling] = useState(false);
  const [selectedFace, setSelectedFace] = useState(1);

  useEffect(() => {
    setRolls([]);
    setRolling(false);
    setSelectedFace(1);
  }, [params]);

  const rollNow = () => {
    if (rolling) return;
    setRolling(true);
    window.setTimeout(() => {
      if (isBinomial) {
        const n = params.n ?? 5;
        setRolls(Array.from({ length: n }, () => Math.floor(Math.random() * 6) + 1));
      } else if (isBiased) {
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
        setRolls((prev) => [face, ...prev].slice(0, 10));
        setSelectedFace(face);
      } else {
        const face = Math.floor(Math.random() * sides) + 1;
        setRolls((prev) => [face, ...prev].slice(0, 10));
        setSelectedFace(face);
      }
      setRolling(false);
    }, 220);
  };

  // Biased die weighted face breakdown
  if (isBiased) {
    const weights = [params.w1, 1, 1, 1, 1, params.w6];
    const sumW = weights.reduce((a, b) => a + b, 0);
    const probs = weights.map((w) => w / sumW);
    const isCovMode = exampleId === 'ex-16-12-biased-die-cov';
    const faceIdx = (selectedFace - 1) % 6;
    const fProb = probs[faceIdx];

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {isCovMode
              ? 'Weighted Face Explorer for X and Y = X²'
              : 'Interactive Biased Face Weights (Total Sum = 1)'}
          </p>
          <button
            type="button"
            onClick={rollNow}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Play className="h-3.5 w-3.5" />
            Roll Biased Die
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((face, i) => (
            <button
              key={face}
              type="button"
              onClick={() => setSelectedFace(face)}
              className={`rounded-lg border p-2 text-center transition-colors ${
                selectedFace === face
                  ? 'border-sky-600 bg-sky-500/10 dark:border-sky-400'
                  : 'border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]'
              }`}
            >
              <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                Face {face}
              </div>
              <div className="mt-1 font-mono text-[10px] text-sky-600 dark:text-sky-400">
                {(probs[i] * 100).toFixed(1)}%
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-sm bg-slate-100 dark:bg-[#14171C]">
                <div
                  style={{ width: `${Math.min(100, probs[i] * 260)}%` }}
                  className="h-full bg-sky-600 dark:bg-sky-400"
                />
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-300">
          <span>
            Face {selectedFace} has weight{' '}
            <strong>
              {faceIdx === 0 ? `${params.w1}p` : faceIdx === 5 ? `${params.w6}p` : 'p'}
            </strong>{' '}
            ({(fProb * 100).toFixed(2)}%) → adds{' '}
            <MathDisplay
              latex={
                isCovMode
                  ? `${selectedFace}^{3} \\cdot f(${selectedFace}) = ${(Math.pow(selectedFace, 3) * fProb).toFixed(3)}`
                  : `${selectedFace} \\cdot f(${selectedFace}) = ${(selectedFace * fProb).toFixed(3)}`
              }
              displayMode={false}
            />
          </span>
          {rolls.length > 0 && (
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              Recent: {rolls.join(', ')}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Binomial Dice Trial Breakdown
  if (isBinomial) {
    const n = params.n ?? 5;
    const k = params.k ?? 3;
    const comb = nCr(n, k);
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Binomial Trial Slots: Pick Which {k} of {n} Rolls Show a Six ({comb} orders)
          </p>
          <button
            type="button"
            onClick={rollNow}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Play className="h-3.5 w-3.5" />
            Roll {n} Dice
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          {Array.from({ length: n }).map((_, idx) => {
            const val = rolls[idx];
            const isSixTarget = rolls.length === 0 ? idx < k : val === 6;
            return (
              <div
                key={idx}
                className={`flex h-11 w-14 flex-col items-center justify-center rounded-lg border font-mono text-xs font-bold ${
                  isSixTarget
                    ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-[#2F3542] dark:bg-[#14171C] dark:text-slate-300'
                }`}
              >
                <span>{val ?? (idx < k ? '6' : '≠6')}</span>
                <span className="text-[9px] font-normal opacity-80">
                  {idx < k && rolls.length === 0
                    ? '1/6'
                    : rolls.length === 0
                      ? '5/6'
                      : val === 6
                        ? 'HIT'
                        : 'miss'}
                </span>
              </div>
            );
          })}
          <div className="ml-auto text-xs text-slate-600 dark:text-slate-300">
            <MathDisplay
              latex={`{}^{${n}}\\mathrm{C}_{${k}} \\left(\\frac{1}{6}\\right)^{${k}} \\left(\\frac{5}{6}\\right)^{${n - k}} = ${binomialPmf(k, n, 1 / 6).toFixed(4)}`}
              displayMode={false}
            />
          </div>
        </div>
      </div>
    );
  }

  // Die Venn diagram (ex-16-1-die-venn)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Face-by-Face Venn Classifier (A: ÷{divA} in Sky, B: ÷{divB} in Amber, A∩B in Emerald)
        </p>
        <button
          type="button"
          onClick={rollNow}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
        >
          <Play className="h-3.5 w-3.5" />
          Roll d{sides}
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-200 bg-white p-3 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        {Array.from({ length: sides }, (_, i) => i + 1).map((face) => {
          const inA = face % divA === 0;
          const inB = face % divB === 0;
          const rolledLast = rolls[0] === face;
          const style =
            inA && inB
              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-800 dark:text-emerald-200'
              : inA
                ? 'border-sky-500 bg-sky-500/15 text-sky-800 dark:text-sky-200'
                : inB
                  ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200'
                  : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-[#2F3542] dark:bg-[#14171C] dark:text-slate-400';
          return (
            <div
              key={face}
              className={`flex h-9 w-9 flex-col items-center justify-center rounded-lg border font-mono text-xs font-bold ${style} ${
                rolledLast ? 'ring-2 ring-rose-500' : ''
              }`}
            >
              <span>{face}</span>
              <span className="text-[8px] font-normal">
                {inA && inB ? 'A∩B' : inA ? 'A' : inB ? 'B' : 'out'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 3. 52-Card Interactive Deck Matrix & Sampler
const SUITS = ['♠', '♣', '♥', '♦'] as const;
const RANKS = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'] as const;

const CardDrawAnim: React.FC<{
  params: Record<string, number>;
  exampleId?: string;
}> = ({ params, exampleId }) => {
  const [drawn, setDrawn] = useState<string[]>([]);
  const [filterKey, setFilterKey] = useState<'all' | 'A' | 'B' | 'C' | 'D'>('all');

  useEffect(() => {
    setDrawn([]);
    setFilterKey('all');
  }, [params, exampleId]);

  const drawTwo = () => {
    const deck: string[] = [];
    SUITS.forEach((s) => RANKS.forEach((r) => deck.push(`${r}${s}`)));
    const i1 = Math.floor(Math.random() * deck.length);
    const first = deck.splice(i1, 1)[0];
    const i2 = Math.floor(Math.random() * deck.length);
    setDrawn([first, deck[i2]]);
  };

  const honorRanks = params.honorRanks ?? 5;
  const honors = ['A', 'K', 'Q', 'J', '10'].slice(0, honorRanks);
  const evens = ['2', '4', '6', '8', '10'];

  const isHighlighted = (rank: string, suit: string) => {
    if (exampleId === 'ex-16-2-ace-spade') {
      const inA = rank === 'A';
      const inB = suit === '♠';
      const inC = params.includeEven === 1 && evens.includes(rank);
      if (filterKey === 'A') return inA;
      if (filterKey === 'B') return inB;
      if (filterKey === 'C') return inC;
      return inA || inB || inC;
    }
    if (exampleId === 'ex-16-2-four-cards') {
      const isBlack = suit === '♠' || suit === '♣';
      const inA = rank === 'A';
      const inB = suit === '♠';
      const inC = isBlack && honors.includes(rank);
      const inD = isBlack && rank === 'A';
      if (filterKey === 'A') return inA;
      if (filterKey === 'B') return inB;
      if (filterKey === 'C') return inC;
      if (filterKey === 'D') return inD;
      return inA || inB || inC || inD;
    }
    if (exampleId === 'ex-16-2-two-aces') {
      const tc = params.targetCount ?? 4;
      if (tc === 4) return rank === 'A';
      if (tc === 12) return ['J', 'Q', 'K'].includes(rank);
      return suit === '♠';
    }
    if (exampleId === 'ex-16-12-card-matrix') {
      if (filterKey === 'A') return suit === '♥'; // W
      if (filterKey === 'B') return ['A', 'K', 'Q', 'J', '10'].includes(rank); // X
      if (filterKey === 'C') return suit === '♥' || suit === '♦'; // Y Red
      if (filterKey === 'D') return (suit === '♠' || suit === '♣') && ['A', 'K', 'Q'].includes(rank); // Z
      return suit === '♥' || (['A', 'K', 'Q'].includes(rank) && (suit === '♠' || suit === '♣'));
    }
    return rank === 'A';
  };

  const buttonSet: { id: 'all' | 'A' | 'B' | 'C' | 'D'; label: string }[] =
    exampleId === 'ex-16-2-ace-spade'
      ? [
          { id: 'all', label: 'Union' },
          { id: 'A', label: 'A: Ace (4)' },
          { id: 'B', label: 'B: Spade (13)' },
          ...(params.includeEven === 1 ? [{ id: 'C' as const, label: 'C: Even (20)' }] : []),
        ]
      : exampleId === 'ex-16-2-four-cards'
        ? [
            { id: 'all', label: 'A∪B∪C∪D (23)' },
            { id: 'A', label: 'A: Ace' },
            { id: 'B', label: 'B: Spade' },
            { id: 'C', label: `C: Blk Honor` },
            { id: 'D', label: 'D: Blk Ace' },
          ]
        : exampleId === 'ex-16-12-card-matrix'
          ? [
              { id: 'A', label: 'W (Heart)' },
              { id: 'B', label: 'X (A,K,Q,J,10)' },
              { id: 'C', label: 'Y (Red)' },
              { id: 'D', label: 'Z (Blk A/K/Q)' },
            ]
          : [];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          52-Card Visual Map &amp; Sampler
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          {buttonSet.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilterKey(btn.id)}
              className={`min-h-[30px] rounded-md px-2 py-1 text-[11px] font-medium ${
                filterKey === btn.id
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
              }`}
            >
              {btn.label}
            </button>
          ))}
          <button
            type="button"
            onClick={drawTwo}
            className="inline-flex min-h-[30px] items-center gap-1 rounded-md bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Play className="h-3 w-3" />
            Draw 2 Cards
          </button>
        </div>
      </div>

      {/* Compact 4x13 Deck Matrix */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-2.5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <div className="min-w-[420px] space-y-1">
          {SUITS.map((suit) => {
            const isRedSuit = suit === '♥' || suit === '♦';
            return (
              <div key={suit} className="grid grid-cols-13 gap-1">
                {RANKS.map((rank) => {
                  const hit = isHighlighted(rank, suit);
                  const isAceSpadeOverlap =
                    (exampleId === 'ex-16-2-ace-spade' || exampleId === 'ex-16-2-four-cards') &&
                    rank === 'A' &&
                    suit === '♠';
                  return (
                    <div
                      key={`${rank}${suit}`}
                      className={`flex h-6 items-center justify-center rounded-sm border font-mono text-[10px] font-semibold transition-colors ${
                        isAceSpadeOverlap && filterKey === 'all'
                          ? 'border-amber-500 bg-amber-500/25 text-amber-800 dark:text-amber-200'
                          : hit
                            ? 'border-sky-500 bg-sky-500/20 text-sky-900 dark:text-sky-200'
                            : 'border-slate-200/70 bg-slate-50/70 text-slate-400 opacity-60 dark:border-[#2A2F3A] dark:bg-[#14171C]'
                      }`}
                    >
                      <span className={isRedSuit && hit ? 'text-rose-600 dark:text-rose-400' : ''}>
                        {rank}
                        {suit}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        {drawn.length > 0 && (
          <div className="mt-2 flex items-center gap-2 border-t border-slate-200 pt-2 text-xs dark:border-[#2A2F3A]">
            <span className="text-slate-500 dark:text-slate-400">Sampled pair:</span>
            {drawn.map((c, idx) => (
              <span
                key={idx}
                className={`rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono font-bold dark:border-slate-600 dark:bg-[#14171C] ${
                  c.includes('♥') || c.includes('♦')
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {c}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// 4. Interactive Traffic Islands Figure 16.5 (Clickable Routes + Car Simulator)
const TrafficRoadsAnim: React.FC<{ params: Record<string, number> }> = ({ params }) => {
  const [island, setIsland] = useState<number | null>(1);
  const [outcome, setOutcome] = useState<'B' | 'dead' | null>('B');
  const [stats, setStats] = useState({ total: 0, reachedB: 0 });

  useEffect(() => {
    setIsland(1);
    setOutcome('B');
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
    }, 300);
  };

  const getExits = (idx: number) =>
    idx === 1 ? params.roadsA1 : idx === 2 ? params.roadsA2 : idx === 3 ? 0 : params.roadsA4;

  const sel = island ?? 1;
  const selExits = getExits(sel);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Figure 16.5 One-Way Road Routing (Click Any Island A₁–A₄ or Drive Car)
        </p>
        <div className="flex items-center gap-3">
          {stats.total > 0 && (
            <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
              Arrived B: {stats.reachedB}/{stats.total} ({(stats.reachedB / stats.total).toFixed(3)})
            </span>
          )}
          <button
            type="button"
            onClick={sendCar}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Play className="h-3.5 w-3.5" />
            Drive Car
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7">
          <svg
            viewBox="0 0 420 130"
            className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
          >
            {[1, 2, 3, 4].map((idx) => {
              const y = 18 + (idx - 1) * 30;
              const active = sel === idx;
              return (
                <g
                  key={idx}
                  onClick={() => {
                    setIsland(idx);
                    setOutcome(idx === 3 ? 'dead' : 'B');
                  }}
                  className="cursor-pointer"
                >
                  <line
                    x1="55"
                    y1="65"
                    x2="190"
                    y2={y}
                    className={active ? 'stroke-sky-500' : 'stroke-slate-300 dark:stroke-slate-700'}
                    strokeWidth={active ? 2.5 : 1.5}
                  />
                  {idx !== 3 && (
                    <line
                      x1="218"
                      y1={y}
                      x2="355"
                      y2="65"
                      className={
                        active && outcome === 'B'
                          ? 'stroke-emerald-500'
                          : 'stroke-slate-300 dark:stroke-slate-700'
                      }
                      strokeWidth={active && outcome === 'B' ? 2.5 : 1.5}
                    />
                  )}
                  <circle
                    cx="204"
                    cy={y}
                    r="12"
                    className={active ? 'fill-sky-600' : 'fill-slate-200 dark:fill-slate-700'}
                  />
                  <text
                    x="204"
                    y={y + 4}
                    textAnchor="middle"
                    className={`font-mono text-[10px] font-bold ${
                      active ? 'fill-white' : 'fill-slate-700 dark:fill-slate-200'
                    }`}
                  >
                    A{idx}
                  </text>
                </g>
              );
            })}
            <circle cx="42" cy="65" r="14" className="fill-slate-800 dark:fill-slate-200" />
            <text
              x="42"
              y="69"
              textAnchor="middle"
              className="fill-white font-mono text-xs font-bold dark:fill-slate-900"
            >
              O
            </text>
            <circle
              cx="368"
              cy="65"
              r="14"
              className={outcome === 'B' ? 'fill-emerald-600' : 'fill-slate-300 dark:fill-slate-700'}
            />
            <text
              x="368"
              y="69"
              textAnchor="middle"
              className={`font-mono text-xs font-bold ${
                outcome === 'B' ? 'fill-white' : 'fill-slate-700 dark:fill-slate-200'
              }`}
            >
              B
            </text>
          </svg>
        </div>

        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3.5 text-xs md:col-span-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <p className="font-semibold text-sky-700 dark:text-sky-300">
            Route via Island A{sel}
          </p>
          <div className="overflow-x-auto text-slate-900 dark:text-sky-200">
            <MathDisplay
              latex={
                selExits === 0
                  ? `\\Pr(A_{3})\\Pr(B|A_{3}) = \\frac{1}{4} \\times 0 = 0`
                  : `\\Pr(A_{${sel}})\\Pr(B|A_{${sel}}) = \\frac{1}{4} \\times \\frac{1}{${selExits}} = \\frac{1}{${4 * selExits}}`
              }
              displayMode={true}
            />
          </div>
          <p className="text-slate-600 dark:text-slate-300">
            {selExits === 0
              ? 'Island A₃ has no roads to B, so its contribution to the sum is 0.'
              : `1/4 of cars enter A${sel}, and 1/${selExits} of those reach B. Summing all 4 disjoint routes gives total Pr(B)!`}
          </p>
        </div>
      </div>
    </div>
  );
};

// 5. Bayes Cohort 10,000-Person Natural Frequency Breakdown
const BayesCohortAnim: React.FC<{ params: Record<string, number> }> = ({ params }) => {
  const prev = params.prevPer10k ?? 1;
  const sens = (params.sensPct ?? 99.99) / 100;
  const fp = (params.fpPct ?? 0.02) / 100;
  const infectedPop = prev;
  const healthyPop = 10000 - prev;
  const truePosCount = infectedPop * sens;
  const falsePosCount = healthyPop * fp;
  const totalPos = truePosCount + falsePosCount;
  const post = truePosCount / totalPos;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          Natural-Frequency Cohort of 10,000 People → Posterior Pr(Infected | +) ={' '}
          {(post * 100).toFixed(1)}%
        </span>
        <span className="font-mono text-slate-500 dark:text-slate-400">
          Sky = True + · Amber = False +
        </span>
      </div>

      <div className="flex h-5 w-full overflow-hidden rounded-lg border border-slate-200 dark:border-[#2A2F3A]">
        <div style={{ width: `${post * 100}%` }} className="bg-sky-600 transition-all duration-300" />
        <div
          style={{ width: `${(1 - post) * 100}%` }}
          className="bg-amber-500/80 transition-all duration-300"
        />
      </div>

      <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
        <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-2.5">
          <div className="font-semibold text-sky-800 dark:text-sky-200">
            True Positives ({truePosCount.toFixed(2)} people)
          </div>
          <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
            {infectedPop} infected × {(sens * 100).toFixed(2)}% sensitivity
          </div>
        </div>
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5">
          <div className="font-semibold text-amber-800 dark:text-amber-200">
            False Positives ({falsePosCount.toFixed(2)} people)
          </div>
          <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
            {healthyPop.toLocaleString()} healthy × {(fp * 100).toFixed(2)}% false-positive rate
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="font-semibold text-slate-800 dark:text-slate-200">Bayes Ratio</div>
          <div className="mt-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
            {truePosCount.toFixed(2)} / ({truePosCount.toFixed(2)} + {falsePosCount.toFixed(2)}) ={' '}
            {(post * 100).toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  );
};

// 6. Birthday Simulation + Sequential Product Stepper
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

  let pDistinct = 1;
  for (let i = 0; i < k; i++) pDistinct *= (365 - i) / 365;
  const shownCount = Math.min(4, k);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Why Avoiding a Match Shrinks Rapidly Across {k} People
        </p>
        <button
          type="button"
          onClick={sampleRoom}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
        >
          <Play className="h-3.5 w-3.5" />
          Sample Room
        </button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <div className="overflow-x-auto text-slate-900 dark:text-sky-200">
          <MathDisplay
            latex={`p_{\\text{distinct}} = ${Array.from(
              { length: shownCount },
              (_, i) => `\\frac{${365 - i}}{365}`
            ).join(' \\times ')} \\times \\cdots \\times \\frac{${365 - k + 1}}{365} = ${pDistinct.toFixed(4)}`}
            displayMode={true}
          />
        </div>
        <p className="mt-1.5 text-slate-600 dark:text-slate-300">
          Each new person loses one safe calendar day: Person 1 has 365 safe days, Person 2 has 364, …, Person {k} has {365 - k + 1}. Match chance = 1 − {pDistinct.toFixed(4)} ={' '}
          <strong>{((1 - pDistinct) * 100).toFixed(1)}%</strong>.
          {matches !== null && (
            <span className="ml-2 font-mono font-semibold text-sky-700 dark:text-sky-300">
              [Last room: {matches > 0 ? `${matches} collision(s)` : 'all distinct'} · Empirical{' '}
              {hits}/{trials}]
            </span>
          )}
        </p>
      </div>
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
          Rotating Lighthouse Beam (L = {L} km, y = L tan θ = {yPos.toFixed(2)} km — uniform θ stretches near wings!)
        </span>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-200"
        >
          {running ? 'Pause' : 'Rotate'}
        </button>
      </div>
      <svg
        viewBox="0 0 360 115"
        className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
      >
        <line x1="20" y1="95" x2="340" y2="95" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2" />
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
        <text x="186" y="25" className="fill-slate-500 font-mono text-[10px]">
          Lighthouse
        </text>
        <text x="180" y="109" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
          Target [−{yMax}, +{yMax}] km
        </text>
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
            Buffon’s Needle Table (l = {l}, D = {D}) — Crosses iff x &lt; (l/2) sin θ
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
            onClick={() => {
              setNeedles([]);
              setHits(0);
            }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 360 130"
        className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
      >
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

// 9. Poisson Recurrence / Bulbs Binomial->Poisson / 2-Min Stream
const PoissonTimelineAnim: React.FC<{
  params: Record<string, number>;
  exampleId?: string;
}> = ({ params, exampleId }) => {
  const [xStep, setXStep] = useState(0);
  const [events, setEvents] = useState<{ t: number; src: 1 | 2 }[]>([]);

  if (exampleId === 'ex-16-8-bulbs-poisson' || params.n !== undefined) {
    const n = params.n ?? 200;
    const p = (params.pPct ?? 0.5) / 100;
    const lam = n * p;
    return (
      <div className="space-y-3">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Binomial Bin({n}, {p.toFixed(3)}) ≈ Poisson Po(λ = np = {lam.toFixed(1)}) Side-by-Side
        </p>
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((x) => {
            const bin = binomialPmf(x, n, p);
            const pois = poissonPmf(x, lam);
            return (
              <div key={x} className="rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
                <div className="font-mono font-bold text-slate-900 dark:text-white">
                  X = {x} defective
                </div>
                <div className="mt-1 font-mono text-[11px] text-sky-600 dark:text-sky-400">
                  Poisson: {(pois * 100).toFixed(2)}%
                </div>
                <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  Exact Bin: {(bin * 100).toFixed(2)}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (exampleId === 'ex-16-8-poisson-recurrence') {
    const lam = +((params.lam1 ?? 1) + (params.lam2 ?? 1)).toFixed(2);
    const probs = [0, 1, 2, 3, 4, 5].map((x) => poissonPmf(x, lam));
    const maxP = Math.max(...probs);
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Interactive Recurrence Stepper: Click x = 0…5 (λ = {lam})
          </p>
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4, 5].map((x) => (
              <button
                key={x}
                type="button"
                onClick={() => setXStep(x)}
                className={`min-h-[30px] min-w-[32px] rounded-md px-2 py-1 font-mono text-xs font-semibold ${
                  xStep === x
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
                }`}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <div className="grid grid-cols-6 gap-2">
            {probs.map((pv, x) => (
              <div key={x} className="text-center">
                <div className="mx-auto flex h-16 w-8 items-end rounded-sm bg-slate-100 p-0.5 dark:bg-[#14171C]">
                  <div
                    style={{ height: `${Math.max(8, (pv / maxP) * 100)}%` }}
                    className={`w-full rounded-xs transition-all ${
                      x === xStep ? 'bg-sky-600 dark:bg-sky-400' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                </div>
                <div className="mt-1 font-mono text-[10px] font-bold text-slate-700 dark:text-slate-200">
                  {pv.toFixed(3)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2.5 overflow-x-auto text-slate-900 dark:text-sky-200">
            <MathDisplay
              latex={
                xStep === 0
                  ? `\\Pr(0) = e^{-${lam}} = ${probs[0].toFixed(4)}`
                  : `\\Pr(${xStep}) = \\frac{${lam}}{${xStep}} \\times \\Pr(${xStep - 1}) = \\frac{${lam}}{${xStep}} \\times ${probs[xStep - 1].toFixed(4)} = ${probs[xStep].toFixed(4)}`
              }
              displayMode={true}
            />
          </div>
        </div>
      </div>
    );
  }

  const lam1 = params.lam1 ?? 0.4;
  const lam2 = params.lam2 ?? 0.8;
  const lam = +(lam1 + lam2).toFixed(2);
  const pGe2 = 1 - poissonPmf(0, lam) - poissonPmf(1, lam);

  const simulateWindow = () => {
    const samplePo = (l: number) => {
      const L = Math.exp(-l);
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

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            2-Minute Stream (Sky = External λ₁={lam1}, Amber = Internal λ₂={lam2} → Z ∼ Po({lam}), Pr(Z ≥ 2) ={' '}
            {(pGe2 * 100).toFixed(1)}%)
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

// 10. Gaussian Curve Visual for Sigma Limits / Sawmill / Packet / Chips / Author / Executive
const GaussianBoardAnim: React.FC<{
  params: Record<string, number>;
  exampleId?: string;
}> = ({ params, exampleId }) => {
  const isSigma = params.nSigma !== undefined || exampleId === 'ex-16-9-sigma-limits';
  const isAuthor = params.perHour !== undefined || exampleId === 'ex-16-9-author-daily';
  const isChips = params.n !== undefined && !isAuthor;
  const isCommute = params.muTrain !== undefined;
  const isPacket = params.upperMs !== undefined;

  const [sigmaBand, setSigmaBand] = useState(params.nSigma ?? 1);
  useEffect(() => {
    if (params.nSigma !== undefined) setSigmaBand(params.nSigma);
  }, [params.nSigma]);

  if (isSigma) {
    const pts = Array.from({ length: 81 }, (_, i) => {
      const z = -3.8 + (i / 80) * 7.6;
      return { z, y: normalPdf(z, 0, 1) };
    });
    const toX = (z: number) => 20 + ((z + 3.8) / 7.6) * 320;
    const toY = (y: number) => 92 - (y / 0.4) * 76;
    const path = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.z).toFixed(1)} ${toY(p.y).toFixed(1)}`)
      .join(' ');
    const bandPts = pts.filter((p) => p.z >= -sigmaBand && p.z <= sigmaBand);
    const bandPath = `${bandPts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.z).toFixed(1)} ${toY(p.y).toFixed(1)}`)
      .join(' ')} L ${toX(bandPts[bandPts.length - 1].z).toFixed(1)} 92 L ${toX(bandPts[0].z).toFixed(1)} 92 Z`;
    const prob = 2 * normalCdf(sigmaBand) - 1;

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Central {sigmaBand}σ Band: 2Φ({sigmaBand}) − 1 = {(prob * 100).toFixed(1)}%
          </span>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSigmaBand(s)}
                className={`min-h-[30px] rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                  sigmaBand === s
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
                }`}
              >
                ±{s}σ
              </button>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 360 105" className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <line x1="20" y1="92" x2="340" y2="92" className="stroke-slate-300 dark:stroke-slate-700" />
          <path d={bandPath} className="fill-sky-500/30" />
          <path d={path} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
          <text x={toX(-sigmaBand)} y="102" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
            −{sigmaBand}σ
          </text>
          <text x={toX(sigmaBand)} y="102" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
            +{sigmaBand}σ
          </text>
        </svg>
      </div>
    );
  }

  const authorLam = (params.perHour ?? 1) * 24;
  const mu = isAuthor
    ? authorLam
    : isChips
      ? (params.n * (params.pPct ?? 10)) / 100
      : isCommute
        ? (params.muTrain ?? 52) + (params.muBike ?? 8)
        : isPacket
          ? (params.lowerMs + params.upperMs) / 2
          : params.muA ?? 209.4;

  const sigma = isAuthor
    ? Math.sqrt(authorLam)
    : isChips
      ? Math.sqrt(mu * (1 - (params.pPct ?? 10) / 100))
      : isCommute
        ? Math.hypot(params.sigmaTrain ?? 1.8, params.sigmaBike ?? 2.6)
        : isPacket
          ? (params.upperMs - params.lowerMs) / 3.37
          : params.sigma ?? 5.0;

  const cutoff = isAuthor
    ? (params.cutoff ?? 24) - 0.5
    : isChips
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

  const upperTail = isAuthor || isChips || isCommute || isPacket;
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

  const label = isAuthor
    ? `Poisson → N(${mu.toFixed(0)}, ${mu.toFixed(0)}) Continuity Shift (X > ${cutoff}) = ${(prob * 100).toFixed(1)}%`
    : isChips
      ? `Shaded Tail Pr(X > ${cutoff}) = ${(prob * 100).toFixed(2)}% (Continuity +0.5)`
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
