import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { ProjectItem } from '../data/resume';

export interface StoryBeat {
  id: string;
  chapter: string;
  title: string;
  narration: string;
  stage: number;
  projectId?: ProjectItem['id'];
  durationMs: number;
}

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 'origin',
    chapter: '01 // THE ORIGIN',
    title: 'MIT Manipal CSE · 500+ LeetCode',
    narration:
      'Cleared JEE Main (98.54%ile) & JEE Adv (AIR 20,500), maintaining 8.42 CGPA while solving 500+ LeetCode problems (1577 peak) and winning TechTatva CP.',
    stage: 0,
    durationMs: 4800,
  },
  {
    id: 'breakmyapi',
    chapter: '02 // AI AGENTS',
    title: 'BreakMyAPI — Autonomous API Scanner',
    narration:
      'Built a 7-node LangGraph security scanner with PostgreSQL checkpoints, human approval gate, hybrid OWASP RAG (pgvector + RRF), and 19 pytest suites.',
    stage: 1,
    projectId: 'breakmyapi',
    durationMs: 5500,
  },
  {
    id: 'prepai',
    chapter: '02 // PRODUCTION SAAS',
    title: 'PrepAI — 100+ Users · -60% Latency',
    narration:
      'Launched an AI mock interview SaaS at prepai.space using BullMQ + Redis async pipelines (~60% lower latency), SSE streaming, and WebRTC P2P rooms.',
    stage: 1,
    projectId: 'prepai',
    durationMs: 5500,
  },
  {
    id: 'campus',
    chapter: '02 // CAMPUS SCALE',
    title: 'CabShare · PlaylistHub · Lost & Found',
    narration:
      'Shipped three real-world campus apps reaching 800+ ride registrations and 6,000+ combined visits across React, Express, MongoDB, and Supabase.',
    stage: 1,
    projectId: 'cabshare',
    durationMs: 5200,
  },
  {
    id: 'engine',
    chapter: '03 // THE ENGINE',
    title: 'AD-07 Infrastructure & Stack',
    narration:
      'Production toolkit spanning Python, TypeScript, C++, FastAPI, Next.js, PostgreSQL, pgvector, Redis, BullMQ, WebRTC, and Docker Compose.',
    stage: 2,
    durationMs: 5200,
  },
  {
    id: 'impact',
    chapter: '04 // IMPACT & HIRE READY',
    title: 'Internships · Leadership · Next Chapter',
    narration:
      'Web Dev Intern at InAmigos & SGJSS, IECSE Web Dev Head for PROMETHEUS’26 (500+ participants), MIST member — ready to build high-impact systems with your team.',
    stage: 3,
    durationMs: 6500,
  },
];

export function StoryTourOverlay({
  active,
  beatIndex,
  paused,
  onTogglePause,
  onPrev,
  onNext,
  onReplay,
  onExit,
}: {
  active: boolean;
  beatIndex: number;
  paused: boolean;
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReplay: () => void;
  onExit: () => void;
}) {
  if (!active) return null;

  const beat = STORY_BEATS[beatIndex] ?? STORY_BEATS[0];
  const isLast = beatIndex === STORY_BEATS.length - 1;

  return (
    <div className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-lg pointer-events-auto">
      <div className="bg-[#06040a]/92 backdrop-blur-md border border-[#ff1e38]/60 px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-[0_12px_45px_rgba(0,0,0,0.85)] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#ff4d6d]">
            <Sparkles className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
            <span>STORY TOUR · {beat.chapter}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-slate-400 mr-1">
              {beatIndex + 1}/{STORY_BEATS.length}
            </span>
            <button
              type="button"
              onClick={onTogglePause}
              className="p-1 border border-white/15 text-slate-300 hover:border-[#38bdf8] hover:text-[#38bdf8]"
              title={paused ? 'Resume Tour' : 'Pause Tour'}
            >
              {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={onPrev}
              disabled={beatIndex === 0}
              className="p-1 border border-white/15 text-slate-300 hover:border-white disabled:opacity-30"
              title="Previous Stop"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            {isLast ? (
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#38bdf8] text-black font-mono text-[10px] font-semibold uppercase"
              >
                <RotateCcw className="w-3 h-3" />
                REPLAY
              </button>
            ) : (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-[#ff1e38] hover:bg-[#e11d48] text-white font-mono text-[10px] font-semibold uppercase"
              >
                NEXT
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="p-1 border border-white/15 text-slate-400 hover:text-white hover:border-[#ff1e38]"
              title="Exit Tour"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div>
          <h3 className="font-display text-sm sm:text-base font-semibold text-white uppercase tracking-wide">
            {beat.title}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed mt-0.5">
            {beat.narration}
          </p>
        </div>

        {/* Progress Stepper Pips */}
        <div className="grid grid-cols-6 gap-1 pt-0.5">
          {STORY_BEATS.map((b, idx) => (
            <div
              key={b.id}
              className={`h-[2px] transition-colors ${
                idx < beatIndex
                  ? 'bg-[#38bdf8]'
                  : idx === beatIndex
                    ? 'bg-[#ff1e38]'
                    : 'bg-white/15'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
