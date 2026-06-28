import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBoard } from '../../context/BoardContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import MembersModal from './MembersModal.jsx';

export default function BoardNavbar() {
  const { board, activeUsers } = useBoard();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMembers, setShowMembers] = useState(false);

  const isOwner = board?.owner?._id === user?._id;

  return (
    <>
      <nav className="bg-black/30 backdrop-blur border-b border-white/10 px-6 py-3 flex items-center justify-between gap-4">
        {/* Left: back + board title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-white/70 hover:text-white transition flex items-center gap-1 text-sm flex-shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Boards
          </button>
          <span className="text-white/30">/</span>
          <h1 className="text-white font-semibold truncate">{board?.title}</h1>
        </div>

        {/* Right: presence + members button + user */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {/* Active users presence */}
          {activeUsers.length > 0 && (
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <div className="flex -space-x-2">
                {activeUsers.slice(0, 4).map((u, i) => (
                  <div
                    key={i}
                    title={u.name}
                    className="w-7 h-7 rounded-full bg-indigo-500 border-2 border-slate-900 flex items-center justify-center text-white text-xs font-semibold"
                  >
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                ))}
                {activeUsers.length > 4 && (
                  <div className="w-7 h-7 rounded-full bg-slate-600 border-2 border-slate-900 flex items-center justify-center text-white text-xs">
                    +{activeUsers.length - 4}
                  </div>
                )}
              </div>
              <span className="text-white/50 text-xs">{activeUsers.length} online</span>
            </div>
          )}

          {/* Members button */}
          <button
            onClick={() => setShowMembers(true)}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm px-3 py-1.5 rounded-lg transition border border-white/10"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="hidden sm:inline">
              {isOwner ? 'Members' : 'Members'}
            </span>
            <span className="bg-white/20 text-white text-xs px-1.5 py-0.5 rounded-full">
              {board?.members?.length || 0}
            </span>
          </button>

          {/* Current user + sign out */}
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-semibold"
              title={user?.name}
            >
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <button
              onClick={logout}
              className="text-white/50 hover:text-white text-xs transition hidden sm:block"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>

      {showMembers && <MembersModal onClose={() => setShowMembers(false)} />}
    </>
  );
}
