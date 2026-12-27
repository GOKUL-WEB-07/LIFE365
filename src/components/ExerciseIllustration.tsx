import type { ExerciseLevel } from '../data/exercises';

interface ExerciseIllustrationProps {
  level: ExerciseLevel;
  className?: string;
}

export function ExerciseIllustration({ level, className = 'h-24 w-full' }: ExerciseIllustrationProps) {
  if (level === 'easy') {
    // Calm stretching / mobility figure
    return (
      <svg viewBox="0 0 200 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="200" height="100" rx="14" fill="#F2F5F0" />
        <ellipse cx="100" cy="84" rx="52" ry="6" fill="#DCE5D7" />
        {/* Head */}
        <circle cx="100" cy="24" r="9" fill="#244C3B" />
        {/* Torso & arms reaching up */}
        <path d="M100 33 V62" stroke="#244C3B" strokeWidth="6" strokeLinecap="round" />
        <path d="M100 40 C86 30 78 22 72 16" stroke="#244C3B" strokeWidth="5" strokeLinecap="round" />
        <path d="M100 40 C114 30 122 22 128 16" stroke="#244C3B" strokeWidth="5" strokeLinecap="round" />
        {/* Legs */}
        <path d="M100 62 L86 82" stroke="#244C3B" strokeWidth="6" strokeLinecap="round" />
        <path d="M100 62 L114 82" stroke="#244C3B" strokeWidth="6" strokeLinecap="round" />
        {/* Soft botanical accent */}
        <circle cx="46" cy="30" r="10" fill="#A7B7A0" opacity="0.35" />
        <circle cx="158" cy="64" r="14" fill="#A7B7A0" opacity="0.28" />
      </svg>
    );
  }

  if (level === 'medium') {
    // Balanced squat / circuit figure
    return (
      <svg viewBox="0 0 200 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="200" height="100" rx="14" fill="#F6F3EC" />
        <ellipse cx="100" cy="84" rx="56" ry="6" fill="#E6DEC8" />
        {/* Head */}
        <circle cx="108" cy="26" r="9" fill="#244C3B" />
        {/* Forward athletic torso */}
        <path d="M104 35 L92 60" stroke="#244C3B" strokeWidth="6" strokeLinecap="round" />
        {/* Arms extended for balance */}
        <path d="M101 41 L130 41" stroke="#244C3B" strokeWidth="5" strokeLinecap="round" />
        {/* Squat legs */}
        <path d="M92 60 L114 66 L106 82" stroke="#244C3B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M92 60 L76 70 L80 82" stroke="#244C3B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        {/* Motion lines */}
        <path d="M52 38 H68" stroke="#A7B7A0" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 48 H62" stroke="#A7B7A0" strokeWidth="3" strokeLinecap="round" />
        <circle cx="158" cy="28" r="11" fill="#A7B7A0" opacity="0.32" />
      </svg>
    );
  }

  // Hard: dynamic plank / push-up power pose
  return (
    <svg viewBox="0 0 200 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="200" height="100" rx="14" fill="#F3EFEF" />
      <ellipse cx="100" cy="83" rx="64" ry="6" fill="#E2D9D9" />
      {/* Head */}
      <circle cx="140" cy="48" r="8.5" fill="#244C3B" />
      {/* Straight athletic plank body */}
      <path d="M132 52 L66 72" stroke="#244C3B" strokeWidth="7" strokeLinecap="round" />
      {/* Arms */}
      <path d="M126 54 L132 80" stroke="#244C3B" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M118 56 L122 80" stroke="#244C3B" strokeWidth="5" strokeLinecap="round" opacity="0.65" />
      {/* Energy sparks */}
      <path d="M158 34 L166 26" stroke="#A7B7A0" strokeWidth="3" strokeLinecap="round" />
      <path d="M164 46 H174" stroke="#A7B7A0" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 44 L60 52" stroke="#A7B7A0" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      <circle cx="46" cy="30" r="8" fill="#A7B7A0" opacity="0.3" />
    </svg>
  );
}
