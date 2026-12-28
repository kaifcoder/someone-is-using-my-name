import React, { useState } from 'react';
import { X, Link2 } from 'lucide-react';
import { useGameStore } from '../game/store';
import { ASSET_PHOTOS, EVIDENCE_CONNECTIONS, EVIDENCE_ITEMS } from '../game/storyData';
import { EvidenceCategory } from '../game/types';

const CATEGORIES: ('All' | EvidenceCategory)[] = [
  'All',
  'Digital',
  'Document',
  'Physical',
  'Access Log',
  'Surveillance',
  'Photograph',
];

export const JournalModal: React.FC = () => {
  const journalOpen = useGameStore((s) => s.journalOpen);
  const discoveredEvidence = useGameStore((s) => s.discoveredEvidence);
  const discoveredConnections = useGameStore((s) => s.discoveredConnections);
  const anomaly = useGameStore((s) => s.apartmentAnomalyTriggered);
  const closeJournal = useGameStore((s) => s.closeJournal);
  const tryConnectEvidence = useGameStore((s) => s.tryConnectEvidence);

  const [category, setCategory] = useState<'All' | EvidenceCategory>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [connectMode, setConnectMode] = useState(false);
  const [pairPick, setPairPick] = useState<string[]>([]);
  const [connectFeedback, setConnectFeedback] = useState<{
    matched: boolean;
    title?: string;
    message: string;
  } | null>(null);

  if (!journalOpen) return null;

  const collected = EVIDENCE_ITEMS.filter((e) => discoveredEvidence.includes(e.id));
  const filtered = category === 'All' ? collected : collected.filter((e) => e.category === category);
  const activeItem = collected.find((e) => e.id === selectedId) || filtered[0] || null;

  const handleCardClick = (id: string) => {
    if (!connectMode) {
      setSelectedId(id);
      return;
    }
    setConnectFeedback(null);
    if (pairPick.includes(id)) {
      setPairPick(pairPick.filter((p) => p !== id));
      return;
    }
    const next = [...pairPick, id];
    if (next.length === 2) {
      const res = tryConnectEvidence(next[0], next[1]);
      setConnectFeedback(res);
      setPairPick([]);
    } else {
      setPairPick(next);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#06070a]/88 p-5 md:p-10">
      <div className="w-full max-w-5xl h-[84vh] max-h-[760px] flex flex-col bg-[#12141a] border border-[#eae6df]/18 rounded-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eae6df]/10 bg-[#0e1015]">
          <div>
            <h2 className="font-display text-2xl text-[#eae6df] font-medium">Investigation Journal</h2>
            <div className="text-xs font-mono-tabular text-[#8e887f] mt-0.5">
              {collected.length}/{EVIDENCE_ITEMS.length} Evidence · {discoveredConnections.length}/{EVIDENCE_CONNECTIONS.length} Contradictions Connected
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setConnectMode(!connectMode);
                setPairPick([]);
                setConnectFeedback(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                connectMode
                  ? 'bg-[#c98a4b] text-[#0d0e11] border-[#c98a4b]'
                  : 'bg-[#1a1e26] text-[#eae6df] border-[#eae6df]/18 hover:border-[#c98a4b]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>{connectMode ? 'Exit Connect Mode' : 'Connect Evidence'}</span>
            </button>
            <button
              onClick={closeJournal}
              className="p-2 text-[#a49f96] hover:text-[#eae6df] transition-colors cursor-pointer"
              aria-label="Close journal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1 px-6 py-2.5 border-b border-[#eae6df]/8 bg-[#101217] overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                category === cat
                  ? 'bg-[#252a34] text-[#eae6df] font-medium'
                  : 'text-[#8e887f] hover:text-[#eae6df]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Main Content Split */}
        <div className="flex-1 flex min-h-0">
          {/* Evidence List */}
          <div className="w-80 shrink-0 border-r border-[#eae6df]/10 overflow-y-auto thriller-scroll divide-y divide-[#eae6df]/8">
            {connectMode && (
              <div className="px-4 py-3 bg-[#1d1914] text-xs text-[#e0bc90] border-b border-[#c98a4b]/30">
                Select two related pieces of evidence to test for a timeline contradiction ({pairPick.length}/2 selected).
              </div>
            )}
            {filtered.length === 0 ? (
              <div className="p-6 text-xs text-[#8e887f] leading-relaxed">
                No evidence logged in this category yet. Explore your apartment, the office, and the security room to uncover clues.
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected = connectMode
                  ? pairPick.includes(item.id)
                  : activeItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleCardClick(item.id)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#212631]' : 'hover:bg-[#191c24]'
                    }`}
                  >
                    <div className="text-[11px] font-mono-tabular text-[#8e887f] mb-1">
                      {item.category} · {item.timestamp}
                    </div>
                    <div className="text-sm font-medium text-[#eae6df] leading-snug">
                      {item.name}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail & Contradictions Pane */}
          <div className="flex-1 p-7 overflow-y-auto thriller-scroll space-y-7">
            {connectFeedback && (
              <div
                className={`p-4 rounded-sm border ${
                  connectFeedback.matched
                    ? 'bg-[#1a222b] border-[#6d8ca8]/50 text-[#dce8f2]'
                    : 'bg-[#241b1b] border-[#9e4343]/45 text-[#e6c7c7]'
                }`}
              >
                <div className="text-xs font-mono-tabular mb-1">
                  {connectFeedback.matched
                    ? connectFeedback.title || 'Contradiction Uncovered'
                    : 'No Direct Link'}
                </div>
                <p className="text-sm leading-relaxed">{connectFeedback.message}</p>
              </div>
            )}

            {activeItem ? (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] font-mono-tabular text-[#9c968d] mb-1">
                    {activeItem.location} · {activeItem.category}
                  </div>
                  <h3 className="font-display text-2xl text-[#eae6df] font-medium">
                    {activeItem.name}
                  </h3>
                </div>

                {activeItem.image && (
                  <img
                    src={
                      activeItem.id === 'ev_family_photo' && anomaly
                        ? ASSET_PHOTOS.familyAltered
                        : activeItem.image
                    }
                    alt={activeItem.name}
                    referrerPolicy="no-referrer"
                    className="w-full max-w-md max-h-60 object-cover rounded-sm border border-[#eae6df]/14"
                  />
                )}

                <p className="text-[15px] leading-relaxed text-[#d3cdc3] max-w-xl">
                  {activeItem.description}
                </p>

                <div className="pt-4 border-t border-[#eae6df]/10 max-w-xl space-y-2">
                  <div className="text-xs font-medium text-[#c98a4b]">Investigator Note</div>
                  <p className="text-sm text-[#c6c0b6] leading-relaxed">{activeItem.clue}</p>
                </div>

                <div className="text-xs text-[#8f8980]">
                  Related: {activeItem.relatedCharacters.join(' · ')}
                </div>
              </div>
            ) : (
              <div className="text-sm text-[#8e887f]">
                Your journal is empty. Inspect objects and read emails to record clues.
              </div>
            )}

            {/* Connected Contradictions */}
            {discoveredConnections.length > 0 && (
              <div className="pt-6 border-t border-[#eae6df]/10 space-y-4">
                <h4 className="text-xs font-mono-tabular text-[#89b1d4]">
                  Connected Timeline Contradictions
                </h4>
                <div className="space-y-3">
                  {EVIDENCE_CONNECTIONS.filter((c) => discoveredConnections.includes(c.id)).map((c) => (
                    <div
                      key={c.id}
                      className="p-4 bg-[#171c24] border border-[#6d8ca8]/30 rounded-sm space-y-1.5"
                    >
                      <div className="text-xs font-mono-tabular text-[#89b1d4]">{c.deduction}</div>
                      <div className="text-sm font-medium text-[#eae6df]">{c.title}</div>
                      <p className="text-xs leading-relaxed text-[#b9c2cc]">{c.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
