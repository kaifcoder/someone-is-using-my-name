import {
  CallRecord,
  DialogueNode,
  DocumentItem,
  EmailItem,
  EvidenceConnection,
  EvidenceItem,
  InspectContent,
  MessageThread,
  NPCId,
  PortalAccessRow,
  StoryPhase,
} from './types';

export const ASSET_PHOTOS = {
  familyOriginal: '/src/assets/images/family_photo_original_1798464980011.jpg',
  familyAltered: '/src/assets/images/family_photo_altered_1798464979143.jpg',
  handoverTomorrow: '/src/assets/images/handover_photo_tomorrow_1798464979486.jpg',
} as const;

export const EVIDENCE_ITEMS: EvidenceItem[] = [
  {
    id: 'ev_resignation_email',
    name: 'Automated HR Resignation Email',
    shortLabel: 'HR Email',
    description:
      'An automated notice from Veridian Systems HR confirming Arin Mehra’s voluntary resignation was received, approved, and processed effective immediately.',
    location: 'Apartment · Laptop',
    timestamp: 'Oct 14 · 21:14',
    relatedCharacters: ['Rhea Nair', 'Vikram Deshmukh'],
    category: 'Digital',
    clue: 'References a signed resignation letter submitted via the internal portal at 16:42 — when Arin recalls working on API latency fixes.',
  },
  {
    id: 'ev_confirmation_doc',
    name: 'Resignation Confirmation Record',
    shortLabel: 'Confirmation Doc',
    description:
      'Internal document REF-HR-4089 acknowledging receipt of Arin Mehra’s resignation, including a brief exit checklist and digital authorization stamp.',
    location: 'Apartment · Employee Portal',
    timestamp: 'Oct 14 · 21:19',
    relatedCharacters: ['Rhea Nair', 'Vikram Deshmukh'],
    category: 'Document',
    clue: 'The phrasing in the optional reason box sounds strangely formal — “Priorities have aligned elsewhere.” Not a phrase Arin uses.',
  },
  {
    id: 'ev_calendar_entry',
    name: 'Unfamiliar Calendar Entry',
    shortLabel: 'Wall Calendar',
    description:
      'A handwritten appointment on Arin’s apartment calendar for October 13: “Final Sync — B4 Conf Room · 17:30 · Bring badge.”',
    location: 'Apartment · Study Wall',
    timestamp: 'Oct 14 · 21:24',
    relatedCharacters: ['Vikram Deshmukh', 'Maya Rao'],
    category: 'Physical',
    clue: 'The handwriting slants slightly right, almost identical to Arin’s — but he always prints capital letters.',
  },
  {
    id: 'ev_family_photo',
    name: 'Balcony Family Photograph',
    shortLabel: 'Family Photo',
    description:
      'A framed photograph of Arin smiling with his parents on their sunlit balcony. Later in the evening, something about the print feels impossibly altered.',
    location: 'Apartment · Study Desk',
    timestamp: 'Oct 14 · 21:27',
    relatedCharacters: ['Arin Mehra'],
    category: 'Photograph',
    clue: 'Arin remembers taking this photo two winters ago. Why does the frame now sit two inches off its dust ring?',
    image: ASSET_PHOTOS.familyOriginal,
  },
  {
    id: 'ev_vikram_call',
    name: 'Vikram’s Phone Confirmation',
    shortLabel: 'Vikram Call',
    description:
      'During an urgent evening call, Vikram calmly insisted they discussed Arin’s resignation yesterday in person — then abruptly ended the line when pressed.',
    location: 'Apartment · Smartphone',
    timestamp: 'Oct 14 · 21:35',
    relatedCharacters: ['Vikram Deshmukh'],
    category: 'Digital',
    clue: 'Vikram didn’t sound angry. He sounded tired — as if repeating a conversation he genuinely believed already happened.',
  },
  {
    id: 'ev_maya_coffee',
    name: 'Maya’s Farewell Testimony',
    shortLabel: 'Maya Statement',
    description:
      'Maya claims she had coffee with Arin yesterday afternoon and even attended a small team send-off near the conference room.',
    location: 'Office · Open Workstation Bay',
    timestamp: 'Oct 14 · 22:18',
    relatedCharacters: ['Maya Rao'],
    category: 'Document',
    clue: 'She mentioned Arin wore the same charcoal overshirt and ordered black coffee with two sugars — which he stopped drinking last year.',
  },
  {
    id: 'ev_workstation_notes',
    name: 'Unknown Handover Draft',
    shortLabel: 'Handover Draft',
    description:
      'A saved document on Arin’s corporate workstation detailing deployment keys, architecture owners, and a personal closing note signed “A.M.”',
    location: 'Office · Arin’s Desk',
    timestamp: 'Oct 14 · 22:26',
    relatedCharacters: ['Vikram Deshmukh', 'Maya Rao'],
    category: 'Digital',
    clue: 'The document references three microservices renamed yesterday — written using Arin’s exact keyboard shortcuts and formatting habits.',
  },
  {
    id: 'ev_access_logs',
    name: 'Anomalous Access Card Log',
    shortLabel: 'Access Logs',
    description:
      'Building turnstile records for Employee Badge #VS-20419 showing late-night entries on October 12 and October 13 when Arin remembers being asleep at home.',
    location: 'Office Portal · Security Terminal',
    timestamp: 'Oct 14 · 22:40',
    relatedCharacters: ['Security Guard', 'Arin Mehra'],
    category: 'Access Log',
    clue: 'Swipe #4 occurred at 23:14:08 on Oct 13. Arin’s apartment Wi-Fi router shows his phone active at home at the exact same minute.',
  },
  {
    id: 'ev_cctv_footage',
    name: 'Corridor CCTV Recording',
    shortLabel: 'CCTV Clip',
    description:
      'Grainy security footage from 4F Corridor and Workstation Bay showing a man matching Arin’s height, posture, and charcoal overshirt entering with badge #VS-20419.',
    location: 'Security Room · Console 02',
    timestamp: 'Oct 14 · 22:55',
    relatedCharacters: ['Security Guard', 'Arin Mehra'],
    category: 'Surveillance',
    clue: 'At 23:16:40, the figure pauses directly beneath Camera 02 and looks straight up — as if he knew the recording was waiting.',
  },
  {
    id: 'ev_tomorrow_photo',
    name: 'Conference Room Photograph',
    shortLabel: 'Tomorrow’s Photo',
    description:
      'An email attachment titled “Handover Completed” showing Arin sitting calmly across from Vikram and Maya in the glass conference room. The EXIF date reads October 15.',
    location: 'Apartment · Late Email',
    timestamp: 'Oct 15 · 18:10 (Future)',
    relatedCharacters: ['Vikram Deshmukh', 'Maya Rao', 'Arin Mehra'],
    category: 'Photograph',
    clue: 'The photograph is timestamped tomorrow evening. Everyone in the room looks relaxed — including you.',
    image: ASSET_PHOTOS.handoverTomorrow,
  },
];

