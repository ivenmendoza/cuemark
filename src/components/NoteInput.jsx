import { useState, useRef } from 'react';
import { formatTime, generateId } from '../utils/timeUtils';

export default function NoteInput({ elapsedSeconds, onAddFeedback, disabled }) {
  const [text, setText] = useState('');
  const [capturedTimestamp, setCapturedTimestamp] = useState(null);
  const textareaRef = useRef(null);

  const handleChange = (e) => {
    const value = e.target.value;
    if (value.length > 0 && text.length === 0 && capturedTimestamp === null) {
      setCapturedTimestamp(elapsedSeconds);
    }
    setText(value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitNote();
    }
  };

  const submitNote = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const ts = capturedTimestamp ?? elapsedSeconds;
    const entry = {
      id: generateId(),
      timestampSeconds: ts,
      timestampLabel: formatTime(Math.floor(ts)),
      text: trimmed,
      isHighlight: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onAddFeedback(entry);
    setText('');
    setCapturedTimestamp(null);
    textareaRef.current?.focus();
  };

  const displayTimestamp = capturedTimestamp !== null ? capturedTimestamp : elapsedSeconds;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 bg-blue-100 text-blue-900 px-4 py-2 rounded-lg font-mono font-semibold text-lg">
          {formatTime(Math.floor(displayTimestamp))}
        </div>
        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Type feedback here... (Enter to save, Shift+Enter for new line)"
            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
            rows={3}
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-500">
              {capturedTimestamp !== null && (
                <span className="text-green-600 font-medium">
                  ✓ Timestamp captured at {formatTime(Math.floor(capturedTimestamp))}
                </span>
              )}
            </span>
            <button
              onClick={submitNote}
              disabled={disabled || !text.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
            >
              Add Note
            </button>
          </div>
        </div>
      </div>
      <div className="mt-3 text-sm text-gray-600 bg-gray-50 p-3 rounded">
        <strong>💡 Quick Tips:</strong>
        <ul className="list-disc list-inside mt-1 space-y-1">
          <li>Timestamp is captured automatically when you start typing</li>
          <li>
            Press{' '}
            <kbd className="px-1 py-0.5 bg-white border rounded text-xs">Enter</kbd> to save
            note
          </li>
          <li>
            Press{' '}
            <kbd className="px-1 py-0.5 bg-white border rounded text-xs">Shift + Enter</kbd>{' '}
            for multi-line notes
          </li>
        </ul>
      </div>
    </div>
  );
}
