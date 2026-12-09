import { ArrowRight, Code2, Download, FileText, Github, Linkedin, Trophy } from 'lucide-react';
import { PROFILE } from '../data/resume';

export function HeroSection({
  podFact,
  onStartTour,
  onOpenSummary,
}: {
  podFact: string | null;
  onStartTour: () => void;
  onOpenSummary: () => void;
}) {
  return (
    <div className="relative w-full h-full flex flex-col justify-end lg:justify-between px-4 sm:px-16 pt-16 sm:pt-24 pb-20 sm:pb-16 overflow-y-auto">
      <div className="absolute inset-0 hud-scrim-soft pointer-events-none" />

      {/* Mobile Bottom Pod Fact + 3D Interaction Pill sitting cleanly below the upper 3D core */}
      <div className="relative z-10 lg:hidden flex flex-col items-start gap-2 pb-2.5 mt-auto pointer-events-none">
        {podFact && (
          <div className="bg-[#06050c]/95 backdrop-blur-md border border-[#ff1e38]/80 px-3 py-1.5 font-mono text-[11px] text-white shadow-[0_0_20px_rgba(255,30,56,0.3)]">
            <span className="text-[#ff4d6d] mr-1.5">POD ›</span>
            {podFact}
          </div>
        )}
        <div className="bg-[#06050c]/85 backdrop-blur-sm border border-white/15 px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] text-slate-200">
          SWIPE HORIZONTALLY TO SPIN · TAP BARRELS
        </div>
      </div>

      <div className="relative z-10 lg:my-auto grid lg:grid-cols-12 items-center gap-6 lg:gap-8">
        {/* Clean Hero Column: High-Contrast Frosted Card on Mobile, Open Editorial Layout on Desktop */}
        <div className="lg:col-span-5 space-y-4 sm:space-y-6 pointer-events-auto bg-[#06050b]/90 backdrop-blur-md border border-white/15 p-4 sm:p-5 lg:bg-transparent lg:backdrop-blur-none lg:border-0 lg:p-0">
          <div className="space-y-2 sm:space-y-3">
            <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.22em] text-[#ff4d6d]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff1e38] shrink-0" />
              <span>MIT MANIPAL CSE · 8.42 CGPA · AI &amp; FULL-STACK</span>
            </div>

            <h1 className="font-display font-light text-3xl sm:text-6xl lg:text-7xl tracking-[0.03em] leading-[0.96] text-white uppercase">
              ADITYA <span className="text-[#ff1e38]">//</span>
              <br />
              ENGINEER
            </h1>

            <p className="text-xs sm:text-sm text-slate-200 max-w-md leading-relaxed">
              Building autonomous AI security agents, low-latency SaaS, and
              production web platforms serving hundreds of real users.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-[#ff1e38] hover:bg-[#e11d48] text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.18em] text-white font-semibold transition-colors shadow-[0_0_24px_rgba(255,30,56,0.35)]"
            >
              <span>START STORY TOUR</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onOpenSummary}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 border border-[#38bdf8]/55 bg-[#38bdf8]/10 hover:bg-[#38bdf8]/25 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#38bdf8] transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>TL;DR BRIEF</span>
            </button>

            <a
              href={PROFILE.resumePath}
              download="Aditya_Resume.pdf"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 border border-white/20 hover:border-[#ff1e38]/70 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.14em] sm:tracking-[0.16em] text-slate-200 hover:text-[#ff4d6d] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>RESUME</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-white/10 text-[10px] sm:text-[11px] font-mono tracking-[0.12em] sm:tracking-[0.14em] text-slate-400">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#ff4d6d] transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              GITHUB
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#ff4d6d] transition-colors"
            >
              <Linkedin className="w-3.5 h-3.5" />
              LINKEDIN
            </a>
            <a
              href={PROFILE.leetcode}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#38bdf8] transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              LEETCODE
            </a>
            <a
              href={PROFILE.codechef}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-purple-300 transition-colors"
            >
              <Trophy className="w-3.5 h-3.5" />
              CODECHEF
            </a>
          </div>
        </div>

        {/* Right Bottom: Minimal Interactive Hint */}
        <div className="lg:col-span-7 hidden lg:flex flex-col justify-end items-end h-[460px] pointer-events-none gap-2">
          {podFact && (
            <div className="bg-black/90 border border-[#ff1e38]/70 px-3.5 py-2 font-mono text-xs text-white shadow-[0_0_20px_rgba(255,30,56,0.25)]">
              <span className="text-[#ff4d6d] mr-2">POD ›</span>
              {podFact}
            </div>
          )}
          <div className="bg-black/75 border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-slate-300">
            DRAG 3D CORE TO SPIN · CLICK PODS
          </div>
        </div>
      </div>
    </div>
  );
}
