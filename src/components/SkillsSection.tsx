import { ArrowUpRight } from 'lucide-react';
import { PROFILE, SKILL_CATEGORIES } from '../data/resume';

export function SkillsSection({
  onOpenSkillDomain,
}: {
  onOpenSkillDomain: (category: string, items: string[]) => void;
}) {
  return (
    <div className="relative w-full h-full flex flex-col justify-start lg:justify-between gap-3.5 sm:gap-4 px-4 sm:px-14 pt-16 sm:pt-20 pb-24 sm:pb-16 overflow-y-auto">
      <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-4 pointer-events-auto">
        <div className="space-y-0.5 max-w-xs bg-[#06050c]/90 backdrop-blur-md px-3 py-1.5 border border-white/10 border-l-2 border-l-[#a855f7]">
          <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-purple-300">
            03 // THE ENGINE
          </div>
          <h2 className="font-display font-light text-lg sm:text-2xl uppercase tracking-[0.06em] text-white">
            STACK &amp; CREDENTIALS
          </h2>
        </div>

        <div className="text-left sm:text-right font-mono bg-[#06050c]/90 backdrop-blur-md px-3 py-1.5 border border-white/10 border-l-2 sm:border-l border-l-[#a855f7] sm:border-r-2 sm:border-r-[#a855f7]">
          <div className="text-[9px] tracking-[0.18em] text-slate-400 uppercase">
            {PROFILE.education.institution}
          </div>
          <div className="inline-flex items-center gap-1.5 text-sm sm:text-base font-display text-white">
            <span className="text-purple-300">CGPA {PROFILE.education.cgpa}</span>
            <span className="text-slate-600">//</span>
            <span>AD-07</span>
          </div>
        </div>
      </div>

      {/* Sleek Minimal Left & Right Panels Flanking AD-07 Reactor */}
      <div className="lg:my-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 sm:gap-6">
        {/* Left: Compact Clickable Skill Domains (no cramped pill flood!) */}
        <div className="hud-glass p-3.5 sm:p-5 w-full lg:w-[310px] border-purple-500/30 lg:[transform:perspective(1100px)_rotateY(10deg)] space-y-2 pointer-events-auto">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-purple-300 uppercase">
              TECHNICAL STACK
            </span>
            <span className="font-mono text-[10px] text-slate-400">TAP TO EXPAND</span>
          </div>

          <div className="divide-y divide-white/10">
            {Object.entries(SKILL_CATEGORIES).map(([category, data], idx) => (
              <button
                key={category}
                type="button"
                onClick={() => onOpenSkillDomain(category, data.items)}
                className="w-full py-2.5 flex items-center justify-between gap-2 text-left group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-[#a855f7]">0{idx + 1}</span>
                    <span className="font-display text-xs sm:text-sm uppercase text-white group-hover:text-purple-300">
                      {category}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                    {data.items.slice(0, 4).join(' · ')}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-purple-300 inline-flex items-center gap-0.5 shrink-0">
                  {data.items.length} <ArrowUpRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Center stays completely open for AD-07 Purple Reactor */}

        {/* Right: Clean 2x2 Key Credentials */}
        <div className="hud-glass p-4 sm:p-5 w-full lg:w-[310px] border-purple-500/30 lg:[transform:perspective(1100px)_rotateY(-10deg)] space-y-3 pointer-events-auto">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-purple-300 uppercase">
              CREDENTIALS
            </span>
            <span className="text-[10px] font-mono text-slate-400">CLICK AD-07 TO SURGE</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { kpi: '500+', label: 'LeetCode', sub: '1577 Peak', href: PROFILE.leetcode },
              { kpi: '8.42', label: 'CSE CGPA', sub: 'JEE 98.54%ile' },
              { kpi: '1530', label: 'CodeChef', sub: 'Div 3 · 5★ C', href: PROFILE.codechef },
              { kpi: 'TOP 50', label: 'SIH 2025', sub: 'TechTatva Win' },
            ].map((stat) =>
              stat.href ? (
                <a
                  key={stat.label}
                  href={stat.href}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-black/60 border border-white/10 hover:border-[#38bdf8]/60 p-2.5 space-y-0.5 block transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-display text-base font-semibold text-purple-300 group-hover:text-[#38bdf8]">
                      {stat.kpi}
                    </div>
                    <ArrowUpRight className="w-3 h-3 text-slate-500 group-hover:text-[#38bdf8]" />
                  </div>
                  <div className="text-[11px] font-medium text-white">{stat.label}</div>
                  <div className="text-[10px] font-mono text-slate-400">{stat.sub}</div>
                </a>
              ) : (
                <div
                  key={stat.label}
                  className="bg-black/60 border border-white/10 p-2.5 space-y-0.5"
                >
                  <div className="font-display text-base font-semibold text-purple-300">
                    {stat.kpi}
                  </div>
                  <div className="text-[11px] font-medium text-white">{stat.label}</div>
                  <div className="text-[10px] font-mono text-slate-400">{stat.sub}</div>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      <div className="h-4" />
    </div>
  );
}
