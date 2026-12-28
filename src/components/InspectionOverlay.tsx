import React from 'react';
import { X } from 'lucide-react';
import { useGameStore } from '../game/store';
import { ASSET_PHOTOS, INSPECTABLES } from '../game/storyData';

export const InspectionOverlay: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const activeInspectId = useGameStore((s) => s.activeInspectId);
  const anomaly = useGameStore((s) => s.apartmentAnomalyTriggered);
  const closeOverlayToPlay = useGameStore((s) => s.closeOverlayToPlay);

  if (mode !== 'inspect' || !activeInspectId) return null;
  const item = INSPECTABLES[activeInspectId];
  if (!item) return null;

  const isAlteredPhoto = activeInspectId === 'apt_photo' && anomaly;
  const displayImage = isAlteredPhoto ? ASSET_PHOTOS.familyAltered : item.image;
  const displayBody = isAlteredPhoto
    ? [
        'Something is terribly wrong with the photograph on your desk.',
        'Your parents stand silently on the balcony in colder evening light. You are no longer standing beside them — only a blurred silhouette lingers near the edge of the glass.',
      ]
    : item.id === 'apt_clock' && anomaly
    ? [
        'The hands of the clock have stopped cleanly at 18:08 — the exact timestamp listed on the photograph attached to tomorrow’s email.',
      ]
    : item.body;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#08090c]/80 p-6">
      <div className="w-full max-w-2xl bg-[#14161b] border border-[#eae6df]/18 rounded-sm shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between px-7 py-5 border-b border-[#eae6df]/10">
          <div>
            <div className="text-[11px] font-mono-tabular text-[#a49f96] mb-1">
              {item.locationLabel} · {item.subtitle}
            </div>
            <h2 className="font-display text-2xl text-[#eae6df] font-medium">
              {isAlteredPhoto ? 'Altered Family Photograph' : item.title}
            </h2>
          </div>
          <button
            onClick={closeOverlayToPlay}
            className="p-2 text-[#a49f96] hover:text-[#eae6df] transition-colors cursor-pointer"
            aria-label="Close inspection"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-7 space-y-5 max-h-[75vh] overflow-y-auto thriller-scroll">
          {displayImage && (
            <div className="w-full overflow-hidden rounded-sm border border-[#eae6df]/12 bg-[#0d0e11]">
              <img
                src={displayImage}
                alt={item.imageAlt || item.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[340px] object-cover"
              />
            </div>
          )}

          <div className="space-y-3 text-[15px] leading-relaxed text-[#d2ccc2]">
            {displayBody.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {item.detailLines.length > 0 && (
            <div className="pt-4 border-t border-[#eae6df]/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {item.detailLines.map((row) => (
                <div key={row.label} className="text-xs">
                  <div className="text-[#857f76] mb-0.5">{row.label}</div>
                  <div className="font-mono-tabular text-[#eae6df]">
                    {isAlteredPhoto && row.label === 'Observation'
                      ? 'Subject missing from frame'
                      : row.value}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-7 py-4 border-t border-[#eae6df]/10 bg-[#101216]">
          <span className="text-xs text-[#a49f96]">
            {item.unlocksEvidenceId ? 'Saved to Investigation Journal' : 'Observation noted'}
          </span>
          <button
            onClick={closeOverlayToPlay}
            className="px-5 py-2 bg-[#c98a4b] text-[#0d0e11] text-xs font-semibold rounded-sm hover:bg-[#d89a5d] transition-colors cursor-pointer"
          >
            Put Down
          </button>
        </div>
      </div>
    </div>
  );
};
