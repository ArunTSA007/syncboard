import { createContext, useContext, useState, useCallback } from 'react';

const BoardContext = createContext(null);

export const BoardProvider = ({ children }) => {
  const [board, setBoard] = useState(null);
  const [columns, setColumns] = useState([]);
  const [cards, setCards] = useState([]);
  const [activeUsers, setActiveUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const initBoard = useCallback((data) => {
    setBoard(data.board);
    setColumns(data.columns || []);
    setCards(data.cards || []);
  }, []);

  // Column mutations
  const addColumn = useCallback((column) => {
    setColumns((prev) => [...prev, column].sort((a, b) => a.order - b.order));
  }, []);

  const editColumn = useCallback((updated) => {
    setColumns((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
  }, []);

  const removeColumn = useCallback((columnId) => {
    setColumns((prev) => prev.filter((c) => c._id !== columnId));
    setCards((prev) => prev.filter((c) => c.columnId !== columnId));
  }, []);

  // Card mutations
  const addCard = useCallback((card) => {
    setCards((prev) => [...prev, card]);
  }, []);

  const editCard = useCallback((updated) => {
    setCards((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
  }, []);

  const removeCard = useCallback((cardId) => {
    setCards((prev) => prev.filter((c) => c._id !== cardId));
  }, []);

  const moveCardLocal = useCallback((card, sourceColumnId, targetColumnId) => {
    setCards((prev) => prev.map((c) => (c._id === card._id ? { ...c, columnId: targetColumnId, order: card.order } : c)));
  }, []);

  return (
    <BoardContext.Provider value={{
      board, setBoard, columns, cards, activeUsers, setActiveUsers,
      loading, setLoading, initBoard,
      addColumn, editColumn, removeColumn,
      addCard, editCard, removeCard, moveCardLocal,
    }}>
      {children}
    </BoardContext.Provider>
  );
};

export const useBoard = () => {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error('useBoard must be used within BoardProvider');
  return ctx;
};
