import { Component, ReactNode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { LiquidChromeLabCanvas } from './components/three/LiquidChromeLabCanvas';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { TrackAndContactSection } from './components/TrackAndContactSection';
import { CommandTerminal } from './components/CommandTerminal';
import { DetailModal, DetailModalPayload } from './components/DetailModal';
import { GameHudOverlay, GameState } from './components/GameHudOverlay';
import { STORY_BEATS, StoryTourOverlay } from './components/StoryTourOverlay';
import { RecruiterSummaryModal } from './components/RecruiterSummaryModal';
import { PROJECTS, ProjectItem } from './data/resume';
import { soundFX } from './utils/sound';

class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,#290611_0%,#030305_70%)]" />
      );
    }
    return this.props.children;
  }
}

const STAGE_OFFSETS = [0, 1 / 3, 2 / 3, 1];
const STAGE_LABELS = ['01 ORIGIN', '02 BUILDS', '03 ENGINE', '04 IMPACT & HIRE'];
const MOBILE_STAGE_LABELS = ['01', '02', '03', '04'];
const UNLOCK_BADGES = [
  '7-NODE LANGGRAPH SYNCED',
  'PREPAI 100+ USERS BOOST',
  'CABSHARE 800+ RIDES',
  '500+ LEETCODE OVERDRIVE',
  'PGVECTOR HYBRID RRF',
  'TECHTATVA CP CHAMPION',
];

const HIGH_SCORE_KEY = 'aditya_lab_high_score';

function computeStage(p: number): number {
  return p < 0.166 ? 0 : p < 0.5 ? 1 : p < 0.833 ? 2 : 3;
}