export const EVIDENCE_CONNECTIONS: EvidenceConnection[] = [
  {
    id: 'conn_resignation_timeline',
    title: 'The Approved Departure',
    pair: ['ev_resignation_email', 'ev_vikram_call'],
    deduction: 'Contradiction #1 · Disputed Conversation',
    summary:
      'HR processed the resignation at 16:42 based on Vikram’s sign-off, and Vikram insists the conversation happened yesterday. Either the entire management chain fabricated the meeting — or you have no memory of agreeing to leave.',
  },
  {
    id: 'conn_biometric_impossibility',
    title: 'Two Places at 23:14',
    pair: ['ev_access_logs', 'ev_cctv_footage'],
    deduction: 'Contradiction #2 · Impossible Presence',
    summary:
      'Your physical badge opened the lobby turnstile at 23:14:08, and CCTV captured someone identical to you walking straight to your workstation. It wasn’t a clerical error — someone wearing your face unlocked your desk.',
  },
  {
    id: 'conn_handover_pattern',
    title: 'Unremembered Habits',
    pair: ['ev_calendar_entry', 'ev_workstation_notes'],
    deduction: 'Contradiction #3 · Borrowed Identity',
    summary:
      'The handwriting on your apartment calendar matches your own slant, and the office handover draft uses your exact formatting shortcuts. An impostor could steal a card — not four years of unconscious muscle memory.',
  },
];

