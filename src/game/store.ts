import { create } from 'zustand';
import {
  DigitalTab,
  GameMode,
  GameSettings,
  InteractPrompt,
  LocationId,
  NPCId,
  SaveData,
  StoryPhase,
} from './types';
import { EVIDENCE_CONNECTIONS, EVIDENCE_ITEMS, INSPECTABLES, PHASE_OBJECTIVES } from './storyData';
import { clearSave, hasSavedGame, loadGame, saveGame } from './saveManager';
import { audioManager } from './audioManager';

interface ToastInfo {
  id: number;
  title: string;
  subtitle: string;
  tone: 'evidence' | 'connection' | 'objective' | 'warning';
}

interface GameStoreState {
  mode: GameMode;
  location: LocationId;
  storyPhase: StoryPhase;
  objective: string;
  discoveredEvidence: string[];
  discoveredConnections: string[];
  readEmails: string[];
  readMessages: string[];
  readDocs: string[];
  talkedNPCs: Record<NPCId, boolean>;
  npcTrust: Record<NPCId, number>;
  hasCalledVikram: boolean;
  hasSecurityPass: boolean;
  hasWatchedCCTV: boolean;
  apartmentAnomalyTriggered: boolean;
  checkedFinalEmail: boolean;
  hasSaveAvailable: boolean;

  // Active UI modals / contexts
  activeDigitalTab: DigitalTab;
  activeInspectId: string | null;
  activeNpcId: NPCId | null;
  activeDialogueNodeId: string;
  journalOpen: boolean;
  settingsOpen: boolean;
  creditsOpen: boolean;
  fadeAlpha: number;
  interactPrompt: InteractPrompt | null;
  toast: ToastInfo | null;
  subtitle: { speaker: string; text: string } | null;

  // Settings
  settings: GameSettings;

  // Teleport / spawn signal read by GameEngine
  pendingLocationTeleport: { location: LocationId; pos: [number, number, number]; yaw: number } | null;
  playerSnapshot: { pos: [number, number, number]; yaw: number };

  // Actions
  startNewGame: () => void;
  continueSavedGame: () => void;
  setMode: (mode: GameMode) => void;
  openDigital: (tab?: DigitalTab) => void;
  closeOverlayToPlay: () => void;
  openJournal: () => void;
  closeJournal: () => void;
  setSettingsOpen: (open: boolean) => void;
  setCreditsOpen: (open: boolean) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  setInteractPrompt: (prompt: InteractPrompt | null) => void;
  setFadeAlpha: (alpha: number) => void;
  setSubtitle: (sub: { speaker: string; text: string } | null) => void;
  showToast: (title: string, subtitle: string, tone?: ToastInfo['tone']) => void;
  clearToast: () => void;

  // World & Story Actions
  setPlayerSnapshot: (pos: [number, number, number], yaw: number) => void;
  clearPendingTeleport: () => void;
  interactWithObject: (id: string) => void;
  travelToLocation: (target: LocationId) => void;
  discoverEvidence: (evidenceId: string) => void;
  tryConnectEvidence: (idA: string, idB: string) => { matched: boolean; message: string; title?: string };
  markEmailRead: (emailId: string) => void;
  markDocRead: (docId: string) => void;
  startVikramCall: () => void;
  finishVikramCall: () => void;
  openNpcDialogue: (npcId: NPCId) => void;
  selectDialogueChoice: (choice: {
    nextNodeId: string;
    trustDelta?: number;
    unlocksEvidenceId?: string;
    grantsKeycard?: boolean;
  }) => void;
  completeCCTVSequence: () => void;
  triggerFinalEmailEnding: () => void;
  completeChapterOne: () => void;
  persistProgress: () => void;
  getTensionLevel: () => number;
}

const DEFAULT_SETTINGS: GameSettings = {
  mouseSensitivity: 1.0,
  masterVolume: 0.72,
  muted: false,
  showSubtitles: true,
  filmGrain: true,
};

const SPAWN_POINTS: Record<LocationId, { pos: [number, number, number]; yaw: number }> = {
  apartment: { pos: [0, 0, 2.2], yaw: Math.PI },
  office: { pos: [-7.2, 0, 4.6], yaw: Math.PI * 0.5 },
  security: { pos: [0, 0, 2.8], yaw: Math.PI },
};

