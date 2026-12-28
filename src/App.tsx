import { useEffect, useRef, useState } from 'react';
import { ThrillerGameEngine } from './game/gameEngine';
import { useGameStore } from './game/store';
import { TitleScreen } from './components/TitleScreen';
import { GameHUD } from './components/GameHUD';
import { InspectionOverlay } from './components/InspectionOverlay';
import { DialogueOverlay } from './components/DialogueOverlay';
import { DigitalInterface } from './components/DigitalInterface';
import { JournalModal } from './components/JournalModal';
import { CCTVInterface } from './components/CCTVInterface';
import {
  ChapterCompleteModal,
  EndingSequence,
  IntroSequence,
  SystemModals,
  VikramCallOverlay,
} from './components/CinematicOverlays';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const mode = useGameStore((s) => s.mode);
  const fadeAlpha = useGameStore((s) => s.fadeAlpha);
  const filmGrain = useGameStore((s) => s.settings.filmGrain);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    let engine: ThrillerGameEngine | null = null;
    try {
      engine = new ThrillerGameEngine(mount);
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : 'WebGL initialization failed on this browser.'
      );
    }

    return () => {
      engine?.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0d0e11]">
      {/* Isolated WebGL canvas mount — React UI updates never re-render the 3D loop */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Fallback if WebGL is completely unavailable */}
      {webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0e11] p-8 text-center">
          <div className="max-w-md space-y-3">
            <h1 className="font-display text-2xl text-[#eae6df]">Someone Is Using My Name</h1>
            <p className="text-sm text-[#a49f96]">
              Hardware or software 3D graphics could not start in this browser window ({webglError}).
            </p>
          </div>
        </div>
      )}

      {/* Subtle cinematic vignette & optional film grain (non-interactive, no backdrop-filter) */}
      <div className="fixed inset-0 z-[5] cinema-vignette pointer-events-none" />
      {filmGrain && <div className="fixed inset-0 z-[6] film-grain pointer-events-none" />}

      {/* Scene Transition Curtain */}
      <div
        className="fixed inset-0 z-30 bg-[#07080b] pointer-events-none transition-opacity duration-300"
        style={{ opacity: fadeAlpha }}
      />

      {/* Active UI Layers */}
      {mode === 'title' && <TitleScreen />}
      <IntroSequence />
      <GameHUD />
      <InspectionOverlay />
      <DialogueOverlay />
      <DigitalInterface />
      <CCTVInterface />
      <VikramCallOverlay />
      <EndingSequence />
      <ChapterCompleteModal />
      <JournalModal />
      <SystemModals />
    </div>
  );
}
