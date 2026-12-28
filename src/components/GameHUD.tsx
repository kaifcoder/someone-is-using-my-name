import React from 'react';
import { BookOpen, Smartphone, Pause } from 'lucide-react';
import { useGameStore } from '../game/store';
import { EVIDENCE_ITEMS } from '../game/storyData';

const LOCATION_NAMES = {
  apartment: 'Arin’s Apartment · Oakridge Residency',
  office: 'Veridian Systems · Floor 4',
  security: 'Building Security Room · Console 02',
} as const;

export const GameHUD: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const location = useGameStore((s) => s.location);
  const objective = useGameStore((s) => s.objective);
  const discoveredEvidence = useGameStore((s) => s.discoveredEvidence);
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const toast = useGameStore((s) => s.toast);
  const journalOpen = useGameStore((s) => s.journalOpen);
  const openDigital = useGameStore((s) => s.openDigital);
  const openJournal = useGameStore((s) => s.openJournal);
  const setMode = useGameStore((s) => s.setMode);

  if (mode !== 'playing' || journalOpen) return null;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Top-Left minimal objective & location */}
      <div className="absolute top-6 left-7 max-w-sm">
        <div className="text-[11px] font-mono-tabular text-[#a49f96] tracking-wide mb-1">
          {LOCATION_NAMES[location]}
        </div>
        <div className="text-sm font-medium text-[#eae6df] leading-snug">
          {objective}
        </div>
      </div>

      {/* Top-Right compact evidence count & quick actions (pointer-events-auto only on buttons) */}
      <div className="absolute top-6 right-7 flex items-center gap-4 text-xs text-[#cdc7bc]">
        <div className="font-mono-tabular text-[#a49f96]">
          Evidence {discoveredEvidence.length}/{EVIDENCE_ITEMS.length}
        </div>
        <button
          onClick={() => openDigital('email')}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 bg-[#0f1116]/88 border border-[#eae6df]/16 rounded-sm hover:border-[#c98a4b]/60 text-[#eae6df] transition-colors cursor-pointer whitespace-nowrap"
          aria-label="Open Laptop or Phone"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#c98a4b]" />
          <span>Device</span>
        </button>
        <button
          onClick={openJournal}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 bg-[#0f1116]/88 border border-[#eae6df]/16 rounded-sm hover:border-[#c98a4b]/60 text-[#eae6df] transition-colors cursor-pointer whitespace-nowrap"
          aria-label="Open Investigation Journal"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#c98a4b]" />
          <span>Journal</span>
        </button>
        <button
          onClick={() => setMode('paused')}
          className="pointer-events-auto p-1.5 bg-[#0f1116]/88 border border-[#eae6df]/16 rounded-sm hover:border-[#eae6df]/40 text-[#eae6df] transition-colors cursor-pointer"
          aria-label="Pause Game"
        >
          <Pause className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Floating diegetic interaction prompt projected onto 3D target */}
      {interactPrompt && interactPrompt.visible && (
        <div
          className="absolute -translate-x-1/2 -translate-y-full transition-opacity duration-150"
          style={{ left: `${interactPrompt.screenX}px`, top: `${interactPrompt.screenY}px` }}
        >
          <div className="flex items-center gap-2.5 px-3 py-1.5 bg-[#0d0e11]/92 border border-[#eae6df]/25 rounded-sm shadow-lg whitespace-nowrap">
            <span className="font-mono-tabular text-[11px] font-semibold text-[#0d0e11] bg-[#c98a4b] px-1.5 py-0.5 rounded-[2px]">
              E
            </span>
            <span className="text-xs font-medium text-[#eae6df]">{interactPrompt.actionVerb}</span>
            <span aria-hidden="true" className="text-[#706b63]">·</span>
            <span className="text-xs text-[#a49f96]">{interactPrompt.label}</span>
          </div>
        </div>
      )}

      {/* Brief notification toast (top center) */}
      {toast && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 max-w-md px-5 py-3 bg-[#12141a]/95 border border-[#eae6df]/20 rounded-sm shadow-xl text-center">
          <div
            className={`text-[11px] font-mono-tabular tracking-wide mb-0.5 ${
              toast.tone === 'warning'
                ? 'text-[#d97b7b]'
                : toast.tone === 'connection'
                ? 'text-[#89b1d4]'
                : 'text-[#d6a265]'
            }`}
          >
            {toast.title}
          </div>
          <div className="text-sm text-[#eae6df]">{toast.subtitle}</div>
        </div>
      )}

      {/* Subtle bottom control bar */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[11px] font-mono-tabular text-[#8f8980] whitespace-nowrap">
        WASD Move · Drag Mouse Look · Shift Sprint · E Interact · Tab Device · J Journal
      </div>
    </div>
  );
};
