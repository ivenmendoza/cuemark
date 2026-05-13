import { useState } from 'react';

const EVENTS = [
  { name: 'Extemporaneous Speaking', timeLimitSeconds: 420 },
  { name: 'Impromptu Speaking', timeLimitSeconds: 420 },
  { name: 'Original Oratory', timeLimitSeconds: 600 },
  { name: 'Informative Speaking', timeLimitSeconds: 600 },
  { name: 'Dramatic Interpretation', timeLimitSeconds: 600 },
  { name: 'Humorous Interpretation', timeLimitSeconds: 600 },
  { name: 'Duo Interpretation', timeLimitSeconds: 600 },
  { name: 'Program Oral Interpretation', timeLimitSeconds: 600 },
  { name: 'Prose', timeLimitSeconds: 600 },
  { name: 'Poetry', timeLimitSeconds: 600 },
  { name: 'Custom', timeLimitSeconds: 600 },
];

export default function SessionForm({
  metadata,
  timeLimit,
  gracePeriod,
  onMetadataChange,
  onTimeLimitChange,
  onGracePeriodChange,
}) {
  const [isCustomTime, setIsCustomTime] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(Math.floor(timeLimit / 60));
  const [customSeconds, setCustomSeconds] = useState(timeLimit % 60);

  const inputClass =
    'w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none';
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1';

  const handleEventChange = (eventName) => {
    onMetadataChange({ ...metadata, event: eventName });
    const found = EVENTS.find((e) => e.name === eventName);
    if (found) {
      onTimeLimitChange(found.timeLimitSeconds);
      setIsCustomTime(eventName === 'Custom');
    }
  };

  const applyCustomTime = () => {
    const total = customMinutes * 60 + customSeconds;
    onTimeLimitChange(total);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Session Information</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className={labelClass}>Student Name *</label>
          <input
            type="text"
            value={metadata.studentName}
            onChange={(e) => onMetadataChange({ ...metadata, studentName: e.target.value })}
            className={inputClass}
            placeholder="Enter student name"
          />
        </div>
        <div>
          <label className={labelClass}>Event *</label>
          <select
            value={metadata.event}
            onChange={(e) => handleEventChange(e.target.value)}
            className={inputClass}
          >
            <option value="">Select an event...</option>
            {EVENTS.map((ev) => (
              <option key={ev.name} value={ev.name}>
                {ev.name} ({Math.floor(ev.timeLimitSeconds / 60)}:00)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Speech Title / Topic</label>
          <input
            type="text"
            value={metadata.speechTitle}
            onChange={(e) => onMetadataChange({ ...metadata, speechTitle: e.target.value })}
            className={inputClass}
            placeholder="Enter speech title"
          />
        </div>
        <div>
          <label className={labelClass}>Date</label>
          <input
            type="date"
            value={metadata.date}
            onChange={(e) => onMetadataChange({ ...metadata, date: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Coach Name</label>
          <input
            type="text"
            value={metadata.coachName || ''}
            onChange={(e) => onMetadataChange({ ...metadata, coachName: e.target.value })}
            className={inputClass}
            placeholder="Your name"
          />
        </div>
        <div>
          <label className={labelClass}>Session Type</label>
          <input
            type="text"
            value={metadata.sessionType || ''}
            onChange={(e) => onMetadataChange({ ...metadata, sessionType: e.target.value })}
            className={inputClass}
            placeholder="Tournament / Practice / Class"
          />
        </div>
      </div>

      {isCustomTime && (
        <div className="border-t pt-4 mt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Custom Time Limit</h3>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="block text-xs text-gray-600 mb-1">Minutes</label>
              <input
                type="number"
                min="0"
                max="60"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(parseInt(e.target.value) || 0)}
                onBlur={applyCustomTime}
                className={inputClass}
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-600 mb-1">Seconds</label>
              <input
                type="number"
                min="0"
                max="59"
                value={customSeconds}
                onChange={(e) => setCustomSeconds(parseInt(e.target.value) || 0)}
                onBlur={applyCustomTime}
                className={inputClass}
              />
            </div>
            <button
              onClick={applyCustomTime}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Update
            </button>
          </div>
        </div>
      )}

      <div className="border-t pt-4 mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Grace Period (seconds)
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            max="120"
            value={gracePeriod}
            onChange={(e) => onGracePeriodChange(parseInt(e.target.value) || 0)}
            className={`${inputClass} max-w-xs`}
          />
          <span className="text-sm text-gray-500 flex items-center">
            Time allowed after limit before penalty
          </span>
        </div>
      </div>
    </div>
  );
}
