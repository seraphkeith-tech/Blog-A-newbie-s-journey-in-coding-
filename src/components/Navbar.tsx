/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Users, Code2, Terminal } from 'lucide-react';
import { ActiveTab, Presence } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onlineUsers: Presence[];
  currentUserSession: Presence | null;
  isAdmin: boolean;
  onLoginAsAdmin: () => void;
  onLogoutAdmin: () => void;
  adminEmail: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onlineUsers,
  currentUserSession,
  isAdmin,
  onLoginAsAdmin,
  onLogoutAdmin,
  adminEmail
}) => {
  return (
    <header className="border-b border-gray-100 bg-white sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo & Identity */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-gray-950 to-gray-800 p-2.5 rounded-xl shadow-md text-white">
              <Terminal size={22} className="text-emerald-400" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <h1 className="text-lg font-bold text-gray-900 tracking-tight font-sans">
                  Keith Kazungu
                </h1>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.5 rounded-md font-mono font-semibold">
                  Engineering Blog
                </span>
              </div>
              <p className="text-xs text-gray-500 font-sans tracking-wide">
                Starehe Technical Training Institute
              </p>
            </div>
          </div>

          {/* Tab Navigation Menu */}
          <nav className="hidden md:flex items-center gap-1 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
            <button
              id="tab-posts-btn"
              onClick={() => setActiveTab('posts')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeTab === 'posts'
                  ? 'bg-white text-gray-900 shadow-sm border border-gray-100 font-semibold'
                  : 'text-gray-500 hover:text-gray-950 hover:bg-gray-100'
              }`}
            >
              <BookOpen size={16} />
              Journey Articles
            </button>
            <button
              id="tab-collab-btn"
              onClick={() => setActiveTab('collab')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative cursor-pointer ${
                activeTab === 'collab'
                  ? 'bg-white text-gray-900 shadow-sm border border-gray-100 font-semibold'
                  : 'text-gray-500 hover:text-emerald-950 hover:bg-emerald-50'
              }`}
            >
              <Users size={16} className={activeTab === 'collab' ? 'text-emerald-500' : ''} />
              Markdown Co-Edit
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </button>
            <button
              id="tab-about-btn"
              onClick={() => setActiveTab('about')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeTab === 'about'
                  ? 'bg-white text-gray-900 shadow-sm border border-gray-100 font-semibold'
                  : 'text-gray-500 hover:text-gray-950 hover:bg-gray-100'
              }`}
            >
              <Code2 size={16} />
              About Keith
            </button>
          </nav>

          {/* Admin Operations & Active Collaborators List */}
          <div className="flex items-center gap-4">
            
            {/* Live Presence Count */}
            <div className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-full">
              <span className="relative flex h-2 w-2 mr-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-mono font-semibold text-gray-600">
                {onlineUsers.length} Online
              </span>
            </div>

            {/* Admin trigger */}
            <div className="flex items-center">
              {isAdmin ? (
                <div className="flex items-center gap-2">
                  <span className="hidden lg:inline text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-lg font-mono">
                    Admin Session: {adminEmail?.split('@')[0]}
                  </span>
                  <button
                    id="admin-logout-btn"
                    onClick={onLogoutAdmin}
                    className="text-xs bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-700 font-medium px-3.5 py-1.5 rounded-lg border border-gray-200 transition-colors cursor-pointer"
                  >
                    Logout Admin
                  </button>
                </div>
              ) : (
                <button
                  id="admin-login-btn"
                  onClick={onLoginAsAdmin}
                  className="text-xs bg-gray-950 hover:bg-gray-900 text-white font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Keith Portal
                </button>
              )}
            </div>

          </div>
        </div>

        {/* Desktop Active Presence Cursors list */}
        {onlineUsers.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-3 pt-1 border-t border-dashed border-gray-100">
            <span className="text-[11px] font-mono font-medium text-gray-400 uppercase tracking-wider mr-2">
              Collaborators Active:
            </span>
            {onlineUsers.map((user) => {
              const isCurrent = currentUserSession?.id === user.id;
              return (
                <div
                  key={user.id}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border shadow-xs transition-transform duration-200"
                  style={{
                    backgroundColor: `${user.color}12`,
                    borderColor: user.color,
                    color: user.color,
                  }}
                >
                  <div
                    className="h-1.5 w-1.5 rounded-full animate-pulse"
                    style={{ backgroundColor: user.color }}
                  />
                  <span>
                    {user.userName} {isCurrent ? '(You)' : ''}
                  </span>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </header>
  );
};
export default Navbar;
