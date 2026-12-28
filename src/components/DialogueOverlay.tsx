import React from 'react';
import { useGameStore } from '../game/store';
import { NPC_DIALOGUES } from '../game/storyData';

export const DialogueOverlay: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const npcId = useGameStore((s) => s.activeNpcId);
  const nodeId = useGameStore((s) => s.activeDialogueNodeId);
  const discoveredEvidence = useGameStore((s) => s.discoveredEvidence);
  const npcTrust = useGameStore((s) => s.npcTrust);
  const selectDialogueChoice = useGameStore((s) => s.selectDialogueChoice);

  if (mode !== 'dialogue' || !npcId) return null;
  const node = NPC_DIALOGUES[npcId]?.[nodeId];
  if (!node) return null;

  const trust = npcTrust[npcId];
  const stanceLabel = trust >= 2 ? 'Guarded but concerned' : trust <= -1 ? 'Defensive' : 'Composed';

  const visibleChoices = node.choices.filter(
    (c) => !c.requiresEvidence || discoveredEvidence.includes(c.requiresEvidence)
  );

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex flex-col items-center px-6 pb-8 pointer-events-none">
      <div className="w-full max-w-3xl pointer-events-auto bg-[#0f1116]/95 border border-[#eae6df]/18 rounded-sm shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-7 py-3.5 border-b border-[#eae6df]/10">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#eae6df] tracking-wide">{node.speaker}</span>
            <span aria-hidden="true" className="text-[#706b63]">·</span>
            <span className="text-[#a49f96]">{node.role}</span>
          </div>
          <span className="text-[11px] font-mono-tabular text-[#8a847b]">{stanceLabel}</span>
        </div>

        <div className="px-7 py-5 space-y-2.5">
          <p className="text-[16px] leading-relaxed text-[#eae6df] font-normal">
            {node.text}
          </p>
          {node.subtext && (
            <p className="text-xs italic text-[#9b958b]">{node.subtext}</p>
          )}
        </div>

        <div className="px-7 pb-5 flex flex-col gap-2">
          {visibleChoices.map((choice, idx) => (
            <button
              key={idx}
              onClick={() => selectDialogueChoice(choice)}
              className="w-full text-left px-4 py-2.5 bg-[#181b22] border border-[#eae6df]/12 rounded-sm text-sm text-[#ddd7ce] hover:border-[#c98a4b] hover:text-[#eae6df] transition-colors cursor-pointer flex items-center justify-between gap-4"
            >
              <span>{choice.label}</span>
              {choice.requiresEvidence && (
                <span className="text-[11px] font-mono-tabular text-[#c98a4b] whitespace-nowrap shrink-0">
                  Present Evidence
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
