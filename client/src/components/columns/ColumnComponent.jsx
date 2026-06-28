import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import CardComponent from '../cards/CardComponent.jsx';
import AddCardForm from '../cards/AddCardForm.jsx';

export default function ColumnComponent({ column, cards, onDeleteColumn, onEditColumn, onAddCard, onEditCard, onDeleteCard }) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [showAddCard, setShowAddCard] = useState(false);

  const { setNodeRef, isOver } = useDroppable({ id: column._id });

  const handleTitleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onEditColumn(column._id, title.trim());
    setIsEditing(false);
  };

  return (
    <div className="flex-shrink-0 w-72 flex flex-col max-h-full">
      <div className={`bg-slate-900/80 backdrop-blur rounded-xl border flex flex-col max-h-full transition ${isOver ? 'border-indigo-500' : 'border-slate-700/50'}`}>
        {/* Column Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
          {isEditing ? (
            <form onSubmit={handleTitleSubmit} className="flex-1 flex gap-2">
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleTitleSubmit}
                className="flex-1 bg-slate-800 text-white text-sm px-2 py-1 rounded border border-indigo-500 focus:outline-none"
              />
            </form>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="text-white font-semibold text-sm hover:text-indigo-300 transition text-left flex-1 truncate"
            >
              {column.title}
            </button>
          )}
          <div className="flex items-center gap-1 ml-2">
            <span className="text-slate-500 text-xs bg-slate-800 px-2 py-0.5 rounded-full">{cards.length}</span>
            <button
              onClick={() => onDeleteColumn(column._id)}
              className="text-slate-500 hover:text-red-400 transition p-1 rounded ml-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Cards */}
        <div
          ref={setNodeRef}
          className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hide"
          style={{ minHeight: 60 }}
        >
          <SortableContext items={cards.map((c) => c._id)} strategy={verticalListSortingStrategy}>
            {cards.map((card) => (
              <CardComponent
                key={card._id}
                card={card}
                onEdit={onEditCard}
                onDelete={onDeleteCard}
                columnId={column._id}
              />
            ))}
          </SortableContext>

          {cards.length === 0 && (
            <div className="text-center py-6 text-slate-600 text-xs">
              Drop cards here
            </div>
          )}
        </div>

        {/* Add Card */}
        <div className="p-3 border-t border-slate-700/50">
          {showAddCard ? (
            <AddCardForm
              onAdd={(title) => { onAddCard(column._id, title); setShowAddCard(false); }}
              onCancel={() => setShowAddCard(false)}
            />
          ) : (
            <button
              onClick={() => setShowAddCard(true)}
              className="w-full flex items-center gap-2 text-slate-400 hover:text-white text-sm py-1.5 px-2 rounded-lg hover:bg-slate-800 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add card
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
