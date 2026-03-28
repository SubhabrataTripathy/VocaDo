// src/services/TTSService.ts
//
// Google Cloud Text-to-Speech integration with local caching.
// Docs: https://cloud.google.com/text-to-speech/docs/reference/rest/v1/text/synthesize

import axios from 'axios';
import RNFS from 'react-native-fs';
import { createHash } from 'crypto';
import { TTSVoiceConfig, TTSSynthesisResult } from '../types';

// ─── Config ──────────────────────────────────────────────────────────────────

const GOOGLE_TTS_URL =
  'https://texttospeech.googleapis.com/v1/text:synthesize';

// Pull from .env via babel-plugin-transform-inline-environment-variables
// For production: replace with your backend proxy URL so the key stays off-device
const API_KEY = process.env.GOOGLE_CLOUD_TTS_API_KEY ?? '';

const CACHE_DIR = `${RNFS.CachesDirectoryPath}/vocado_tts`;

// ─── Default voices bundled with the app ─────────────────────────────────────

export const BUNDLED_VOICES: Array<{
  id: string;
  name: string;
  description: string;
  languageCode: string;
  emoji: string;
}> = [
  {
    id: 'en-US-Neural2-F',
    name: 'Aria — Warm',
    description: 'Natural, friendly · English US',
    languageCode: 'en-US',
    emoji: '🎭',
  },
  {
    id: 'en-US-Neural2-D',
    name: 'Nova — Clear',
    description: 'Professional, calm · English US',
    languageCode: 'en-US',
    emoji: '🌟',
  },
  {
    id: 'en-IN-Neural2-B',
    name: 'Rohan — Cheerful',
    description: 'Energetic, upbeat · Hindi/English',
    languageCode: 'en-IN',
    emoji: '🎵',
  },
];

// ─── Cache helpers ────────────────────────────────────────────────────────────

function buildCacheKey(text: string, config: TTSVoiceConfig): string {
  const raw = `${text}|${config.voiceId}|${config.speakingRate}|${config.pitch}`;
  return createHash('md5').update(raw).digest('hex');
}

async function ensureCacheDir(): Promise<void> {
  const exists = await RNFS.exists(CACHE_DIR);
  if (!exists) {
    await RNFS.mkdir(CACHE_DIR);
  }
}

async function getCachedPath(cacheKey: string): Promise<string | null> {
  const filePath = `${CACHE_DIR}/${cacheKey}.mp3`;
  const exists = await RNFS.exists(filePath);
  return exists ? filePath : null;
}

// ─── Main TTS Service ─────────────────────────────────────────────────────────

const TTSService = {
  /**
   * Synthesizes `text` into speech and returns the local file path.
   * Results are cached — identical text+config won't re-hit the API.
   */
  async synthesize(
    text: string,
    config: TTSVoiceConfig,
  ): Promise<TTSSynthesisResult> {
    if (!API_KEY) {
      throw new Error(
        'GOOGLE_CLOUD_TTS_API_KEY is not set. Check your .env file.',
      );
    }

    await ensureCacheDir();

    const cacheKey = buildCacheKey(text, config);
    const cached = await getCachedPath(cacheKey);

    if (cached) {
      return { audioPath: cached, cacheKey, fromCache: true };
    }

    // Build the Google Cloud TTS request body
    const requestBody = {
      input: { text },
      voice: {
        languageCode: config.languageCode,
        name: config.voiceId,
      },
      audioConfig: {
        audioEncoding: 'MP3',
        speakingRate: config.speakingRate,
        pitch: config.pitch,
        volumeGainDb: config.volumeGainDb,
        effectsProfileId: ['headphone-class-device'],
      },
    };

    const response = await axios.post(
      `${GOOGLE_TTS_URL}?key=${API_KEY}`,
      requestBody,
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15_000,
      },
    );

    const audioContent: string = response.data.audioContent;
    if (!audioContent) {
      throw new Error('Google Cloud TTS returned no audio content.');
    }

    // Write base64-encoded MP3 to cache
    const filePath = `${CACHE_DIR}/${cacheKey}.mp3`;
    await RNFS.writeFile(filePath, audioContent, 'base64');

    return { audioPath: filePath, cacheKey, fromCache: false };
  },

  /**
   * Clears all cached TTS audio files.
   * Call on settings screen or when storage is low.
   */
  async clearCache(): Promise<void> {
    const exists = await RNFS.exists(CACHE_DIR);
    if (exists) {
      await RNFS.unlink(CACHE_DIR);
    }
    await RNFS.mkdir(CACHE_DIR);
  },

  /**
   * Returns total cache size in bytes.
   */
  async getCacheSizeBytes(): Promise<number> {
    await ensureCacheDir();
    const files = await RNFS.readDir(CACHE_DIR);
    return files.reduce((sum, f) => sum + Number(f.size), 0);
  },

  /**
   * Removes a specific cached file by cacheKey.
   */
  async removeFromCache(cacheKey: string): Promise<void> {
    const filePath = `${CACHE_DIR}/${cacheKey}.mp3`;
    const exists = await RNFS.exists(filePath);
    if (exists) {
      await RNFS.unlink(filePath);
    }
  },

  /**
   * Pre-warms the cache for an alarm so playback is instant.
   * Call after saving or editing an alarm.
   */
  async prewarm(
    text: string,
    config: TTSVoiceConfig,
  ): Promise<TTSSynthesisResult> {
    return this.synthesize(text, config);
  },

  /**
   * Builds a default TTS voice config from a voiceId.
   */
  defaultConfig(voiceId: string): TTSVoiceConfig {
    const voice = BUNDLED_VOICES.find(v => v.id === voiceId) ?? BUNDLED_VOICES[0];
    return {
      voiceId: voice.id,
      languageCode: voice.languageCode,
      speakingRate: 1.0,
      pitch: 0,
      volumeGainDb: 0,
    };
  },
};

export default TTSService;
