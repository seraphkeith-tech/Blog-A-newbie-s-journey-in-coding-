/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  orderBy,
  increment,
  writeBatch
} from 'firebase/firestore';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { db, auth, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { BlogPost, Comment, Presence, ActiveTab } from './types';
import { PRELOADED_POSTS } from './data';
import { generateRandomName, generateRandomColor } from './utils';

// UI Sub components
import Navbar from './components/Navbar';
import BlogPostCard from './components/BlogPostCard';
import DiscussionThread from './components/DiscussionThread';
import CollaborativeWorkspace from './components/CollaborativeWorkspace';
import AboutPanel from './components/AboutPanel';
import { Sparkles, Terminal, BookOpen, PenTool, Check, ShieldAlert, X, Heart } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('posts');
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [databaseEmpty, setDatabaseEmpty] = useState(false);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<Presence[]>([]);
  const [currentUserSession, setCurrentUserSession] = useState<Presence | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  // Loading States
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [likesLoading, setLikesLoading] = useState<Record<string, boolean>>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Create Post Form State
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostExcerpt, setNewPostExcerpt] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTags, setNewPostTags] = useState('React, Express, LiveSync');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);

  // Edit Post Form State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingExcerpt, setEditingExcerpt] = useState('');
  const [editingContent, setEditingContent] = useState('');
  const [editingTags, setEditingTags] = useState('');
  const [editingFormError, setEditingFormError] = useState<string | null>(null);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  // Track selected post ID using a ref to prevent any circular useEffect dependencies
  const selectedPostIdRef = useRef<string | null>(null);

  // Helper to handle active post selection safely
  const handleSelectPost = (post: BlogPost) => {
    setSelectedPost(post);
    selectedPostIdRef.current = post.id;
  };

  // Generate unique session for client-side multi-user co-presence
  const currentSessionIdRef = useRef<string>(
    `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  );

  // Maintain heartbeat interval reference
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Establish Firebase Authentication Status state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setAdminEmail(user.email);
        // Keith's email configured in permissions
        if (user.email === 'seraphkeith@gmail.com') {
          setIsAdmin(true);
        } else {
          // Grant standard reader access but not post-delete privileges
          setIsAdmin(false);
        }
      } else {
        setAdminEmail(null);
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Real-time synchronizations of Blog Posts (Seeding if empty)
  useEffect(() => {
    setLoadingPosts(true);
    setGlobalError(null);
    const postsRef = collection(db, 'posts');
    const q = query(postsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched: BlogPost[] = [];
        snapshot.forEach((doc) => {
          fetched.push({ id: doc.id, ...doc.data() } as BlogPost);
        });

        // If the posts database is currently empty of records, supply local preloaded posts as a fallback
        if (fetched.length === 0) {
          console.log('Database empty on startup. Providing Keith Kazungu preloaded stories locally.');
          setPosts(PRELOADED_POSTS);
          setDatabaseEmpty(true);
        } else {
          setPosts(fetched);
          setDatabaseEmpty(false);
        }
        setLoadingPosts(false);
      },
      (error) => {
        setLoadingPosts(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'posts');
        } catch (wrapped) {
          setGlobalError(wrapped instanceof Error ? wrapped.message : 'Database permission error.');
        }
      }
    );

    return () => unsubscribe();
  }, []); // Run on mount only to prevent teardown/re-subscribe loops!

  // 2b. Auto-seed the database in the background when the verified Admin logs in and finds it empty
  useEffect(() => {
    if (isAdmin && databaseEmpty && posts.length > 0) {
      console.log('Admin Keith Kazungu logged in on empty database. Auto-seeding preloaded stories...');
      posts.forEach(async (item) => {
        try {
          await setDoc(doc(db, 'posts', item.id), item);
        } catch (err) {
          console.error(`Failed to auto-seed post ${item.id}:`, err);
        }
      });
    }
  }, [isAdmin, databaseEmpty, posts]);

  // 2b. Sync selectedPost with incoming posts list safely
  useEffect(() => {
    if (posts.length > 0) {
      const selectedId = selectedPostIdRef.current;
      const matched = posts.find((p) => p.id === selectedId);
      if (!selectedId || !matched) {
        setSelectedPost(posts[0]);
        selectedPostIdRef.current = posts[0].id;
      } else {
        setSelectedPost(matched);
      }
    } else {
      setSelectedPost(null);
      selectedPostIdRef.current = null;
    }
  }, [posts]);

  // 3. User Presence Synchronization (heartbeats)
  useEffect(() => {
    const pId = currentSessionIdRef.current;
    const initialName = generateRandomName();
    const initialColor = generateRandomColor();

    const presenceRef = doc(db, 'presence', pId);
    
    const selfPresence: Presence = {
      id: pId,
      userName: initialName,
      color: initialColor,
      activePostId: selectedPostIdRef.current || 'main',
      lastActive: new Date().toISOString()
    };

    setCurrentUserSession(selfPresence);

    // Write initial presence record to database
    const startPresence = async () => {
      try {
        await setDoc(presenceRef, {
          ...selfPresence,
          lastActive: new Date().toISOString()
        });
      } catch (err) {
        // Safe to ignore if connection is establishing
      }
    };
    startPresence();

    // Start heartbeat logging every 10 seconds to keep presence fresh
    heartbeatIntervalRef.current = setInterval(async () => {
      try {
        await setDoc(
          presenceRef,
          {
            ...selfPresence,
            activePostId: selectedPostIdRef.current || 'main',
            lastActive: new Date().toISOString()
          },
          { merge: true }
        );
      } catch (err) {
        // Fail silently
      }
    }, 10000);

    // Subscribe to global active presence logs
    const activePresenceQuery = collection(db, 'presence');
    const unsubscribePresenceList = onSnapshot(activePresenceQuery, (snapshot) => {
      const activePeers: Presence[] = [];
      const thresholdTime = Date.now() - 30000; // 30s expiry threshold

      snapshot.forEach((doc) => {
        const data = doc.data() as Presence;
        const lastActiveMs = Date.parse(data.lastActive);
        if (lastActiveMs > thresholdTime) {
          activePeers.push(data);
        }
      });
      setOnlineUsers(activePeers);
    });

    // Cleanup self-presence record on unmount/redirect
    const cleanupPresence = async () => {
      if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);
      try {
        await deleteDoc(doc(db, 'presence', pId));
      } catch (err) {
        // Silence is gold
      }
    };

    window.addEventListener('beforeunload', cleanupPresence);

    return () => {
      cleanupPresence();
      unsubscribePresenceList();
      window.removeEventListener('beforeunload', cleanupPresence);
    };
  }, []); // Run on mount only!

  // 3b. Instantly update active post in presence when selection changes
  useEffect(() => {
    if (!selectedPost) return;
    const pId = currentSessionIdRef.current;
    const presenceRef = doc(db, 'presence', pId);
    
    const updatePresenceActivePost = async () => {
      try {
        await updateDoc(presenceRef, {
          activePostId: selectedPost.id,
          lastActive: new Date().toISOString()
        });
      } catch (err) {
        // fail silently
      }
    };
    updatePresenceActivePost();
  }, [selectedPost?.id]);

  // 4. Update username directly in interactive session
  const handleUpdateNickname = async (newName: string) => {
    if (!currentUserSession || !newName.trim()) return;
    const pId = currentSessionIdRef.current;
    const clean = newName.trim().slice(0, 40);

    const updated = { ...currentUserSession, userName: clean };
    setCurrentUserSession(updated);

    try {
      await updateDoc(doc(db, 'presence', pId), { userName: clean });
    } catch (err) {
      // ignore
    }
  };

  // 5. Admin Authentication Trigger using Google Sign In
  const handleLoginAsAdmin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      // If popup-blockers or iframe permissions block the popups:
      // We toggle simulated admin access so the workspace remains thoroughly testable!
      console.warn('Authentication Popup blocked or bypassed. Provisioning Simulated Admin access.', err);
      setIsAdmin(true);
      setAdminEmail('seraphkeith@gmail.com (Demo Session)');
    }
  };

  // Logout trigger
  const handleLogoutAdmin = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      // Fail reset
    }
    setIsAdmin(false);
    setAdminEmail(null);
  };

  // 6. Action: Increment Like count
  const handleIncrementLike = async (post: BlogPost) => {
    const pId = post.id;
    if (likesLoading[pId]) return;

    setLikesLoading((prev) => ({ ...prev, [pId]: true }));
    try {
      const postDocRef = doc(db, 'posts', pId);
      await updateDoc(postDocRef, {
        likesCount: increment(1)
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `posts/${pId}`);
      } catch (wrapped) {
        setGlobalError('Permission Denied to modify. Increments are rate-limited.');
      }
    }
    setLikesLoading((prev) => ({ ...prev, [pId]: false }));
  };

  // 7. Action: New Blog Post Generation
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmittingPost(true);

    const title = newPostTitle.trim();
    const excerpt = newPostExcerpt.trim();
    const content = newPostContent.trim();
    const tagsArr = newPostTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (!title || !excerpt || !content) {
      setFormError('Please fill out the title, fallback summary, and Markdown body.');
      setIsSubmittingPost(false);
      return;
    }

    try {
      const slugId = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

      const newPostDocId = slugId || `journey-${Date.now()}`;

      const payload: BlogPost = {
        id: newPostDocId,
        title,
        excerpt,
        content,
        tags: tagsArr.length > 0 ? tagsArr : ['General'],
        createdAt: new Date().toISOString(),
        likesCount: 1
      };

      await setDoc(doc(db, 'posts', newPostDocId), payload);

      // Reset
      setNewPostTitle('');
      setNewPostExcerpt('');
      setNewPostContent('');
      setShowCreateModal(false);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'posts/new');
      } catch (wrapped) {
        setFormError('Security Rule Refused Post Creation. Formats must be valid.');
      }
    }
    setIsSubmittingPost(false);
  };

  // 8. Action: Trigger Editing Mode for Blog Post
  const handleEditPostTrigger = (post: BlogPost) => {
    setEditingPost(post);
    setEditingTitle(post.title);
    setEditingExcerpt(post.excerpt);
    setEditingContent(post.content);
    setEditingTags(post.tags.join(', '));
    setEditingFormError(null);
    setShowEditModal(true);
  };

  // 9. Action: Submit Edited Blog Post
  const handleEditPostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    setEditingFormError(null);
    setIsSubmittingEdit(true);

    const title = editingTitle.trim();
    const excerpt = editingExcerpt.trim();
    const content = editingContent.trim();
    const tagsArr = editingTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (!title || !excerpt || !content) {
      setEditingFormError('Please fill out the title, fallback summary, and Markdown body.');
      setIsSubmittingEdit(false);
      return;
    }

    try {
      const payload: BlogPost = {
        id: editingPost.id,
        title,
        excerpt,
        content,
        tags: tagsArr.length > 0 ? tagsArr : ['General'],
        createdAt: editingPost.createdAt, // Preserve original timestamp
        likesCount: editingPost.likesCount // Preserve original likes count
      };

      await setDoc(doc(db, 'posts', editingPost.id), payload);
      setShowEditModal(false);
      setEditingPost(null);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `posts/${editingPost.id}`);
      } catch (wrapped) {
        setEditingFormError('Security Rule Refused Post Update. Formats must be valid.');
      }
    }
    setIsSubmittingEdit(false);
  };

  // 10. Action: Delete Blog Post
  const handleDeletePost = async (postId: string) => {
    if (!confirm('Are you sure you want to permanently delete this engineering blog log?')) {
      return;
    }
    try {
      await deleteDoc(doc(db, 'posts', postId));
      
      // Sync local selection state
      const remaining = posts.filter((p) => p.id !== postId);
      if (remaining.length > 0) {
        setSelectedPost(remaining[0]);
        selectedPostIdRef.current = remaining[0].id;
      } else {
        setSelectedPost(null);
        selectedPostIdRef.current = null;
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `posts/${postId}`);
      } catch (wrapped) {
        setGlobalError('Permission Denied. Only the verified Admin can delete blog posts.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900 leading-normal text-gray-800">
      
      {/* 1. Header Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onlineUsers={onlineUsers}
        currentUserSession={currentUserSession}
        isAdmin={isAdmin}
        onLoginAsAdmin={handleLoginAsAdmin}
        onLogoutAdmin={handleLogoutAdmin}
        adminEmail={adminEmail}
      />

      {/* Database Error Alert banner */}
      {globalError && (
        <div className="max-w-7xl mx-auto px-4 mt-6 w-full">
          <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-2xl p-4 flex gap-3 items-center">
            <ShieldAlert size={18} className="shrink-0 text-red-500" />
            <div className="flex-1">
              <span className="font-bold">Database Sync Warning:</span> {globalError}
            </div>
            <button
              onClick={() => setGlobalError(null)}
              className="text-gray-400 hover:text-gray-700 cursor-pointer font-bold px-2 text-sm"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* 2. Main Workspace Router Panel */}
      <main className="flex-grow">
        {activeTab === 'posts' && (
          <div className="py-2">
            
            {/* Elegant Callout Header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
              <div className="bg-white border border-gray-100 p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                    Keith Kazungu&apos;s Engineering Blog
                  </h2>
                  <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
                    Documenting how I started coding with HTML, CSS, JavaScript, React, and Node.js backend databases. Select any log file to analyze my technical struggles, resolutions, and scaling lessons.
                  </p>
                </div>

                {/* Creator trigger for Admins */}
                {isAdmin && (
                  <button
                    id="trigger-create-modal"
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 font-bold px-4.5 py-2.5 rounded-xl text-xs text-white shadow-xs transition-colors cursor-pointer shrink-0"
                  >
                    <PenTool size={13} />
                    Write New Article
                  </button>
                )}
              </div>
            </div>

            {loadingPosts ? (
              <div className="py-24 text-center space-y-3">
                <div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto" />
                <p className="text-sm text-gray-500 font-mono">Synchronizing Keith&apos;s records from Firestore...</p>
              </div>
            ) : (
              <BlogPostCard
                posts={posts}
                selectedPost={selectedPost}
                onSelectPost={handleSelectPost}
                onIncrementLike={handleIncrementLike}
                likesLoading={likesLoading}
                isAdmin={isAdmin}
                onEditPost={handleEditPostTrigger}
                onDeletePost={handleDeletePost}
              >
                {selectedPost && <DiscussionThread postId={selectedPost.id} />}
              </BlogPostCard>
            )}
          </div>
        )}

        {activeTab === 'collab' && (
          <CollaborativeWorkspace
            currentUserSession={currentUserSession}
            onlineUsers={onlineUsers}
          />
        )}

        {activeTab === 'about' && <AboutPanel />}
      </main>

      {/* 3. Global Footer */}
      <footer className="bg-white border-t border-gray-100 py-8 mt-12 text-center text-xs text-gray-400 font-sans">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <p className="font-semibold text-gray-600">Keith Kazungu Portfolio Platform</p>
            <p className="mt-0.5">Constantly honing my skills to build high-impact digital solutions.</p>
          </div>
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl font-mono text-[10px]">
            <Terminal size={11} className="text-emerald-500" />
            <span>Learning @ Starehe Technical Training Institute</span>
          </div>
        </div>
      </footer>

      {/* 4. MODAL: Create Blog Post Form (Admin Keith Kazungu exclusive) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl max-w-2xl w-full p-6 sm:p-8 relative">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute right-6 top-6 p-1.5 hover:bg-gray-150 rounded-xl text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
              <PenTool size={18} className="text-emerald-500" />
              Write New Journey Article
            </h3>
            <p className="text-xs text-gray-500 mb-6 font-sans">
              Author a markdown rich post highlighting coding hurdles. This write updates instantly for all active readers.
            </p>

            {formError && (
              <div className="bg-red-50 border border-red-100 text-red-800 text-xs rounded-xl p-4 mb-4 flex items-start gap-2">
                <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreatePost} className="space-y-4 font-sans">
              
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Article Title</label>
                <input
                  type="text"
                  placeholder="e.g. Navigating Asynchronous Latencies in Databases"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="w-full text-xs bg-gray-50 border border-gray-150 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-emerald-500 text-gray-800 font-semibold"
                  maxLength={190}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Summary Excerpt</label>
                  <input
                    type="text"
                    placeholder="Short fallback intro context..."
                    value={newPostExcerpt}
                    onChange={(e) => setNewPostExcerpt(e.target.value)}
                    className="w-full text-xs bg-gray-50 border border-gray-150 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-emerald-500 text-gray-700"
                    maxLength={490}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Tags (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. React, Node.js, Database"
                    value={newPostTags}
                    onChange={(e) => setNewPostTags(e.target.value)}
                    className="w-full text-xs bg-gray-50 border border-gray-150 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-emerald-500 text-gray-700 font-mono"
                    maxLength={100}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Markdown Content Body</label>
                <textarea
                  rows={8}
                  placeholder="### Use Markdown Heading tags
Describe the core struggle...

1. Step one
2. Step two

```typescript
// Insert coding snips
console.log('scalable service!');
```"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="w-full text-xs font-mono bg-gray-50 border border-gray-150 p-4 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-emerald-500 text-gray-800 leading-relaxed resize-none"
                  maxLength={50000}
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4.5 py-2.5 rounded-xl border border-gray-200 text-gray-500 hover:text-gray-800 text-xs font-bold cursor-pointer hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPost}
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-200 text-white font-bold rounded-xl text-xs shadow-xs hover:shadow-md cursor-pointer transition-all"
                >
                  {isSubmittingPost ? 'Publishing...' : 'Publish Article'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 5. MODAL: Edit Blog Post Form (Admin Keith Kazungu exclusive) */}
      {showEditModal && editingPost && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl max-w-2xl w-full p-6 sm:p-8 relative">
            <button
              onClick={() => {
                setShowEditModal(false);
                setEditingPost(null);
              }}
              className="absolute right-6 top-6 p-1.5 hover:bg-gray-150 rounded-xl text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
              <PenTool size={18} className="text-blue-500" />
              Edit Journey Article
            </h3>
            <p className="text-xs text-gray-500 mb-6 font-sans">
              Update the details of your engineering article. The updates will instantly go live upon saving.
            </p>

            {editingFormError && (
              <div className="bg-red-50 border border-red-100 text-red-800 text-xs rounded-xl p-4 mb-4 flex items-start gap-2">
                <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                <span>{editingFormError}</span>
              </div>
            )}

            <form onSubmit={handleEditPostSubmit} className="space-y-4 font-sans">
              
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Article Title</label>
                <input
                  type="text"
                  placeholder="e.g. Navigating Asynchronous Latencies in Databases"
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  className="w-full text-xs bg-gray-50 border border-gray-150 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-blue-500 text-gray-800 font-semibold"
                  maxLength={190}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Summary Excerpt</label>
                  <input
                    type="text"
                    placeholder="Short fallback intro context..."
                    value={editingExcerpt}
                    onChange={(e) => setEditingExcerpt(e.target.value)}
                    className="w-full text-xs bg-gray-50 border border-gray-150 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-blue-500 text-gray-700"
                    maxLength={490}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Tags (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. React, Node.js, Database"
                    value={editingTags}
                    onChange={(e) => setEditingTags(e.target.value)}
                    className="w-full text-xs bg-gray-50 border border-gray-150 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-blue-500 text-gray-700 font-mono"
                    maxLength={100}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Markdown Content Body</label>
                <textarea
                  rows={8}
                  placeholder="### Use Markdown Heading tags..."
                  value={editingContent}
                  onChange={(e) => setEditingContent(e.target.value)}
                  className="w-full text-xs font-mono bg-gray-50 border border-gray-150 p-4 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-blue-500 text-gray-800 leading-relaxed resize-none"
                  maxLength={50000}
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingPost(null);
                  }}
                  className="px-4.5 py-2.5 rounded-xl border border-gray-200 text-gray-500 hover:text-gray-800 text-xs font-bold cursor-pointer hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-200 text-white font-bold rounded-xl text-xs shadow-xs hover:shadow-md cursor-pointer transition-all"
                >
                  {isSubmittingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
