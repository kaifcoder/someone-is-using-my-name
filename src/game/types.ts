export type LocationId = 'apartment' | 'office' | 'security';

export type GameMode =
  | 'title'
  | 'intro'
  | 'playing'
  | 'paused'
  | 'digital'
  | 'inspect'
  | 'dialogue'
  | 'cctv'
  | 'call_vikram'
  | 'ending'
  | 'complete';

export type StoryPhase =
  | 'scene1_email'
  | 'scene2_apartment_clues'
  | 'scene2_call_vikram'
  | 'scene3_office'
  | 'scene4_security'
  | 'scene5_return_home'
  | 'complete';

export type EvidenceCategory =
  | 'Digital'
  | 'Document'
  | 'Physical'
  | 'Access Log'
  | 'Surveillance'
  | 'Photograph';

export interface EvidenceItem {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  location: string;
  timestamp: string;
  relatedCharacters: string[];
  category: EvidenceCategory;
  clue: string;
  image?: string;
}

export interface EvidenceConnection {
  id: string;
  title: string;
  pair: [string, string];
  deduction: string;
  summary: string;
}

export type DigitalTab =
  | 'email'
  | 'calls'
  | 'messages'
  | 'portal'
  | 'documents'
  | 'journal';

export interface EmailItem {
  id: string;
  from: string;
  fromRole: string;
  address: string;
  subject: string;
  date: string;
  body: string[];
  attachment?: {
    label: string;
    docId?: string;
    image?: string;
    caption?: string;
  };
  unlocksEvidenceId?: string;
  phaseRequired?: StoryPhase[];
  isLateArrival?: boolean;
}

export interface CallRecord {
  id: string;
  contact: string;
  role: string;
  number: string;
  type: 'missed' | 'incoming' | 'outgoing';
  time: string;
  duration: string;
  note?: string;
  canCallBack?: boolean;
}

export interface MessageThread {
  id: string;
  contact: string;
  role: string;
  messages: {
    sender: 'them' | 'arin';
    text: string;
    time: string;
  }[];
  unlocksEvidenceId?: string;
}

export interface PortalAccessRow {
  timestamp: string;
  date: string;
  gate: string;
  cardId: string;
  status: 'Verified' | 'Flagged';
  note: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  refNo: string;
  sections: { heading: string; text: string }[];
  signatureNote: string;
  unlocksEvidenceId?: string;
}

export type NPCId = 'vikram' | 'maya' | 'rhea' | 'guard';

export interface DialogueChoice {
  label: string;
  nextNodeId: string;
  requiresEvidence?: string;
  trustDelta?: number;
  unlocksEvidenceId?: string;
  grantsKeycard?: boolean;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  role: string;
  text: string;
  subtext?: string;
  choices: DialogueChoice[];
  endDialogue?: boolean;
}

export interface InspectContent {
  id: string;
  title: string;
  subtitle: string;
  locationLabel: string;
  body: string[];
  detailLines: { label: string; value: string }[];
  image?: string;
  imageAlt?: string;
  unlocksEvidenceId?: string;
  triggersAnomalyNote?: string;
  opensDigitalTab?: DigitalTab;
  opensCCTV?: boolean;
  requiresSecurityPass?: boolean;
  isDoorTo?: LocationId;
  doorLockedHint?: string;
}

export interface GameSettings {
  mouseSensitivity: number;
  masterVolume: number;
  muted: boolean;
  showSubtitles: boolean;
  filmGrain: boolean;
}

export interface SaveData {
  version: number;
  location: LocationId;
  storyPhase: StoryPhase;
  playerPos: [number, number, number];
  playerYaw: number;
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
  savedAt: string;
}

export interface InteractPrompt {
  id: string;
  label: string;
  actionVerb: string;
  screenX: number;
  screenY: number;
  visible: boolean;
  isNpc?: boolean;
}
