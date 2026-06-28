import { useState } from 'react';

const LABELS = ['none', 'bug', 'feature', 'improvement', 'urgent'];
const LABEL_STYLES = {
  none: 'bg-slate-700 text-slate-300',
  bug: 'bg-red-600 text-white',
  feature: 'bg-indigo-600 text-white',
  improvement: 'bg-yellow-600 text-white',
  urgent: 'bg-orange-600 text-white',
};

export default function CardModal({ card, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({ title: card.title, description: card.description || '', label: card.label || 'none' });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setLoading(true);
    await onSave(form);
    setLoading(false);
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 className="text-white font-bold">Edit Card</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Add a description..."
              rows={4}
              className="w-full bg-slate-900 border border-slate-600 text-white placeholder-slate-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition resize-none"
            />
          </div>

          {/* Label */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Label</label>
            <div className="flex flex-wrap gap-2">
              {LABELS.map((label) => (
                <button
                  key={label}
                  onClick={() => setForm(p => ({ ...p, label }))}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition ${
                    form.label === label
                      ? `${LABEL_STYLES[label]} ring-2 ring-white ring-offset-2 ring-offset-slate-800`
                      : `${LABEL_STYLES[label]} opacity-50 hover:opacity-80`
                  }`}
                >
                  {label === 'none' ? 'No label' : label}
                </button>
              ))}
            </div>
          </div>

          {/* Meta */}
          <div className="bg-slate-900 rounded-lg p-3 text-xs text-slate-400 space-y-1">
            <p>Created by <span className="text-slate-200">{card.createdBy?.name || 'Unknown'}</span></p>
            <p>Created <span className="text-slate-200">{new Date(card.createdAt).toLocaleDateString()}</span></p>
            {card.updatedAt !== card.createdAt && (
              <p>Updated <span className="text-slate-200">{new Date(card.updatedAt).toLocaleDateString()}</span></p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-700">
          <button
            onClick={onDelete}
            className="text-red-400 hover:text-red-300 text-sm transition flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete Card
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg px-4 py-2 text-sm transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-lg px-5 py-2 text-sm transition flex items-center gap-2"
            >
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
