import React from 'react';
import { useGameStore } from '../game/store';

export const TitleScreen: React.FC = () => {
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueSavedGame = useGameStore((s) => s.continueSavedGame);
  const hasSaveAvailable = useGameStore((s) => s.hasSaveAvailable);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const setCreditsOpen = useGameStore((s) => s.setCreditsOpen);

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-10 md:p-14 bg-gradient-to-r from-[#090a0d]/88 via-[#090a0d]/42 to-transparent">
      {/* Top quiet edition line */}
      <div className="flex items-center justify-between text-xs tracking-wide text-[#a49f96]">
        <span>Chapter One</span>
        <span aria-hidden="true">·</span>
        <span className="mr-auto ml-2">The Resignation</span>
      </div>

      {/* Main Title Lockup over calm negative space */}
      <div className="max-w-xl my-auto">
        <svg
          viewBox="0 0 540 164"
          className="w-full max-w-[500px] mb-5"
          role="img"
          aria-label="Someone Is Using My Name"
        >
          <line x1="0" y1="8" x2="54" y2="8" stroke="#c98a4b" strokeWidth="2" />
          <text
            x="0"
            y="64"
            fill="#eae6df"
            fontFamily="Fraunces, Georgia, serif"
            fontSize="50"
            fontWeight="500"
            letterSpacing="-0.5"
          >
            Someone Is
          </text>
          <text
            x="0"
            y="122"
            fill="#eae6df"
            fontFamily="Fraunces, Georgia, serif"
            fontSize="50"
            fontWeight="500"
            letterSpacing="-0.5"
          >
            Using My Name
          </text>
          <rect x="0" y="144" width="212" height="1" fill="rgba(234,230,223,0.22)" />
          <text
            x="0"
            y="161"
            fill="#a49f96"
            fontFamily="DM Sans, sans-serif"
            fontSize="12"
            letterSpacing="2.4"
          >
            A PSYCHOLOGICAL THRILLER
          </text>
        </svg>

        <p className="text-[15px] leading-relaxed text-[#bdb7ad] max-w-md mb-9">
          An automated email arrives confirming a resignation you never submitted. Every colleague remembers saying goodbye.
        </p>

        <div className="flex flex-col items-start gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={startNewGame}
              className="px-7 py-3 bg-[#c98a4b] text-[#0d0e11] font-semibold text-sm tracking-wide rounded-sm hover:bg-[#d89a5d] transition-colors cursor-pointer whitespace-nowrap"
            >
              New Game
            </button>
            {hasSaveAvailable && (
              <button
                onClick={continueSavedGame}
                className="px-6 py-3 bg-[#15171c]/92 border border-[#eae6df]/22 text-[#eae6df] font-medium text-sm tracking-wide rounded-sm hover:border-[#eae6df]/50 transition-colors cursor-pointer whitespace-nowrap"
              >
                Continue
              </button>
            )}
          </div>

          <div className="flex items-center gap-6 pt-2 text-xs text-[#a49f96]">
            <button
              onClick={() => setSettingsOpen(true)}
              className="hover:text-[#eae6df] transition-colors cursor-pointer whitespace-nowrap underline-offset-4 hover:underline"
            >
              Settings
            </button>
            <button
              onClick={() => setCreditsOpen(true)}
              className="hover:text-[#eae6df] transition-colors cursor-pointer whitespace-nowrap underline-offset-4 hover:underline"
            >
              Credits
            </button>
          </div>
        </div>
      </div>

      {/* Single flat control hint line */}
      <div className="text-xs font-mono-tabular text-[#8f8980] tracking-wide">
        WASD Move · Drag Mouse Look · Shift Sprint · E Interact · Tab Device · J Journal · Esc Pause
      </div>
    </div>
  );
};
