import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, Terminal, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  EXPERIENCE_AND_LEADERSHIP,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../data/resume';

interface TerminalLine {
  id: number;
  type: 'input' | 'output';
  text: string;
}

const QUICK_COMMANDS = [
  'whoami',
  'projects',
  'breakmyapi',
  'prepai',
  'cabshare',
  'playlisthub',
  'skills',
  'contact',
];

export function CommandTerminal({
  isOpen,
  onClose,
  onSelectProject,
  onJumpToStage,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelectProject: (id: 'breakmyapi' | 'prepai' | 'playlisthub' | 'cabshare' | 'lostfound' | 'orderofchaos') => void;
  onJumpToStage: (stageIdx: number) => void;
}) {
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      type: 'output',
      text: 'ADITYA // LAB CLI — Type a command (`projects`, `breakmyapi`, `prepai`, `skills`, `help`) or select a shortcut.',
    },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 40);
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  if (!isOpen) return null;

  const jumpToStage = (stageIdx: number) => {
    onClose();
    onJumpToStage(stageIdx);
  };

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      setLines([]);
      return;
    }

    let response = '';
    switch (cmd) {
      case 'help':
        response =
          'Commands: whoami, projects, breakmyapi, prepai, cabshare, playlisthub, lostfound, orderofchaos, skills, experience, achievements, education, contact, goto <section>, resume, clear';
        break;
      case 'whoami':
        response = `${PROFILE.name} — ${PROFILE.role}\nLocation: ${PROFILE.location}\nEducation: ${PROFILE.education.degree} @ ${PROFILE.education.institution} (CGPA ${PROFILE.education.cgpa})`;
        break;
      case 'projects':
        response = PROJECTS.map(
          (p) => `• ${p.title} (${p.badge}): ${p.tagline}\n  Stack: ${p.stack.join(', ')}`
        ).join('\n');
        break;
      case 'breakmyapi':
      case 'prepai':
      case 'cabshare':
      case 'playlisthub':
      case 'lostfound':
      case 'orderofchaos': {
        const match = PROJECTS.find((p) => p.id === cmd) ?? PROJECTS[0];
        onSelectProject(match.id);
        response = `${match.title} — ${match.tagline}\n${match.highlights.map((h) => `- ${h}`).join('\n')}`;
        break;
      }
      case 'skills':
        response = Object.entries(SKILL_CATEGORIES)
          .map(([cat, data]) => `${cat}: ${data.items.join(', ')}`)
          .join('\n');
        break;
      case 'experience':
        response = EXPERIENCE_AND_LEADERSHIP.map(
          (e) => `• ${e.role} @ ${e.org} (${e.period})\n  ${e.points.join(' ')}`
        ).join('\n');
        break;
      case 'achievements':
        response = ACHIEVEMENTS.map(
          (a) => `• ${a.title} — ${a.subtitle}: ${a.detail}`
        ).join('\n');
        break;
      case 'education':
        response = `${PROFILE.education.institution} (${PROFILE.education.period})\n${PROFILE.education.degree} · CGPA ${PROFILE.education.cgpa}\n${PROFILE.education.highlights.join(' | ')}`;
        break;
      case 'contact':
        response = `Email: ${PROFILE.email}\nPhone: ${PROFILE.phone}\nGitHub: ${PROFILE.github}\nLinkedIn: ${PROFILE.linkedin}\nLeetCode: ${PROFILE.leetcode}\nCodeChef: ${PROFILE.codechef}\nPrepAI: ${PROFILE.prepaiUrl}\nPlaylistHub: ${PROFILE.playlistHubUrl}`;
        break;
      case 'resume':
        window.open(PROFILE.resumePath, '_blank');
        response = 'Opening Aditya_Resume.pdf...';
        break;
      case 'goto projects':
      case 'goto systems':
        jumpToStage(1);
        return;
      case 'goto skills':
      case 'goto chamber':
        jumpToStage(2);
        return;
      case 'goto experience':
      case 'goto contact':
        jumpToStage(3);
        return;
      default:
        response = `Unknown command "${raw}". Try \`help\`, \`projects\`, \`skills\`, \`achievements\`, or \`contact\`.`;
    }

    setLines((prev) => [
      ...prev,
      { id: Date.now(), type: 'input', text: raw },
      { id: Date.now() + 1, type: 'output', text: response },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] flex flex-col border border-[#ff1e38]/60 bg-[#050407] shadow-[0_25px_90px_rgba(0,0,0,0.9)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#0b080d]">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-4 h-4 text-[#ff1e38]" />
            <span className="font-mono text-xs font-semibold text-slate-200">
              ADITYA // LAB-CLI
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={PROFILE.resumePath}
              download="Aditya_Resume.pdf"
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#ff1e38]/15 border border-[#ff1e38]/50 text-[11px] font-mono text-[#ff8fa3] hover:bg-[#ff1e38] hover:text-white"
            >
              <Download className="w-3 h-3" />
              PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white"
              aria-label="Close terminal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-4 py-2.5 border-b border-white/10 flex flex-wrap gap-1.5 bg-[#070509]">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="px-2.5 py-1 bg-black border border-white/15 hover:border-[#ff1e38] text-[11px] font-mono text-[#ff8fa3] transition-colors"
            >
              {cmd}
            </button>
          ))}
          <button
            type="button"
            onClick={() => jumpToStage(1)}
            className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 bg-[#ff1e38]/15 border border-[#ff1e38]/50 text-[11px] font-mono text-[#ff8fa3]"
          >
            PROJECTS <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="h-52 sm:h-72 overflow-y-auto p-3.5 sm:p-4 space-y-3 font-mono text-xs flex-1">
          {lines.map((line) => (
            <div key={line.id}>
              {line.type === 'input' ? (
                <div className="text-[#ff4d6d]">
                  <span className="text-slate-500 mr-2">&gt;</span>
                  {line.text}
                </div>
              ) : (
                <pre className="whitespace-pre-wrap text-slate-200 leading-relaxed font-mono">
                  {line.text}
                </pre>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 px-4 py-3 border-t border-white/10 bg-[#0b080d]"
        >
          <span className="font-mono text-xs text-[#ff1e38]">&gt;</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a command (help, projects, skills, contact)..."
            className="w-full bg-transparent text-base sm:text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            className="px-3 py-1 bg-[#ff1e38] text-[11px] font-mono text-white font-semibold hover:bg-[#e11d48]"
          >
            RUN
          </button>
        </form>
      </div>
    </div>
  );
}