export const EMAILS: EmailItem[] = [
  {
    id: 'mail_hr_resign',
    from: 'Veridian HR Portal',
    fromRole: 'Automated System',
    address: 'noreply-hr@veridiansystems.internal',
    subject: 'Your resignation has been successfully processed',
    date: 'Oct 14 · 21:14',
    body: [
      'Dear Arin Mehra (EMP-VS-20419),',
      'This is an automated confirmation that your voluntary resignation request submitted on October 14 at 16:42 has been reviewed and approved by your reporting manager, Vikram Deshmukh.',
      'Your final working day has been recorded as October 15, following completion of your departmental handover.',
      'Reference Number: REF-HR-4089.',
      'If you did not submit this request, please contact Human Resources immediately. Note that portal overrides require verified in-person approval.',
    ],
    attachment: {
      label: 'Resignation_Confirmation_4089.pdf',
      docId: 'doc_resignation_confirm',
    },
    unlocksEvidenceId: 'ev_resignation_email',
  },
  {
    id: 'mail_maya_coffee',
    from: 'Maya Rao',
    fromRole: 'Senior Systems Engineer',
    address: 'maya.rao@veridiansystems.internal',
    subject: 'Re: Still feels weird saying bye',
    date: 'Oct 14 · 19:02',
    body: [
      'Hey,',
      'Forgot to give you the spare notebook charger yesterday after coffee. Leaving it in the left drawer of your pod.',
      'Still can’t believe you’re actually walking away right before the Q4 migration. Call me tomorrow before your last sync with Vikram?',
      '— Maya',
    ],
  },
  {
    id: 'mail_vikram_handover',
    from: 'Vikram Deshmukh',
    fromRole: 'Engineering Manager',
    address: 'vikram.d@veridiansystems.internal',
    subject: 'Handover deck acknowledged',
    date: 'Oct 13 · 18:45',
    body: [
      'Arin,',
      'Thanks for keeping yesterday’s transition meeting concise. I’ve uploaded your notes to the shared folder and looped in Rhea to close out access by tomorrow evening.',
      'We’ll do one final sign-off tomorrow at twilight in B4. No surprises.',
      'Regards,',
      'Vikram',
    ],
  },
  {
    id: 'mail_final_handover',
    from: 'Unknown Sender',
    fromRole: 'Internal Relay',
    address: 'archive-sync@veridiansystems.internal',
    subject: 'Handover Completed',
    date: 'Oct 15 · 18:10',
    isLateArrival: true,
    phaseRequired: ['scene5_return_home', 'complete'],
    body: [
      'Everything is in order.',
      'Your credentials, documentation, and seat have been transitioned smoothly.',
      'You shouldn’t have stayed up looking at old recordings. Some transitions are easier when you don’t remember deciding to leave.',
      'Attached: B4_Conference_Signoff.jpg',
    ],
    attachment: {
      label: 'B4_Conference_Signoff.jpg',
      image: ASSET_PHOTOS.handoverTomorrow,
      caption: 'EXIF Timestamp: October 15 · 18:08 — B4 Glass Conference Room',
    },
    unlocksEvidenceId: 'ev_tomorrow_photo',
  },
];

export const CALL_RECORDS: CallRecord[] = [
  {
    id: 'call_vikram_missed',
    contact: 'Vikram Deshmukh',
    role: 'Engineering Manager',
    number: '+91 98204 11840',
    type: 'missed',
    time: 'Oct 14 · 20:51',
    duration: '00:00',
    note: 'Missed call while in transit from office.',
    canCallBack: true,
  },
  {
    id: 'call_maya_out',
    contact: 'Maya Rao',
    role: 'Colleague',
    number: '+91 98201 77412',
    type: 'incoming',
    time: 'Oct 13 · 16:12',
    duration: '02:18',
    note: 'You do not remember answering this call.',
  },
  {
    id: 'call_security_out',
    contact: 'Veridian Security Desk',
    role: 'Night Duty',
    number: '022-4091-8800',
    type: 'outgoing',
    time: 'Oct 12 · 23:02',
    duration: '00:44',
    note: 'Call placed from your number — but your history shows no audio note.',
  },
];

export const MESSAGE_THREADS: MessageThread[] = [
  {
    id: 'msg_maya',
    contact: 'Maya Rao',
    role: 'Colleague · Product Core',
    messages: [
      { sender: 'them', text: 'You looked exhausted yesterday at the café.', time: '14:22' },
      { sender: 'arin', text: 'Just trying to wrap everything cleanly before Friday.', time: '14:29' },
      { sender: 'them', text: 'Take care of yourself, Arin. Really.', time: '14:31' },
      { sender: 'them', text: 'Wait — why didn’t you tell me you already told Vikram?', time: '18:04' },
    ],
  },
  {
    id: 'msg_unknown',
    contact: 'Unknown Number',
    role: 'Not in Contacts',
    messages: [
      { sender: 'them', text: 'Don’t leave your badge on the desk tonight.', time: 'Oct 13 · 22:48' },
    ],
  },
  {
    id: 'msg_building',
    contact: 'Oakridge Residency',
    role: 'Gate Intercom',
    messages: [
      { sender: 'them', text: 'Automated notice: Resident entry logged at 20:42.', time: 'Oct 14 · 20:42' },
      { sender: 'them', text: 'Reminder: Lobby intercom noted an outgoing taxi pickup at 23:05 on Oct 13.', time: 'Oct 14 · 09:10' },
    ],
  },
];

