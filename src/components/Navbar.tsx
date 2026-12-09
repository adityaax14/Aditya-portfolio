import { Download, FileText, Gamepad2, Terminal, Volume2, VolumeX } from 'lucide-react';
import { PROFILE } from '../data/resume';

export function Navbar({
  activeStage,
  gameActive,
  soundEnabled,
  onJumpToStage,
  onOpenTerminal,
  onOpenSummary,
  onToggleGame,
  onToggleSound,
}: {
  activeStage: number;
  gameActive: boolean;
  soundEnabled: boolean;
  onJumpToStage: (stageIndex: number) => void;
  onOpenTerminal: () => void;
  onOpenSummary: () => void;
  onToggleGame: () => void;
  onToggleSound: () => void;
}) {
  const navItems = [
    { idx: 0, label: '01 ORIGIN' },
    { idx: 1, label: '02 BUILDS' },
    { idx: 2, label: '03 ENGINE' },
    { idx: 3, label: '04 IMPACT & HIRE' },
  ];

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 px-3.5 sm:px-10 py-2.5 sm:py-4 flex items-center justify-between gap-2 bg-[#030305]/92 backdrop-blur-md border-b border-white/10 lg:border-b-0 lg:backdrop-blur-none lg:bg-transparent lg:bg-gradient-to-b lg:from-[#030305]/95 lg:via-[#030305]/75 lg:to-transparent pointer-events-none">
        <button
          type="button"
          onClick={() => onJumpToStage(0)}
          className="pointer-events-auto flex items-center gap-2 sm:gap-2.5 font-display text-[11px] sm:text-sm tracking-[0.16em] sm:tracking-[0.22em] text-white uppercase shrink-0"
        >
          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-[#ff1e38] shadow-[0_0_12px_#ff1e38]" />
          <span>ADITYA // LAB</span>
        </button>

        <nav className="hidden lg:flex items-center gap-6 text-[11px] font-mono tracking-[0.16em] pointer-events-auto">
          {navItems.map((item) => {
            const active = activeStage === item.idx;
            return (
              <button
                key={item.idx}
                type="button"
                onClick={() => onJumpToStage(item.idx)}
                className={`flex items-center gap-1.5 transition-colors ${
                  active ? 'text-[#ff1e38] font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                {active && <span className="w-1.5 h-1.5 rounded-full bg-[#ff1e38]" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            className={`p-1.5 sm:p-1.5 border text-xs transition-colors ${
              soundEnabled
                ? 'border-[#38bdf8]/70 bg-[#38bdf8]/15 text-[#38bdf8]'
                : 'border-white/15 bg-black/70 text-slate-400 hover:text-white'
            }`}
            title={soundEnabled ? 'Mute Sci-Fi SFX' : 'Enable Sci-Fi SFX'}
            aria-label={soundEnabled ? 'Mute Sci-Fi SFX' : 'Enable Sci-Fi SFX'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onOpenSummary}
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 border border-[#38bdf8]/50 bg-[#38bdf8]/10 hover:bg-[#38bdf8]/25 text-[11px] font-mono tracking-[0.12em] text-[#38bdf8] uppercase transition-colors"
            title="Recruiter Quick Brief (TL;DR)"
            aria-label="Open Recruiter TL;DR"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">TL;DR</span>
          </button>

          <button
            type="button"
            onClick={onToggleGame}
            className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 border text-[11px] font-mono tracking-[0.12em] uppercase transition-colors ${
              gameActive
                ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#38bdf8]'
                : 'border-purple-400/50 bg-purple-500/15 hover:bg-purple-500/30 text-purple-200'
            }`}
            title="Launch 3D Reactor Sync Mini-Game"
            aria-label="Toggle 3D Mini-Game"
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{gameActive ? 'STOP' : 'PLAY 3D'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenTerminal}
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 border border-white/15 bg-black/70 text-[11px] font-mono tracking-[0.14em] text-slate-200 hover:border-[#ff1e38] hover:text-[#ff1e38] uppercase transition-colors"
            title="Open CLI (Ctrl+K)"
            aria-label="Open CLI Terminal"
          >
            <Terminal className="w-3.5 h-3.5 text-[#ff1e38]" />
            <span className="hidden sm:inline">CLI</span>
          </button>

          <a
            href={PROFILE.resumePath}
            download="Aditya_Resume.pdf"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 border border-[#ff1e38]/70 bg-[#ff1e38]/15 hover:bg-[#ff1e38] hover:text-white text-[10px] sm:text-[11px] font-mono tracking-[0.12em] sm:tracking-[0.14em] text-[#ff8fa3] uppercase transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">RESUME</span>
            <span className="sm:hidden">CV</span>
          </a>
        </div>
      </header>

      <aside className="fixed left-4 sm:left-5 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col items-center gap-5 pointer-events-auto">
        {navItems.map((item) => {
          const active = activeStage === item.idx;
          return (
            <button
              key={item.idx}
              type="button"
              onClick={() => onJumpToStage(item.idx)}
              className="group flex items-center gap-2 py-1"
              title={item.label}
            >
              <span
                className={`w-[2px] transition-all ${
                  active
                    ? 'h-6 bg-[#ff1e38] shadow-[0_0_10px_#ff1e38]'
                    : 'h-3 bg-slate-700 group-hover:bg-slate-400'
                }`}
              />
              <span
                className={`text-[10px] font-mono tracking-widest transition-colors ${
                  active ? 'text-[#ff1e38] font-semibold' : 'text-slate-500 group-hover:text-slate-200'
                }`}
              >
                0{item.idx + 1}
              </span>
            </button>
          );
        })}
      </aside>
    </>
  );
}
