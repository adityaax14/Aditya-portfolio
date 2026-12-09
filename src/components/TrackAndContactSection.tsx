import { FormEvent, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Send,
  Trophy,
} from 'lucide-react';
import { EXPERIENCE_AND_LEADERSHIP, PROFILE } from '../data/resume';

export function TrackAndContactSection({
  onOpenExperience,
}: {
  onOpenExperience: (item: {
    role: string;
    org: string;
    period: string;
    points: string[];
  }) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const s = encodeURIComponent(subject.trim() || `Inquiry from ${name.trim() || 'Visitor'}`);
    const b = encodeURIComponent(`Hi Aditya,\n\n${message.trim()}\n\n— ${name.trim() || 'Visitor'}`);
    window.location.href = `mailto:${PROFILE.email}?subject=${s}&body=${b}`;
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-start lg:justify-between gap-3.5 sm:gap-4 px-4 sm:px-14 pt-16 sm:pt-20 pb-24 sm:pb-16 overflow-y-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-4 pointer-events-auto bg-[#06050c]/90 backdrop-blur-md border border-white/15 p-3 lg:bg-transparent lg:backdrop-blur-none lg:border-0 lg:p-0">
        <div className="space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-[0.18em] sm:tracking-[0.24em] text-[#ff4d6d]">
            CHAPTER 04 // PRODUCTION IMPACT &amp; NEXT CHAPTER
          </div>
          <h2 className="font-display font-light text-xl sm:text-3xl uppercase tracking-[0.06em] text-white">
            READY TO SHIP <span className="text-[#ff1e38]">//</span> HIRE ME
          </h2>
          <div className="w-16 h-[2px] bg-[#ff1e38]" />
        </div>

        <div className="text-left sm:text-right font-mono text-[10px] tracking-[0.16em] sm:tracking-[0.18em] text-slate-300">
          <div>DRAG RELAY TO INSPECT</div>
          <div className="text-[#38bdf8]">TAP BEACON TO TRANSMIT PULSE</div>
        </div>
      </div>

      {/* Left & Right Angled HUD Windows Flanking the Central 3D Relay Beacon */}
      <div className="lg:my-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 sm:gap-6">
        {/* Left Panel: Experience & Leadership */}
        <div className="hud-glass p-3.5 sm:p-5 w-full lg:w-[345px] lg:[transform:perspective(1100px)_rotateY(10deg)] space-y-2.5 sm:space-y-3 pointer-events-auto">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#ff4d6d] uppercase">
              EXPERIENCE &amp; LEADERSHIP //
            </span>
            <span className="font-mono text-[10px] text-slate-400">03 ROLES</span>
          </div>

          <div className="divide-y divide-white/10">
            {EXPERIENCE_AND_LEADERSHIP.map((exp, idx) => (
              <button
                key={exp.role + exp.org}
                type="button"
                onClick={() => onOpenExperience(exp)}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-[#ff1e38]">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-xs sm:text-sm text-white group-hover:text-[#ff4d6d] transition-colors truncate">
                      {exp.role}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                    {exp.org}
                  </div>
                  <div className="text-[10px] font-mono text-[#38bdf8]/80 mt-0.5">
                    {exp.period}
                  </div>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#ff1e38] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Center stays completely open for the 3D Chrome Torus-Knot & Plasma Vortex! */}

        {/* Right Panel: Direct Contact & Resume */}
        <div className="hud-glass p-4 sm:p-5 w-full lg:w-[345px] lg:[transform:perspective(1100px)_rotateY(-10deg)] space-y-3.5 pointer-events-auto">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#38bdf8] uppercase">
              TRANSMISSION UPLINK //
            </span>
            <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-pulse" />
          </div>

          <div className="space-y-1">
            <div className="font-mono text-xs sm:text-sm text-white truncate">
              {PROFILE.email}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              {PROFILE.location} · {PROFILE.phone}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-white/20 hover:border-[#38bdf8] text-[11px] font-mono text-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#38bdf8]" /> : <Copy className="w-3.5 h-3.5 text-[#38bdf8]" />}
              <span>{copied ? 'COPIED' : 'COPY EMAIL'}</span>
            </button>

            <a
              href={PROFILE.resumePath}
              download="Aditya_Resume.pdf"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-[#ff1e38]/60 bg-[#ff1e38]/15 hover:bg-[#ff1e38] text-[11px] font-mono text-[#ff8fa3] hover:text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>RESUME PDF</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#ff1e38] hover:bg-[#e11d48] text-[11px] font-mono uppercase tracking-wider text-white font-semibold transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{showForm ? 'CLOSE COMPOSER' : 'SEND DIRECT MESSAGE'}</span>
          </button>

          {showForm && (
            <form onSubmit={handleSubmit} className="space-y-2 pt-1">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full bg-black/75 border border-white/15 focus:border-[#ff1e38] px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-white placeholder:text-slate-500 focus:outline-none"
              />
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
                className="w-full bg-black/75 border border-white/15 focus:border-[#ff1e38] px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-white placeholder:text-slate-500 focus:outline-none"
              />
              <textarea
                rows={2}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message..."
                className="w-full bg-black/75 border border-white/15 focus:border-[#ff1e38] px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-white placeholder:text-slate-500 focus:outline-none resize-none"
              />
              <button
                type="submit"
                className="w-full py-1.5 bg-[#38bdf8] hover:bg-sky-300 text-black font-mono font-semibold text-xs uppercase tracking-wider"
              >
                DISPATCH MAIL
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-white/10 text-[10px] font-mono text-slate-300">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#38bdf8]"
            >
              <Github className="w-3 h-3" /> GITHUB
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#38bdf8]"
            >
              <Linkedin className="w-3 h-3" /> LINKEDIN
            </a>
            <a
              href={PROFILE.leetcode}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#38bdf8]"
            >
              <Code2 className="w-3 h-3" /> LEETCODE
            </a>
            <a
              href={PROFILE.codechef}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#38bdf8]"
            >
              <Trophy className="w-3 h-3" /> CODECHEF
            </a>
            <a
              href={PROFILE.prepaiUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#38bdf8]"
            >
              <ExternalLink className="w-3 h-3" /> PREPAI
            </a>
            <a
              href={PROFILE.playlistHubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#38bdf8]"
            >
              <ExternalLink className="w-3 h-3" /> PLAYLISTHUB
            </a>
          </div>
        </div>
      </div>

      <div className="h-4" />
    </div>
  );
}
