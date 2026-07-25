/**
 * Story import validation.
 *
 * Validates the shape of an uploaded `stories.json` payload before it is
 * submitted to the Convex `importStories` mutation. Designed to mirror the
 * server-side contract in `convex/stories.ts` so the client can surface
 * field-level errors before the user clicks Import.
 *
 * Pure module — no React, no Convex, no I/O. Safe to unit test in Jest.
 */

export const VALID_BUSINESS_VALUES = ['Critical', 'Important', 'Nice to Have'] as const;
export type BusinessValue = (typeof VALID_BUSINESS_VALUES)[number];

export interface StoryPositionInput {
  value: string;
  effort: string;
  rank?: number;
}

export interface StoryImportInput {
  id?: string;
  title: string;
  userStory: string;
  businessValue: string;
  category: string;
  points: number;
  isPublic?: boolean;
  sharedWithClients?: string[];
  notes?: string;
  acceptanceCriteria?: string[];
  position?: StoryPositionInput;
}

export interface StoryFieldError {
  /** Zero-based index of the story in the uploaded `stories` array. */
  index: number;
  /** Story title if we could read one, otherwise a fallback like `story #3`. */
  label: string;
  /** Dot-path of the offending field, e.g. `title` or `position.rank`. */
  field: string;
  message: string;
}

export interface StoriesFileValidation {
  valid: boolean;
  /** Hard error that makes the whole file unusable (e.g. missing stories array). */
  fileError: string | null;
  /** Field-level errors keyed to individual stories. Empty when valid. */
  errors: StoryFieldError[];
  /** Normalised stories ready to pass to `importStories`. Empty when valid === false. */
  stories: StoryImportInput[];
  /** Number of stories in the uploaded file (before any were rejected). */
  totalCount: number;
}

