import { useEffect, useRef, useState } from 'react';

let triggerCelebrationFn: ((message?: string) => void) | null = null;

const MESSAGES = [
  'Every task done is a promise kept to yourself.',
  "Momentum is building. Don't stop now!",
  "Progress, not perfection. You're crushing it!",
  'Discipline today, freedom tomorrow.',
];

const EMOJIS = ['🎉', '⚡', '🌟', '🔥'];

export function triggerCelebration(message?: string) {
  triggerCelebrationFn?.(message);
}

export default function CelebrationLayer() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState(MESSAGES[0]);
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    triggerCelebrationFn = (incoming) => {
      setMessage(incoming || MESSAGES[Math.floor(Math.random() * MESSAGES.length)]);
      setEmoji(EMOJIS[Math.floor(Math.random() * EMOJIS.length)]);
      setVisible(true);

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = window.setTimeout(() => {
        setVisible(false);
        timeoutRef.current = null;
      }, 2400);
    };

    return () => {
      triggerCelebrationFn = null;
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[90px] z-[240] flex justify-center px-4">
      <div className="dayflow-celebration rounded-[var(--r-lg)] border border-[rgba(var(--accent-rgb),0.35)] px-5 py-4 text-center">
        <div className="text-[30px] mb-1">{emoji}</div>
        <div className="text-[13px] text-[var(--muted2)] italic">{message}</div>
      </div>
    </div>
  );
}
