import { useState } from 'react';

export default function AddColumnForm({ onAdd }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim());
    setTitle('');
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex-shrink-0 w-72 h-12 flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white/70 hover:text-white rounded-xl px-4 text-sm font-medium transition border border-white/10 hover:border-white/20"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Column
      </button>
    );
  }

  return (
    <div className="flex-shrink-0 w-72">
      <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-3">
        <form onSubmit={handleSubmit} className="space-y-2">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Column title..."
            className="w-full bg-slate-800 border border-slate-600 text-white placeholder-slate-500 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 transition"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg py-1.5 text-sm transition"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => { setIsOpen(false); setTitle(''); }}
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg py-1.5 text-sm transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