export const PORTAL_ACCESS_LOGS: PortalAccessRow[] = [
  {
    timestamp: '20:42:11',
    date: 'Oct 14',
    gate: 'Home · Oakridge Gate',
    cardId: 'RES-8812',
    status: 'Verified',
    note: 'Normal evening arrival',
  },
  {
    timestamp: '16:42:05',
    date: 'Oct 14',
    gate: '4F Internal Portal · Resign API',
    cardId: 'VS-20419',
    status: 'Flagged',
    note: 'Resignation submitted from Desk 4B-12',
  },
  {
    timestamp: '23:14:08',
    date: 'Oct 13',
    gate: 'Lobby Turnstile B',
    cardId: 'VS-20419',
    status: 'Flagged',
    note: 'After-hours entry · Unscheduled',
  },
  {
    timestamp: '23:16:40',
    date: 'Oct 13',
    gate: '4F Engineering Corridor',
    cardId: 'VS-20419',
    status: 'Flagged',
    note: 'Badge tapped twice · Camera 02 active',
  },
  {
    timestamp: '01:08:22',
    date: 'Oct 13',
    gate: 'Lobby Turnstile A (Exit)',
    cardId: 'VS-20419',
    status: 'Verified',
    note: 'Solo exit logged',
  },
  {
    timestamp: '23:09:44',
    date: 'Oct 12',
    gate: 'Lobby Turnstile B',
    cardId: 'VS-20419',
    status: 'Flagged',
    note: 'After-hours entry · Prior night',
  },
];

export const DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc_resignation_confirm',
    title: 'Resignation Confirmation',
    subtitle: 'Human Resources Department · Veridian Systems',
    date: 'October 14',
    refNo: 'REF-HR-4089',
    sections: [
      {
        heading: 'Employee Details',
        text: 'Name: Arin Mehra · Employee ID: VS-20419 · Role: Software Engineer II, Distributed Systems.',
      },
      {
        heading: 'Submission Record',
        text: 'Portal submission timestamp: October 14, 16:42 IST. Workstation IP: 10.24.18.42 (Assigned Pod 4B-12). Approval recorded by Vikram Deshmukh following verbal confirmation.',
      },
      {
        heading: 'Reason Provided',
        text: '“Priorities have aligned elsewhere. Handover materials are finalized and ready for review.”',
      },
    ],
    signatureNote: 'Authorized electronically via Badge Certificate #VS-20419-B.',
    unlocksEvidenceId: 'ev_confirmation_doc',
  },
  {
    id: 'doc_handover_draft',
    title: 'Q4 Systems Handover Notes',
    subtitle: 'Workstation Draft · Pod 4B-12',
    date: 'October 13 · Last Edited 23:41',
    refNo: 'DRAFT-AM-14',
    sections: [
      {
        heading: 'Service Ownership Transfer',
        text: 'Telemetry ingestion routes reassigned to Maya Rao. Legacy token rotation scheduled for October 16. Do not revoke archive-sync service account.',
      },
      {
        heading: 'Personal Note',
        text: '“I didn’t want this to feel abrupt. When the conversation finishes tomorrow, leave the desk clean.” — A.M.',
      },
    ],
    signatureNote: 'Keystroke cadence matches employee profile (96.2% similarity).',
    unlocksEvidenceId: 'ev_workstation_notes',
  },
  {
    id: 'doc_security_incident',
    title: 'Building Incident Report #192',
    subtitle: 'Night Security Operations',
    date: 'October 13',
    refNo: 'SEC-INC-192',
    sections: [
      {
        heading: 'Observation',
        text: 'Employee VS-20419 entered floor 4 outside standard hours (23:14). Subject did not respond when greeted by lobby desk and kept head lowered toward the stairs.',
      },
      {
        heading: 'Follow-up',
        text: 'Access card remained active per HR pre-approval notice. Camera clip archived on Console 02 — review pending.',
      },
    ],
    signatureNote: 'Signed: Duty Officer H. Kulkarni.',
    unlocksEvidenceId: 'ev_access_logs',
  },
];