let toastSeq = 1;

export const useGameStore = create<GameStoreState>((set, get) => ({
  mode: 'title',
  location: 'apartment',
  storyPhase: 'scene1_email',
  objective: PHASE_OBJECTIVES.scene1_email,
  discoveredEvidence: [],
  discoveredConnections: [],
  readEmails: [],
  readMessages: [],
  readDocs: [],
  talkedNPCs: { vikram: false, maya: false, rhea: false, guard: false },
  npcTrust: { vikram: 0, maya: 2, rhea: 0, guard: 0 },
  hasCalledVikram: false,
  hasSecurityPass: false,
  hasWatchedCCTV: false,
  apartmentAnomalyTriggered: false,
  checkedFinalEmail: false,
  hasSaveAvailable: hasSavedGame(),

  activeDigitalTab: 'email',
  activeInspectId: null,
  activeNpcId: null,
  activeDialogueNodeId: 'start',
  journalOpen: false,
  settingsOpen: false,
  creditsOpen: false,
  fadeAlpha: 0,
  interactPrompt: null,
  toast: null,
  subtitle: null,

  settings: DEFAULT_SETTINGS,
  pendingLocationTeleport: null,
  playerSnapshot: { pos: [0, 0, 2.2], yaw: Math.PI },

  startNewGame: () => {
    audioManager.unlock();
    audioManager.playUiClick();
    clearSave();
    set({
      mode: 'intro',
      location: 'apartment',
      storyPhase: 'scene1_email',
      objective: PHASE_OBJECTIVES.scene1_email,
      discoveredEvidence: [],
      discoveredConnections: [],
      readEmails: [],
      readMessages: [],
      readDocs: [],
      talkedNPCs: { vikram: false, maya: false, rhea: false, guard: false },
      npcTrust: { vikram: 0, maya: 2, rhea: 0, guard: 0 },
      hasCalledVikram: false,
      hasSecurityPass: false,
      hasWatchedCCTV: false,
      apartmentAnomalyTriggered: false,
      checkedFinalEmail: false,
      hasSaveAvailable: false,
      activeDigitalTab: 'email',
      activeInspectId: null,
      activeNpcId: null,
      activeDialogueNodeId: 'start',
      journalOpen: false,
      settingsOpen: false,
      creditsOpen: false,
      fadeAlpha: 0,
      toast: null,
      subtitle: null,
      pendingLocationTeleport: { location: 'apartment', ...SPAWN_POINTS.apartment },
    });
    audioManager.setLocationAmbience('apartment', 0.08);
  },

  continueSavedGame: () => {
    audioManager.unlock();
    audioManager.playUiClick();
    const saved = loadGame();
    if (!saved) {
      get().startNewGame();
      return;
    }
    set({
      mode: saved.storyPhase === 'complete' ? 'complete' : 'playing',
      location: saved.location,
      storyPhase: saved.storyPhase,
      objective: PHASE_OBJECTIVES[saved.storyPhase],
      discoveredEvidence: saved.discoveredEvidence,
      discoveredConnections: saved.discoveredConnections,
      readEmails: saved.readEmails,
      readMessages: saved.readMessages,
      readDocs: saved.readDocs,
      talkedNPCs: saved.talkedNPCs,
      npcTrust: saved.npcTrust,
      hasCalledVikram: saved.hasCalledVikram,
      hasSecurityPass: saved.hasSecurityPass,
      hasWatchedCCTV: saved.hasWatchedCCTV,
      apartmentAnomalyTriggered: saved.apartmentAnomalyTriggered,
      checkedFinalEmail: saved.checkedFinalEmail,
      activeInspectId: null,
      activeNpcId: null,
      journalOpen: false,
      settingsOpen: false,
      creditsOpen: false,
      pendingLocationTeleport: {
        location: saved.location,
        pos: saved.playerPos,
        yaw: saved.playerYaw,
      },
    });
    audioManager.setLocationAmbience(saved.location, get().getTensionLevel());
  },

  setMode: (mode) => set({ mode }),

  openDigital: (tab = 'email') => {
    audioManager.unlock();
    audioManager.playUiClick();
    set({ mode: 'digital', activeDigitalTab: tab, journalOpen: false, interactPrompt: null });
  },

  closeOverlayToPlay: () => {
    const state = get();
    if (state.mode === 'title' || state.mode === 'intro' || state.mode === 'ending' || state.mode === 'complete') {
      return;
    }
    audioManager.playUiClick();
    set({
      mode: 'playing',
      activeInspectId: null,
      activeNpcId: null,
      journalOpen: false,
      settingsOpen: false,
      creditsOpen: false,
    });
  },

  openJournal: () => {
    audioManager.unlock();
    audioManager.playUiClick();
    set({ journalOpen: true });
  },

  closeJournal: () => {
    audioManager.playUiClick();
    set({ journalOpen: false });
  },

  setSettingsOpen: (open) => {
    audioManager.playUiClick();
    set({ settingsOpen: open });
  },

  setCreditsOpen: (open) => {
    audioManager.playUiClick();
    set({ creditsOpen: open });
  },

  updateSettings: (partial) => {
    const next = { ...get().settings, ...partial };
    audioManager.setMuted(next.muted);
    audioManager.setVolume(next.masterVolume);
    set({ settings: next });
  },

  setInteractPrompt: (prompt) => set({ interactPrompt: prompt }),
  setFadeAlpha: (alpha) => set({ fadeAlpha: alpha }),
  setSubtitle: (sub) => set({ subtitle: sub }),

  showToast: (title, subtitle, tone = 'evidence') => {
    const id = ++toastSeq;
    set({ toast: { id, title, subtitle, tone } });
    window.setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, 4200);
  },

  clearToast: () => set({ toast: null }),

  setPlayerSnapshot: (pos, yaw) => set({ playerSnapshot: { pos, yaw } }),
  clearPendingTeleport: () => set({ pendingLocationTeleport: null }),

  getTensionLevel: () => {
    const s = get();
    if (s.storyPhase === 'scene5_return_home' || s.storyPhase === 'complete') return 0.9;
    if (s.hasWatchedCCTV) return 0.72;
    if (s.location === 'security') return 0.52;
    if (s.hasCalledVikram) return 0.34;
    if (s.storyPhase === 'scene2_apartment_clues') return 0.16;
    return 0.05;
  },

  discoverEvidence: (evidenceId) => {
    const state = get();
    if (state.discoveredEvidence.includes(evidenceId)) return;
    const item = EVIDENCE_ITEMS.find((e) => e.id === evidenceId);
    if (!item) return;
    const next = [...state.discoveredEvidence, evidenceId];
    set({ discoveredEvidence: next });
    audioManager.playEvidenceLogged();
    get().showToast(`Evidence Logged · ${item.shortLabel}`, item.name, 'evidence');
    get().persistProgress();
  },

  tryConnectEvidence: (idA, idB) => {
    const state = get();
    const match = EVIDENCE_CONNECTIONS.find(
      (c) => (c.pair[0] === idA && c.pair[1] === idB) || (c.pair[0] === idB && c.pair[1] === idA)
    );
    if (!match) {
      return {
        matched: false,
        message: 'Those two items do not reveal a direct timeline contradiction yet. Try pairing related records.',
      };
    }
    if (!state.discoveredConnections.includes(match.id)) {
      set({ discoveredConnections: [...state.discoveredConnections, match.id] });
      audioManager.playConnectionReveal();
      get().showToast(match.deduction, match.title, 'connection');
      get().persistProgress();
    }
    return {
      matched: true,
      title: match.title,
      message: match.summary,
    };
  },

  markEmailRead: (emailId) => {
    const state = get();
    const nextRead = state.readEmails.includes(emailId) ? state.readEmails : [...state.readEmails, emailId];
    set({ readEmails: nextRead });

    if (emailId === 'mail_hr_resign') {
      get().discoverEvidence('ev_resignation_email');
      if (state.storyPhase === 'scene1_email') {
        set({
          storyPhase: 'scene2_apartment_clues',
          objective: PHASE_OBJECTIVES.scene2_apartment_clues,
        });
        get().showToast('Objective Updated', 'Inspect apartment clues, then call Vikram.', 'objective');
        audioManager.setTension(0.18);
      }
    }

    if (emailId === 'mail_final_handover' && state.storyPhase === 'scene5_return_home') {
      get().discoverEvidence('ev_tomorrow_photo');
      set({ checkedFinalEmail: true });
      get().triggerFinalEmailEnding();
    }

    get().persistProgress();
  },

  markDocRead: (docId) => {
    const state = get();
    const nextDocs = state.readDocs.includes(docId) ? state.readDocs : [...state.readDocs, docId];
    set({ readDocs: nextDocs });
    if (docId === 'doc_resignation_confirm') get().discoverEvidence('ev_confirmation_doc');
    if (docId === 'doc_handover_draft') get().discoverEvidence('ev_workstation_notes');
    if (docId === 'doc_security_incident') get().discoverEvidence('ev_access_logs');
    get().persistProgress();
  },

  startVikramCall: () => {
    audioManager.unlock();
    audioManager.playPhoneRing();
    set({ mode: 'call_vikram', activeDigitalTab: 'calls', interactPrompt: null });
  },

  finishVikramCall: () => {
    const state = get();
    get().discoverEvidence('ev_vikram_call');
    const nextPhase: StoryPhase =
      state.storyPhase === 'scene1_email' ||
      state.storyPhase === 'scene2_apartment_clues' ||
      state.storyPhase === 'scene2_call_vikram'
        ? 'scene3_office'
        : state.storyPhase;
    set({
      hasCalledVikram: true,
      mode: 'playing',
      storyPhase: nextPhase,
      objective: PHASE_OBJECTIVES[nextPhase],
    });
    audioManager.setTension(0.32);
    get().showToast('Objective Updated', 'Take the apartment door to Veridian Office.', 'objective');
    get().persistProgress();
  },

  interactWithObject: (id) => {
    audioManager.unlock();
    // NPC check
    if (id === 'npc_vikram' || id === 'npc_maya' || id === 'npc_rhea' || id === 'npc_guard') {
      const npcId = id.replace('npc_', '') as NPCId;
      get().openNpcDialogue(npcId);
      return;
    }

    const def = INSPECTABLES[id];
    if (!def) return;

    // Handle apartment anomalies in Scene 5
    const state = get();
    if (id === 'apt_laptop' && state.storyPhase === 'scene5_return_home') {
      audioManager.playEmailChime();
      get().openDigital('email');
      return;
    }

    if (def.isDoorTo) {
      if (def.isDoorTo === 'office' && state.location === 'apartment' && !state.hasCalledVikram) {
        audioManager.playUiClick();
        get().showToast('Before You Leave', def.doorLockedHint || 'Call Vikram first.', 'warning');
        return;
      }
      if (def.requiresSecurityPass && !state.hasSecurityPass) {
        audioManager.playUiClick();
        get().showToast('Access Restricted', def.doorLockedHint || 'Speak with the Security Guard.', 'warning');
        return;
      }
      get().travelToLocation(def.isDoorTo);
      return;
    }

    if (def.opensCCTV) {
      audioManager.playCctvSwitch();
      set({ mode: 'cctv', interactPrompt: null });
      return;
    }

    if (def.opensDigitalTab) {
      if (def.unlocksEvidenceId) get().discoverEvidence(def.unlocksEvidenceId);
      get().openDigital(def.opensDigitalTab);
      return;
    }

    audioManager.playUiClick();
    if (def.unlocksEvidenceId) {
      get().discoverEvidence(def.unlocksEvidenceId);
    }
    set({
      mode: 'inspect',
      activeInspectId: id,
      interactPrompt: null,
    });
  },

  travelToLocation: (target) => {
    audioManager.unlock();
    audioManager.playElevatorChime();
    const state = get();
    const enteringAnomalyApartment = target === 'apartment' && state.hasWatchedCCTV;
    const nextPhase: StoryPhase = enteringAnomalyApartment
      ? 'scene5_return_home'
      : target === 'security' && state.storyPhase === 'scene3_office'
      ? 'scene4_security'
      : state.storyPhase;

    set({ fadeAlpha: 1, interactPrompt: null });
    window.setTimeout(() => {
      set({
        location: target,
        storyPhase: nextPhase,
        objective: PHASE_OBJECTIVES[nextPhase],
        apartmentAnomalyTriggered: enteringAnomalyApartment || state.apartmentAnomalyTriggered,
        pendingLocationTeleport: { location: target, ...SPAWN_POINTS[target] },
      });
      audioManager.setLocationAmbience(target, get().getTensionLevel());
      if (enteringAnomalyApartment) {
        window.setTimeout(() => audioManager.playEmailChime(), 1100);
        get().showToast('New Email Received', 'Subject: “Handover Completed” — check your laptop.', 'warning');
      } else if (target === 'office' && !state.talkedNPCs.maya) {
        get().showToast('Veridian Systems · Floor 4', 'Speak with Maya, Rhea, Vikram, and Officer Kulkarni.', 'objective');
      } else if (target === 'security') {
        get().showToast('Building Security Room', 'Inspect CCTV Console 02 and the security log binder.', 'objective');
      }
      get().persistProgress();
      window.setTimeout(() => set({ fadeAlpha: 0 }), 350);
    }, 380);
  },

  openNpcDialogue: (npcId) => {
    audioManager.playUiClick();
    set({
      mode: 'dialogue',
      activeNpcId: npcId,
      activeDialogueNodeId: 'start',
      interactPrompt: null,
      talkedNPCs: { ...get().talkedNPCs, [npcId]: true },
    });
    get().persistProgress();
  },

  selectDialogueChoice: ({ nextNodeId, trustDelta, unlocksEvidenceId, grantsKeycard }) => {
    const state = get();
    const npcId = state.activeNpcId;
    if (!npcId) return;
    audioManager.playUiClick();

    if (typeof trustDelta === 'number') {
      set({ npcTrust: { ...state.npcTrust, [npcId]: state.npcTrust[npcId] + trustDelta } });
    }
    if (unlocksEvidenceId) {
      get().discoverEvidence(unlocksEvidenceId);
    }
    if (grantsKeycard && !state.hasSecurityPass) {
      set({
        hasSecurityPass: true,
        storyPhase: state.storyPhase === 'scene3_office' ? 'scene4_security' : state.storyPhase,
        objective: PHASE_OBJECTIVES.scene4_security,
      });
      get().showToast('Access Granted', 'Security Room door unlocked (rear corridor).', 'objective');
    }

    if (nextNodeId === 'end') {
      set({ mode: 'playing', activeNpcId: null, activeDialogueNodeId: 'start' });
    } else {
      set({ activeDialogueNodeId: nextNodeId });
    }
    get().persistProgress();
  },

  completeCCTVSequence: () => {
    const state = get();
    get().discoverEvidence('ev_cctv_footage');
    set({
      hasWatchedCCTV: true,
      mode: 'playing',
      storyPhase: 'scene5_return_home',
      objective: PHASE_OBJECTIVES.scene5_return_home,
      apartmentAnomalyTriggered: true,
    });
    audioManager.setTension(0.75);
    get().showToast(
      'Impossible Contradiction',
      'Return to the office elevator and head back to your apartment.',
      'warning'
    );
    get().persistProgress();
  },

  triggerFinalEmailEnding: () => {
    audioManager.setTension(0.95);
    audioManager.playEndingSting();
    set({ mode: 'ending' });
  },

  completeChapterOne: () => {
    set({
      mode: 'complete',
      storyPhase: 'complete',
      objective: PHASE_OBJECTIVES.complete,
    });
    get().persistProgress();
  },

  persistProgress: () => {
    const s = get();
    const data: SaveData = {
      version: 1,
      location: s.location,
      storyPhase: s.storyPhase,
      playerPos: s.playerSnapshot.pos,
      playerYaw: s.playerSnapshot.yaw,
      discoveredEvidence: s.discoveredEvidence,
      discoveredConnections: s.discoveredConnections,
      readEmails: s.readEmails,
      readMessages: s.readMessages,
      readDocs: s.readDocs,
      talkedNPCs: s.talkedNPCs,
      npcTrust: s.npcTrust,
      hasCalledVikram: s.hasCalledVikram,
      hasSecurityPass: s.hasSecurityPass,
      hasWatchedCCTV: s.hasWatchedCCTV,
      apartmentAnomalyTriggered: s.apartmentAnomalyTriggered,
      checkedFinalEmail: s.checkedFinalEmail,
      savedAt: new Date().toISOString(),
    };
    saveGame(data);
    set({ hasSaveAvailable: true });
  },
}));
