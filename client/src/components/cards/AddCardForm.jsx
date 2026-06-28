import { useState } from 'react';

export default function AddCardForm({ onAdd, onCancel }) {
  const [title, setTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim());
    setTitle('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <textarea
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); }
          if (e.key === 'Escape') onCancel();
        }}
        placeholder="Card title..."
        rows={2}
        className="w-full bg-slate-800 border border-indigo-500 text-white placeholder-slate-500 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg py-1.5 text-xs transition"
        >
          Add Card
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-slate-700 hover:bg-slate-600 text-white rounded-lg px-3 py-1.5 text-xs transition"
        >
          ✕
        </button>
      </div>
    </form>
  );
}