export const INSPECTABLES: Record<string, InspectContent> = {
  apt_laptop: {
    id: 'apt_laptop',
    title: 'Personal Laptop',
    subtitle: 'Veridian Work Session Active',
    locationLabel: 'Apartment · Study Desk',
    body: [
      'Your laptop screen illuminates the study corner. An unread automated notification from Veridian HR sits open above your inbox.',
    ],
    detailLines: [
      { label: 'Status', value: 'Session synced 2 minutes ago' },
      { label: 'Unread', value: 'Automated HR Resignation Notice' },
    ],
    opensDigitalTab: 'email',
  },
  apt_phone: {
    id: 'apt_phone',
    title: 'Smartphone',
    subtitle: 'Personal Device',
    locationLabel: 'Apartment · Living Room Table',
    body: [
      'A missed call from Vikram Deshmukh sits at the top of your call log, alongside an unfamiliar text message.',
    ],
    detailLines: [
      { label: 'Missed Call', value: 'Vikram Deshmukh · 20:51' },
      { label: 'Network', value: 'Connected to Home Wi-Fi' },
    ],
    opensDigitalTab: 'calls',
  },
  apt_id_card: {
    id: 'apt_id_card',
    title: 'Employee Identity Card',
    subtitle: 'Veridian Systems · VS-20419',
    locationLabel: 'Apartment · Study Desk',
    body: [
      'Your laminated RFID badge rests on the walnut desk — warm to the touch, as if it hasn’t sat still all evening.',
      'The magnetic strip along the reverse shows fresh scuff marks that weren’t there last week.',
    ],
    detailLines: [
      { label: 'Card ID', value: 'VS-20419' },
      { label: 'Clearance', value: 'Floor 4 · Engineering / After-Hours' },
      { label: 'Last Sync', value: 'Oct 13 · 23:14:08 (Lobby Turnstile B)' },
    ],
    unlocksEvidenceId: 'ev_access_logs',
  },
  apt_calendar: {
    id: 'apt_calendar',
    title: 'Wall Calendar',
    subtitle: 'October · Personal Notes',
    locationLabel: 'Apartment · Study Wall',
    body: [
      'Most dates hold quiet reminders — laundry, dentist, utility bill. One line on October 13 jumps out in blue ink:',
      '“Final Sync — B4 Conf Room · 17:30 · Bring badge.”',
      'You never wrote it. Yet the curves of the letters feel unsettlingly close to your own hand.',
    ],
    detailLines: [
      { label: 'Date Marked', value: 'October 13 · 17:30' },
      { label: 'Location', value: 'Conference Room B4' },
      { label: 'Ink', value: 'Same blue gel pen on your desk' },
    ],
    unlocksEvidenceId: 'ev_calendar_entry',
  },
  apt_photo: {
    id: 'apt_photo',
    title: 'Framed Family Photograph',
    subtitle: 'Balcony · Golden Hour',
    locationLabel: 'Apartment · Study Shelf',
    body: [
      'A candid print from the balcony — you standing beside your parents, laughing against the evening light.',
      'A faint rectangle of dust beside the stand suggests the frame was picked up and set down slightly out of place.',
    ],
    detailLines: [
      { label: 'Taken', value: 'Two winters ago' },
      { label: 'Observation', value: 'Frame shifted ~2 inches left' },
    ],
    image: ASSET_PHOTOS.familyOriginal,
    imageAlt: 'Framed photograph of Arin smiling with his parents on a sunny apartment balcony',
    unlocksEvidenceId: 'ev_family_photo',
  },
  apt_notebook: {
    id: 'apt_notebook',
    title: 'Field Notebook',
    subtitle: 'Personal Scratchpad',
    locationLabel: 'Apartment · Living Console',
    body: [
      'Pages of clean system diagrams and database schemas stop abruptly halfway through. On the final filled page, a single short sentence sits in smaller handwriting:',
      '“If they ask about the coffee, say you still take two sugars.”',
    ],
    detailLines: [
      { label: 'Condition', value: 'Last two pages torn out cleanly' },
      { label: 'Habit Note', value: 'You stopped drinking sugar a year ago' },
    ],
  },
  apt_clock: {
    id: 'apt_clock',
    title: 'Wall Clock',
    subtitle: 'Apartment Living Area',
    locationLabel: 'Apartment · North Wall',
    body: [
      'The minimalist brass hands tick softly — or they did when you stepped inside. The second hand hesitates briefly over the nine before continuing.',
    ],
    detailLines: [
      { label: 'Displayed Time', value: '21:14' },
      { label: 'Note', value: 'Exact minute the HR email arrived' },
    ],
  },
  apt_door: {
    id: 'apt_door',
    title: 'Apartment Entrance Door',
    subtitle: 'Go to Veridian Corporate Office',
    locationLabel: 'Apartment · Entryway',
    body: ['Take the elevator down and head to the office to confront Vikram, Maya, and HR.'],
    detailLines: [],
    isDoorTo: 'office',
    doorLockedHint: 'Read the resignation email on your laptop and call Vikram first.',
  },
  off_workstation: {
    id: 'off_workstation',
    title: 'Arin’s Workstation (Pod 4B-12)',
    subtitle: 'Unlocked Terminal',
    locationLabel: 'Office · Open Workstation Bay',
    body: [
      'Your dual monitors hum softly. A handover draft titled “Q4 Systems Handover Notes” is still open, edited at 23:41 last night.',
      'Even the coffee mug sits turned handle-left — exactly how you leave it without thinking.',
    ],
    detailLines: [
      { label: 'Last Edit', value: 'Oct 13 · 23:41 IST' },
      { label: 'Document', value: 'DRAFT-AM-14 (Q4 Handover)' },
      { label: 'IP Address', value: '10.24.18.42' },
    ],
    unlocksEvidenceId: 'ev_workstation_notes',
    opensDigitalTab: 'documents',
  },
  off_conference: {
    id: 'off_conference',
    title: 'Conference Room B4',
    subtitle: 'Glass Partition Room',
    locationLabel: 'Office · West Wing',
    body: [
      'The long oak table is neatly cleared. Two half-finished ceramic mugs sit across from a single black chair angled toward the corridor window.',
      'A folded agenda card still reads: “Transition Sign-off — A.M.”',
    ],
    detailLines: [
      { label: 'Booking', value: 'Reserved Oct 13 & Oct 15 · 17:30' },
      { label: 'Organizer', value: 'Vikram Deshmukh' },
    ],
  },
  off_elevator_home: {
    id: 'off_elevator_home',
    title: 'Elevator Bank',
    subtitle: 'Return to Apartment',
    locationLabel: 'Office · Reception Corridor',
    body: ['Head back to your apartment.'],
    detailLines: [],
    isDoorTo: 'apartment',
  },
  off_security_door: {
    id: 'off_security_door',
    title: 'Security Operations Door',
    subtitle: 'Authorized Personnel · Lower Ground',
    locationLabel: 'Office · Rear Corridor',
    body: ['Enter the Building Security Room to inspect the CCTV console and access logs.'],
    detailLines: [],
    isDoorTo: 'security',
    requiresSecurityPass: true,
    doorLockedHint: 'Speak with the Security Guard near reception to request access to the CCTV room.',
  },
  sec_cctv_console: {
    id: 'sec_cctv_console',
    title: 'CCTV Playback Console',
    subtitle: 'Multi-Camera Archive · Console 02',
    locationLabel: 'Security Room',
    body: [
      'Four feeds from October 13 remain queued for review. Badge #VS-20419 triggered a late-night motion alert at 23:14:08.',
    ],
    detailLines: [
      { label: 'Camera Array', value: 'CAM-01 to CAM-04' },
      { label: 'Flagged Date', value: 'Oct 13 · 23:14 – 23:22' },
    ],
    opensCCTV: true,
  },
  sec_log_binder: {
    id: 'sec_log_binder',
    title: 'Physical Security Log Binder',
    subtitle: 'October Entries',
    locationLabel: 'Security Room · Side Desk',
    body: [
      'Handwritten night logs corroborate the digital terminal. Duty officer H. Kulkarni scribbled a margin note beside October 13:',
      '“Arin Mehra walked straight past the desk. Didn’t blink. Checked twice because I thought he’d already left for the evening.”',
    ],
    detailLines: [
      { label: 'Entry Time', value: '23:14 IST' },
      { label: 'Exit Time', value: '01:08 IST' },
      { label: 'Officer Note', value: '“Subject looked calm, distant.”' },
    ],
    unlocksEvidenceId: 'ev_access_logs',
  },
  sec_visitor_reg: {
    id: 'sec_visitor_reg',
    title: 'Visitor Register',
    subtitle: 'Lobby Desk Copy',
    locationLabel: 'Security Room · Filing Table',
    body: [
      'No external visitors signed into Floor 4 after 19:00 on October 12 or October 13.',
      'Whoever entered the building used a genuine employee badge — yours.',
    ],
    detailLines: [
      { label: 'External Entries', value: '0 after 19:00' },
      { label: 'Conclusion', value: 'No outside guest logged' },
    ],
  },
  sec_exit_door: {
    id: 'sec_exit_door',
    title: 'Security Room Door',
    subtitle: 'Return to Corporate Office',
    locationLabel: 'Security Room',
    body: ['Return to the 4F corporate office corridor.'],
    detailLines: [],
    isDoorTo: 'office',
  },
};

