import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Play, Shield } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/resume';
import { soundFX } from '../utils/sound';

type DomainFilter = 'all' | 'ai' | 'saas' | 'campus';

const FILTERS: Array<{ id: DomainFilter; label: string }> = [
  { id: 'all', label: 'ALL' },
  { id: 'ai', label: 'AI' },
  { id: 'saas', label: 'SAAS' },
  { id: 'campus', label: 'CAMPUS' },
];

export function ProjectsSection({
  activeProjectId,
  onSelectProject,
  onOpenProjectDetails,
}: {
  activeProjectId: ProjectItem['id'];
  onSelectProject: (id: ProjectItem['id']) => void;
  onOpenProjectDetails: (project: ProjectItem) => void;
}) {
  const [filter, setFilter] = useState<DomainFilter>('all');
  const quadrantProjects = PROJECTS.slice(0, 4);
  const extraProjects = PROJECTS.slice(4);

  const activeProject =
    PROJECTS.find((p) => p.id === activeProjectId) ?? PROJECTS[0];

  const handleFilterClick = (f: DomainFilter) => {
    setFilter(f);
    if (f !== 'all') {
      const firstMatch = PROJECTS.find((p) => p.domain === f);
      if (firstMatch) onSelectProject(firstMatch.id);
    }
  };

  const renderQuadrantCard = (
    project: ProjectItem,
    index: number,
    align: 'left' | 'right'
  ) => {
    const active = project.id === activeProjectId;
    const dimmed = filter !== 'all' && project.domain !== filter;
    const isRight = align === 'right';

    return (
      <button
        key={project.id}
        type="button"
        onMouseEnter={() => onSelectProject(project.id)}
        onClick={() => {
          soundFX.playClick();
          onSelectProject(project.id);
          onOpenProjectDetails(project);
        }}
        className={`group lg:max-w-[300px] w-full pointer-events-auto p-2.5 sm:p-3 border transition-all duration-200 flex items-center gap-3 ${
          isRight ? 'flex-row-reverse text-right ml-auto' : 'text-left'
        } ${dimmed ? 'opacity-30' : 'opacity-100'} ${
          active
            ? 'border-[#38bdf8]/75 bg-[#06050c]/95 backdrop-blur-md shadow-[0_0_26px_rgba(56,189,248,0.18)]'
            : 'border-white/15 bg-[#06050c]/90 lg:bg-black/45 backdrop-blur-md hover:border-white/30 hover:bg-black/70'
        }`}
      >
        {/* Project Preview Photo Thumbnail */}
        <div className="w-16 h-14 shrink-0 overflow-hidden border border-white/15 bg-[#06060b] flex items-center justify-center">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <Shield className="w-6 h-6 text-[#ff4d6d]" />
          )}
        </div>

        {/* Minimal Title + 1-Line Tagline */}
        <div className="min-w-0 flex-1">
          <div
            className={`flex items-center gap-1.5 text-[10px] font-mono ${
              isRight ? 'justify-end' : 'justify-start'
            }`}
          >
            <span className="text-[#ff4d6d]">0{index + 1}</span>
            <span className="text-slate-600">//</span>
            <span className={active ? 'text-[#38bdf8] truncate' : 'text-slate-400 truncate'}>
              {project.badge}
            </span>
          </div>

          <div
            className={`flex items-center gap-1.5 mt-0.5 ${
              isRight ? 'justify-end' : 'justify-start'
            }`}
          >
            {isRight && (
              <ArrowUpRight className="w-3.5 h-3.5 text-[#38bdf8] opacity-75 shrink-0" />
            )}
            <h3 className="font-display text-lg sm:text-xl font-semibold uppercase tracking-wide text-white group-hover:text-[#38bdf8] truncate transition-colors">
              {project.title}
            </h3>
            {!isRight && (
              <ArrowUpRight className="w-3.5 h-3.5 text-[#38bdf8] opacity-75 shrink-0" />
            )}
          </div>

          <p className="text-[11px] text-slate-400 truncate mt-0.5">
            {project.tagline}
          </p>
        </div>
      </button>
    );
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-start lg:justify-between gap-3 px-4 sm:px-14 pt-16 sm:pt-20 pb-24 sm:pb-14 overflow-y-auto">
      {/* Slim Top Header + Domain Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pointer-events-auto bg-[#06050b]/90 backdrop-blur-md border border-white/15 p-2.5 lg:bg-transparent lg:backdrop-blur-none lg:border-0 lg:p-0">
        <div className="text-[10px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.22em] text-slate-200">
          02 // SELECTED BUILDS · TAP CARD FOR DEMO
        </div>

        <div className="flex items-center gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => handleFilterClick(f.id)}
              className={`px-2.5 py-1 text-[10px] font-mono tracking-wider border transition-colors ${
                filter === f.id
                  ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#38bdf8]'
                  : 'border-white/15 bg-black/60 text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop 4-Quadrant Cards Around Central Cyber Globe */}
      <div className="my-auto hidden lg:flex flex-col justify-between h-[56vh] max-w-7xl mx-auto w-full">
        <div className="flex items-start justify-between gap-8">
          {renderQuadrantCard(quadrantProjects[0], 0, 'left')}
          {renderQuadrantCard(quadrantProjects[1], 1, 'right')}
        </div>

        <div className="flex items-end justify-between gap-8">
          {renderQuadrantCard(quadrantProjects[2], 2, 'left')}
          {renderQuadrantCard(quadrantProjects[3], 3, 'right')}
        </div>
      </div>

      {/* Mobile / Tablet 2x2 Clean Grid */}
      <div className="lg:my-auto grid sm:grid-cols-2 gap-2.5 sm:gap-3 lg:hidden pointer-events-auto">
        {quadrantProjects.map((p, idx) => renderQuadrantCard(p, idx, 'left'))}
      </div>

      {/* Slim Single-Row Footer Bar: Active Preview + More Builds */}
      <div className="max-w-6xl mx-auto w-full flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 bg-[#06050c]/95 backdrop-blur-md border border-white/15 px-3 sm:px-4 py-2.5 pointer-events-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-mono text-xs text-[#38bdf8] font-semibold uppercase shrink-0">
            {activeProject.title}
          </span>
          <span className="text-xs text-slate-300 truncate hidden sm:inline">
            — {activeProject.impact}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {extraProjects.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                onSelectProject(p.id);
                onOpenProjectDetails(p);
              }}
              className="px-2 py-1 border border-white/15 hover:border-[#38bdf8] text-[10px] font-mono text-slate-300 hover:text-[#38bdf8] transition-colors"
            >
              0{idx + 5} {p.title.toUpperCase()}
            </button>
          ))}

          {activeProject.links.live && (
            <a
              href={activeProject.links.live}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#38bdf8]/50 text-[10px] font-mono text-[#38bdf8] hover:bg-[#38bdf8] hover:text-black transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              LIVE
            </a>
          )}

          <button
            type="button"
            onClick={() => {
              soundFX.playWarp();
              onOpenProjectDetails(activeProject);
            }}
            className="inline-flex items-center gap-1 px-3 py-1 bg-[#ff1e38] hover:bg-[#e11d48] text-[10px] font-mono text-white font-semibold uppercase"
          >
            <Play className="w-3 h-3" />
            DEMO &amp; DETAILS
          </button>
        </div>
      </div>
    </div>
  );
}
