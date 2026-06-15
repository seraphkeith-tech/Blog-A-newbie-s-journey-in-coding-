/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Heart, Calendar, MessageSquare, ChevronRight, BookOpen, ThumbsUp } from 'lucide-react';
import { BlogPost } from '../types';
import { compileMarkdownToHtml } from '../utils';

interface BlogPostCardProps {
  posts: BlogPost[];
  selectedPost: BlogPost | null;
  onSelectPost: (post: BlogPost) => void;
  onIncrementLike: (post: BlogPost) => void;
  likesLoading: Record<string, boolean>;
  isAdmin: boolean;
  onEditPost: (post: BlogPost) => void;
  onDeletePost: (postId: string) => void;
  children?: React.ReactNode; // For nested DiscussionThread
}

export const BlogPostCard: React.FC<BlogPostCardProps> = ({
  posts,
  selectedPost,
  onSelectPost,
  onIncrementLike,
  likesLoading,
  isAdmin,
  onEditPost,
  onDeletePost,
  children
}) => {
  return (
    <div id="blog-panel" className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 font-sans">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: List of articles (Span 5 on large screens) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <BookOpen size={18} className="text-emerald-500" />
              Keith&apos;s Engineering Odyssey
            </h3>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-mono">
              {posts.length} Posts
            </span>
          </div>

          <div className="space-y-4">
            {posts.map((post) => {
              const isSelected = selectedPost?.id === post.id;
              return (
                <div
                  id={`post-card-${post.id}`}
                  key={post.id}
                  onClick={() => onSelectPost(post)}
                  className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? 'bg-white border-emerald-500 shadow-md ring-1 ring-emerald-500/10'
                      : 'bg-white border-gray-100 hover:border-gray-200 hover:shadow-xs'
                  }`}
                >
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {post.tags.slice(0, 3).map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-gray-50 text-gray-600 border border-gray-100 px-2 py-0.5 rounded-md font-mono"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h4 className="text-sm font-bold text-gray-950 line-clamp-2 hover:text-emerald-700 transition-colors">
                    {post.title}
                  </h4>
                  
                  <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50 text-[11px] text-gray-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-2 text-emerald-600 font-semibold bg-emerald-50/50 px-2.5 py-1 rounded-md">
                      <Heart size={11} className="fill-emerald-500 text-emerald-500" />
                      {post.likesCount} Loves
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Selected Article Details & Comments (Span 7) */}
        <div className="lg:col-span-7">
          {selectedPost ? (
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-xs">
              
              {/* Header */}
              <div className="border-b border-gray-100 pb-5 mb-6">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  {selectedPost.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-lg font-mono font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 leading-tight">
                  {selectedPost.title}
                </h2>

                <div className="flex items-center justify-between gap-4 mt-4 text-xs text-gray-400 font-mono">
                  <div className="flex items-center gap-3">
                    <div className="h-7 w-7 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                      KK
                    </div>
                    <div>
                      <p className="text-gray-700 font-sans font-semibold">Keith Kazungu</p>
                      <p className="text-[10px] text-gray-400">Published {new Date(selectedPost.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Likes trigger */}
                    <button
                      id={`like-btn-${selectedPost.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onIncrementLike(selectedPost);
                      }}
                      disabled={likesLoading[selectedPost.id]}
                      className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs transition-transform transform active:scale-95 disabled:opacity-50 shadow-xs hover:shadow-md cursor-pointer"
                    >
                      <ThumbsUp size={13} />
                      <span>
                        {likesLoading[selectedPost.id] ? 'Loving...' : `${selectedPost.likesCount} Loves`}
                      </span>
                    </button>

                    {isAdmin && (
                      <>
                        <button
                          id={`edit-btn-${selectedPost.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditPost(selectedPost);
                          }}
                          className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white font-bold px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          id={`delete-btn-${selectedPost.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeletePost(selectedPost.id);
                          }}
                          className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white font-bold px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Parsed Markdown Body */}
              <div 
                id="article-content-body"
                className="prose max-w-none text-sm text-gray-700 leading-relaxed space-y-4"
                dangerouslySetInnerHTML={{ __html: compileMarkdownToHtml(selectedPost.content) }}
              />

              {/* Children Slot: Discussion Thread & Instant Feedback */}
              <div className="mt-12 pt-8 border-t border-gray-100">
                {children}
              </div>

            </div>
          ) : (
            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="bg-white p-4 rounded-full shadow-xs border border-gray-100 text-gray-400 mb-4">
                <BookOpen size={36} />
              </div>
              <h4 className="text-base font-bold text-gray-900">Select an odyssey log</h4>
              <p className="text-xs text-gray-500 max-w-sm mt-1.5">
                Click on any article in the history menu to review Keith&apos;s hurdles, and explore interactive diagnostic comments syncing in real-time.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
export default BlogPostCard;
