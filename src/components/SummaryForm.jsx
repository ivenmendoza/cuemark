export default function SummaryForm({ summary, onSummaryChange }) {
  const textareaClass =
    'w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none';
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Session Summary</h2>
      <div className="space-y-4">
        <div>
          <label className={labelClass}>Strengths</label>
          <textarea
            value={summary.strengths}
            onChange={(e) => onSummaryChange({ ...summary, strengths: e.target.value })}
            className={textareaClass}
            rows={4}
            placeholder="What did the student do well? Key strengths..."
          />
        </div>
        <div>
          <label className={labelClass}>Growth Areas</label>
          <textarea
            value={summary.growthAreas}
            onChange={(e) => onSummaryChange({ ...summary, growthAreas: e.target.value })}
            className={textareaClass}
            rows={4}
            placeholder="What can be improved? Areas for development..."
          />
        </div>
        <div>
          <label className={labelClass}>Next Focus</label>
          <textarea
            value={summary.nextFocus}
            onChange={(e) => onSummaryChange({ ...summary, nextFocus: e.target.value })}
            className={textareaClass}
            rows={3}
            placeholder="What should the student focus on in their next practice or performance?"
          />
        </div>
        <div>
          <label className={labelClass}>Overall Comments</label>
          <textarea
            value={summary.overallComments}
            onChange={(e) => onSummaryChange({ ...summary, overallComments: e.target.value })}
            className={textareaClass}
            rows={4}
            placeholder="Any additional observations, encouragement, or context..."
          />
        </div>
      </div>
    </div>
  );
}
