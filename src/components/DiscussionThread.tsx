/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { MessageSquare, Send, User, Sparkles, AlertCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Comment } from '../types';
import { generateRandomName } from '../utils';

interface DiscussionThreadProps {
  postId: string;
}

export const DiscussionThread: React.FC<DiscussionThreadProps> = ({ postId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [customAuthorName, setCustomAuthorName] = useState('');
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync comments for this postId in real-time
  useEffect(() => {
    setLoading(true);
    setErrorStatus(null);
    const commentsRef = collection(db, 'comments');
    const q = query(
      commentsRef,
      where('postId', '==', postId),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched: Comment[] = [];
        snapshot.forEach((doc) => {
          fetched.push({ id: doc.id, ...doc.data() } as Comment);
        });
        setComments(fetched);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        try {
          handleFirestoreError(error, OperationType.GET, 'comments_query');
        } catch (wrapped) {
          setErrorStatus(wrapped instanceof Error ? wrapped.message : 'Permissions Denied');
        }
      }
    );

    return () => unsubscribe();
  }, [postId]);

  // Set an initial random nickname so commenters can jump straight in
  useEffect(() => {
    if (!customAuthorName) {
      setCustomAuthorName(generateRandomName());
    }
  }, []);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorStatus(null);
    const text = newCommentText.trim();
    const name = customAuthorName.trim() || 'Anonymous Reader';

    if (!text || text.length < 2) {
      setErrorStatus('Comment should be at least 2 characters.');
      return;
    }

    try {
      const commentId = `comment-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      const payload = {
        id: commentId,
        postId: postId,
        authorName: name,
        content: text,
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'comments', commentId), payload);
      setNewCommentText('');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'comments_add');
      } catch (wrapped) {
        setErrorStatus('Failed to submit comment. Check security limits.');
      }
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title */}
      <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
        <MessageSquare size={18} className="text-emerald-500" />
        <h3 className="text-base font-bold text-gray-900">
          Live Discussion Thread ({comments.length})
        </h3>
      </div>

      {/* Error alert wrapper */}
      {errorStatus && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-4 flex gap-2 items-start">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Security Gate Warning</p>
            <p className="opacity-90">{errorStatus}</p>
          </div>
        </div>
      )}

      {/* Form block */}
      <form onSubmit={handlePostComment} className="bg-gray-50 border border-gray-100 p-5 rounded-2xl space-y-4">
        
        {/* Author Name adjustment */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="w-full sm:w-auto flex items-center gap-2 bg-white border border-gray-100 px-3 py-1.5 rounded-xl shrink-0">
            <User size={13} className="text-gray-400" />
            <input
              type="text"
              id="comment-author-name"
              placeholder="Your Name"
              value={customAuthorName}
              onChange={(e) => setCustomAuthorName(e.target.value)}
              className="text-xs text-gray-800 font-semibold focus:outline-none bg-transparent w-full sm:w-36"
              maxLength={40}
            />
          </div>
          
          <button
            type="button"
            onClick={() => setCustomAuthorName(generateRandomName())}
            className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-semibold hover:text-emerald-700 font-mono transition-colors cursor-pointer"
          >
            <Sparkles size={11} />
            Generate Alias
          </button>
        </div>

        {/* Comment main content block */}
        <div className="relative">
          <textarea
            id="comment-textarea"
            rows={3}
            placeholder="Type your question or thought on Keith's experience here..."
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            className="w-full bg-white border border-gray-100 rounded-2xl p-4 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder-gray-400 resize-none leading-relaxed"
            maxLength={1000}
          />
          <div className="absolute right-3 bottom-3 flex items-center gap-2 text-[10px] text-gray-400 font-mono">
            <span>{newCommentText.length}/1000</span>
            <button
              type="submit"
              disabled={newCommentText.trim().length < 2}
              className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-200 text-white p-2 rounded-xl transition-all duration-200 disabled:cursor-not-allowed cursor-pointer"
            >
              <Send size={12} />
            </button>
          </div>
        </div>

      </form>

      {/* Render list of Comments */}
      {loading ? (
        <div className="space-y-3 py-4 text-center">
          <div className="animate-spin h-5 w-5 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto" />
          <p className="text-[11px] text-gray-400">Loading synchronization stream...</p>
        </div>
      ) : comments.length > 0 ? (
        <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="bg-white border border-gray-50 p-4 rounded-2xl flex gap-3 transition-all duration-200"
            >
              <div className="h-8 w-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0 border border-emerald-100/50">
                {comment.authorName.charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-900">{comment.authorName}</span>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 border border-dashed border-gray-100 rounded-2xl text-gray-400">
          <p className="text-xs">No comments submitted yet. Join the conversation!</p>
        </div>
      )}

    </div>
  );
};
export default DiscussionThread;
