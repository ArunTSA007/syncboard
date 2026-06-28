import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BoardProvider, useBoard } from '../context/BoardContext.jsx';
import { useSocket } from '../hooks/useSocket.js';
import * as boardService from '../services/board.service.js';
import toast from 'react-hot-toast';
import KanbanBoard from '../components/board/KanbanBoard.jsx';
import BoardNavbar from '../components/board/BoardNavbar.jsx';

function BoardPageInner() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { initBoard, setLoading, loading, board } = useBoard();

  useSocket(id);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await boardService.getBoard(id);
        initBoard(res.data.data);
      } catch {
        toast.error('Board not found or access denied');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading board...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: board?.background ? board.background + '22' : '#0f172a' }}>
      <BoardNavbar />
      <KanbanBoard />
    </div>
  );
}

export default function BoardPage() {
  return (
    <BoardProvider>
      <BoardPageInner />
    </BoardProvider>
  );
}
