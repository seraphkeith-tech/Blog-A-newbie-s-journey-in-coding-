/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CollabDraft, Presence } from '../types';
import { compileMarkdownToHtml } from '../utils';
import { PenTool, Eye, FileText, Check, Clock, ShieldAlert, Sparkles } from 'lucide-react';

interface CollaborativeWorkspaceProps {
  currentUserSession: Presence | null;
  onlineUsers: Presence[];
}

const DEFAULT_SANDBOX_MARKDOWN = `# Collaborative Markdown Playground

Welcome to the real-time Markdown drafts board! This scratchpad is running live synchronization over **Firestore**. 

Any change made here will replicate **instantly** to all open browsers/tabs worldwide.

## Try Co-editing Now!
- Choose a unique pseudonym alias or identity in the navbar.
- Change the text on this left pane.
- Watch the live output render on the right pane.

---

### Why Keith Kazungu Developed This Workspace:
Keith Kazungu built this to showcase **real-time backend pipelines**. Instead of traditional REST polling models which saturate the server CPU:
1. This editor is bound directly to a **reactive subcollection subscription**.
2. All inputs are evaluated against mathematical database constraints to filter out malware payloads.

### Sandbox Markup Checkpoints:
* Blockquote:
> "Software development is the continuous translation of human constraints to clear machine loops."
* Modern elements:
- Use inline selectors like \`npm run dev\`
- Pair with technologies like React 19 and Node.js
`;

