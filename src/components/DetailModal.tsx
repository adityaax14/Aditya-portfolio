import { useEffect, useState } from 'react';
import { ExternalLink, Github, Sparkles, X } from 'lucide-react';
import { ArchNode, ProjectItem } from '../data/resume';
import { ArchitectureSandbox } from './ArchitectureSandbox';

export type DetailModalPayload =
  | { kind: 'project'; project: ProjectItem }
  | { kind: 'skill'; category: string; items: string[] }
  | { kind: 'experience'; role: string; org: string; period: string; points: string[] }
  | null;

export function DetailModal({
  payload,
  onClose,
}: {
  payload: DetailModalPayload;
  onClose: () => void;
}) {
  const [selectedNode, setSelectedNode] = useState<ArchNode | null>(null);

  useEffect(() => {
    if (payload?.kind === 'project') {
      setSelectedNode(payload.project.architecture.nodes[0] ?? null);
    } else {
      setSelectedNode(null);
    }
  }, [payload]);

  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload, onClose]);

  if (!payload) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/65"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-[100dvh] bg-[#060408]/95 border-l border-[#ff1e38]/40 p-4 sm:p-8 overflow-y-auto flex flex-col justify-between gap-6 shadow-[-20px_0_70px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        {payload.kind === 'project' && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff4d6d]">
                  {payload.project.badge}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white uppercase">
                  {payload.project.title}
                </h3>
                <p className="text-sm text-slate-300">{payload.project.tagline}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 border border-white/15 text-slate-400 hover:text-white hover:border-[#ff1e38]"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Project Screenshot Preview */}
            {payload.project.image && (
              <div className="border border-white/15 bg-[#040407] p-2">
                <img
                  src={payload.project.image}
                  alt={`${payload.project.title} preview`}
                  className="w-full max-h-64 object-contain mx-auto"
                />
              </div>
            )}

            {/* Problem & Impact Recruiter Brief */}
            <div className="grid sm:grid-cols-2 gap-2.5">
              <div className="p-3 border border-white/10 bg-black/70 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  THE CHALLENGE
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {payload.project.problem}
                </p>
              </div>
              <div className="p-3 border border-[#38bdf8]/35 bg-[#38bdf8]/5 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#38bdf8]">
                  MEASURED IMPACT
                </div>
                <p className="text-xs text-white leading-relaxed">
                  {payload.project.impact}
                </p>
              </div>
            </div>

            {/* Metrics */}
            <div className="flex flex-wrap gap-2">
              {payload.project.metrics.map((m) => (
                <span
                  key={m}
                  className="px-2.5 py-1 border border-[#ff1e38]/40 bg-[#ff1e38]/10 text-xs font-mono text-[#ff8fa3]"
                >
                  {m}
                </span>
              ))}
            </div>

            {/* Links */}
            {(payload.project.links.live || payload.project.links.github) && (
              <div className="flex flex-wrap gap-3">
                {payload.project.links.live && (
                  <a
                    href={payload.project.links.live}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#ff1e38] hover:bg-[#e11d48] text-white text-xs font-mono uppercase tracking-wider"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Visit Live Site
                  </a>
                )}
                {payload.project.links.github && (
                  <a
                    href={payload.project.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 border border-white/20 hover:border-[#ff1e38] text-slate-200 text-xs font-mono uppercase tracking-wider"
                  >
                    <Github className="w-3.5 h-3.5" />
                    View GitHub
                  </a>
                )}
              </div>
            )}

            {/* Interactive Live Architecture Sandbox */}
            {!payload.project.comingSoon && (
              <ArchitectureSandbox project={payload.project} />
            )}

            {/* Highlights */}
            <div className="space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Engineering Breakdown
              </div>
              {payload.project.comingSoon ? (
                <div className="p-4 border border-dashed border-[#ff1e38]/50 bg-[#ff1e38]/5 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-[#ff4d6d]">
                    <Sparkles className="w-4 h-4" />
                    UPCOMING FLAGSHIP BUILD
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {payload.project.highlights[0]}
                  </p>
                </div>
              ) : (
                <ul className="space-y-2.5 text-sm text-slate-200 leading-relaxed">
                  {payload.project.highlights.map((h, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-[#ff1e38] mt-1 shrink-0">›</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Stack */}
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Tech Stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {payload.project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 bg-black border border-white/15 text-xs font-mono text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Architecture Pipeline Nodes */}
            {payload.project.architecture.nodes.length > 0 && selectedNode && (
              <div className="space-y-3 border-t border-white/10 pt-4">
                <div className="text-xs font-mono uppercase tracking-wider text-[#ff4d6d]">
                  System Pipeline Nodes
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {payload.project.architecture.nodes.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNode(node)}
                      className={`px-2.5 py-1 text-xs font-mono border transition-colors ${
                        node.id === selectedNode.id
                          ? 'border-[#ff1e38] bg-[#ff1e38]/25 text-white'
                          : 'border-white/15 text-slate-400 hover:text-white'
                      }`}
                    >
                      {node.label}
                    </button>
                  ))}
                </div>
                <div className="p-3.5 border border-white/10 bg-black/70 space-y-1">
                  <div className="text-xs font-mono text-white font-semibold">
                    {selectedNode.label} // {selectedNode.sublabel}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {selectedNode.detail}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {payload.kind === 'skill' && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#ff4d6d]">
                  TECHNICAL DOMAIN
                </div>
                <h3 className="font-display text-2xl font-semibold text-white uppercase mt-1">
                  {payload.category}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 border border-white/15 text-slate-400 hover:text-white hover:border-[#ff1e38]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {payload.items.map((item) => (
                <span
                  key={item}
                  className="px-3 py-1.5 border border-white/15 bg-black/70 text-sm font-mono text-slate-100"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        {payload.kind === 'experience' && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="text-xs font-mono text-[#ff4d6d]">{payload.period}</div>
                <h3 className="font-display text-2xl font-semibold text-white uppercase mt-1">
                  {payload.role}
                </h3>
                <div className="text-xs font-mono text-slate-400 mt-1">{payload.org}</div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 border border-white/15 text-slate-400 hover:text-white hover:border-[#ff1e38]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-3 text-sm text-slate-200 leading-relaxed">
              {payload.points.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="text-[#ff1e38] mt-1">›</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="pt-4 border-t border-white/10 flex justify-between items-center text-[11px] font-mono text-slate-500">
          <span>PRESS ESC TO CLOSE</span>
          <button type="button" onClick={onClose} className="text-[#ff4d6d] hover:underline">
            BACK TO 3D VIEW
          </button>
        </div>
      </div>
    </div>
  );
}
