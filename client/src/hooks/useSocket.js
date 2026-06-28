import { useEffect } from 'react';
import { getSocket } from '../services/socket.service.js';
import { useBoard } from '../context/BoardContext.jsx';

export const useSocket = (boardId) => {
  const {
    addCard, editCard, removeCard, moveCardLocal,
    addColumn, editColumn, removeColumn,
    setActiveUsers, setBoard,
  } = useBoard();

  useEffect(() => {
    if (!boardId) return;
    const socket = getSocket();
    if (!socket) return;

    socket.emit('join-board', boardId);

    socket.on('active-users', (users) => setActiveUsers(users));
    socket.on('user-joined', ({ activeUsers }) => setActiveUsers(activeUsers));
    socket.on('user-left', ({ activeUsers }) => setActiveUsers(activeUsers));

    // Card events
    socket.on('card-created', ({ card }) => addCard(card));
    socket.on('card-updated', ({ card }) => editCard(card));
    socket.on('card-deleted', ({ cardId }) => removeCard(cardId));
    socket.on('card-moved', ({ card }) => editCard(card));

    // Column events
    socket.on('column-created', ({ column }) => addColumn(column));
    socket.on('column-updated', ({ column }) => editColumn(column));
    socket.on('column-deleted', ({ columnId }) => removeColumn(columnId));

    // Board-level updates (e.g. members changed)
    socket.on('board-updated', ({ board }) => setBoard(board));

    return () => {
      socket.emit('leave-board', boardId);
      socket.off('active-users');
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('card-created');
      socket.off('card-updated');
      socket.off('card-deleted');
      socket.off('card-moved');
      socket.off('column-created');
      socket.off('column-updated');
      socket.off('column-deleted');
      socket.off('board-updated');
    };
  }, [boardId]);
};
