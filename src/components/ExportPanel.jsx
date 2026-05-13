import { useState } from 'react';
import { buildReport, buildMailtoLink } from '../utils/exportUtils';
import { copyToClipboard } from '../utils/timeUtils';

export default function ExportPanel({
  metadata,
  feedbackEntries,
  summary,
  totalTime,
  hasRecording,
}) {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const reportText = buildReport(metadata, feedbackEntries, summary, totalTime, hasRecording);

  const handleCopy = async () => {
    console.log('Copy button clicked');
    try {
      const success = await copyToClipboard(reportText);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else {
        alert('Failed to copy to clipboard. Please try again.');
      }
    } catch (e) {
      console.error('Copy error:', e);
      alert('Failed to copy to clipboard. Please try again.');
    }
  };

  const handlePrint = () => {
    console.log('Print button clicked');
    try {
      window.print();
    } catch (e) {
      console.error('Print error:', e);
      alert('Failed to open print dialog. Please try again.');
    }
  };

  const handleEmail = () => {
    console.log('Email button clicked');
    try {
      const link = buildMailtoLink(metadata, reportText);
      console.log('Generated mailto link:', link.substring(0, 100) + '...');
      if (
        reportText.length > 1800 &&
        !window.confirm(
          `The feedback is quite long and may be truncated in the email. Consider using "Copy to Clipboard" instead and pasting into your email client.\n\nContinue with mailto link anyway?`
        )
      )
        return;
      window.location.href = link;
    } catch (e) {
      console.error('Email error:', e);
      alert('Failed to open email client. Please try again.');
    }
  };

  const btnClass = 'flex-1 px-4 py-3 rounded-lg font-semibold transition-colors text-white';

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Export & Share</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <button
          onClick={handleCopy}
          className={`${btnClass} ${copied ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {copied ? '✓ Copied!' : '📋 Copy'}
        </button>
        <button onClick={handlePrint} className={`${btnClass} bg-purple-600 hover:bg-purple-700`}>
          🖨️ Print
        </button>
        <button onClick={handleEmail} className={`${btnClass} bg-green-600 hover:bg-green-700`}>
          📧 Email
        </button>
        <button
          onClick={() => setShowPreview(!showPreview)}
          className={`${btnClass} bg-gray-600 hover:bg-gray-700`}
        >
          {showPreview ? '👁️ Hide' : '👁️ Preview'}
        </button>
      </div>
      {showPreview && (
        <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 max-h-96 overflow-y-auto">
          <pre className="text-sm whitespace-pre-wrap font-mono">{reportText}</pre>
        </div>
      )}
      <div className="print-only">
        <pre className="whitespace-pre-wrap">{reportText}</pre>
      </div>
      <div className="mt-4 text-sm text-gray-600 bg-blue-50 p-3 rounded">
        <strong>Export Options:</strong>
        <ul className="list-disc list-inside mt-1 space-y-1">
          <li>
            <strong>Copy:</strong> Copy formatted text to clipboard for pasting anywhere
          </li>
          <li>
            <strong>Print:</strong> Open print dialog (use &quot;Save as PDF&quot; for PDF export)
          </li>
          <li>
            <strong>Email:</strong> Open email client with pre-filled feedback
          </li>
          <li>
            <strong>Preview:</strong> View the formatted export before sharing
          </li>
        </ul>
      </div>
    </div>
  );
}