export const NPC_DIALOGUES: Record<NPCId, Record<string, DialogueNode>> = {
  vikram: {
    start: {
      id: 'start',
      speaker: 'Vikram Deshmukh',
      role: 'Engineering Manager',
      text: 'Arin. You’re still here? We closed out your handover yesterday evening.',
      subtext: 'He looks over your shoulder briefly, then back at his glass wall.',
      choices: [
        {
          label: '“I never submitted a resignation, Vikram.”',
          nextNodeId: 'deny_resign',
          trustDelta: -1,
        },
        {
          label: '“Who else had access to my portal account?”',
          nextNodeId: 'ask_portal',
          trustDelta: 0,
        },
        {
          label: 'Show him the 23:14 after-hours access logs.',
          nextNodeId: 'show_logs',
          requiresEvidence: 'ev_access_logs',
          trustDelta: -2,
        },
      ],
    },
    deny_resign: {
      id: 'deny_resign',
      speaker: 'Vikram Deshmukh',
      role: 'Engineering Manager',
      text: 'Stop joking. You sat right across from me in B4 with a printed copy. You looked relieved to finally step back.',
      choices: [
        {
          label: '“I was at home. Check your memory.”',
          nextNodeId: 'vikram_closes',
          trustDelta: -1,
        },
        {
          label: '“What exactly did I say?”',
          nextNodeId: 'what_i_said',
          trustDelta: 1,
        },
      ],
    },
    what_i_said: {
      id: 'what_i_said',
      speaker: 'Vikram Deshmukh',
      role: 'Engineering Manager',
      text: 'You said priorities had aligned elsewhere. That you were tired of pretending the old routine still fit. Honestly, Arin — I didn’t expect you to come back tonight asking me to undo it.',
      choices: [
        {
          label: '“Then I’ll check the corridor cameras myself.”',
          nextNodeId: 'vikram_closes',
          trustDelta: -1,
        },
      ],
    },
    ask_portal: {
      id: 'ask_portal',
      speaker: 'Vikram Deshmukh',
      role: 'Engineering Manager',
      text: 'Nobody. That’s why HR accepted the token automatically. It came from your pod IP, signed with your badge certificate.',
      choices: [
        {
          label: '“I wasn’t at my desk at 16:42.”',
          nextNodeId: 'vikram_closes',
        },
      ],
    },
    show_logs: {
      id: 'show_logs',
      speaker: 'Vikram Deshmukh',
      role: 'Engineering Manager',
      text: 'Where did you get night-shift records? Look — people forget things when they’re burnt out. Please go home and rest before tomorrow’s sign-off.',
      subtext: 'His voice drops half an octave. He closes his laptop lid smoothly.',
      choices: [
        {
          label: 'Leave his office.',
          nextNodeId: 'end',
        },
      ],
    },
    vikram_closes: {
      id: 'vikram_closes',
      speaker: 'Vikram Deshmukh',
      role: 'Engineering Manager',
      text: 'I don’t have the energy to replay this tonight, Arin. Talk to Rhea if you need a copy of the paperwork. I’m going home soon.',
      choices: [
        {
          label: 'Step back into the workstation bay.',
          nextNodeId: 'end',
        },
      ],
    },
    end: {
      id: 'end',
      speaker: 'Vikram Deshmukh',
      role: 'Engineering Manager',
      text: '',
      choices: [],
      endDialogue: true,
    },
  },
  maya: {
    start: {
      id: 'start',
      speaker: 'Maya Rao',
      role: 'Senior Systems Engineer · Closest Colleague',
      text: 'Arin? You forgot your charger earlier. Did you come back just for the goodbye card?',
      choices: [
        {
          label: '“Maya, I didn’t resign. Tell me what you remember.”',
          nextNodeId: 'tell_me',
          trustDelta: 1,
          unlocksEvidenceId: 'ev_maya_coffee',
        },
        {
          label: '“Did we really have coffee yesterday?”',
          nextNodeId: 'coffee_story',
          trustDelta: 1,
          unlocksEvidenceId: 'ev_maya_coffee',
        },
        {
          label: '“Show me where my handover draft came from.”',
          nextNodeId: 'handover_q',
          requiresEvidence: 'ev_workstation_notes',
          trustDelta: 0,
        },
      ],
    },
    tell_me: {
      id: 'tell_me',
      speaker: 'Maya Rao',
      role: 'Senior Systems Engineer',
      text: 'Are you messing with me? We sat near B4 for twenty minutes yesterday. A few people brought samosas for a quick farewell. You thanked everyone and stayed late to wrap your documentation.',
      choices: [
        {
          label: '“What was I wearing? What did I drink?”',
          nextNodeId: 'details',
          trustDelta: 1,
        },
      ],
    },
    coffee_story: {
      id: 'coffee_story',
      speaker: 'Maya Rao',
      role: 'Senior Systems Engineer',
      text: 'Of course we did. You were wearing this exact charcoal overshirt. You seemed strangely calm — almost lighter than usual.',
      choices: [
        {
          label: '“Did anything feel off about me?”',
          nextNodeId: 'details',
        },
      ],
    },
    details: {
      id: 'details',
      speaker: 'Maya Rao',
      role: 'Senior Systems Engineer',
      text: 'Now that you mention it… you stirred two packets of sugar into your black coffee. I laughed because you quit sugar last year. You just stared at the cup and smiled.',
      subtext: 'She pauses, her relaxed smile fading into quiet concern.',
      choices: [
        {
          label: '“I need to see the security tapes.”',
          nextNodeId: 'end',
          trustDelta: 1,
        },
      ],
    },
    handover_q: {
      id: 'handover_q',
      speaker: 'Maya Rao',
      role: 'Senior Systems Engineer',
      text: 'You literally typed half of it while I stood beside you. Every shortcut, every alias… wait. You’re pale, Arin. When did you last sleep?',
      choices: [
        {
          label: '“I’m fine. Thanks, Maya.”',
          nextNodeId: 'end',
        },
      ],
    },
    end: {
      id: 'end',
      speaker: 'Maya Rao',
      role: 'Senior Systems Engineer',
      text: '',
      choices: [],
      endDialogue: true,
    },
  },
  rhea: {
    start: {
      id: 'start',
      speaker: 'Rhea Nair',
      role: 'Human Resources Representative',
      text: 'Good evening, Arin. All exit paperwork is already queued for final archiving tomorrow.',
      choices: [
        {
          label: '“Freeze the resignation. I never signed it.”',
          nextNodeId: 'freeze',
          trustDelta: -1,
        },
        {
          label: '“Can I inspect the exact submission metadata?”',
          nextNodeId: 'metadata',
          trustDelta: 0,
        },
      ],
    },
    freeze: {
      id: 'freeze',
      speaker: 'Rhea Nair',
      role: 'Human Resources Representative',
      text: 'Once approved by your reporting manager and signed by an active badge token, HR cannot unilaterally retract a resignation. You’d need to file an anomaly audit through Security first.',
      choices: [
        {
          label: '“Who cleared the security exception?”',
          nextNodeId: 'metadata',
        },
      ],
    },
    metadata: {
      id: 'metadata',
      speaker: 'Rhea Nair',
      role: 'Human Resources Representative',
      text: 'Submitted at 16:42 from Pod 4B-12. Card #VS-20419. If you truly believe someone used your credentials, speak with Officer Kulkarni at the front security desk and ask for Console 02.',
      choices: [
        {
          label: 'Thank her and step away.',
          nextNodeId: 'end',
        },
      ],
    },
    end: {
      id: 'end',
      speaker: 'Rhea Nair',
      role: 'Human Resources Representative',
      text: '',
      choices: [],
      endDialogue: true,
    },
  },
  guard: {
    start: {
      id: 'start',
      speaker: 'H. Kulkarni',
      role: 'Building Security Officer',
      text: 'Evening, Mr. Mehra. Surprised to see you back — usually you don’t come in twice after midnight.',
      choices: [
        {
          label: '“Twice? I wasn’t here last night.”',
          nextNodeId: 'not_here',
          trustDelta: 0,
        },
        {
          label: '“HR told me to review Console 02. Let me into the security room.”',
          nextNodeId: 'grant_access',
          trustDelta: 1,
          grantsKeycard: true,
        },
        {
          label: '“Show me the Oct 13 CCTV recordings.”',
          nextNodeId: 'grant_access',
          trustDelta: 1,
          grantsKeycard: true,
        },
      ],
    },
    not_here: {
      id: 'not_here',
      speaker: 'H. Kulkarni',
      role: 'Building Security Officer',
      text: 'Could’ve sworn it was you. 23:14, right through Turnstile B. Didn’t say hello, which wasn’t like you — I flagged it in the binder just to be thorough.',
      choices: [
        {
          label: '“Can I see the footage in the security room?”',
          nextNodeId: 'grant_access',
          trustDelta: 1,
          grantsKeycard: true,
        },
      ],
    },
    grant_access: {
      id: 'grant_access',
      speaker: 'H. Kulkarni',
      role: 'Building Security Officer',
      text: 'Alright. Keep it quick — the door behind the rear corridor is unlocked now. Console 02 still has last night’s flagged clips queued up.',
      subtext: 'He taps a brass override key against the counter and unlocks the rear door.',
      choices: [
        {
          label: 'Head to the Security Room.',
          nextNodeId: 'end',
        },
      ],
    },
    end: {
      id: 'end',
      speaker: 'H. Kulkarni',
      role: 'Building Security Officer',
      text: '',
      choices: [],
      endDialogue: true,
    },
  },
};

