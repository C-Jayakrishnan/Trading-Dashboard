import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { getProfile } from '../lib/storage';
import {
  getDueReflectionPrompt,
  markReflectionPromptShown,
  saveTaskFeeling,
  shouldShowReflectionPrompt,
  skipReflectionPrompt,
  snoozeReflectionPrompt,
  TaskFeeling,
} from '../lib/reflection';
import { Task } from '../lib/supabase';
import { triggerCelebration } from './CelebrationLayer';

let openTaskFeelingPrompt: ((task: Pick<Task, 'id' | 'name' | 'date'>) => void) | null = null;

const FEELING_OPTIONS: Array<{ label: TaskFeeling; message: string }> = [
  { label: 'Focused', message: 'That focus is working. Keep that same energy.' },
  { label: 'Smooth', message: 'Nice work. That one moved exactly the way it should.' },
  { label: 'Tiring', message: 'You still finished it. That counts in a big way.' },
  { label: 'Distracted', message: 'Even with friction, you got it done. Reset and keep going.' },
];

export function promptTaskFeeling(task: Pick<Task, 'id' | 'name' | 'date'>) {
  openTaskFeelingPrompt?.(task);
}

export default function ReflectionManager() {
  const navigate = useNavigate();
  const location = useLocation();
  const [taskPrompt, setTaskPrompt] = useState<Pick<Task, 'id' | 'name' | 'date'> | null>(null);
  const [reflectionPrompt, setReflectionPrompt] = useState<{ targetDate: string; mode: 'evening' | 'morning' } | null>(null);
  const promptTimeout = useRef<number | null>(null);

  useEffect(() => {
    openTaskFeelingPrompt = (task) => {
      setTaskPrompt(task);
    };

    return () => {
      openTaskFeelingPrompt = null;
    };
  }, []);

  useEffect(() => {
    const checkReflectionPrompt = () => {
      if (location.pathname === '/journal' || location.pathname === '/journal-prototype' || taskPrompt) return;

      const profile = getProfile();
      if (!profile.setupDone) return;

      const duePrompt = getDueReflectionPrompt(profile);
      if (!duePrompt) return;
      if (!shouldShowReflectionPrompt(duePrompt.targetDate)) return;

      markReflectionPromptShown(duePrompt.targetDate);
      setReflectionPrompt(duePrompt);
    };

    promptTimeout.current = window.setTimeout(checkReflectionPrompt, 1200);

    const handleFocus = () => checkReflectionPrompt();
    const handleVisibility = () => {
      if (!document.hidden) checkReflectionPrompt();
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (promptTimeout.current) {
        window.clearTimeout(promptTimeout.current);
      }
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [location.pathname, taskPrompt]);

  const completeTaskFeeling = (feeling?: TaskFeeling) => {
    if (!taskPrompt) return;

    if (feeling) {
      saveTaskFeeling({
        taskId: taskPrompt.id,
        taskName: taskPrompt.name,
        date: taskPrompt.date,
        feeling,
        savedAt: Date.now(),
      });
      triggerCelebration(FEELING_OPTIONS.find((option) => option.label === feeling)?.message);
    } else {
      triggerCelebration('Task complete. Keep the momentum moving.');
    }

    setTaskPrompt(null);
  };

  return (
    <>
      {taskPrompt && (
        <div className="fixed inset-0 z-[250] flex items-end justify-center bg-black/45 p-4 backdrop-blur-sm" onClick={() => completeTaskFeeling()}>
          <div
            className="w-full max-w-sm rounded-[28px] border border-[var(--border2)] bg-[var(--elevated)] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="text-[12px] uppercase tracking-[0.22em] text-[var(--muted2)]">Task complete</div>
            <h3 className="mt-2 text-[20px] font-[700] text-[var(--text)]">How did that feel?</h3>
            <p className="mt-2 text-[14px] text-[var(--muted2)]">{taskPrompt.name}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {FEELING_OPTIONS.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => completeTaskFeeling(option.label)}
                  className="rounded-[18px] border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-[14px] font-[600] text-[var(--text)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => completeTaskFeeling()}
              className="mt-3 w-full rounded-[18px] border border-[var(--border)] bg-transparent px-4 py-3 text-[13px] font-[600] text-[var(--muted2)]"
            >
              Skip for now
            </button>
          </div>
        </div>
      )}

      {reflectionPrompt && (
        <div className="fixed inset-0 z-[245] flex items-end justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={() => setReflectionPrompt(null)}>
          <div
            className="w-full max-w-md rounded-[28px] border border-[var(--border2)] bg-[var(--elevated)] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="text-[12px] uppercase tracking-[0.22em] text-[var(--muted2)]">
              {reflectionPrompt.mode === 'evening' ? 'Wind down' : 'Morning catch-up'}
            </div>
            <h3 className="mt-2 text-[20px] font-[700] text-[var(--text)]">
              {reflectionPrompt.mode === 'evening' ? 'Ready for today’s reflection?' : 'Quick reflection for yesterday?'}
            </h3>
            <p className="mt-2 text-[14px] text-[var(--muted2)]">
              It takes less than 30 seconds and helps DayFlow keep your insights useful.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => {
                  navigate(`/journal?date=${reflectionPrompt.targetDate}`);
                  setReflectionPrompt(null);
                }}
                className="rounded-[18px] bg-[var(--accent)] px-4 py-3 text-[14px] font-[700] text-[var(--bg)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Reflect now
              </button>
              <button
                type="button"
                onClick={() => {
                  snoozeReflectionPrompt(reflectionPrompt.targetDate);
                  setReflectionPrompt(null);
                }}
                className="rounded-[18px] border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-[14px] font-[600] text-[var(--text)]"
              >
                Later
              </button>
              <button
                type="button"
                onClick={() => {
                  skipReflectionPrompt(reflectionPrompt.targetDate);
                  setReflectionPrompt(null);
                }}
                className="rounded-[18px] border border-[var(--border)] bg-transparent px-4 py-3 text-[14px] font-[600] text-[var(--muted2)]"
              >
                Skip today
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
