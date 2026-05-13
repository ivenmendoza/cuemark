import { formatTime } from '../utils/timeUtils';

export default function Timer({
  elapsedSeconds,
  isRunning,
  isPaused,
  timeLimit,
  gracePeriod,
  onStart,
  onPause,
  onResume,
  onStop,
  onReset,
}) {
  const status = (() => {
    if (elapsedSeconds >= timeLimit + gracePeriod) return 'over-grace';
    if (elapsedSeconds >= timeLimit) return 'over-time';
    if (elapsedSeconds >= timeLimit - 30) return 'warning';
    return 'normal';
  })();

  const statusColors = {
    normal: 'bg-green-100 border-green-400 text-green-900',
    warning: 'bg-yellow-100 border-yellow-400 text-yellow-900',
    'over-time': 'bg-red-100 border-red-400 text-red-900',
    'over-grace': 'bg-red-200 border-red-600 text-red-950',
  };

  const btnClass = 'px-4 py-2 rounded-lg font-semibold transition-colors';

  return (
    <div className="w-full bg-white rounded-lg shadow-lg p-6 mb-6">
      <div
        className={`text-center mb-6 p-8 rounded-lg border-4 ${statusColors[status]} transition-colors`}
      >
        <div className="text-6xl font-mono font-bold mb-2">
          {formatTime(Math.floor(elapsedSeconds))}
        </div>
        <div className="text-sm font-medium opacity-75">
          Limit: {formatTime(timeLimit)}{' '}
          {gracePeriod > 0 && `(+${gracePeriod}s grace)`}
        </div>
        {status === 'warning' && (
          <div className="text-sm font-semibold mt-2">⚠️ Approaching Time Limit</div>
        )}
        {status === 'over-time' && (
          <div className="text-sm font-semibold mt-2">⏱️ Over Time (Grace Period)</div>
        )}
        {status === 'over-grace' && (
          <div className="text-sm font-semibold mt-2">🛑 Over Grace Period</div>
        )}
      </div>
      <div className="flex flex-wrap gap-3 justify-center">
        {!isRunning && !isPaused && (
          <button
            onClick={onStart}
            className={`${btnClass} bg-green-600 hover:bg-green-700 text-white`}
          >
            ▶️ Start
          </button>
        )}
        {isRunning && !isPaused && (
          <button
            onClick={onPause}
            className={`${btnClass} bg-yellow-600 hover:bg-yellow-700 text-white`}
          >
            ⏸️ Pause
          </button>
        )}
        {isPaused && (
          <button
            onClick={onResume}
            className={`${btnClass} bg-blue-600 hover:bg-blue-700 text-white`}
          >
            ▶️ Resume
          </button>
        )}
        {(isRunning || isPaused) && (
          <button
            onClick={onStop}
            className={`${btnClass} bg-red-600 hover:bg-red-700 text-white`}
          >
            ⏹️ Stop
          </button>
        )}
        <button
          onClick={onReset}
          className={`${btnClass} bg-gray-600 hover:bg-gray-700 text-white`}
        >
          🔄 Reset
        </button>
      </div>
    </div>
  );
}
