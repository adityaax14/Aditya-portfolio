import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { ProjectItem } from '../data/resume';
import { soundFX } from '../utils/sound';

export function ArchitectureSandbox({ project }: { project: ProjectItem }) {
  const [stepIdx, setStepIdx] = useState(-1);
  const [running, setRunning] = useState(false);
  const [waitingApproval, setWaitingApproval] = useState(false);

  useEffect(() => {
    setStepIdx(-1);
    setRunning(false);
    setWaitingApproval(false);
  }, [project.id]);

  useEffect(() => {
    if (!running || waitingApproval) return;
    if (stepIdx >= project.simulation.length - 1) {
      setRunning(false);
      soundFX.playApproval();
      return;
    }

    const timer = window.setTimeout(() => {
      const next = stepIdx + 1;
      setStepIdx(next);
      soundFX.playClick();
      if (project.simulation[next]?.requiresApproval) {
        setWaitingApproval(true);
      }
    }, 680);

    return () => window.clearTimeout(timer);
  }, [running, waitingApproval, stepIdx, project.simulation]);

  const startRun = () => {
    soundFX.playWarp();
    setStepIdx(0);
    setWaitingApproval(Boolean(project.simulation[0]?.requiresApproval));
    setRunning(true);
  };

  const approveGate = () => {
    soundFX.playApproval();
    setWaitingApproval(false);
  };

  const isDone = !running && !waitingApproval && stepIdx >= project.simulation.length - 1;

  return (
    <div className="border border-[#38bdf8]/40 bg-black/80 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#38bdf8]">
            INTERACTIVE ARCHITECTURE SANDBOX
          </div>
          <div className="text-[11px] font-mono text-slate-400">
            Simulate {project.title} execution pipeline
          </div>
        </div>

        <button
          type="button"
          onClick={startRun}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#38bdf8] hover:bg-sky-300 text-black font-mono text-[11px] font-semibold uppercase transition-colors"
        >
          {isDone ? <RotateCcw className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span>{running ? 'RUNNING...' : isDone ? 'RE-RUN DEMO' : 'RUN DEMO TRACE'}</span>
        </button>
      </div>

      {/* Stepper Log Output */}
      <div className="space-y-1.5 font-mono text-xs">
        {stepIdx === -1 ? (
          <div className="text-slate-500 py-1">
            Click &quot;RUN DEMO TRACE&quot; to watch the live pipeline trace execute step-by-step.
          </div>
        ) : (
          project.simulation.slice(0, stepIdx + 1).map((step, idx) => {
            const isPausedHere = waitingApproval && idx === stepIdx && step.requiresApproval;
            return (
              <div
                key={step.node}
                className={`p-2 border text-[11px] flex items-start justify-between gap-2 ${
                  isPausedHere
                    ? 'border-amber-400/70 bg-amber-500/10 text-amber-200'
                    : 'border-white/10 bg-[#070b12] text-slate-200'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 font-semibold">
                    {isPausedHere ? (
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                    )}
                    <span>[{step.node}]</span>
                  </div>
                  <div className="text-slate-300 pl-5">{step.log}</div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {waitingApproval && (
        <button
          type="button"
          onClick={approveGate}
          className="w-full inline-flex items-center justify-center gap-2 py-2 bg-amber-400 hover:bg-amber-300 text-black font-mono text-xs font-bold uppercase tracking-wider transition-colors"
        >
          <Check className="w-4 h-4" />
          APPROVE HUMAN-IN-THE-LOOP MUTATION CHECK
        </button>
      )}
    </div>
  );
}
