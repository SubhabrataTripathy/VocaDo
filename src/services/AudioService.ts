// src/services/AudioService.ts
//
// Handles:
//   - Playing TTS/recorded audio (react-native-sound)
//   - Recording user voice (react-native-audio-recorder-player)
//   - Managing saved voice files in the app's documents directory

import Sound from 'react-native-sound';
import AudioRecorderPlayer, {
  AudioEncoderAndroidType,
  AudioSourceAndroidType,
  AVEncoderAudioQualityIOSType,
  AVEncodingOption,
} from 'react-native-audio-recorder-player';
import RNFS from 'react-native-fs';
import { Platform } from 'react-native';
import { RecordingState } from '../types';

// ─── Config ──────────────────────────────────────────────────────────────────

Sound.setCategory('Playback', true); // true = mixWithOthers

const RECORDINGS_DIR = `${RNFS.DocumentDirectoryPath}/vocado_recordings`;
const recorder = new AudioRecorderPlayer();

// ─── State ────────────────────────────────────────────────────────────────────

let currentSound: Sound | null = null;
let recordingState: RecordingState = {
  isRecording: false,
  isPaused: false,
  durationMs: 0,
  filePath: null,
};
let durationCallback: ((durationMs: number) => void) | null = null;

// ─── Playback ─────────────────────────────────────────────────────────────────

const AudioService = {
  /**
   * Plays an audio file from a local path.
   * Stops any currently playing audio first.
   */
  async play(filePath: string): Promise<void> {
    await AudioService.stop();

    return new Promise((resolve, reject) => {
      // react-native-sound needs the path relative to the main bundle OR
      // an absolute path for files in the documents/cache directory.
      const sound = new Sound(filePath, '', error => {
        if (error) {
          reject(new Error(`Failed to load audio: ${error.message}`));
          return;
        }
        currentSound = sound;
        sound.play(success => {
          currentSound = null;
          if (success) resolve();
          else reject(new Error('Playback failed (audio data issue).'));
        });
      });
    });
  },

  /**
   * Stops current playback.
   */
  async stop(): Promise<void> {
    if (currentSound) {
      currentSound.stop();
      currentSound.release();
      currentSound = null;
    }
  },

  /**
   * Returns whether audio is currently playing.
   */
  isPlaying(): boolean {
    return currentSound !== null;
  },

  // ─── Recording ─────────────────────────────────────────────────────────────

  /**
   * Starts a new voice recording.
   * @param onDurationUpdate - Called every second with the current duration in ms
   */
  async startRecording(
    onDurationUpdate?: (durationMs: number) => void,
  ): Promise<void> {
    await ensureRecordingsDir();

    const timestamp = Date.now();
    const extension = Platform.OS === 'ios' ? 'm4a' : 'mp4';
    const filePath = `${RECORDINGS_DIR}/recording_${timestamp}.${extension}`;

    durationCallback = onDurationUpdate ?? null;

    await recorder.startRecorder(filePath, {
      AudioEncoderAndroid: AudioEncoderAndroidType.AAC,
      AudioSourceAndroid: AudioSourceAndroidType.MIC,
      AVEncoderAudioQualityKeyIOS: AVEncoderAudioQualityIOSType.high,
      AVNumberOfChannelsKeyIOS: 1,
      AVFormatIDKeyIOS: AVEncodingOption.aac,
    });

    recorder.addRecordBackListener(e => {
      recordingState = {
        ...recordingState,
        isRecording: true,
        durationMs: e.currentPosition,
      };
      durationCallback?.(e.currentPosition);
    });

    recordingState = {
      isRecording: true,
      isPaused: false,
      durationMs: 0,
      filePath,
    };
  },

  /**
   * Stops the current recording and returns the file path and duration.
   */
  async stopRecording(): Promise<{ filePath: string; durationMs: number }> {
    if (!recordingState.isRecording) {
      throw new Error('No recording in progress.');
    }

    const resultPath = await recorder.stopRecorder();
    recorder.removeRecordBackListener();

    const finalPath = resultPath ?? recordingState.filePath ?? '';
    const finalDuration = recordingState.durationMs;

    recordingState = {
      isRecording: false,
      isPaused: false,
      durationMs: 0,
      filePath: null,
    };
    durationCallback = null;

    return { filePath: finalPath, durationMs: finalDuration };
  },

  /**
   * Cancels a recording without saving.
   */
  async cancelRecording(): Promise<void> {
    if (!recordingState.isRecording) return;

    const filePath = recordingState.filePath;
    await recorder.stopRecorder();
    recorder.removeRecordBackListener();

    if (filePath) {
      const exists = await RNFS.exists(filePath);
      if (exists) await RNFS.unlink(filePath);
    }

    recordingState = {
      isRecording: false,
      isPaused: false,
      durationMs: 0,
      filePath: null,
    };
  },

  /**
   * Returns a snapshot of the current recording state.
   */
  getRecordingState(): RecordingState {
    return { ...recordingState };
  },

  // ─── File Management ────────────────────────────────────────────────────────

  /**
   * Lists all saved voice recordings.
   */
  async listRecordings(): Promise<RNFS.ReadDirItem[]> {
    await ensureRecordingsDir();
    return RNFS.readDir(RECORDINGS_DIR);
  },

  /**
   * Deletes a saved recording by file path.
   */
  async deleteRecording(filePath: string): Promise<void> {
    const exists = await RNFS.exists(filePath);
    if (exists) await RNFS.unlink(filePath);
  },

  /**
   * Clears ALL saved recordings.
   */
  async clearAllRecordings(): Promise<void> {
    const exists = await RNFS.exists(RECORDINGS_DIR);
    if (exists) await RNFS.unlink(RECORDINGS_DIR);
    await RNFS.mkdir(RECORDINGS_DIR);
  },
};

async function ensureRecordingsDir(): Promise<void> {
  const exists = await RNFS.exists(RECORDINGS_DIR);
  if (!exists) {
    await RNFS.mkdir(RECORDINGS_DIR);
  }
}

export default AudioService;
