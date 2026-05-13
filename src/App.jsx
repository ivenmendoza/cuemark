import { useState, useEffect, useRef } from 'react';
import SessionForm from './components/SessionForm';
import RecordingModeSelector from './components/RecordingModeSelector';
import Timer from './components/Timer';
import NoteInput from './components/NoteInput';
import FeedbackList from './components/FeedbackList';
import SummaryForm from './components/SummaryForm';
import ExportPanel from './components/ExportPanel';
import AudioPlayer from './components/AudioPlayer';
import VideoPlayer from './components/VideoPlayer';
import {
  initStorage,
  saveSession,
  loadSession,
  deleteSession,
  clearLegacyLocalStorage,
} from './storage/db';
import { useAudioRecording } from './hooks/useAudioRecording';
import { useVideoRecording } from './hooks/useVideoRecording';
import { getTodayDate } from './utils/timeUtils';

function makeDefaultSession() {
  return {
    metadata: {
      studentName: '',
      event: '',
      speechTitle: '',
      date: getTodayDate(),
      coachName: '',
      sessionType: '',
    },
    timerState: {
      elapsedSeconds: 0,
      isRunning: false,
      isPaused: false,
      startTime: null,
      pausedTime: 0,
    },
    feedbackEntries: [],
    summary: { strengths: '', growthAreas: '', nextFocus: '', overallComments: '' },
    timeLimit: 600,
    gracePeriod: 30,
    recordingMode: 'audio',
    audioRecording: { blob: null, url: null, duration: 0, isRecording: false, hasRecording: false },
    videoRecording: { blob: null, url: null, duration: 0, isRecording: false, hasRecording: false },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [session, setSession] = useState(null);
  const [storageReady, setStorageReady] = useState(false);
  const [activeTab, setActiveTab] = useState('feedback');
  const timerIntervalRef = useRef(null);

  const { startRecording: startAudio, stopRecording: stopAudio, cancelRecording: cancelAudio, convertToMp3 } = useAudioRecording();
  const { startRecording: startVideo, stopRecording: stopVideo } = useVideoRecording();

  // Init storage and load session
  useEffect(() => {
    async function init() {
      try {
        await initStorage();
        const saved = await loadSession();
        if (saved) {
          if (!saved.recordingMode) saved.recordingMode = 'audio';
          if (!saved.audioRecording) saved.audioRecording = { blob: null, url: null, duration: 0, isRecording: false, hasRecording: false };
          if (!saved.videoRecording) saved.videoRecording = { blob: null, url: null, duration: 0, isRecording: false, hasRecording: false };
          setSession(saved);
        } else {
          setSession(makeDefaultSession());
        }
        setStorageReady(true);
      } catch (e) {
        console.error('Failed to initialize storage:', e);
        alert('Failed to initialize app storage. Please ensure your browser supports IndexedDB.');
      }
    }
    init();
  }, []);

  // Autosave every 5 seconds
  useEffect(() => {
    if (!session || !storageReady) return;
    const interval = setInterval(async () => {
      try {
        await saveSession(session);
        console.log('Session autosaved to IndexedDB');
      } catch (e) {
        console.error('Failed to autosave session:', e);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [session, storageReady]);

  // Timer tick (100ms interval for smooth display)
  useEffect(() => {
    if (!session) return;
    if (session.timerState.isRunning && !session.timerState.isPaused) {
      timerIntervalRef.current = setInterval(() => {
        setSession((prev) => {
          if (!prev) return prev;
          const elapsed =
            (Date.now() - (prev.timerState.startTime || Date.now())) / 1000 +
            prev.timerState.pausedTime;
          return {
            ...prev,
            timerState: { ...prev.timerState, elapsedSeconds: elapsed },
            updatedAt: new Date().toISOString(),
          };
        });
      }, 100);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [session?.timerState.isRunning, session?.timerState.isPaused]); // eslint-disable-line

  const handleStart = async () => {
    if (!session) return;
    if (session.recordingMode === 'audio') {
      const ok = await startAudio();
      if (!ok) console.warn('Audio recording failed to start, continuing with timer only');
    } else if (session.recordingMode === 'video') {
      try {
        await startVideo();
      } catch {
        console.warn('Video recording failed to start, continuing with timer only');
      }
    }
    setSession((prev) =>
      prev && {
        ...prev,
        audioRecording:
          prev.recordingMode === 'audio'
            ? { ...prev.audioRecording, isRecording: true }
            : prev.audioRecording,
        videoRecording:
          prev.recordingMode === 'video'
            ? { ...prev.videoRecording, isRecording: true }
            : prev.videoRecording,
        timerState: {
          ...prev.timerState,
          isRunning: true,
          isPaused: false,
          startTime: Date.now(),
          pausedTime: 0,
          elapsedSeconds: 0,
        },
        updatedAt: new Date().toISOString(),
      }
    );
  };

  const handlePause = () => {
    setSession((prev) =>
      prev && {
        ...prev,
        timerState: {
          ...prev.timerState,
          isPaused: true,
          pausedTime: prev.timerState.elapsedSeconds,
        },
        updatedAt: new Date().toISOString(),
      }
    );
  };

  const handleResume = () => {
    setSession((prev) =>
      prev && {
        ...prev,
        timerState: {
          ...prev.timerState,
          isPaused: false,
          startTime: Date.now(),
        },
        updatedAt: new Date().toISOString(),
      }
    );
  };

  const handleStop = async () => {
    if (!session) return;
    if (session.audioRecording.isRecording) {
      try {
        const blob = await stopAudio();
        if (blob && blob.size > 0) {
          const wavBlob = await convertToMp3(blob);
          const url = URL.createObjectURL(wavBlob);
          setSession((prev) =>
            prev && {
              ...prev,
              audioRecording: {
                blob: wavBlob,
                url,
                duration: prev.timerState.elapsedSeconds,
                isRecording: false,
                hasRecording: true,
              },
              timerState: { ...prev.timerState, isRunning: false, isPaused: false },
              updatedAt: new Date().toISOString(),
            }
          );
        } else {
          console.warn('No audio data captured');
          setSession((prev) =>
            prev && {
              ...prev,
              audioRecording: { ...prev.audioRecording, isRecording: false },
              timerState: { ...prev.timerState, isRunning: false, isPaused: false },
              updatedAt: new Date().toISOString(),
            }
          );
        }
      } catch (e) {
        console.error('Failed to stop audio recording:', e);
        setSession((prev) =>
          prev && {
            ...prev,
            audioRecording: { ...prev.audioRecording, isRecording: false },
            timerState: { ...prev.timerState, isRunning: false, isPaused: false },
            updatedAt: new Date().toISOString(),
          }
        );
      }
    } else if (session.videoRecording.isRecording) {
      try {
        const blob = await stopVideo();
        if (blob && blob.size > 0) {
          const url = URL.createObjectURL(blob);
          setSession((prev) =>
            prev && {
              ...prev,
              videoRecording: {
                blob,
                url,
                duration: prev.timerState.elapsedSeconds,
                isRecording: false,
                hasRecording: true,
              },
              timerState: { ...prev.timerState, isRunning: false, isPaused: false },
              updatedAt: new Date().toISOString(),
            }
          );
        } else {
          console.warn('No video data captured');
          setSession((prev) =>
            prev && {
              ...prev,
              videoRecording: { ...prev.videoRecording, isRecording: false },
              timerState: { ...prev.timerState, isRunning: false, isPaused: false },
              updatedAt: new Date().toISOString(),
            }
          );
        }
      } catch (e) {
        console.error('Failed to stop video recording:', e);
        setSession((prev) =>
          prev && {
            ...prev,
            videoRecording: { ...prev.videoRecording, isRecording: false },
            timerState: { ...prev.timerState, isRunning: false, isPaused: false },
            updatedAt: new Date().toISOString(),
          }
        );
      }
    } else {
      setSession((prev) =>
        prev && {
          ...prev,
          timerState: { ...prev.timerState, isRunning: false, isPaused: false },
          updatedAt: new Date().toISOString(),
        }
      );
    }
  };

  const handleReset = () => {
    if (!session) return;
    if (!window.confirm('Are you sure you want to reset the timer? This will set the time back to 0:00.'))
      return;
    if (session.audioRecording.isRecording) cancelAudio();
    setSession((prev) =>
      prev && {
        ...prev,
        timerState: {
          elapsedSeconds: 0,
          isRunning: false,
          isPaused: false,
          startTime: null,
          pausedTime: 0,
        },
        audioRecording: { ...prev.audioRecording, isRecording: false },
        videoRecording: { ...prev.videoRecording, isRecording: false },
        updatedAt: new Date().toISOString(),
      }
    );
  };

  const handleRecordingModeChange = (mode) =>
    setSession((prev) => prev && { ...prev, recordingMode: mode, updatedAt: new Date().toISOString() });

  const handleMetadataChange = (meta) =>
    setSession((prev) => prev && { ...prev, metadata: meta, updatedAt: new Date().toISOString() });

  const handleTimeLimitChange = (limit) =>
    setSession((prev) => prev && { ...prev, timeLimit: limit, updatedAt: new Date().toISOString() });

  const handleGracePeriodChange = (grace) =>
    setSession((prev) => prev && { ...prev, gracePeriod: grace, updatedAt: new Date().toISOString() });

  const handleAddFeedback = (entry) =>
    setSession((prev) =>
      prev && {
        ...prev,
        feedbackEntries: [...prev.feedbackEntries, entry],
        updatedAt: new Date().toISOString(),
      }
    );

  const handleEditFeedback = (id, text) =>
    setSession((prev) =>
      prev && {
        ...prev,
        feedbackEntries: prev.feedbackEntries.map((e) =>
          e.id === id ? { ...e, text, updatedAt: new Date().toISOString() } : e
        ),
        updatedAt: new Date().toISOString(),
      }
    );

  const handleDeleteFeedback = (id) => {
    if (!window.confirm('Are you sure you want to delete this feedback entry?')) return;
    setSession((prev) =>
      prev && {
        ...prev,
        feedbackEntries: prev.feedbackEntries.filter((e) => e.id !== id),
        updatedAt: new Date().toISOString(),
      }
    );
  };

  const handleToggleHighlight = (id) =>
    setSession((prev) =>
      prev && {
        ...prev,
        feedbackEntries: prev.feedbackEntries.map((e) =>
          e.id === id
            ? { ...e, isHighlight: !e.isHighlight, updatedAt: new Date().toISOString() }
            : e
        ),
        updatedAt: new Date().toISOString(),
      }
    );

  const handleSummaryChange = (summary) =>
    setSession((prev) => prev && { ...prev, summary, updatedAt: new Date().toISOString() });

  const handleNewSession = async () => {
    if (!window.confirm('Are you sure you want to start a new session? Current session data will be cleared.'))
      return;
    try {
      await deleteSession();
      clearLegacyLocalStorage();
      window.location.reload();
    } catch (e) {
      console.error('Failed to delete session:', e);
      alert('Failed to clear session. Please try again.');
    }
  };

  const handleDeleteSession = async () => {
    if (!window.confirm('⚠️ Are you sure you want to permanently delete this session? This cannot be undone.'))
      return;
    try {
      await deleteSession();
      window.location.reload();
    } catch (e) {
      console.error('Failed to delete session:', e);
      alert('Failed to delete session. Please try again.');
    }
  };

  const downloadAudio = () => {
    if (!session?.audioRecording.url) return;
    const a = document.createElement('a');
    a.href = session.audioRecording.url;
    a.download = `${session.metadata.studentName || 'student'}-${session.metadata.event || 'speech'}-${session.metadata.date}-audio.wav`;
    a.click();
  };

  const downloadVideo = () => {
    if (!session?.videoRecording.url) return;
    const a = document.createElement('a');
    a.href = session.videoRecording.url;
    a.download = `${session.metadata.studentName || 'student'}-${session.metadata.event || 'speech'}-${session.metadata.date}-video.webm`;
    a.click();
  };

  // Loading screen
  if (!storageReady || !session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-700">Loading CueMark...</p>
        </div>
      </div>
    );
  }

  const hasRecording =
    session.audioRecording.hasRecording || session.videoRecording.hasRecording;

  const tabBtnClass = (tab) =>
    `px-6 py-3 rounded-lg font-semibold transition-colors ${
      activeTab === tab ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8 text-center no-print">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">CueMark</h1>
          <p className="text-gray-600">Speech Coaching and Feedback Tool</p>
        </header>

        {/* Tab Navigation */}
        <div className="mb-6 flex gap-3 justify-center no-print">
          <button onClick={() => setActiveTab('feedback')} className={tabBtnClass('feedback')}>
            📝 Feedback Mode
          </button>
          <button onClick={() => setActiveTab('review')} className={tabBtnClass('review')}>
            📊 Review &amp; Export
          </button>
          <button
            onClick={handleNewSession}
            className="px-6 py-3 rounded-lg font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            🆕 New Session
          </button>
        </div>

        {/* ── Feedback Tab ── */}
        {activeTab === 'feedback' && (
          <>
            <SessionForm
              metadata={session.metadata}
              timeLimit={session.timeLimit}
              gracePeriod={session.gracePeriod}
              onMetadataChange={handleMetadataChange}
              onTimeLimitChange={handleTimeLimitChange}
              onGracePeriodChange={handleGracePeriodChange}
            />

            <div className="mb-6 no-print">
              <RecordingModeSelector
                selectedMode={session.recordingMode}
                onModeChange={handleRecordingModeChange}
                disabled={session.timerState.isRunning}
              />
              {(session.audioRecording.isRecording || session.videoRecording.isRecording) && (
                <div className="mt-3 flex items-center gap-2 text-red-600 font-semibold animate-pulse bg-red-50 p-3 rounded-lg">
                  <span className="w-3 h-3 bg-red-600 rounded-full" />
                  {session.audioRecording.isRecording ? 'Recording Audio...' : 'Recording Video...'}
                </div>
              )}
            </div>

            <Timer
              elapsedSeconds={session.timerState.elapsedSeconds}
              isRunning={session.timerState.isRunning}
              isPaused={session.timerState.isPaused}
              timeLimit={session.timeLimit}
              gracePeriod={session.gracePeriod}
              onStart={handleStart}
              onPause={handlePause}
              onResume={handleResume}
              onStop={handleStop}
              onReset={handleReset}
            />

            {session.audioRecording.hasRecording && session.audioRecording.url && (
              <div className="mb-6">
                <AudioPlayer
                  audioUrl={session.audioRecording.url}
                  onSeekToTime
                  onDownload={downloadAudio}
                />
              </div>
            )}
            {session.videoRecording.hasRecording && session.videoRecording.url && (
              <div className="mb-6">
                <VideoPlayer videoUrl={session.videoRecording.url} onDownload={downloadVideo} />
              </div>
            )}

            <NoteInput
              elapsedSeconds={session.timerState.elapsedSeconds}
              onAddFeedback={handleAddFeedback}
              disabled={false}
            />
            <FeedbackList
              entries={session.feedbackEntries}
              onEdit={handleEditFeedback}
              onDelete={handleDeleteFeedback}
              onToggleHighlight={handleToggleHighlight}
              hasRecording={hasRecording}
            />
          </>
        )}

        {/* ── Review & Export Tab ── */}
        {activeTab === 'review' && (
          <>
            {session.audioRecording.hasRecording && session.audioRecording.url && (
              <div className="mb-6">
                <AudioPlayer
                  audioUrl={session.audioRecording.url}
                  onSeekToTime
                  onDownload={downloadAudio}
                />
              </div>
            )}
            {session.videoRecording.hasRecording && session.videoRecording.url && (
              <div className="mb-6">
                <VideoPlayer videoUrl={session.videoRecording.url} onDownload={downloadVideo} />
              </div>
            )}

            <FeedbackList
              entries={session.feedbackEntries}
              onEdit={handleEditFeedback}
              onDelete={handleDeleteFeedback}
              onToggleHighlight={handleToggleHighlight}
              hasRecording={hasRecording}
            />
            <SummaryForm summary={session.summary} onSummaryChange={handleSummaryChange} />
            <ExportPanel
              metadata={session.metadata}
              feedbackEntries={session.feedbackEntries}
              summary={session.summary}
              totalTime={session.timerState.elapsedSeconds}
              hasRecording={hasRecording}
            />

            {/* Privacy & Delete */}
            <div className="mt-8 bg-red-50 border-2 border-red-200 rounded-lg p-6 no-print">
              <h3 className="text-lg font-semibold text-red-800 mb-3 flex items-center gap-2">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                Privacy &amp; Data Management
              </h3>
              <p className="text-sm text-gray-700 mb-4">
                {hasRecording
                  ? `This session contains ${
                      session.videoRecording.hasRecording ? 'video' : 'audio'
                    } recording with student performance. For privacy, consider deleting this session after you've exported the feedback or shared it with the student.`
                  : 'Delete this session to permanently remove all feedback data from your device.'}
              </p>
              <button
                onClick={handleDeleteSession}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                Delete This Session Permanently
              </button>
            </div>
          </>
        )}

        {/* Footer */}
        <footer className="mt-8 text-center text-sm text-gray-600 no-print">
          <p>CueMark - Built for speech kids by speech kids</p>
          <p className="mt-1">
            Data is saved locally in your browser using IndexedDB. Recordings stay on your device
            only.
          </p>
        </footer>
      </div>
    </div>
  );
}
