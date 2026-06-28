import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import CardModal from './CardModal.jsx';

const LABEL_COLORS = {
  none: null,
  bug: 'bg-red-500',
  feature: 'bg-indigo-500',
  improvement: 'bg-yellow-500',
  urgent: 'bg-orange-500',
};

export default function CardComponent({ card, onEdit, onDelete, columnId, isDragging }) {
  const [showModal, setShowModal] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging } = useSortable({
    id: card._id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.4 : 1,
  };

  if (isDragging) {
    return (
      <div className="bg-slate-700 border border-indigo-400 rounded-lg p-3 shadow-2xl cursor-grabbing">
        <p className="text-white text-sm font-medium">{card.title}</p>
      </div>
    );
  }

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className="bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 rounded-lg p-3 cursor-grab active:cursor-grabbing group transition"
        onClick={() => setShowModal(true)}
      >
        {card.label && card.label !== 'none' && (
          <span className={`inline-block px-2 py-0.5 rounded text-white text-xs font-medium mb-2 ${LABEL_COLORS[card.label]}`}>
            {card.label}
          </span>
        )}
        <p className="text-white text-sm font-medium leading-snug">{card.title}</p>
        {card.description && (
          <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">{card.description}</p>
        )}
        <div className="flex items-center justify-between mt-2.5">
          <div className="flex items-center gap-1.5 text-slate-500">
            <div className="w-5 h-5 bg-slate-700 rounded-full flex items-center justify-center text-xs">
              {card.createdBy?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <span className="text-xs hidden group-hover:block">{card.createdBy?.name}</span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(card._id, columnId); }}
            className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition p-0.5 rounded"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {showModal && (
        <CardModal
          card={card}
          onClose={() => setShowModal(false)}
          onSave={async (updates) => { await onEdit(card._id, updates); setShowModal(false); }}
          onDelete={() => { onDelete(card._id, columnId); setShowModal(false); }}
        />
      )}
    </>
  );
}
