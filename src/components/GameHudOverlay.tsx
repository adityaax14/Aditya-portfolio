import { Play, RotateCcw, Sparkles, Trophy, X, Zap } from 'lucide-react';

export interface GameState {
  active: boolean;
  finished: boolean;
  score: number;
  combo: number;
  maxCombo: number;
  hits: number;
  timeLeft: number;
  highScore: number;
  lastUnlock: string | null;
}

export function GameHudOverlay({
  game,
  onStart,
  onExit,
}: {
  game: GameState;
  onStart: () => void;
  onExit: () => void;
}) {
  if (!game.active && !game.finished) return null;

  return (
    <>
      {/* Top-Center Live Arcade Scoreboard during Gameplay */}
      {game.active && (
        <div className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-40 pointer-events-auto flex items-center gap-3 sm:gap-6 bg-[#07050a]/92 backdrop-blur-md border border-[#ff1e38]/60 px-3.5 sm:px-5 py-2 sm:py-2.5 shadow-[0_0_30px_rgba(255,30,56,0.25)] max-w-[94vw]">
          <div className="text-center">
            <div className="text-[9px] font-mono text-slate-400 uppercase">SCORE</div>
            <div className="font-display text-lg sm:text-xl font-bold text-white leading-none">
              {game.score}
            </div>
          </div>

          <div className="h-6 w-[1px] bg-white/15" />

          <div className="text-center">
            <div className="text-[9px] font-mono text-slate-400 uppercase">COMBO</div>
            <div className="font-display text-lg sm:text-xl font-bold text-[#38bdf8] leading-none">
              x{game.combo}
            </div>
          </div>

          <div className="h-6 w-[1px] bg-white/15" />

          <div className="text-center">
            <div className="text-[9px] font-mono text-slate-400 uppercase">TIME</div>
            <div
              className={`font-display text-lg sm:text-xl font-bold leading-none ${
                game.timeLeft <= 7 ? 'text-[#ff1e38] animate-pulse' : 'text-purple-300'
              }`}
            >
              {game.timeLeft}s
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="ml-2 p-1.5 border border-white/15 text-slate-400 hover:text-white hover:border-[#ff1e38]"
            title="Exit Game"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Live Unlock Toast */}
      {game.active && game.lastUnlock && (
        <div className="fixed top-28 sm:top-32 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex items-center justify-center gap-2 bg-black/85 border border-purple-400/60 px-3 sm:px-3.5 py-1.5 text-[10px] sm:text-[11px] font-mono text-purple-200 shadow-[0_0_20px_rgba(168,85,247,0.3)] max-w-[92vw] text-center">
          <Sparkles className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
          <span className="truncate">SYNCED: {game.lastUnlock}</span>
        </div>
      )}

      {/* Subtle Bottom Instruction Banner while playing */}
      {game.active && (
        <div className="fixed bottom-16 sm:bottom-14 left-1/2 -translate-x-1/2 z-30 pointer-events-none bg-black/80 border border-white/15 px-3 py-1 text-[9px] sm:text-[10px] font-mono tracking-[0.14em] sm:tracking-[0.18em] text-[#38bdf8] uppercase max-w-[92vw] text-center">
          TAP THE ORBITING 3D CORES TO BUILD YOUR MULTIPLIER
        </div>
      )}

      {/* Game Over / Victory Summary Modal */}
      {game.finished && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 pointer-events-auto">
          <div className="w-full max-w-md bg-[#060409] border border-[#ff1e38]/60 p-6 space-y-5 shadow-[0_25px_80px_rgba(0,0,0,0.9)]">
            <div className="flex items-start justify-between border-b border-white/10 pb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#38bdf8]">
                  <Zap className="w-3.5 h-3.5" />
                  CORE SYNC COMPLETE
                </div>
                <h3 className="font-display text-2xl font-bold text-white uppercase mt-1">
                  REACTOR SCORE: {game.score}
                </h3>
              </div>
              <button
                type="button"
                onClick={onExit}
                className="p-1.5 border border-white/15 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 font-mono">
              <div className="bg-black/70 border border-white/10 p-3 text-center">
                <div className="text-[10px] text-slate-400">HITS</div>
                <div className="text-lg font-bold text-white">{game.hits}</div>
              </div>
              <div className="bg-black/70 border border-white/10 p-3 text-center">
                <div className="text-[10px] text-slate-400">MAX COMBO</div>
                <div className="text-lg font-bold text-purple-300">x{game.maxCombo}</div>
              </div>
              <div className="bg-black/70 border border-white/10 p-3 text-center">
                <div className="text-[10px] text-slate-400">BEST</div>
                <div className="text-lg font-bold text-[#ff4d6d] inline-flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" />
                  {game.highScore}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStart}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#ff1e38] hover:bg-[#e11d48] text-white font-mono text-xs uppercase tracking-wider font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                PLAY AGAIN
              </button>
              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-white/20 hover:border-[#38bdf8] text-slate-200 font-mono text-xs uppercase tracking-wider transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                BACK TO LAB
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
