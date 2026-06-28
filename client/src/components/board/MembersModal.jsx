import { useState } from 'react';
import { useBoard } from '../../context/BoardContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { getSocket } from '../../services/socket.service.js';
import * as boardService from '../../services/board.service.js';
import toast from 'react-hot-toast';

export default function MembersModal({ onClose }) {
  const { board, setBoard } = useBoard();
  const { user } = useAuth();
  const socket = getSocket();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const isOwner = board?.owner?._id === user?._id;

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await boardService.inviteMember(board._id, email.trim());
      const updatedBoard = res.data.data.board;
      setBoard(updatedBoard);
      socket?.emit('board-updated', { boardId: board._id, board: updatedBoard });
      toast.success(`Invited ${email.trim()} successfully`);
      setEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to invite member');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (memberId, memberName) => {
    if (!window.confirm(`Remove ${memberName} from this board?`)) return;
    setRemovingId(memberId);
    try {
      const res = await boardService.removeMember(board._id, memberId);
      const updatedBoard = res.data.data.board;
      setBoard(updatedBoard);
      socket?.emit('board-updated', { boardId: board._id, board: updatedBoard });
      toast.success(`${memberName} removed from board`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <div>
            <h2 className="text-white font-bold text-lg">Board Members</h2>
            <p className="text-slate-400 text-xs mt-0.5">{board?.title}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Invite form — only owner can invite */}
          {isOwner && (
            <form onSubmit={handleInvite} className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">
                Invite by email
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="flex-1 bg-slate-900 border border-slate-600 text-white placeholder-slate-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
                />
                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition flex items-center gap-2 whitespace-nowrap"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Invite
                    </>
                  )}
                </button>
              </div>
              <p className="text-slate-500 text-xs">
                The user must already have a SyncBoard account.
              </p>
            </form>
          )}

          {/* Members list */}
          <div>
            <p className="text-sm font-medium text-slate-300 mb-3">
              Members ({board?.members?.length || 0})
            </p>
            <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-hide">
              {board?.members?.map((member) => {
                const isThisOwner = member._id === board.owner?._id;
                const isCurrentUser = member._id === user?._id;

                return (
                  <div
                    key={member._id}
                    className="flex items-center justify-between bg-slate-900 rounded-xl px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                        {member.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium flex items-center gap-2">
                          {member.name}
                          {isCurrentUser && (
                            <span className="text-xs text-indigo-400 font-normal">(you)</span>
                          )}
                        </p>
                        <p className="text-slate-400 text-xs">{member.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isThisOwner ? (
                        <span className="text-xs bg-indigo-900/60 text-indigo-300 px-2.5 py-1 rounded-full font-medium">
                          Owner
                        </span>
                      ) : (
                        <>
                          <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full">
                            Member
                          </span>
                          {/* Owner can remove any non-owner member */}
                          {isOwner && (
                            <button
                              onClick={() => handleRemove(member._id, member.name)}
                              disabled={removingId === member._id}
                              className="text-slate-500 hover:text-red-400 transition p-1.5 rounded-lg hover:bg-red-400/10 disabled:opacity-50"
                              title="Remove member"
                            >
                              {removingId === member._id ? (
                                <div className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              )}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
