// src/hooks/useTTS.ts

import { useState, useCallback } from 'react';
import TTSService from '../services/TTSService';
import AudioService from '../services/AudioService';
import { TTSVoiceConfig } from '../types';

interface TTSState {
  isLoading: boolean;
  isPlaying: boolean;
  error: string | null;
  lastAudioPath: string | null;
}

export function useTTS() {
  const [state, setState] = useState<TTSState>({
    isLoading: false,
    isPlaying: false,
    error: null,
    lastAudioPath: null,
  });

  const synthesizeAndPlay = useCallback(
    async (text: string, config: TTSVoiceConfig): Promise<string | null> => {
      setState(s => ({ ...s, isLoading: true, error: null }));
      try {
        const result = await TTSService.synthesize(text, config);
        setState(s => ({
          ...s,
          isLoading: false,
          isPlaying: true,
          lastAudioPath: result.audioPath,
        }));

        await AudioService.play(result.audioPath);

        setState(s => ({ ...s, isPlaying: false }));
        return result.audioPath;
      } catch (err: any) {
        setState(s => ({
          ...s,
          isLoading: false,
          isPlaying: false,
          error: err.message ?? 'TTS failed.',
        }));
        return null;
      }
    },
    [],
  );

  const stopPlayback = useCallback(async () => {
    await AudioService.stop();
    setState(s => ({ ...s, isPlaying: false }));
  }, []);

  const clearError = useCallback(() => {
    setState(s => ({ ...s, error: null }));
  }, []);

  return {
    ...state,
    synthesizeAndPlay,
    stopPlayback,
    clearError,
  };
}
