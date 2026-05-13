export default function RecordingModeSelector({ selectedMode, onModeChange, disabled = false }) {
  const labelClass =
    'flex items-center gap-3 p-3 rounded-lg border-2 border-gray-200 hover:border-purple-300 cursor-pointer transition-colors has-[:checked]:border-purple-600 has-[:checked]:bg-purple-50';
  const radioClass = 'w-4 h-4 text-purple-600 focus:ring-purple-500';

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <label className="block text-sm font-medium text-gray-700 mb-3">Recording Mode</label>
      <div className="space-y-2">
        <label className={labelClass}>
          <input
            type="radio"
            name="recording-mode"
            value="none"
            checked={selectedMode === 'none'}
            onChange={(e) => onModeChange(e.target.value)}
            disabled={disabled}
            className={radioClass}
          />
          <div className="flex-1">
            <div className="font-medium text-gray-900">No Recording</div>
            <div className="text-sm text-gray-600">Timer and notes only</div>
          </div>
        </label>
        <label className={labelClass}>
          <input
            type="radio"
            name="recording-mode"
            value="audio"
            checked={selectedMode === 'audio'}
            onChange={(e) => onModeChange(e.target.value)}
            disabled={disabled}
            className={radioClass}
          />
          <div className="flex-1">
            <div className="font-medium text-gray-900">Audio Only</div>
            <div className="text-sm text-gray-600">Record audio (~10-15 MB for 10 min)</div>
          </div>
        </label>
        <label className={labelClass}>
          <input
            type="radio"
            name="recording-mode"
            value="video"
            checked={selectedMode === 'video'}
            onChange={(e) => onModeChange(e.target.value)}
            disabled={disabled}
            className={radioClass}
          />
          <div className="flex-1">
            <div className="font-medium text-gray-900">Video (Medium Quality)</div>
            <div className="text-sm text-gray-600">
              Record video with audio (640x480, ~50-80 MB for 10 min)
            </div>
          </div>
        </label>
      </div>
      {disabled && (
        <p className="mt-3 text-sm text-amber-600 flex items-start gap-2">
          <svg
            className="w-5 h-5 flex-shrink-0 mt-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <span>Recording mode cannot be changed once the timer has started</span>
        </p>
      )}
    </div>
  );
}
