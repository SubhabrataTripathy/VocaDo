// __tests__/phraseUtils.test.ts

import {
  interpolatePhrase,
  hasVariables,
  buildPreviewPhrase,
  validatePhraseLength,
  extractVariables,
} from '../src/utils/phraseUtils';

describe('interpolatePhrase', () => {
  it('replaces {name} and {task}', () => {
    expect(
      interpolatePhrase("{name}, it's your {task} time.", 'Ayan', 'breakfast'),
    ).toBe("Ayan, it's your breakfast time.");
  });

  it('is case-insensitive for variables', () => {
    expect(
      interpolatePhrase('{NAME} wake up, do your {TASK}!', 'Ayan', 'yoga'),
    ).toBe('Ayan wake up, do your yoga!');
  });

  it('replaces multiple occurrences', () => {
    expect(
      interpolatePhrase('{name}, your {task} is ready. Please do your {task}.', 'Ayan', 'breakfast'),
    ).toBe('Ayan, your breakfast is ready. Please do your breakfast.');
  });

  it('leaves unknown variables untouched', () => {
    expect(
      interpolatePhrase('{name}, check {calendar}!', 'Ayan', 'tasks'),
    ).toBe('Ayan, check {calendar}!');
  });
});

describe('hasVariables', () => {
  it('returns true when {name} is present', () => {
    expect(hasVariables('{name}, wake up!')).toBe(true);
  });

  it('returns true when {task} is present', () => {
    expect(hasVariables("It's your {task} time.")).toBe(true);
  });

  it('returns false for plain text', () => {
    expect(hasVariables('Good morning!')).toBe(false);
  });
});

describe('validatePhraseLength', () => {
  it('rejects empty string', () => {
    expect(validatePhraseLength('')).toEqual({
      valid: false,
      error: 'Message cannot be empty.',
    });
  });

  it('accepts normal messages', () => {
    expect(validatePhraseLength('Hello Ayan!')).toEqual({ valid: true });
  });

  it('rejects messages over 500 chars', () => {
    const long = 'A'.repeat(501);
    const result = validatePhraseLength(long);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/too long/i);
  });
});

describe('extractVariables', () => {
  it('extracts both variables', () => {
    const vars = extractVariables("{name}, it's your {task}.");
    expect(vars).toContain('{name}');
    expect(vars).toContain('{task}');
  });

  it('deduplicates variables', () => {
    const vars = extractVariables('{name} and {name} again');
    expect(vars.filter(v => v === '{name}').length).toBe(1);
  });
});
