// src/utils/phraseUtils.ts

/**
 * Interpolates {name} and {task} variables in a message template.
 *
 * @example
 *   interpolatePhrase("{name}, it's your {task} time!", "Ayan", "breakfast")
 *   // → "Ayan, it's your breakfast time!"
 */
export function interpolatePhrase(
  template: string,
  name: string,
  task: string,
): string {
  return template
    .replace(/\{name\}/gi, name)
    .replace(/\{task\}/gi, task);
}

/**
 * Validates that a message template contains at least one variable.
 */
export function hasVariables(template: string): boolean {
  return /\{name\}|\{task\}/i.test(template);
}

/**
 * Returns a friendly preview of the interpolated message.
 */
export function buildPreviewPhrase(
  template: string,
  name: string,
  label: string,
): string {
  const task = label.toLowerCase().replace(/\s+/g, ' ').trim();
  return interpolatePhrase(template, name, task);
}

/**
 * Built-in template suggestions for quick alarm creation.
 */
export const PHRASE_TEMPLATES: Array<{ id: string; label: string; template: string }> = [
  {
    id: 'wake_up',
    label: 'Wake up',
    template: "{name}, rise and shine! It's your wake up time.",
  },
  {
    id: 'breakfast',
    label: 'Breakfast',
    template: "{name}, now it's your breakfast time, please do your breakfast.",
  },
  {
    id: 'meeting',
    label: 'Meeting',
    template: "{name}, your {task} starts in a few minutes. Time to get ready!",
  },
  {
    id: 'medication',
    label: 'Medication',
    template: "{name}, it's time to take your {task}. Don't forget!",
  },
  {
    id: 'exercise',
    label: 'Exercise',
    template: "{name}, time for your {task} session. You've got this!",
  },
  {
    id: 'sleep',
    label: 'Bedtime',
    template: "{name}, it's bedtime. Time to wind down and get some rest.",
  },
  {
    id: 'custom',
    label: 'Custom',
    template: "{name}, it's time for your {task}.",
  },
];

/**
 * Extracts variables used in a template.
 */
export function extractVariables(template: string): string[] {
  const matches = template.match(/\{[a-z]+\}/gi) ?? [];
  return [...new Set(matches)];
}

/**
 * Validates the phrase template length for TTS.
 * Google Cloud TTS has a 5000 byte limit.
 */
export function validatePhraseLength(text: string): { valid: boolean; error?: string } {
  if (text.length === 0) {
    return { valid: false, error: 'Message cannot be empty.' };
  }
  if (text.length > 500) {
    return { valid: false, error: 'Message is too long. Keep it under 500 characters.' };
  }
  return { valid: true };
}
