/**
 * Tests for story import validation (utils/import/validateStories.ts).
 */

import {
  validateStoriesFile,
  formatValidationErrors,
  VALID_BUSINESS_VALUES,
} from '../../utils/import/validateStories';

const validStory = {
  id: 'sample-001',
  title: 'User Authentication',
  userStory: 'As a user, I want to create an account and log in securely.',
  points: 5,
  businessValue: 'Critical',
  category: 'Security',
  position: { value: 'Critical', effort: 'Medium', rank: 1 },
  acceptanceCriteria: ['Can sign up', 'Can log out'],
};

describe('validateStoriesFile', () => {
  it('accepts a well-formed payload', () => {
    const result = validateStoriesFile({ stories: [validStory] });
    expect(result.valid).toBe(true);
    expect(result.fileError).toBeNull();
    expect(result.errors).toEqual([]);
    expect(result.stories).toHaveLength(1);
    expect(result.stories[0]).toMatchObject({
      title: 'User Authentication',
      businessValue: 'Critical',
      category: 'Security',
      points: 5,
      position: { value: 'Critical', effort: 'Medium', rank: 1 },
    });
    expect(result.totalCount).toBe(1);
  });

  it('rejects non-object top-level input', () => {
    for (const bad of [null, undefined, 'string', 42, [], true]) {
      const result = validateStoriesFile(bad);
      expect(result.valid).toBe(false);
      expect(result.fileError).toMatch(/stories/i);
      expect(result.stories).toEqual([]);
    }
  });

  it('rejects payload without a stories array', () => {
    const result = validateStoriesFile({ items: [] });
    expect(result.valid).toBe(false);
    expect(result.fileError).toMatch(/"stories" array/);
  });

  it('rejects an empty stories array', () => {
    const result = validateStoriesFile({ stories: [] });
    expect(result.valid).toBe(false);
    expect(result.fileError).toMatch(/empty/i);
  });

  it('flags missing title', () => {
    const bad = { ...validStory, title: '' };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'title')).toBe(true);
  });

  it('flags missing businessValue', () => {
    const bad = { ...validStory, businessValue: '' };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'businessValue')).toBe(true);
  });

  it(`enforces businessValue enum (${VALID_BUSINESS_VALUES.join('|')})`, () => {
    const bad = { ...validStory, businessValue: 'Urgent' };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    const err = result.errors.find((e) => e.field === 'businessValue');
    expect(err).toBeDefined();
    expect(err!.message).toMatch(/Critical/);
    expect(err!.message).toMatch(/Urgent/);
  });

  it('flags missing/invalid points', () => {
    const noPoints = { ...validStory };
    delete (noPoints as any).points;
    const result = validateStoriesFile({ stories: [noPoints] });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'points')).toBe(true);
  });

  it('accepts storyPoints as a fallback for points', () => {
    const alt = { ...validStory, storyPoints: 8 };
    delete (alt as any).points;
    const result = validateStoriesFile({ stories: [alt] });
    expect(result.valid).toBe(true);
    expect(result.stories[0].points).toBe(8);
  });

  it('coerces numeric strings for points', () => {
    const alt = { ...validStory, points: '7' };
    const result = validateStoriesFile({ stories: [alt] });
    expect(result.valid).toBe(true);
    expect(result.stories[0].points).toBe(7);
  });

  it('flags out-of-range points', () => {
    const tooBig = { ...validStory, points: 5000 };
    const result = validateStoriesFile({ stories: [tooBig] });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'points' && /between/.test(e.message))).toBe(true);
  });

  it('flags non-array acceptanceCriteria', () => {
    const bad = { ...validStory, acceptanceCriteria: 'yes' };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'acceptanceCriteria')).toBe(true);
  });

  it('flags non-string acceptanceCriteria entries', () => {
    const bad = { ...validStory, acceptanceCriteria: ['ok', 5] };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'acceptanceCriteria[1]')).toBe(true);
  });

  it('flags malformed position', () => {
    const bad = { ...validStory, position: { value: 'Critical' } };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'position.effort')).toBe(true);
  });

  it('flags non-numeric position.rank', () => {
    const bad = { ...validStory, position: { value: 'Critical', effort: 'High', rank: 'high' } };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'position.rank')).toBe(true);
  });

  it('flags non-object story entries', () => {
    const result = validateStoriesFile({ stories: ['not a story'] });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === '*')).toBe(true);
  });

  it('defaults category to "Imported" when missing', () => {
    const alt = { ...validStory };
    delete (alt as any).category;
    const result = validateStoriesFile({ stories: [alt] });
    expect(result.valid).toBe(true);
    expect(result.stories[0].category).toBe('Imported');
  });

  it('collects errors across multiple stories with stable indices', () => {
    const bad1 = { ...validStory, title: '' };
    const bad2 = { ...validStory, businessValue: 'Urgent' };
    const result = validateStoriesFile({ stories: [validStory, bad1, bad2] });
    expect(result.valid).toBe(false);
    expect(result.totalCount).toBe(3);
    expect(result.stories).toHaveLength(1); // only the valid one survives
    const indices = new Set(result.errors.map((e) => e.index));
    expect(indices.has(1)).toBe(true);
    expect(indices.has(2)).toBe(true);
    expect(indices.has(0)).toBe(false);
  });

  it('labels errors with the story title when available', () => {
    const bad = { ...validStory, title: 'Broken Story', points: NaN };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    expect(result.errors.every((e) => e.label === 'Broken Story')).toBe(true);
  });

  it('falls back to "story #N" label when title is unusable', () => {
    const bad = { ...validStory, title: '', points: NaN };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    expect(result.errors.every((e) => e.label === 'story #1')).toBe(true);
  });

  it('flags wrong types on optional fields', () => {
    const bad = {
      ...validStory,
      isPublic: 'yes',
      notes: 42,
      sharedWithClients: 'clients',
    };
    const result = validateStoriesFile({ stories: [bad] });
    expect(result.valid).toBe(false);
    const fields = result.errors.map((e) => e.field);
    expect(fields).toContain('isPublic');
    expect(fields).toContain('notes');
    expect(fields).toContain('sharedWithClients');
  });
});

describe('formatValidationErrors', () => {
  it('formats errors as label — field: message', () => {
    const result = validateStoriesFile({
      stories: [{ ...validStory, title: 'X', points: NaN }],
    });
    const lines = formatValidationErrors(result.errors);
    expect(lines.length).toBeGreaterThan(0);
    expect(lines[0]).toMatch(/^X — points: /);
  });

  it('caps output at maxEntries', () => {
    const many = Array.from({ length: 30 }, (_, i) => ({
      ...validStory,
      title: `Bad ${i}`,
      points: NaN,
    }));
    const result = validateStoriesFile({ stories: many });
    const lines = formatValidationErrors(result.errors, 10);
    expect(lines).toHaveLength(10);
  });
});