const MAX_TITLE_LENGTH = 200;
const MAX_USER_STORY_LENGTH = 5000;
const MAX_ACCEPTANCE_CRITERIA = 50;
const MAX_POINTS = 1000;
const MIN_POINTS = 0;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function coercePoints(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string' && raw.trim() !== '') {
    const n = Number(raw);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function validatePosition(
  raw: unknown,
  index: number,
  label: string,
  errors: StoryFieldError[]
): StoryPositionInput | undefined {
  if (raw === undefined || raw === null) return undefined;
  if (!isPlainObject(raw)) {
    errors.push({
      index,
      label,
      field: 'position',
      message: 'position must be an object with `value` and `effort` strings',
    });
    return undefined;
  }
  const value = typeof raw.value === 'string' ? raw.value.trim() : '';
  const effort = typeof raw.effort === 'string' ? raw.effort.trim() : '';
  if (!value) {
    errors.push({ index, label, field: 'position.value', message: 'position.value is required when position is present' });
  }
  if (!effort) {
    errors.push({ index, label, field: 'position.effort', message: 'position.effort is required when position is present' });
  }
  let rank: number | undefined;
  if (raw.rank !== undefined) {
    if (typeof raw.rank === 'number' && Number.isFinite(raw.rank)) {
      rank = raw.rank;
    } else {
      errors.push({ index, label, field: 'position.rank', message: 'position.rank must be a finite number when present' });
    }
  }
  if (!value || !effort) return undefined;
  return { value, effort, ...(rank !== undefined ? { rank } : {}) };
}

function validateStory(raw: unknown, index: number): { story?: StoryImportInput; errors: StoryFieldError[] } {
  const errors: StoryFieldError[] = [];
  const label =
    isPlainObject(raw) && typeof raw.title === 'string' && raw.title.trim()
      ? raw.title.trim()
      : `story #${index + 1}`;

  if (!isPlainObject(raw)) {
    errors.push({
      index,
      label,
      field: '*',
      message: 'each story must be an object',
    });
    return { errors };
  }

  // Title — required, non-empty, bounded length.
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!title) {
    errors.push({ index, label, field: 'title', message: 'title is required and must be a non-empty string' });
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.push({ index, label, field: 'title', message: `title must be at most ${MAX_TITLE_LENGTH} characters` });
  }

  // User story — required by server schema; allow empty string but require the field to exist as a string.
  if (raw.userStory !== undefined && typeof raw.userStory !== 'string') {
    errors.push({ index, label, field: 'userStory', message: 'userStory must be a string when present' });
  }
  const userStory = typeof raw.userStory === 'string' ? raw.userStory : '';
  if (userStory.length > MAX_USER_STORY_LENGTH) {
    errors.push({ index, label, field: 'userStory', message: `userStory must be at most ${MAX_USER_STORY_LENGTH} characters` });
  }

  // Business value — required, must match server enum.
  const businessValue = typeof raw.businessValue === 'string' ? raw.businessValue.trim() : '';
  if (!businessValue) {
    errors.push({ index, label, field: 'businessValue', message: 'businessValue is required' });
  } else if (!VALID_BUSINESS_VALUES.includes(businessValue as BusinessValue)) {
    errors.push({
      index,
      label,
      field: 'businessValue',
      message: `businessValue must be one of: ${VALID_BUSINESS_VALUES.join(', ')} (got "${businessValue}")`,
    });
  }

  // Category — required by server schema, but the panel defaults to "Imported" when missing, so accept that.
  const category = typeof raw.category === 'string' && raw.category.trim() ? raw.category.trim() : 'Imported';
  if (raw.category !== undefined && typeof raw.category !== 'string') {
    errors.push({ index, label, field: 'category', message: 'category must be a string when present' });
  }

  // Points — required, finite, within a sane bound. Accepts `points` or `storyPoints`.
  const pointsRaw = raw.points ?? raw.storyPoints;
  const points = coercePoints(pointsRaw);
  if (points === null) {
    errors.push({
      index,
      label,
      field: 'points',
      message: 'points is required and must be a finite number (or numeric string)',
    });
  } else if (points < MIN_POINTS || points > MAX_POINTS) {
    errors.push({
      index,
      label,
      field: 'points',
      message: `points must be between ${MIN_POINTS} and ${MAX_POINTS} (got ${points})`,
    });
  }

  // Acceptance criteria — optional, must be an array of strings.
  let acceptanceCriteria: string[] | undefined;
  if (raw.acceptanceCriteria !== undefined) {
    if (!Array.isArray(raw.acceptanceCriteria)) {
      errors.push({ index, label, field: 'acceptanceCriteria', message: 'acceptanceCriteria must be an array of strings' });
    } else if (raw.acceptanceCriteria.length > MAX_ACCEPTANCE_CRITERIA) {
      errors.push({
        index,
        label,
        field: 'acceptanceCriteria',
        message: `acceptanceCriteria is limited to ${MAX_ACCEPTANCE_CRITERIA} entries`,
      });
    } else {
      const cleaned: string[] = [];
      raw.acceptanceCriteria.forEach((c, i) => {
        if (typeof c !== 'string') {
          errors.push({
            index,
            label,
            field: `acceptanceCriteria[${i}]`,
            message: 'acceptance criteria entries must be strings',
          });
        } else {
          cleaned.push(c);
        }
      });
      acceptanceCriteria = cleaned;
    }
  }

  // Optional passthrough fields — type-check only when present.
  if (raw.isPublic !== undefined && typeof raw.isPublic !== 'boolean') {
    errors.push({ index, label, field: 'isPublic', message: 'isPublic must be a boolean when present' });
  }
  if (raw.notes !== undefined && typeof raw.notes !== 'string') {
    errors.push({ index, label, field: 'notes', message: 'notes must be a string when present' });
  }
  let sharedWithClients: string[] | undefined;
  if (raw.sharedWithClients !== undefined) {
    if (!Array.isArray(raw.sharedWithClients) || raw.sharedWithClients.some((s) => typeof s !== 'string')) {
      errors.push({ index, label, field: 'sharedWithClients', message: 'sharedWithClients must be an array of strings' });
    } else {
      sharedWithClients = raw.sharedWithClients as string[];
    }
  }
  if (raw.id !== undefined && typeof raw.id !== 'string') {
    errors.push({ index, label, field: 'id', message: 'id must be a string when present' });
  }

  const position = validatePosition(raw.position, index, label, errors);

  if (errors.length > 0) {
    return { errors };
  }

  const story: StoryImportInput = {
    title,
    userStory,
    businessValue,
    category,
    points: points as number,
    ...(typeof raw.id === 'string' ? { id: raw.id } : {}),
    ...(typeof raw.isPublic === 'boolean' ? { isPublic: raw.isPublic } : {}),
    ...(sharedWithClients ? { sharedWithClients } : {}),
    ...(typeof raw.notes === 'string' ? { notes: raw.notes } : {}),
    ...(acceptanceCriteria ? { acceptanceCriteria } : {}),
    ...(position ? { position } : {}),
  };
  return { story, errors };
}

/**
 * Validate an unknown value (typically the result of `JSON.parse`) as a
 * stories import payload. Always returns a structured result; never throws.
 */
export function validateStoriesFile(input: unknown): StoriesFileValidation {
  if (!isPlainObject(input)) {
    return {
      valid: false,
      fileError: 'File must contain a JSON object with a "stories" array.',
      errors: [],
      stories: [],
      totalCount: 0,
    };
  }
  const storiesRaw = (input as Record<string, unknown>).stories;
  if (!Array.isArray(storiesRaw)) {
    return {
      valid: false,
      fileError: 'Invalid file format. The file must contain a "stories" array.',
      errors: [],
      stories: [],
      totalCount: 0,
    };
  }
  if (storiesRaw.length === 0) {
    return {
      valid: false,
      fileError: 'The "stories" array is empty — nothing to import.',
      errors: [],
      stories: [],
      totalCount: 0,
    };
  }

  const errors: StoryFieldError[] = [];
  const stories: StoryImportInput[] = [];
  storiesRaw.forEach((raw, i) => {
    const { story, errors: storyErrors } = validateStory(raw, i);
    if (story) stories.push(story);
    if (storyErrors.length > 0) errors.push(...storyErrors);
  });

  return {
    valid: errors.length === 0,
    fileError: null,
    errors,
    stories,
    totalCount: storiesRaw.length,
  };
}

/**
 * Format validation errors as a compact, human-readable list suitable for
 * display in the import panel.
 */
export function formatValidationErrors(errors: StoryFieldError[], maxEntries = 20): string[] {
  return errors.slice(0, maxEntries).map((e) => `${e.label} — ${e.field}: ${e.message}`);
}
