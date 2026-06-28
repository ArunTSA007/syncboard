import { useState, useRef } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useBoard } from '../../context/BoardContext.jsx';
import { getSocket } from '../../services/socket.service.js';
import * as columnService from '../../services/column.service.js';
import * as cardService from '../../services/card.service.js';
import toast from 'react-hot-toast';
import ColumnComponent from '../columns/ColumnComponent.jsx';
import CardComponent from '../cards/CardComponent.jsx';
import AddColumnForm from '../columns/AddColumnForm.jsx';

export default function KanbanBoard() {
  const {
    board, columns, cards,
    addColumn, removeColumn, editColumn,
    addCard, editCard, removeCard, moveCardLocal,
  } = useBoard();
  const socket = getSocket();

  const [activeCard, setActiveCard] = useState(null);
  // Track which column the dragged card is currently hovering over
  const overedColumnId = useRef(null);
  // Track the index position within that column
  const overedIndex = useRef(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const getCardsForColumn = (columnId) =>
    cards.filter((c) => c.columnId === columnId).sort((a, b) => a.order - b.order);

  // ── Column handlers ────────────────────────────────────────────────────────
  const handleAddColumn = async (title) => {
    try {
      const res = await columnService.createColumn({ title, boardId: board._id });
      const col = res.data.data.column;
      addColumn(col);
      socket?.emit('column-created', { boardId: board._id, column: col });
      toast.success('Column added');
    } catch {
      toast.error('Failed to add column');
    }
  };

  const handleDeleteColumn = async (columnId) => {
    if (!window.confirm('Delete this column and all its cards?')) return;
    try {
      await columnService.deleteColumn(columnId);
      removeColumn(columnId);
      socket?.emit('column-deleted', { boardId: board._id, columnId });
      toast.success('Column deleted');
    } catch {
      toast.error('Failed to delete column');
    }
  };

  const handleEditColumn = async (columnId, title) => {
    try {
      const res = await columnService.updateColumn(columnId, { title });
      const col = res.data.data.column;
      editColumn(col);
      socket?.emit('column-updated', { boardId: board._id, column: col });
    } catch {
      toast.error('Failed to update column');
    }
  };

  // ── Card handlers ──────────────────────────────────────────────────────────
  const handleAddCard = async (columnId, title) => {
    try {
      const res = await cardService.createCard({ title, boardId: board._id, columnId });
      const card = res.data.data.card;
      addCard(card);
      socket?.emit('card-created', { boardId: board._id, card });
      toast.success('Card added');
    } catch {
      toast.error('Failed to add card');
    }
  };

  const handleEditCard = async (cardId, updates) => {
    try {
      const res = await cardService.updateCard(cardId, updates);
      const card = res.data.data.card;
      editCard(card);
      socket?.emit('card-updated', { boardId: board._id, card });
      toast.success('Card updated');
    } catch {
      toast.error('Failed to update card');
    }
  };

  const handleDeleteCard = async (cardId, columnId) => {
    try {
      await cardService.deleteCard(cardId);
      removeCard(cardId);
      socket?.emit('card-deleted', { boardId: board._id, cardId, columnId });
      toast.success('Card deleted');
    } catch {
      toast.error('Failed to delete card');
    }
  };

  // ── Drag & Drop ────────────────────────────────────────────────────────────
  const handleDragStart = ({ active }) => {
    const card = cards.find((c) => c._id === active.id);
    if (card) {
      setActiveCard(card);
      overedColumnId.current = card.columnId;
      overedIndex.current = null;
    }
  };

  const handleDragOver = ({ active, over }) => {
    if (!over) return;

    const draggedCard = cards.find((c) => c._id === active.id);
    if (!draggedCard) return;

    // over.id is either a card._id or a column._id (droppable)
    const overCard = cards.find((c) => c._id === over.id);
    const targetColumnId = overCard ? overCard.columnId : over.id;

    // Track where we're hovering
    overedColumnId.current = targetColumnId;

    if (overCard) {
      const colCards = getCardsForColumn(targetColumnId);
      overedIndex.current = colCards.findIndex((c) => c._id === overCard._id);
    } else {
      // Dropped directly on column — append at end
      overedIndex.current = getCardsForColumn(targetColumnId).length;
    }

    // Optimistic UI update — move locally so it looks instant
    if (draggedCard.columnId !== targetColumnId) {
      moveCardLocal(
        { ...draggedCard, columnId: targetColumnId },
        draggedCard.columnId,
        targetColumnId
      );
    }
  };

  const handleDragEnd = async ({ active, over }) => {
    const movedCard = activeCard;
    setActiveCard(null);

    if (!over || !movedCard) return;

    const overCard = cards.find((c) => c._id === over.id);
    const targetColumnId = overCard ? overCard.columnId : over.id;

    // Compute final index
    const colCards = getCardsForColumn(targetColumnId).filter((c) => c._id !== movedCard._id);
    let targetIndex;
    if (overCard && overCard._id !== movedCard._id) {
      targetIndex = colCards.findIndex((c) => c._id === overCard._id);
      if (targetIndex === -1) targetIndex = colCards.length;
    } else {
      targetIndex = colCards.length;
    }

    try {
      const res = await cardService.moveCard(movedCard._id, {
        targetColumnId,
        targetIndex,
      });
      const updated = res.data.data.card;
      editCard(updated);
      socket?.emit('card-moved', {
        boardId: board._id,
        card: updated,
        sourceColumnId: movedCard.columnId,
        targetColumnId,
      });
    } catch {
      toast.error('Failed to move card');
      // On failure, refetch would be ideal — for now just show error
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex-1 overflow-x-auto">
        <div className="flex gap-4 p-6" style={{ minHeight: 'calc(100vh - 64px)' }}>
          {columns.map((column) => (
            <ColumnComponent
              key={column._id}
              column={column}
              cards={getCardsForColumn(column._id)}
              onDeleteColumn={handleDeleteColumn}
              onEditColumn={handleEditColumn}
              onAddCard={handleAddCard}
              onEditCard={handleEditCard}
              onDeleteCard={handleDeleteCard}
            />
          ))}
          <AddColumnForm onAdd={handleAddColumn} />
        </div>
      </div>

      <DragOverlay>
        {activeCard && (
          <div className="rotate-2 opacity-90 scale-105">
            <CardComponent card={activeCard} isDragging />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
