import React, { useEffect, useState } from 'react';
import { Phone, X } from 'lucide-react';
import { useGameStore } from '../game/store';
import { ASSET_PHOTOS, EVIDENCE_CONNECTIONS, EVIDENCE_ITEMS, VIKRAM_CALL_SCRIPT } from '../game/storyData';
import { audioManager } from '../game/audioManager';

/* -------------------------------------------------------------------------- */
/* INTRO SEQUENCE (Scene 1: An Ordinary Evening)                              */
/* -------------------------------------------------------------------------- */
export const IntroSequence: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const setMode = useGameStore((s) => s.setMode);
  const [step, setStep] = useState(0);

  const lines = [
    { speaker: 'October 14 · 21:14', text: 'You get home after an ordinary Tuesday at Veridian Systems.' },
    { speaker: 'Arin', text: 'Keys on the console. Rain clearing off the skyline.' },
    { speaker: 'Laptop Notification', text: '“Your resignation has been successfully processed.”' },
  ];

  useEffect(() => {
    if (mode !== 'intro') return;
    setStep(0);
    const t1 = window.setTimeout(() => setStep(1), 2400);
    const t2 = window.setTimeout(() => {
      audioManager.playEmailChime();
      setStep(2);
    }, 4800);
    const t3 = window.setTimeout(() => setMode('playing'), 8200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [mode, setMode]);

  if (mode !== 'intro') return null;

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between pointer-events-auto">
      {/* Subtle letterbox bars */}
      <div className="h-14 bg-[#06070a]" />
      <div className="mt-auto mb-10 flex flex-col items-center text-center px-6 gap-3">
        <div className="bg-[#0b0d12]/88 border border-[#eae6df]/14 px-8 py-4 rounded-sm max-w-xl">
          <div className="text-[11px] font-mono-tabular text-[#c98a4b] mb-1.5">
            {lines[step].speaker}
          </div>
          <p className="font-display text-xl text-[#eae6df] leading-snug">
            {lines[step].text}
          </p>
        </div>
        <button
          onClick={() => setMode('playing')}
          className="text-xs text-[#9c968d] hover:text-[#eae6df] transition-colors cursor-pointer"
        >
          Skip Intro
        </button>
      </div>
      <div className="h-14 bg-[#06070a]" />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* VIKRAM INTERACTIVE PHONE CALL (Scene 2)                                    */
/* -------------------------------------------------------------------------- */
export const VikramCallOverlay: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const finishVikramCall = useGameStore((s) => s.finishVikramCall);
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    if (mode !== 'call_vikram') return;
    setLineIdx(0);
    const timers = VIKRAM_CALL_SCRIPT.slice(1).map((item, i) =>
      window.setTimeout(() => setLineIdx(i + 1), item.delayMs)
    );
    return () => timers.forEach(clearTimeout);
  }, [mode]);

  if (mode !== 'call_vikram') return null;

  const isDone = lineIdx >= VIKRAM_CALL_SCRIPT.length - 1;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#07080c]/88 p-6">
      <div className="w-full max-w-md bg-[#12151c] border border-[#eae6df]/18 rounded-sm shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#eae6df]/10 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono-tabular text-[#c98a4b]">Active Call</div>
            <div className="font-display text-xl text-[#eae6df] mt-0.5">Vikram Deshmukh</div>
            <div className="text-xs text-[#8f8980]">Engineering Manager · +91 98204 11840</div>
          </div>
          <Phone className="w-5 h-5 text-[#c98a4b]" />
        </div>

        <div className="p-6 space-y-3 min-h-[260px] max-h-[380px] overflow-y-auto thriller-scroll">
          {VIKRAM_CALL_SCRIPT.slice(0, lineIdx + 1).map((line, i) => (
            <div key={i} className={`flex flex-col ${line.speaker === 'Arin' ? 'items-end' : 'items-start'}`}>
              <span className="text-[10px] font-mono-tabular text-[#847e75] mb-1">{line.speaker}</span>
              <div
                className={`px-3.5 py-2.5 text-sm rounded-sm max-w-[88%] leading-relaxed ${
                  line.speaker === 'Arin'
                    ? 'bg-[#283242] text-[#eae6df]'
                    : 'bg-[#1a1e26] text-[#dad4ca] border border-[#eae6df]/10'
                }`}
              >
                {line.text}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-[#eae6df]/10 flex items-center justify-between bg-[#0e1015]">
          <span className="text-xs text-[#8f8980]">
            {isDone ? 'Call ended by Vikram.' : 'Listening…'}
          </span>
          <button
            onClick={finishVikramCall}
            className="px-5 py-2 bg-[#c98a4b] text-[#0d0e11] text-xs font-semibold rounded-sm hover:bg-[#d89a5d] transition-colors cursor-pointer"
          >
            {isDone ? 'Continue Investigation' : 'End Call'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* FINAL REVELATION & ENDING SEQUENCE (Scene 5)                               */
/* -------------------------------------------------------------------------- */
export const EndingSequence: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const completeChapterOne = useGameStore((s) => s.completeChapterOne);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (mode !== 'ending') return;
    setStage(0);
    const t1 = window.setTimeout(() => {
      audioManager.playPhoneRing();
      setStage(1);
    }, 4500);
    const t2 = window.setTimeout(() => {
      audioManager.playEndingSting();
      setStage(2);
    }, 7400);
    const t3 = window.setTimeout(() => completeChapterOne(), 12400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [mode, completeChapterOne]);

  if (mode !== 'ending') return null;

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between bg-[#06070a]/88 p-8">
      <div className="flex items-center justify-end">
        <button
          onClick={completeChapterOne}
          className="text-xs text-[#9c968d] hover:text-[#eae6df] cursor-pointer"
        >
          Skip
        </button>
      </div>

      <div className="max-w-2xl mx-auto text-center space-y-6 my-auto">
        {stage === 0 && (
          <>
            <img
              src={ASSET_PHOTOS.handoverTomorrow}
              alt="Conference room photograph dated tomorrow"
              referrerPolicy="no-referrer"
              className="w-full rounded-sm border border-[#eae6df]/18 shadow-2xl"
            />
            <div className="space-y-1">
              <div className="text-xs font-mono-tabular text-[#d98585]">
                EXIF DATE: OCTOBER 15 · 18:08 (TOMORROW)
              </div>
              <p className="font-display text-2xl text-[#eae6df]">
                “Handover Completed.”
              </p>
            </div>
          </>
        )}

        {stage === 1 && (
          <div className="space-y-4">
            <div className="text-xs font-mono-tabular text-[#c98a4b]">Incoming Call · Unknown Caller</div>
            <div className="font-display text-3xl text-[#eae6df]">Your own number is calling.</div>
          </div>
        )}

        {stage === 2 && (
          <div className="space-y-4 max-w-xl mx-auto">
            <div className="text-xs font-mono-tabular text-[#8f8980]">Unknown Caller</div>
            <p className="font-display text-3xl md:text-4xl text-[#eae6df] leading-snug">
              “Stop looking for me. You have already taken my place.”
            </p>
          </div>
        )}
      </div>

      <div className="h-6" />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* CHAPTER ONE COMPLETE SCREEN                                                */
/* -------------------------------------------------------------------------- */
export const ChapterCompleteModal: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const discoveredEvidence = useGameStore((s) => s.discoveredEvidence);
  const discoveredConnections = useGameStore((s) => s.discoveredConnections);
  const openJournal = useGameStore((s) => s.openJournal);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const setMode = useGameStore((s) => s.setMode);

  if (mode !== 'complete') return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#06070a]/90 p-6">
      <div className="max-w-xl w-full text-center space-y-6 p-10 bg-[#111318] border border-[#eae6df]/14 rounded-sm shadow-2xl">
        <div className="text-xs font-mono-tabular text-[#c98a4b] tracking-widest">
          CHAPTER ONE COMPLETE
        </div>
        <h2 className="font-display text-4xl text-[#eae6df] font-medium leading-tight">
          Someone is already living your life.
        </h2>
        <div className="text-xs font-mono-tabular text-[#9c968d]">
          Evidence Logged {discoveredEvidence.length}/{EVIDENCE_ITEMS.length} · Contradictions Connected {discoveredConnections.length}/{EVIDENCE_CONNECTIONS.length}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            onClick={openJournal}
            className="px-6 py-2.5 bg-[#c98a4b] text-[#0d0e11] text-xs font-semibold rounded-sm hover:bg-[#d89a5d] transition-colors cursor-pointer"
          >
            Review Journal
          </button>
          <button
            onClick={startNewGame}
            className="px-5 py-2.5 bg-[#1b1f27] border border-[#eae6df]/18 text-[#eae6df] text-xs font-medium rounded-sm hover:border-[#eae6df]/45 transition-colors cursor-pointer"
          >
            Restart Chapter
          </button>
          <button
            onClick={() => setMode('title')}
            className="px-5 py-2.5 text-xs text-[#9c968d] hover:text-[#eae6df] transition-colors cursor-pointer"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* PAUSE / SETTINGS / CREDITS MODALS                                          */
/* -------------------------------------------------------------------------- */
export const SystemModals: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const settingsOpen = useGameStore((s) => s.settingsOpen);
  const creditsOpen = useGameStore((s) => s.creditsOpen);
  const settings = useGameStore((s) => s.settings);

  const closeOverlayToPlay = useGameStore((s) => s.closeOverlayToPlay);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const setCreditsOpen = useGameStore((s) => s.setCreditsOpen);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const openJournal = useGameStore((s) => s.openJournal);
  const setMode = useGameStore((s) => s.setMode);

  if (mode === 'paused' && !settingsOpen && !creditsOpen) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#07080b]/82 p-6">
        <div className="w-full max-w-sm bg-[#13161c] border border-[#eae6df]/18 rounded-sm p-8 space-y-5 shadow-2xl">
          <h2 className="font-display text-2xl text-[#eae6df] font-medium">Paused</h2>
          <div className="flex flex-col gap-2.5">
            <button
              onClick={closeOverlayToPlay}
              className="w-full py-2.5 bg-[#c98a4b] text-[#0d0e11] text-sm font-semibold rounded-sm hover:bg-[#d89a5d] cursor-pointer"
            >
              Resume
            </button>
            <button
              onClick={openJournal}
              className="w-full py-2.5 bg-[#1b1f27] border border-[#eae6df]/15 text-[#eae6df] text-sm rounded-sm hover:border-[#eae6df]/40 cursor-pointer"
            >
              Investigation Journal
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="w-full py-2.5 bg-[#1b1f27] border border-[#eae6df]/15 text-[#eae6df] text-sm rounded-sm hover:border-[#eae6df]/40 cursor-pointer"
            >
              Settings
            </button>
            <button
              onClick={() => setMode('title')}
              className="w-full py-2.5 text-sm text-[#9c968d] hover:text-[#eae6df] cursor-pointer"
            >
              Return to Title
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (settingsOpen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080b]/84 p-6">
        <div className="w-full max-w-md bg-[#13161c] border border-[#eae6df]/18 rounded-sm p-7 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#eae6df]/10 pb-3">
            <h2 className="font-display text-xl text-[#eae6df] font-medium">Settings</h2>
            <button
              onClick={() => setSettingsOpen(false)}
              className="p-1 text-[#a49f96] hover:text-[#eae6df] cursor-pointer"
              aria-label="Close settings"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 text-sm">
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs text-[#b5afa5]">
                <span>Master Volume</span>
                <span className="font-mono-tabular">{Math.round(settings.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.masterVolume}
                onChange={(e) => updateSettings({ masterVolume: Number(e.target.value) })}
                className="w-full accent-[#c98a4b]"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs text-[#b5afa5]">
                <span>Camera Sensitivity</span>
                <span className="font-mono-tabular">{settings.mouseSensitivity.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={settings.mouseSensitivity}
                onChange={(e) => updateSettings({ mouseSensitivity: Number(e.target.value) })}
                className="w-full accent-[#c98a4b]"
              />
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-xs text-[#d2ccc2]">Mute Audio</span>
              <input
                type="checkbox"
                checked={settings.muted}
                onChange={(e) => updateSettings({ muted: e.target.checked })}
                className="accent-[#c98a4b]"
              />
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-xs text-[#d2ccc2]">Subtle Film Grain</span>
              <input
                type="checkbox"
                checked={settings.filmGrain}
                onChange={(e) => updateSettings({ filmGrain: e.target.checked })}
                className="accent-[#c98a4b]"
              />
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setSettingsOpen(false)}
              className="px-5 py-2 bg-[#c98a4b] text-[#0d0e11] text-xs font-semibold rounded-sm hover:bg-[#d89a5d] cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (creditsOpen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080b]/84 p-6">
        <div className="w-full max-w-md bg-[#13161c] border border-[#eae6df]/18 rounded-sm p-7 space-y-5 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#eae6df]/10 pb-3">
            <h2 className="font-display text-xl text-[#eae6df] font-medium">Credits</h2>
            <button
              onClick={() => setCreditsOpen(false)}
              className="p-1 text-[#a49f96] hover:text-[#eae6df] cursor-pointer"
              aria-label="Close credits"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 text-sm text-[#c7c1b7]">
            <div>
              <div className="text-xs text-[#8a847b]">Title</div>
              <div className="text-[#eae6df] font-medium">Someone Is Using My Name — Chapter One</div>
            </div>
            <div>
              <div className="text-xs text-[#8a847b]">Direction & Design</div>
              <div>Original interactive psychological thriller built with real-time WebGL and procedural Web Audio.</div>
            </div>
            <div>
              <div className="text-xs text-[#8a847b]">Cast</div>
              <div className="text-xs leading-relaxed">
                Arin Mehra · Vikram Deshmukh · Maya Rao · Rhea Nair · Officer H. Kulkarni
              </div>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setCreditsOpen(false)}
              className="px-5 py-2 bg-[#1c2028] border border-[#eae6df]/18 text-[#eae6df] text-xs rounded-sm hover:border-[#eae6df]/40 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