export default function App() {
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [detailPayload, setDetailPayload] = useState<DetailModalPayload>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [conduitSpeed, setConduitSpeed] = useState(3.2);
  const [globeSpinCommand] = useState({ yaw: 0, pitch: 0 });
  const [podFact, setPodFact] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] =
    useState<ProjectItem['id']>('breakmyapi');
  const [tourActive, setTourActive] = useState(false);
  const [tourBeatIndex, setTourBeatIndex] = useState(0);
  const [tourPaused, setTourPaused] = useState(false);
  const [mobileHudHidden, setMobileHudHidden] = useState(false);

  const scrollRef = useRef(0);
  const scrollAnimRef = useRef<number | null>(null);

  const [game, setGame] = useState<GameState>(() => {
    const saved = Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
    return {
      active: false,
      finished: false,
      score: 0,
      combo: 1,
      maxCombo: 1,
      hits: 0,
      timeLeft: 30,
      highScore: Number.isFinite(saved) ? saved : 0,
      lastUnlock: null,
    };
  });

  // Zero-rerender scroll listener: writes scrollRef directly and only calls React setState when stage changes!
  useEffect(() => {
    const updateScroll = () => {
      const max = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const p = Math.min(Math.max(window.scrollY / max, 0), 1);
      scrollRef.current = p;
      const nextStage = computeStage(p);
      setActiveStage((prev) => (prev === nextStage ? prev : nextStage));
    };

    const cancelAnimOnUserInput = () => {
      if (scrollAnimRef.current !== null) {
        cancelAnimationFrame(scrollAnimRef.current);
        scrollAnimRef.current = null;
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('wheel', cancelAnimOnUserInput, { passive: true });
    window.addEventListener('touchstart', cancelAnimOnUserInput, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('wheel', cancelAnimOnUserInput);
      window.removeEventListener('touchstart', cancelAnimOnUserInput);
      cancelAnimOnUserInput();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setTerminalOpen(false);
        setSummaryOpen(false);
        setTourActive(false);
      } else if (e.key === '=' || e.key === '+') {
        setZoomLevel((z) => Math.max(0.55, Number((z - 0.12).toFixed(2))));
      } else if (e.key === '-') {
        setZoomLevel((z) => Math.min(1.45, Number((z + 0.12).toFixed(2))));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!game.active) return;
    const timer = window.setInterval(() => {
      setGame((prev) => {
        if (!prev.active) return prev;
        if (prev.timeLeft <= 1) {
          const best = Math.max(prev.highScore, prev.score);
          localStorage.setItem(HIGH_SCORE_KEY, String(best));
          return {
            ...prev,
            active: false,
            finished: true,
            timeLeft: 0,
            highScore: best,
          };
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [game.active]);

  // Smooth cubic-in-out scroll flight between stages
  const jumpToStage = useCallback((stageIdx: number) => {
    soundFX.playWarp();
    if (scrollAnimRef.current !== null) {
      cancelAnimationFrame(scrollAnimRef.current);
      scrollAnimRef.current = null;
    }

    const max = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const startY = window.scrollY;
    const endY = (STAGE_OFFSETS[stageIdx] ?? 0) * max;
    const dist = endY - startY;
    if (Math.abs(dist) < 2) return;

    const duration = 720;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased =
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, startY + dist * eased);
      if (t < 1) {
        scrollAnimRef.current = requestAnimationFrame(step);
      } else {
        scrollAnimRef.current = null;
      }
    };

    scrollAnimRef.current = requestAnimationFrame(step);
  }, []);

  const handleJumpToProject = useCallback(
    (id: ProjectItem['id']) => {
      setActiveProjectId(id);
      jumpToStage(1);
      const match = PROJECTS.find((p) => p.id === id);
      if (match) setDetailPayload({ kind: 'project', project: match });
    },
    [jumpToStage]
  );

  const handleConduitPulse = useCallback(() => {
    setConduitSpeed((prev) => (prev > 4 ? 3.2 : 6.4));
  }, []);

  const handleOpenProjectDetails = useCallback((project: ProjectItem) => {
    setDetailPayload({ kind: 'project', project });
  }, []);

  const handleSelectPipeProject = useCallback((proj: ProjectItem) => {
    setActiveProjectId(proj.id);
    setDetailPayload({ kind: 'project', project: proj });
  }, []);

  const handleOpenTerminal = useCallback(() => {
    soundFX.playClick();
    setTerminalOpen(true);
  }, []);
  const handleCloseTerminal = useCallback(() => setTerminalOpen(false), []);
  const handleOpenSummary = useCallback(() => {
    soundFX.playApproval();
    setSummaryOpen(true);
  }, []);
  const handleCloseSummary = useCallback(() => setSummaryOpen(false), []);
  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundFX.setEnabled(next);
      return next;
    });
  }, []);
  const handleCloseDetail = useCallback(() => setDetailPayload(null), []);
  const handleOpenSkillDomain = useCallback((category: string, items: string[]) => {
    setDetailPayload({ kind: 'skill', category, items });
  }, []);
  const handleOpenExperience = useCallback(
    (exp: { role: string; org: string; period: string; points: string[] }) => {
      setDetailPayload({
        kind: 'experience',
        role: exp.role,
        org: exp.org,
        period: exp.period,
        points: exp.points,
      });
    },
    []
  );
  const startGame = useCallback(() => {
    setDetailPayload(null);
    setTerminalOpen(false);
    setTourActive(false);
    setGame((prev) => ({
      ...prev,
      active: true,
      finished: false,
      score: 0,
      combo: 1,
      maxCombo: 1,
      hits: 0,
      timeLeft: 30,
      lastUnlock: null,
    }));
  }, []);

  const exitGame = useCallback(() => {
    setGame((prev) => ({ ...prev, active: false, finished: false }));
  }, []);

  const handleToggleGame = useCallback(() => {
    setGame((prev) => {
      if (prev.active) {
        return { ...prev, active: false, finished: false };
      }
      return {
        ...prev,
        active: true,
        finished: false,
        score: 0,
        combo: 1,
        maxCombo: 1,
        hits: 0,
        timeLeft: 30,
        lastUnlock: null,
      };
    });
  }, []);

  const startTour = useCallback(() => {
    setDetailPayload(null);
    setTerminalOpen(false);
    setGame((prev) => ({ ...prev, active: false, finished: false }));
    setTourBeatIndex(0);
    setTourPaused(false);
    setTourActive(true);
  }, []);

  const exitTour = useCallback(() => {
    setTourActive(false);
    setTourPaused(false);
  }, []);

  // Sync camera stage & focused project whenever story beat changes
  useEffect(() => {
    if (!tourActive) return;
    const beat = STORY_BEATS[tourBeatIndex];
    if (!beat) return;
    jumpToStage(beat.stage);
    if (beat.projectId) {
      setActiveProjectId(beat.projectId);
      setConduitSpeed(6.2);
    } else {
      setConduitSpeed(3.2);
    }
  }, [tourActive, tourBeatIndex, jumpToStage]);

  // Auto-advance beats during active unpaused tour
  useEffect(() => {
    if (!tourActive || tourPaused) return;
    const beat = STORY_BEATS[tourBeatIndex];
    if (!beat || tourBeatIndex >= STORY_BEATS.length - 1) return;

    const timer = window.setTimeout(() => {
      setTourBeatIndex((i) => Math.min(i + 1, STORY_BEATS.length - 1));
    }, beat.durationMs);
    return () => window.clearTimeout(timer);
  }, [tourActive, tourPaused, tourBeatIndex]);

  const handleScoreHit = useCallback((points: number) => {
    setConduitSpeed(6.4);
    setGame((prev) => {
      if (!prev.active) return prev;
      const nextHits = prev.hits + 1;
      const nextCombo = Math.min(8, prev.combo + 1);
      soundFX.playHit(nextCombo);
      const earned = points * prev.combo;
      const nextScore = prev.score + earned;
      const unlock =
        nextHits % 3 === 0
          ? UNLOCK_BADGES[(Math.floor(nextHits / 3) - 1) % UNLOCK_BADGES.length]
          : prev.lastUnlock;
      return {
        ...prev,
        score: nextScore,
        combo: nextCombo,
        maxCombo: Math.max(prev.maxCombo, nextCombo),
        hits: nextHits,
        lastUnlock: unlock,
      };
    });
  }, []);

  const activeProjectIndex = Math.max(
    0,
    PROJECTS.findIndex((p) => p.id === activeProjectId)
  );

  return (
    <div className="relative bg-[#030305] text-slate-100">
      <CanvasErrorBoundary>
        <Suspense fallback={null}>
          <LiquidChromeLabCanvas
            scrollRef={scrollRef}
            activeStage={activeStage}
            activeProjectIndex={activeProjectIndex}
            zoomLevel={zoomLevel}
            conduitSpeed={conduitSpeed}
            globeSpinCommand={globeSpinCommand}
            gameActive={game.active}
            onConduitPulse={handleConduitPulse}
            onSelectPodFact={setPodFact}
            onSelectPipeProject={handleSelectPipeProject}
            onScoreHit={handleScoreHit}
          />
        </Suspense>
      </CanvasErrorBoundary>

      <Navbar
        activeStage={activeStage}
        gameActive={game.active}
        soundEnabled={soundEnabled}
        onJumpToStage={jumpToStage}
        onOpenTerminal={handleOpenTerminal}
        onOpenSummary={handleOpenSummary}
        onToggleGame={handleToggleGame}
        onToggleSound={handleToggleSound}
      />

      <div className="h-[360vh]" aria-hidden="true" />

      <div
        className={`fixed inset-0 z-20 pointer-events-none overflow-hidden transition-opacity duration-300 ${
          mobileHudHidden ? 'opacity-0 invisible lg:opacity-100 lg:visible' : 'opacity-100 visible'
        }`}
      >
        <div
          className={`absolute inset-0 will-change-[opacity,transform] transition-all duration-500 ease-out ${
            activeStage === 0
              ? 'opacity-100 translate-y-0 visible'
              : 'opacity-0 -translate-y-2 invisible'
          }`}
        >
          <HeroSection
            podFact={podFact}
            onStartTour={startTour}
            onOpenSummary={handleOpenSummary}
          />
        </div>

        <div
          className={`absolute inset-0 will-change-[opacity,transform] transition-all duration-500 ease-out ${
            activeStage === 1
              ? 'opacity-100 translate-y-0 visible'
              : 'opacity-0 translate-y-2 invisible'
          }`}
        >
          <ProjectsSection
            activeProjectId={activeProjectId}
            onSelectProject={setActiveProjectId}
            onOpenProjectDetails={handleOpenProjectDetails}
          />
        </div>

        <div
          className={`absolute inset-0 will-change-[opacity,transform] transition-all duration-500 ease-out ${
            activeStage === 2
              ? 'opacity-100 translate-y-0 visible'
              : 'opacity-0 translate-y-2 invisible'
          }`}
        >
          <SkillsSection onOpenSkillDomain={handleOpenSkillDomain} />
        </div>

        <div
          className={`absolute inset-0 will-change-[opacity,transform] transition-all duration-500 ease-out ${
            activeStage === 3
              ? 'opacity-100 translate-y-0 visible'
              : 'opacity-0 translate-y-2 invisible'
          }`}
        >
          <TrackAndContactSection onOpenExperience={handleOpenExperience} />
        </div>
      </div>

      {/* Right-Edge Camera Zoom Dock */}
      <div className="fixed right-4 sm:right-5 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col items-center gap-1 bg-black/85 border border-white/15 p-1 pointer-events-auto">
        <button
          type="button"
          onClick={() =>
            setZoomLevel((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))))
          }
          className="p-1.5 text-slate-300 hover:text-[#38bdf8] transition-colors"
          title="Zoom In (+)"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoomLevel(1)}
          className="px-1 py-0.5 text-[9px] font-mono text-slate-400 hover:text-white"
          title="Reset Camera Zoom"
        >
          {Math.round((1 / zoomLevel) * 100)}%
        </button>
        <button
          type="button"
          onClick={() =>
            setZoomLevel((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))
          }
          className="p-1.5 text-slate-300 hover:text-[#38bdf8] transition-colors"
          title="Zoom Out (-)"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        {zoomLevel !== 1 && (
          <button
            type="button"
            onClick={() => setZoomLevel(1)}
            className="p-1.5 text-[#ff4d6d] hover:text-white border-t border-white/10"
            title="Reset Zoom"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Persistent Bottom Quick-Stage Switcher (Mobile + Desktop) */}
      <div className="fixed bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 bg-[#050409]/95 backdrop-blur-md border border-white/20 px-1.5 sm:px-2 py-1 shadow-[0_-8px_30px_rgba(0,0,0,0.9)] pointer-events-auto max-w-[95vw]">
        {STAGE_LABELS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => {
              setMobileHudHidden(false);
              jumpToStage(idx);
            }}
            className={`px-2.5 sm:px-2.5 py-1.5 sm:py-1 text-[10px] font-mono tracking-wider transition-colors whitespace-nowrap ${
              activeStage === idx
                ? 'bg-[#ff1e38] text-white font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <span className="sm:hidden">
              {MOBILE_STAGE_LABELS[idx]}{' '}
              {activeStage === idx ? label.slice(3) : ''}
            </span>
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => setMobileHudHidden((h) => !h)}
          className={`lg:hidden ml-0.5 px-2 py-1.5 border-l border-white/15 inline-flex items-center gap-1 text-[10px] font-mono uppercase transition-colors ${
            mobileHudHidden ? 'text-[#38bdf8]' : 'text-slate-400'
          }`}
          title={mobileHudHidden ? 'Show Text UI' : 'Inspect Pure 3D'}
          aria-label={mobileHudHidden ? 'Show Text UI' : 'Inspect Pure 3D'}
        >
          {mobileHudHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>3D</span>
        </button>
      </div>

      <StoryTourOverlay
        active={tourActive}
        beatIndex={tourBeatIndex}
        paused={tourPaused}
        onTogglePause={() => setTourPaused((p) => !p)}
        onPrev={() => {
          setTourPaused(true);
          setTourBeatIndex((i) => Math.max(0, i - 1));
        }}
        onNext={() => {
          setTourPaused(true);
          setTourBeatIndex((i) => Math.min(STORY_BEATS.length - 1, i + 1));
        }}
        onReplay={() => {
          setTourPaused(false);
          setTourBeatIndex(0);
        }}
        onExit={exitTour}
      />

      <GameHudOverlay game={game} onStart={startGame} onExit={exitGame} />

      <RecruiterSummaryModal
        isOpen={summaryOpen}
        onClose={handleCloseSummary}
      />

      <DetailModal
        payload={detailPayload}
        onClose={handleCloseDetail}
      />

      <CommandTerminal
        isOpen={terminalOpen}
        onClose={handleCloseTerminal}
        onSelectProject={handleJumpToProject}
        onJumpToStage={jumpToStage}
      />
    </div>
  );
}
