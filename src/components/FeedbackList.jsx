import { useState } from 'react';

export default function FeedbackList({ entries, onEdit, onDelete, onToggleHighlight, hasRecording }) {
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setEditText(entry.text);
  };

  const saveEdit = (id) => {
    onEdit(id, editText);
    setEditingId(null);
    setEditText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const handleTimestampClick = (timestampSeconds) => {
    if (!hasRecording) return;
    const seekTo = Math.max(0, timestampSeconds - 5);
    if (window.seekVideoToTime) {
      window.seekVideoToTime(seekTo);
    } else if (window.seekAudioToTime) {
      window.seekAudioToTime(seekTo);
    }
  };

  if (entries.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <p className="text-gray-500 text-center py-8">
          No feedback entries yet. Start the timer and add notes as the student performs.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">
        Feedback Notes ({entries.length})
      </h2>
      <div className="space-y-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`border-l-4 ${
              entry.isHighlight
                ? 'border-yellow-400 bg-yellow-50'
                : 'border-blue-400 bg-gray-50'
            } p-4 rounded-r-lg hover:shadow-md transition-shadow`}
          >
            <div className="flex items-start gap-3">
              <button
                onClick={() => handleTimestampClick(entry.timestampSeconds)}
                disabled={!hasRecording}
                className={`flex-shrink-0 bg-blue-600 text-white px-3 py-1 rounded font-mono text-sm font-semibold transition-all ${
                  hasRecording
                    ? 'hover:bg-blue-700 hover:scale-105 cursor-pointer'
                    : 'opacity-75 cursor-default'
                }`}
                title={
                  hasRecording ? 'Click to play from this moment' : 'No recording available'
                }
              >
                {entry.timestampLabel}
              </button>
              <div className="flex-1">
                {editingId === entry.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      rows={3}
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveEdit(entry.id)}
                        className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="px-3 py-1 bg-gray-400 hover:bg-gray-500 text-white rounded text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-800 whitespace-pre-wrap">{entry.text}</p>
                )}
              </div>
              {editingId !== entry.id && (
                <div className="flex flex-col gap-1 flex-shrink-0">
                  <button
                    onClick={() => onToggleHighlight(entry.id)}
                    className="p-2 rounded hover:bg-gray-200 transition-colors text-sm"
                    title={entry.isHighlight ? 'Remove highlight' : 'Mark as highlight'}
                  >
                    {entry.isHighlight ? '⭐' : '☆'}
                  </button>
                  <button
                    onClick={() => startEdit(entry)}
                    className="p-2 rounded hover:bg-gray-200 transition-colors text-sm"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => onDelete(entry.id)}
                    className="p-2 rounded hover:bg-gray-200 transition-colors text-sm"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