export const VIKRAM_CALL_SCRIPT: {
  speaker: string;
  text: string;
  delayMs: number;
}[] = [
  { speaker: 'Arin', text: 'Vikram — I just got an automated email saying my resignation was approved. What is this?', delayMs: 0 },
  { speaker: 'Vikram', text: 'Arin… it’s past nine. We already discussed this yesterday.', delayMs: 2600 },
  { speaker: 'Arin', text: 'Discussed what? I was at my desk all afternoon. I never handed in a letter.', delayMs: 5200 },
  { speaker: 'Vikram', text: 'You walked into B4 and told us you wanted to move on. Maya was right outside when you shook my hand.', delayMs: 8200 },
  { speaker: 'Arin', text: 'That didn’t happen. You’re telling me I resigned and forgot about it?', delayMs: 11400 },
  { speaker: 'Vikram', text: 'Look — if you’re having second thoughts, sleep on it. Don’t call me like this. Goodnight, Arin.', delayMs: 14200 },
];

export const PHASE_OBJECTIVES: Record<StoryPhase, string> = {
  scene1_email: 'Check your laptop for the HR resignation email.',
  scene2_apartment_clues: 'Inspect the apartment clues, then call Vikram on your phone.',
  scene2_call_vikram: 'Call Vikram back from your smartphone or phone menu.',
  scene3_office: 'Take the apartment door to Veridian Office. Speak to Maya, Rhea, Vikram, and Security.',
  scene4_security: 'Enter the Building Security Room and inspect CCTV Console 02.',
  scene5_return_home: 'Return to your apartment and check the newly arrived email on your laptop.',
  complete: 'Chapter One Complete — review your Investigation Journal.',
};
