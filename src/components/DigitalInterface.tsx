import React, { useEffect, useState } from 'react';
import {
  Mail,
  Phone,
  MessageSquare,
  Building2,
  FileText,
  BookOpen,
  X,
  Paperclip,
} from 'lucide-react';
import { useGameStore } from '../game/store';
import {
  CALL_RECORDS,
  DOCUMENTS,
  EMAILS,
  EVIDENCE_ITEMS,
  MESSAGE_THREADS,
  PORTAL_ACCESS_LOGS,
} from '../game/storyData';
import { DigitalTab } from '../game/types';

export const DigitalInterface: React.FC = () => {
  const mode = useGameStore((s) => s.mode);
  const activeTab = useGameStore((s) => s.activeDigitalTab);
  const storyPhase = useGameStore((s) => s.storyPhase);
  const readEmails = useGameStore((s) => s.readEmails);
  const discoveredEvidence = useGameStore((s) => s.discoveredEvidence);
  const hasCalledVikram = useGameStore((s) => s.hasCalledVikram);

  const openDigital = useGameStore((s) => s.openDigital);
  const closeOverlayToPlay = useGameStore((s) => s.closeOverlayToPlay);
  const markEmailRead = useGameStore((s) => s.markEmailRead);
  const markDocRead = useGameStore((s) => s.markDocRead);
  const startVikramCall = useGameStore((s) => s.startVikramCall);
  const discoverEvidence = useGameStore((s) => s.discoverEvidence);
  const openJournal = useGameStore((s) => s.openJournal);

  const visibleEmails = EMAILS.filter(
    (e) => !e.phaseRequired || e.phaseRequired.includes(storyPhase)
  );
  const [selectedEmailId, setSelectedEmailId] = useState<string>(visibleEmails[0]?.id || 'mail_hr_resign');
  const [selectedThreadId, setSelectedThreadId] = useState<string>(MESSAGE_THREADS[0].id);
  const [selectedDocId, setSelectedDocId] = useState<string>(DOCUMENTS[0].id);

  useEffect(() => {
    if (mode === 'digital' && storyPhase === 'scene5_return_home') {
      setSelectedEmailId('mail_final_handover');
    }
  }, [mode, storyPhase]);

  if (mode !== 'digital') return null;

  const selectedEmail =
    visibleEmails.find((e) => e.id === selectedEmailId) || visibleEmails[0];
  const selectedThread =
    MESSAGE_THREADS.find((t) => t.id === selectedThreadId) || MESSAGE_THREADS[0];
  const selectedDoc =
    DOCUMENTS.find((d) => d.id === selectedDocId) || DOCUMENTS[0];

  const tabs: { id: DigitalTab; label: string; icon: React.ReactNode }[] = [
    { id: 'email', label: 'Mail', icon: <Mail className="w-4 h-4" /> },
    { id: 'calls', label: 'Calls', icon: <Phone className="w-4 h-4" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'portal', label: 'Employee Portal', icon: <Building2 className="w-4 h-4" /> },
    { id: 'documents', label: 'Documents', icon: <FileText className="w-4 h-4" /> },
    { id: 'journal', label: 'Journal', icon: <BookOpen className="w-4 h-4" /> },
  ];

  const handleSelectEmail = (id: string) => {
    setSelectedEmailId(id);
    markEmailRead(id);
  };

  const handleSelectTab = (tab: DigitalTab) => {
    if (tab === 'journal') {
      openJournal();
      return;
    }
    openDigital(tab);
    if (tab === 'portal') {
      discoverEvidence('ev_access_logs');
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#07080b]/84 p-5 md:p-10">
      <div className="w-full max-w-5xl h-[82vh] max-h-[720px] flex flex-col bg-[#12151b] border border-[#eae6df]/16 rounded-sm shadow-2xl overflow-hidden">
        {/* Top OS Chrome */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#0e1015] border-b border-[#eae6df]/10">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-medium text-[#eae6df]">Veridian Workspace</span>
            <span aria-hidden="true" className="text-[#5e5a54]">·</span>
            <span className="font-mono-tabular text-[#8e887f]">arin.mehra · VS-20419</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono-tabular text-[11px] text-[#8e887f]">
              {storyPhase === 'scene5_return_home' ? 'Oct 14 · 23:41' : 'Oct 14 · 21:14'}
            </span>
            <button
              onClick={closeOverlayToPlay}
              className="p-1 text-[#a49f96] hover:text-[#eae6df] transition-colors cursor-pointer"
              aria-label="Close device"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* App Navigation Rail */}
          <nav className="w-44 shrink-0 bg-[#0f1218] border-r border-[#eae6df]/10 p-3 flex flex-col gap-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#222731] text-[#eae6df]'
                      : 'text-[#9d988f] hover:text-[#eae6df] hover:bg-[#191d25]'
                  }`}
                >
                  <span className={active ? 'text-[#c98a4b]' : 'text-[#7f7a72]'}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
            <div className="mt-auto px-3 pt-4 border-t border-[#eae6df]/8 text-[11px] font-mono-tabular text-[#7d776e]">
              {discoveredEvidence.length}/{EVIDENCE_ITEMS.length} clues saved
            </div>
          </nav>

          {/* Main Workspace Area */}
          <div className="flex-1 flex min-w-0 bg-[#14171e]">
            {/* EMAIL TAB */}
            {activeTab === 'email' && (
              <>
                <div className="w-72 shrink-0 border-r border-[#eae6df]/10 overflow-y-auto thriller-scroll">
                  <div className="px-4 py-3 text-[11px] font-mono-tabular text-[#8b857c] border-b border-[#eae6df]/8">
                    Inbox · {visibleEmails.length} messages
                  </div>
                  {visibleEmails.map((mail) => {
                    const isRead = readEmails.includes(mail.id);
                    const isSel = selectedEmail?.id === mail.id;
                    return (
                      <button
                        key={mail.id}
                        onClick={() => handleSelectEmail(mail.id)}
                        className={`w-full text-left px-4 py-3.5 border-b border-[#eae6df]/8 transition-colors cursor-pointer ${
                          isSel ? 'bg-[#1f242e]' : 'hover:bg-[#191d25]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className={isRead ? 'text-[#a49f96]' : 'font-semibold text-[#eae6df]'}>
                            {mail.from}
                          </span>
                          <span className="font-mono-tabular text-[#7e7870]">{mail.date.split('·')[1] || mail.date}</span>
                        </div>
                        <div className={`text-xs truncate ${mail.isLateArrival ? 'text-[#df7c7c] font-semibold' : isRead ? 'text-[#bdb7ad]' : 'text-[#eae6df] font-medium'}`}>
                          {mail.subject}
                        </div>
                        {!isRead && (
                          <div className="text-[10px] font-mono-tabular text-[#c98a4b] mt-1">
                            Unread
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="flex-1 p-7 overflow-y-auto thriller-scroll">
                  {selectedEmail && (
                    <div className="max-w-xl space-y-5">
                      <div>
                        <div className="text-[11px] font-mono-tabular text-[#8f8980] mb-1.5">
                          {selectedEmail.date} · {selectedEmail.address}
                        </div>
                        <h3 className="font-display text-2xl text-[#eae6df] font-medium leading-snug">
                          {selectedEmail.subject}
                        </h3>
                        <div className="text-xs text-[#a49f96] mt-1">
                          From {selectedEmail.from} · {selectedEmail.fromRole}
                        </div>
                      </div>

                      <div className="border-t border-[#eae6df]/10 pt-5 space-y-3.5 text-[14px] leading-relaxed text-[#d4cec4]">
                        {selectedEmail.body.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>

                      {!readEmails.includes(selectedEmail.id) && (
                        <button
                          onClick={() => markEmailRead(selectedEmail.id)}
                          className="px-4 py-2 bg-[#c98a4b] text-[#0d0e11] text-xs font-semibold rounded-sm hover:bg-[#d89a5d] transition-colors cursor-pointer"
                        >
                          Verify & Log Email
                        </button>
                      )}

                      {selectedEmail.attachment && (
                        <div className="pt-4 border-t border-[#eae6df]/10 space-y-3">
                          <div className="flex items-center gap-2 text-xs text-[#a49f96]">
                            <Paperclip className="w-3.5 h-3.5 text-[#c98a4b]" />
                            <span className="font-mono-tabular">{selectedEmail.attachment.label}</span>
                          </div>
                          {selectedEmail.attachment.docId && (
                            <button
                              onClick={() => {
                                setSelectedDocId(selectedEmail.attachment!.docId!);
                                markDocRead(selectedEmail.attachment!.docId!);
                                openDigital('documents');
                              }}
                              className="px-4 py-2 bg-[#1e232d] border border-[#eae6df]/18 text-xs text-[#eae6df] rounded-sm hover:border-[#c98a4b] transition-colors cursor-pointer"
                            >
                              Open Attached Document
                            </button>
                          )}
                          {selectedEmail.attachment.image && (
                            <div className="space-y-2">
                              <img
                                src={selectedEmail.attachment.image}
                                alt="Conference room handover photograph"
                                referrerPolicy="no-referrer"
                                className="w-full rounded-sm border border-[#eae6df]/14 object-cover"
                              />
                              <div className="text-[11px] font-mono-tabular text-[#d98585]">
                                {selectedEmail.attachment.caption}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* CALL HISTORY TAB */}
            {activeTab === 'calls' && (
              <div className="flex-1 p-7 overflow-y-auto thriller-scroll">
                <div className="max-w-2xl space-y-5">
                  <div>
                    <h3 className="font-display text-xl text-[#eae6df] font-medium">Call History</h3>
                    <p className="text-xs text-[#9c968d] mt-1">Recent voice records synced to your smartphone.</p>
                  </div>
                  <div className="divide-y divide-[#eae6df]/10 border-t border-b border-[#eae6df]/10">
                    {CALL_RECORDS.map((rec) => (
                      <div key={rec.id} className="py-4 flex items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium text-[#eae6df]">{rec.contact}</span>
                            <span aria-hidden="true" className="text-[#69645c]">·</span>
                            <span className="text-xs text-[#9c968d]">{rec.role}</span>
                          </div>
                          <div className="text-xs font-mono-tabular text-[#847e75] mt-1">
                            {rec.type === 'missed' ? 'Missed Call' : rec.type === 'incoming' ? 'Incoming' : 'Outgoing'} · {rec.time} · {rec.duration}
                          </div>
                          {rec.note && <div className="text-xs text-[#b5afa5] mt-1">{rec.note}</div>}
                        </div>
                        {rec.canCallBack && (
                          <button
                            onClick={startVikramCall}
                            className="px-4 py-2 bg-[#c98a4b] text-[#0d0e11] text-xs font-semibold rounded-sm hover:bg-[#d89a5d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            {hasCalledVikram ? 'Call Again' : 'Call Vikram'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* MESSAGES TAB */}
            {activeTab === 'messages' && (
              <>
                <div className="w-64 shrink-0 border-r border-[#eae6df]/10 overflow-y-auto thriller-scroll">
                  {MESSAGE_THREADS.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedThreadId(t.id)}
                      className={`w-full text-left px-4 py-3.5 border-b border-[#eae6df]/8 cursor-pointer transition-colors ${
                        selectedThread.id === t.id ? 'bg-[#1f242e]' : 'hover:bg-[#191d25]'
                      }`}
                    >
                      <div className="text-sm font-medium text-[#eae6df]">{t.contact}</div>
                      <div className="text-[11px] text-[#8f8980] truncate mt-0.5">
                        {t.messages[t.messages.length - 1]?.text}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="flex-1 p-7 flex flex-col overflow-y-auto thriller-scroll">
                  <div className="pb-4 border-b border-[#eae6df]/10 mb-5">
                    <div className="text-base font-medium text-[#eae6df]">{selectedThread.contact}</div>
                    <div className="text-xs text-[#8f8980]">{selectedThread.role}</div>
                  </div>
                  <div className="space-y-3.5 max-w-lg">
                    {selectedThread.messages.map((m, i) => (
                      <div
                        key={i}
                        className={`flex flex-col ${m.sender === 'arin' ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`px-4 py-2.5 text-sm rounded-sm max-w-sm ${
                            m.sender === 'arin'
                              ? 'bg-[#2a3444] text-[#eae6df]'
                              : 'bg-[#1d2028] text-[#dbd5cb] border border-[#eae6df]/10'
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="text-[10px] font-mono-tabular text-[#7d776e] mt-1">{m.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* EMPLOYEE PORTAL TAB */}
            {activeTab === 'portal' && (
              <div className="flex-1 p-7 overflow-y-auto thriller-scroll space-y-6">
                <div className="flex items-end justify-between border-b border-[#eae6df]/10 pb-4">
                  <div>
                    <h3 className="font-display text-xl text-[#eae6df] font-medium">Veridian Employee Portal</h3>
                    <div className="text-xs text-[#9c968d] mt-1">
                      Badge VS-20419 · Employment Status: Offboarding Scheduled (Oct 15)
                    </div>
                  </div>
                  <div className="text-xs font-mono-tabular text-[#df7c7c]">
                    3 Flagged Access Events
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-medium text-[#c5bfb5] mb-3">Access Card & Turnstile Activity</h4>
                  <div className="overflow-x-auto border border-[#eae6df]/10 rounded-sm">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#0f1218] text-[#8d877e] border-b border-[#eae6df]/10">
                          <th className="py-2.5 px-3 font-medium">Date</th>
                          <th className="py-2.5 px-3 font-medium">Time</th>
                          <th className="py-2.5 px-3 font-medium">Checkpoint</th>
                          <th className="py-2.5 px-3 font-medium">Status</th>
                          <th className="py-2.5 px-3 font-medium">Note</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eae6df]/8">
                        {PORTAL_ACCESS_LOGS.map((row, idx) => (
                          <tr key={idx} className={row.status === 'Flagged' ? 'bg-[#2a1a1a]/35' : ''}>
                            <td className="py-2.5 px-3 font-mono-tabular text-[#c9c3b9]">{row.date}</td>
                            <td className="py-2.5 px-3 font-mono-tabular text-[#eae6df]">{row.timestamp}</td>
                            <td className="py-2.5 px-3 text-[#d5cfc5]">{row.gate}</td>
                            <td className={`py-2.5 px-3 font-mono-tabular ${row.status === 'Flagged' ? 'text-[#e07d7d]' : 'text-[#8db99e]'}`}>
                              {row.status}
                            </td>
                            <td className="py-2.5 px-3 text-[#9b958b]">{row.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] text-[#8c867d] mt-3">
                    Access log discrepancy logged automatically to your Investigation Journal.
                  </p>
                </div>
              </div>
            )}

            {/* DOCUMENTS TAB */}
            {activeTab === 'documents' && (
              <>
                <div className="w-64 shrink-0 border-r border-[#eae6df]/10 overflow-y-auto thriller-scroll">
                  {DOCUMENTS.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => {
                        setSelectedDocId(d.id);
                        markDocRead(d.id);
                      }}
                      className={`w-full text-left px-4 py-3.5 border-b border-[#eae6df]/8 cursor-pointer transition-colors ${
                        selectedDoc.id === d.id ? 'bg-[#1f242e]' : 'hover:bg-[#191d25]'
                      }`}
                    >
                      <div className="text-xs font-medium text-[#eae6df]">{d.title}</div>
                      <div className="text-[11px] font-mono-tabular text-[#847e75] mt-1">{d.refNo}</div>
                    </button>
                  ))}
                </div>
                <div className="flex-1 p-7 overflow-y-auto thriller-scroll">
                  <div className="max-w-xl bg-[#e8e3da] text-[#1c1c1e] p-8 rounded-sm shadow-lg space-y-5">
                    <div className="border-b border-[#1c1c1e]/15 pb-4">
                      <div className="text-[11px] font-mono-tabular text-[#55524d]">{selectedDoc.refNo} · {selectedDoc.date}</div>
                      <h3 className="font-display text-2xl font-medium mt-1">{selectedDoc.title}</h3>
                      <div className="text-xs text-[#4b4843] mt-0.5">{selectedDoc.subtitle}</div>
                    </div>
                    {selectedDoc.sections.map((sec, i) => (
                      <div key={i} className="space-y-1">
                        <div className="text-xs font-semibold text-[#33312e]">{sec.heading}</div>
                        <p className="text-sm leading-relaxed text-[#2b2926]">{sec.text}</p>
                      </div>
                    ))}
                    <div className="pt-4 border-t border-[#1c1c1e]/15 text-[11px] font-mono-tabular text-[#5c5852]">
                      {selectedDoc.signatureNote}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
