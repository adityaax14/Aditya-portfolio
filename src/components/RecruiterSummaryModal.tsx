import { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Trophy,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  EXPERIENCE_AND_LEADERSHIP,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../data/resume';
import { soundFX } from '../utils/sound';

export function RecruiterSummaryModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      soundFX.playApproval();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92dvh] overflow-y-auto bg-[#060409] border border-[#ff1e38]/55 p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-[0_25px_90px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#38bdf8]">
              RECRUITER QUICK BRIEF // TL;DR
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white uppercase mt-0.5">
              {PROFILE.name} — {PROFILE.role}
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-1">
              {PROFILE.education.institution} · {PROFILE.education.degree} ({PROFILE.education.period}) · CGPA{' '}
              <span className="text-[#ff4d6d] font-semibold">{PROFILE.education.cgpa}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/20 hover:border-[#38bdf8] text-xs font-mono text-white"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#38bdf8]" /> : <Copy className="w-3.5 h-3.5 text-[#38bdf8]" />}
              {copied ? 'COPIED' : PROFILE.email}
            </button>
            <a
              href={PROFILE.resumePath}
              download="Aditya_Resume.pdf"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ff1e38] hover:bg-[#e11d48] text-xs font-mono text-white font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              RESUME PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-2 border border-white/15 text-slate-400 hover:text-white"
              aria-label="Close TL;DR"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* All Verified Links Extracted Directly from Resume */}
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black border border-white/15 hover:border-[#38bdf8] text-slate-200"
          >
            <Github className="w-3.5 h-3.5 text-[#ff1e38]" /> github.com/adityaax14
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black border border-white/15 hover:border-[#38bdf8] text-slate-200"
          >
            <Linkedin className="w-3.5 h-3.5 text-[#38bdf8]" /> LinkedIn
          </a>
          <a
            href={PROFILE.leetcode}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black border border-white/15 hover:border-[#38bdf8] text-slate-200"
          >
            <Code2 className="w-3.5 h-3.5 text-amber-400" /> LeetCode (500+ · 1577)
          </a>
          <a
            href={PROFILE.codechef}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black border border-white/15 hover:border-[#38bdf8] text-slate-200"
          >
            <Trophy className="w-3.5 h-3.5 text-purple-400" /> CodeChef (1530)
          </a>
          <a
            href={PROFILE.prepaiUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black border border-[#38bdf8]/40 text-[#38bdf8] hover:bg-[#38bdf8]/15"
          >
            <ExternalLink className="w-3.5 h-3.5" /> prepai.space
          </a>
          <a
            href={PROFILE.playlistHubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black border border-[#38bdf8]/40 text-[#38bdf8] hover:bg-[#38bdf8]/15"
          >
            <ExternalLink className="w-3.5 h-3.5" /> PlaylistHub Live
          </a>
        </div>

        {/* Shipped Projects */}
        <div className="space-y-2.5">
          <div className="text-xs font-mono uppercase tracking-wider text-[#ff4d6d]">
            SHIPPED PROJECTS
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PROJECTS.filter((p) => !p.comingSoon).map((p) => (
              <div key={p.id} className="bg-black/75 border border-white/10 overflow-hidden flex flex-col">
                {p.image && (
                  <div className="h-24 w-full bg-[#040407] border-b border-white/10 overflow-hidden">
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                )}
                <div className="p-3.5 space-y-1.5 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-white">
                      {p.title}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] font-mono">
                      {p.links.live && (
                        <a
                          href={p.links.live}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#38bdf8] hover:underline"
                        >
                          LIVE ↗
                        </a>
                      )}
                      {p.links.github && (
                        <a
                          href={p.links.github}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-300 hover:text-white"
                        >
                          REPO ↗
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-[#ff8fa3]">{p.badge}</div>
                  <p className="text-xs text-slate-300 leading-snug">{p.impact}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Experience + Skills + Achievements */}
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="bg-black/70 border border-white/10 p-4 space-y-2.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[#38bdf8]">
              INTERNSHIPS &amp; LEADERSHIP
            </div>
            {EXPERIENCE_AND_LEADERSHIP.map((exp) => (
              <div key={exp.role + exp.org} className="border-b border-white/5 last:border-0 pb-2 last:pb-0">
                <div className="flex justify-between text-xs font-semibold text-white">
                  <span>{exp.role}</span>
                  <span className="font-mono text-[#ff4d6d]">{exp.period}</span>
                </div>
                <div className="text-[11px] font-mono text-slate-400">{exp.org}</div>
                <p className="text-xs text-slate-300 mt-0.5">{exp.points[0]}</p>
              </div>
            ))}
          </div>

          <div className="bg-black/70 border border-white/10 p-4 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-purple-300">
              CORE STACK &amp; ACHIEVEMENTS
            </div>
            <div className="space-y-1.5 text-xs">
              {Object.entries(SKILL_CATEGORIES).map(([cat, data]) => (
                <div key={cat}>
                  <span className="font-mono text-slate-400">{cat}: </span>
                  <span className="text-slate-200">{data.items.join(', ')}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1 border-t border-white/10">
              {ACHIEVEMENTS.map((a) =>
                a.url ? (
                  <a
                    key={a.title}
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-mono text-[#38bdf8] hover:underline"
                  >
                    {a.title} ↗
                  </a>
                ) : (
                  <span key={a.title} className="text-[11px] font-mono text-slate-300">
                    {a.title}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
