import { useRef, useCallback } from 'react';

function convertToWav(blob) {
  return new Promise(async (resolve) => {
    try {
      if (blob.size === 0) {
        console.warn('Empty audio blob, cannot convert');
        resolve(blob);
        return;
      }
      const audioCtx = new AudioContext();
      const arrayBuffer = await blob.arrayBuffer();
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

      const numChannels = audioBuffer.numberOfChannels;
      const sampleRate = audioBuffer.sampleRate;
      const numSamples = audioBuffer.length;
      const dataSize = numSamples * numChannels * 2;
      const buffer = new ArrayBuffer(44 + dataSize);
      const view = new DataView(buffer);

      const channelData = [];
      for (let ch = 0; ch < numChannels; ch++) {
        channelData.push(audioBuffer.getChannelData(ch));
      }

      let offset = 0;
      const setUint16 = (v) => { view.setUint16(offset, v, true); offset += 2; };
      const setUint32 = (v) => { view.setUint32(offset, v, true); offset += 4; };

      setUint32(0x46464952); // "RIFF"
      setUint32(36 + dataSize);
      setUint32(0x45564157); // "WAVE"
      setUint32(0x20746d66); // "fmt "
      setUint32(16);
      setUint16(1); // PCM
      setUint16(numChannels);
      setUint32(sampleRate);
      setUint32(sampleRate * numChannels * 2);
      setUint16(numChannels * 2);
      setUint16(16);
      setUint32(0x61746164); // "data"
      setUint32(dataSize);

      let sampleIdx = 0;
      while (offset < buffer.byteLength) {
        for (let ch = 0; ch < numChannels; ch++) {
          let sample = Math.max(-1, Math.min(1, channelData[ch][sampleIdx]));
          sample = sample < 0 ? sample * 32768 : sample * 32767;
          view.setInt16(offset, sample, true);
          offset += 2;
        }
        sampleIdx++;
      }

      const wavBlob = new Blob([buffer], { type: 'audio/wav' });
      console.log('Audio converted to WAV, size:', wavBlob.size);
      resolve(wavBlob);
    } catch (e) {
      console.error('Audio conversion error:', e);
      resolve(blob);
    }
  });
}

export function useAudioRecording() {
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const isRecordingRef = useRef(false);

  const startRecording = useCallback(async () => {
    if (isRecordingRef.current) {
      console.log('Recording already in progress, skipping...');
      return true;
    }
    try {
      isRecordingRef.current = true;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, sampleRate: 44100 },
      });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
      recorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start(100);
      console.log('Audio recording started');
      return true;
    } catch (e) {
      console.error('Failed to start recording:', e);
      isRecordingRef.current = false;
      alert('Failed to access microphone. Please check your browser permissions.');
      return false;
    }
  }, []);

  const stopRecording = useCallback(() => {
    return new Promise((resolve, reject) => {
      const recorder = recorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        isRecordingRef.current = false;
        reject(new Error('No active recording'));
        return;
      }
      recorder.onstop = async () => {
        try {
          if (chunksRef.current.length === 0) {
            isRecordingRef.current = false;
            reject(new Error('No audio data captured'));
            return;
          }
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
          }
          isRecordingRef.current = false;
          console.log('Audio recording stopped, blob size:', blob.size);
          resolve(blob);
        } catch (e) {
          isRecordingRef.current = false;
          reject(e);
        }
      };
      recorder.stop();
    });
  }, []);

  const cancelRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    chunksRef.current = [];
    recorderRef.current = null;
    isRecordingRef.current = false;
    console.log('Audio recording cancelled');
  }, []);

  const convertToMp3 = useCallback(async (blob) => {
    return convertToWav(blob);
  }, []);

  return { startRecording, stopRecording, cancelRecording, convertToMp3 };
}