export const CollaborativeWorkspace: React.FC<CollaborativeWorkspaceProps> = ({
  currentUserSession,
  onlineUsers
}) => {
  const [draft, setDraft] = useState<CollabDraft | null>(null);
  const [localContent, setLocalContent] = useState('');
  const [localTitle, setLocalTitle] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeSessionTypist, setActiveSessionTypist] = useState<string | null>(null);

  const documentId = 'shared-scratchpad';
  const isEditingLocal = useRef(false);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const typistTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Keep live nickname ref synced for instant check
  const currentUserSessionRef = useRef(currentUserSession);
  useEffect(() => {
    currentUserSessionRef.current = currentUserSession;
  }, [currentUserSession]);

  // 1. Listen to the shared draft document in Firestore
  useEffect(() => {
    setIsSyncing(true);
    setErrorMessage(null);
    const draftDocRef = doc(db, 'collab_drafts', documentId);

    const unsubscribe = onSnapshot(
      draftDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const fetchedDraft = snapshot.data() as CollabDraft;
          setDraft(fetchedDraft);
          
          // Re-update local state only if user is not actively typing
          if (!isEditingLocal.current) {
            setLocalContent(fetchedDraft.content);
            setLocalTitle(fetchedDraft.title || 'Shared Collaborative Draft');
          }
          
          if (fetchedDraft.updatedBy && fetchedDraft.updatedBy !== currentUserSessionRef.current?.userName) {
            setActiveSessionTypist(fetchedDraft.updatedBy);
            // Decay typist warning after 3 seconds
            if (typistTimeoutRef.current) clearTimeout(typistTimeoutRef.current);
            typistTimeoutRef.current = setTimeout(() => setActiveSessionTypist(null), 3000);
          }
        } else {
          // Initialize default document
          const initialDraft: CollabDraft = {
            id: documentId,
            title: 'Keith & Collaborative Craft Scratchpad',
            content: DEFAULT_SANDBOX_MARKDOWN,
            updatedBy: 'System Bot',
            updatedAt: new Date().toISOString()
          };
          setDoc(draftDocRef, initialDraft)
            .then(() => {
              setDraft(initialDraft);
              setLocalContent(initialDraft.content);
              setLocalTitle(initialDraft.title);
            })
            .catch((err) => {
              try {
                handleFirestoreError(err, OperationType.WRITE, `collab_drafts/${documentId}`);
              } catch (wrapped) {
                setErrorMessage(wrapped instanceof Error ? wrapped.message : 'Write Denied');
              }
            });
        }
        setIsSyncing(false);
      },
      (error) => {
        setIsSyncing(false);
        try {
          handleFirestoreError(error, OperationType.GET, `collab_drafts/${documentId}`);
        } catch (wrapped) {
          setErrorMessage(wrapped instanceof Error ? wrapped.message : 'Database permission error.');
        }
      }
    );

    return () => {
      unsubscribe();
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
      if (typistTimeoutRef.current) clearTimeout(typistTimeoutRef.current);
    };
  }, []);

  // 2. Debouncer to commit edits to Firestore (saves writes and avoids input jitter)
  const syncEditsToFirestore = (updatedContent: string, updatedTitle: string) => {
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    setIsSyncing(true);

    syncTimeoutRef.current = setTimeout(async () => {
      try {
        const docRef = doc(db, 'collab_drafts', documentId);
        await updateDoc(docRef, {
          title: updatedTitle,
          content: updatedContent,
          updatedBy: currentUserSession?.userName || 'Anonymous peer',
          updatedAt: new Date().toISOString()
        });
        isEditingLocal.current = false;
        setIsSyncing(false);
      } catch (err) {
        isEditingLocal.current = false;
        setIsSyncing(false);
        try {
          handleFirestoreError(err, OperationType.UPDATE, `collab_drafts/${documentId}`);
        } catch (wrapped) {
          setErrorMessage('Database security limits prevented this write. Content size limit exceeded.');
        }
      }
    }, 400); // 400ms debounce
  };

  const handleContentChange = (content: string) => {
    isEditingLocal.current = true;
    setLocalContent(content);
    syncEditsToFirestore(content, localTitle);
  };

  const handleTitleChange = (title: string) => {
    isEditingLocal.current = true;
    setLocalTitle(title);
    syncEditsToFirestore(localContent, title);
  };

  const appendMarkdownElement = (syntax: string) => {
    const textarea = document.getElementById('collaborative-textarea') as HTMLTextAreaElement | null;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = localContent;
    const addedText = currentText.substring(0, start) + syntax + currentText.substring(end);
    
    handleContentChange(addedText);
    textarea.focus();
  };

  return (
    <div id="collab-workspace-panel" className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Upper Status Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <h3 className="text-base font-bold text-gray-900 tracking-tight">
              Real-Time Co-authoring Scratchpad
            </h3>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Replicates edits instantly. Best explored by opening two browser window side-by-side tabs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {activeSessionTypist && (
            <div className="bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5 animate-pulse">
              <Sparkles size={12} />
              <span>{activeSessionTypist} is typing...</span>
            </div>
          )}

          {isSyncing ? (
            <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
              <div className="animate-spin h-3.5 w-3.5 border-2 border-emerald-500 border-t-transparent rounded-full" />
              <span>Syncing database...</span>
            </div>
          ) : (
            <div className="bg-gray-50 text-gray-600 border border-gray-100 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
              <Check size={13} className="text-emerald-500" />
              <span>Synced with cloud</span>
            </div>
          )}
        </div>
      </div>

      {/* DB Security Error status block */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-4 mb-6 flex gap-2 items-start">
          <ShieldAlert size={14} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Security Rule Blocked Update</p>
            <p className="opacity-90">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Split Window Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Editorial Interface (Span 6) */}
        <div className="lg:col-span-6 flex flex-col bg-white border border-gray-100 rounded-3xl p-5 shadow-xs">
          
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider font-mono">
            <FileText size={12} />
            <span>Markdown Input Pane</span>
          </div>

          <div className="mb-4">
            <input
              type="text"
              id="collaborative-title"
              value={localTitle}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Give your draft a title..."
              className="w-full text-base font-bold text-gray-900 border-b border-gray-100 pb-2 focus:outline-none focus:border-emerald-500 placeholder-gray-400"
              maxLength={150}
            />
          </div>

          {/* Quick Format toolbar */}
          <div className="flex flex-wrap items-center gap-1 bg-gray-50 p-1.5 rounded-xl mb-3 border border-gray-100">
            <button
              onClick={() => appendMarkdownElement('## ')}
              className="px-2.5 py-1 text-[11px] font-bold text-gray-500 hover:text-gray-900 hover:bg-white rounded-md cursor-pointer transition-colors"
              title="Heading 2"
            >
              H2
            </button>
            <button
              onClick={() => appendMarkdownElement('### ')}
              className="px-2.5 py-1 text-[11px] font-bold text-gray-500 hover:text-gray-900 hover:bg-white rounded-md cursor-pointer transition-colors"
              title="Heading 3"
            >
              H3
            </button>
            <button
              onClick={() => appendMarkdownElement('**Bold**')}
              className="px-2.5 py-1 text-[11px] font-extrabold text-gray-500 hover:text-gray-900 hover:bg-white rounded-md cursor-pointer transition-colors"
              title="Bold text"
            >
              B
            </button>
            <button
              onClick={() => appendMarkdownElement('*Italic*')}
              className="px-2.5 py-1 text-[11px] italic text-gray-500 hover:text-gray-900 hover:bg-white rounded-md cursor-pointer transition-colors"
              title="Italic text"
            >
              I
            </button>
            <button
              onClick={() => appendMarkdownElement('\n> Quote')}
              className="px-2.5 py-1 text-[11px] text-gray-500 hover:text-gray-900 hover:bg-white rounded-md cursor-pointer transition-colors"
              title="Quote block"
            >
              &ldquo;&rdquo;
            </button>
            <button
              onClick={() => appendMarkdownElement('\n```javascript\n\n```')}
              className="px-2.5 py-1 text-[11px] font-mono text-gray-500 hover:text-gray-900 hover:bg-white rounded-md cursor-pointer transition-colors"
              title="Code block"
            >
              &lt;/&gt;
            </button>
            <button
              onClick={() => appendMarkdownElement('* ')}
              className="px-2.5 py-1 text-[11px] text-gray-500 hover:text-gray-900 hover:bg-white rounded-md cursor-pointer transition-colors"
              title="Bullet line"
            >
              &bull; List
            </button>
          </div>

          <div className="relative flex-1 min-h-[350px]">
            <textarea
              id="collaborative-textarea"
              value={localContent}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Start drafting here..."
              className="w-full h-full min-h-[350px] p-4 bg-[#fbfcfc] border border-gray-150 rounded-2xl text-xs font-mono text-gray-800 leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
              maxLength={20000}
            />
            {draft?.updatedBy && (
              <div className="absolute right-4 bottom-4 flex items-center gap-1 bg-white border border-gray-100 shadow-sm px-2.5 py-1 rounded-full text-[9px] font-mono text-gray-400">
                <Clock size={9} />
                <span>Last edit: {draft.updatedBy}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Rendered Output (Span 6) */}
        <div className="lg:col-span-6 flex flex-col bg-[#fcfdfd] border border-gray-100 rounded-3xl p-5 shadow-xs">
          
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-4 uppercase tracking-wider font-mono">
            <Eye size={12} />
            <span>Interactive Live Compilation Preview</span>
          </div>

          <div className="border-b border-gray-150 pb-2 mb-4">
            <h1 className="text-base font-extrabold text-gray-900 tracking-tight leading-snug">
              {localTitle || 'Untitled Draft Content'}
            </h1>
          </div>

          <div
            id="live-compiled-html"
            className="flex-1 overflow-y-auto pr-2 max-h-[480px] prose prose-sm text-sm text-gray-700 leading-relaxed space-y-4 bg-white rounded-2xl p-4 border border-gray-50 shadow-inner"
            dangerouslySetInnerHTML={{ __html: compileMarkdownToHtml(localContent) }}
          />

        </div>

      </div>

    </div>
  );
};
export default CollaborativeWorkspace;
