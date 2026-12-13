import { categories, confidence, difficulties, scenes, seeds } from './content.ts';
import type { Category, Question } from './content.ts';
import researchBank from '../research/wicked-part-one-question-bank.json' with { type: 'json' };

export type Note = {
  id: string; scene: string; timestamp: string; observation: string; category: Category;
  prompt: string; answer: string; confidence: typeof confidence[number]; source: string;
};
export type SceneStudy = { done: boolean; checks: number[]; notes: string };
export type Result = { questionId: string; response: string; correct: boolean };
export type Round = { date: string; mode: string; results: Result[] };
export type Study = {
  version: 1; checklistRevision?: 2; notes: Note[]; questions: Question[]; scenes: Record<string, SceneStudy>;
  rounds: Round[]; cards: Record<string, 'known' | 'review'>;
};
export const emptyScene: SceneStudy = { done: false, checks: [], notes: '' };
export const storageKey = 'wicked-study-v1';
export const emptyStudy = (): Study => ({ version: 1, checklistRevision: 2, notes: [], questions: bundledQuestions, scenes: {}, rounds: [], cards: {} });
export const deadline = new Date('2026-12-16T01:30:00Z').getTime();
export const sceneName = (id: string) => scenes.find(scene => scene.id === id)?.title ?? 'General / unsorted';

type RecordValue = Record<string, unknown>;
const object = (value: unknown): value is RecordValue => typeof value === 'object' && value !== null && !Array.isArray(value);
const strings = (value: RecordValue, keys: string[]) => keys.every(key => typeof value[key] === 'string');
const nonempty = (value: unknown): value is string => typeof value === 'string' && Boolean(value.trim());
const member = (values: readonly string[], value: unknown) => typeof value === 'string' && values.includes(value);
const list = <T>(value: unknown, guard: (entry: unknown) => entry is T): value is T[] => Array.isArray(value) && value.every(guard);
const validId = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,119}$/.test(value);
export const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase().replace(/[\p{P}\s]+/gu, ' ').trim();
const unique = <T>(values: T[]) => new Set(values).size === values.length;

export function isQuestion(value: unknown): value is Question {
  return object(value) && validId(value.id) && nonempty(value.prompt) && nonempty(value.answer) &&
    nonempty(value.explanation) && typeof value.source === 'string' && member(categories, value.category) &&
    member(difficulties, value.difficulty) && typeof value.verified === 'boolean' &&
    (!value.verified || nonempty(value.source)) && list(value.distractors, nonempty) &&
    unique([value.answer, ...value.distractors].map(normalize));
}
function isNote(value: unknown): value is Note {
  return object(value) && validId(value.id) && nonempty(value.observation) &&
    strings(value, ['scene', 'timestamp', 'prompt', 'answer', 'source']) &&
    (value.scene === '' || scenes.some(scene => scene.id === value.scene)) &&
    member(categories, value.category) && member(confidence, value.confidence);
}
function isResult(value: unknown): value is Result {
  return object(value) && validId(value.questionId) && typeof value.response === 'string' && typeof value.correct === 'boolean';
}
function isRound(value: unknown): value is Round {
  return object(value) && typeof value.date === 'string' && Number.isFinite(Date.parse(value.date)) &&
    member(['Multiple choice', 'Free response'], value.mode) && list(value.results, isResult) &&
    value.results.length > 0 && unique(value.results.map(result => result.questionId));
}
export function parseBackup(value: unknown): Study {
  if (!object(value) || value.version !== 1 || (value.checklistRevision !== undefined && value.checklistRevision !== 2) || !list(value.notes, isNote) || !list(value.questions, isQuestion) ||
      !list(value.rounds, isRound) || !object(value.scenes) || !object(value.cards)) {
    throw new Error('This file is not a valid version 1 study backup.');
  }
  const ids = new Set(value.questions.map(question => question.id));
  const validScenes = Object.entries(value.scenes).every(([id, entry]) => {
    const scene = scenes.find(candidate => candidate.id === id);
    return scene && object(entry) && typeof entry.done === 'boolean' && typeof entry.notes === 'string' &&
      Array.isArray(entry.checks) && unique(entry.checks) &&
      entry.checks.every(check => Number.isInteger(check) && check >= 0 && check < scene.prompts.length);
  });
  if (!validScenes || !unique(value.notes.map(note => note.id)) || ids.size !== value.questions.length ||
      !Object.entries(value.cards).every(([id, status]) => ids.has(id) && (status === 'known' || status === 'review')) ||
      !value.rounds.every(round => round.results.every(result => ids.has(result.questionId)))) {
    throw new Error('The backup contains invalid scene data, duplicate IDs or missing question references.');
  }
  return value as Study;
}

export function importQuestions(value: unknown, existing: Question[]) {
  const input = object(value) ? value.questions : value;
  if (!Array.isArray(input) || !input.length) throw new Error('Provide a nonempty questions array.');
  const questions = input.map((entry, index) => {
    const candidate = object(entry) ? { ...entry, id: entry.id ?? crypto.randomUUID(), distractors: entry.distractors ?? [] } : entry;
    if (!isQuestion(candidate)) throw new Error(`Question ${index + 1} has invalid or missing fields. Check the template.`);
    return candidate;
  });
  const ids = new Set(existing.map(question => question.id));
  const prompts = new Set(existing.map(question => normalize(question.prompt)));
  const added = questions.filter(question => {
    const prompt = normalize(question.prompt);
    if (ids.has(question.id) || prompts.has(prompt)) return false;
    ids.add(question.id);
    prompts.add(prompt);
    return true;
  });
  return { questions: [...existing, ...added], added: added.length, skipped: questions.length - added.length };
}

const bundledQuestions = importQuestions(researchBank, seeds).questions;

export function withBundledQuestions(study: Study): Study {
  const { questions, added } = importQuestions(bundledQuestions, study.questions);
  return added ? { ...study, questions } : study;
}

// Every checklist from the original guide changed in revision 2.
const revisedSceneIds = new Set([
  'munchkinland', 'childhood', 'dear-old-shiz', 'roommates', 'wizard-and-i',
  'loathing', 'dillamond', 'sorcery', 'something-bad', 'fiyero', 'dancing', 'ozdust',
  'popular', 'classroom-rescue', 'not-that-girl', 'invitation', 'emerald-city',
  'sentimental-man', 'wizard', 'escape', 'gravity', 'balloon',
]);

export function migrateChecklist(study: Study): Study {
  if (study.checklistRevision === 2) return study;
  const scenes = { ...study.scenes };
  for (const [id, entry] of Object.entries(scenes)) {
    if (revisedSceneIds.has(id) && entry.checks.length) scenes[id] = { ...entry, checks: [] };
  }
  return { ...study, scenes, checklistRevision: 2 };
}

export function loadStudy(raw: string | null, persistMigration?: (study: Study) => void): Study {
  if (raw === null) return emptyStudy();
  const original = parseBackup(JSON.parse(raw));
  const migrated = migrateChecklist(original);
  if (migrated !== original) persistMigration?.(migrated);
  return withBundledQuestions(migrated);
}

export function latestResults(rounds: Round[]) {
  return new Map(rounds.flatMap(round => round.results.map(result => [result.questionId, result.correct] as const)));
}
export function weakCategories(study: Study) {
  const counts = new Map<Category, { correct: number; total: number }>();
  const questions = new Map(study.questions.map(question => [question.id, question]));
  for (const { results } of study.rounds) {
    for (const result of results) {
      const question = questions.get(result.questionId);
      if (!question) continue;
      const count = counts.get(question.category) ?? { correct: 0, total: 0 };
      count.total++;
      if (result.correct) count.correct++;
      counts.set(question.category, count);
    }
  }
  return [...counts].filter(([, score]) => score.correct < score.total)
    .sort(([, a], [, b]) => a.correct / a.total - b.correct / b.total);
}

export function exportMarkdown(study: Study) {
  const output = ['# Wicked (2024) study notes', '',
    'Scope: Wicked (2024), Part One. Please fact-check tentative claims, cite sources, and suggest targeted practice and research.', '',
    '## Rewatch notes and observations', ''];
  const noteLines = (note: Note) => [
    `- **${note.category} · ${note.confidence}${note.timestamp ? ' · ' + note.timestamp : ''}** — ${note.observation}`,
    ...(note.prompt ? [`  - Potential question: ${note.prompt}`] : []),
    ...(note.answer ? [`  - Answer: ${note.answer}`] : []),
    ...(note.source ? [`  - Source or verification note: ${note.source}`] : []),
  ];
  for (const scene of scenes) {
    const entry = study.scenes[scene.id] ?? emptyScene;
    const notes = study.notes.filter(note => note.scene === scene.id);
    output.push(`### ${scene.title} (${entry.done ? 'complete' : 'incomplete'})`, '');
    for (const [index, prompt] of scene.prompts.entries()) output.push(`- [${entry.checks.includes(index) ? 'x' : ' '}] ${prompt}`);
    if (entry.notes.trim()) output.push('', entry.notes);
    if (notes.length) output.push('', ...notes.flatMap(noteLines));
    output.push('');
  }
  const general = study.notes.filter(note => !note.scene);
  if (general.length) output.push('### General observations', '', ...general.flatMap(noteLines), '');
  output.push('## Unverified information and research questions', '');
  const research = study.notes.filter(note => note.confidence !== 'Verified' || (note.prompt && !note.answer));
  for (const note of research) output.push(`- ${sceneName(note.scene)} · ${note.confidence} — ${note.prompt || note.observation}${note.answer ? ' → ' + note.answer : ''}${note.source ? ' (source: ' + note.source + ')' : ''}`);
  for (const question of study.questions.filter(item => !item.verified)) output.push(`- ${question.prompt} → ${question.answer}. ${question.explanation}${question.source ? ' Source: ' + question.source : ''}`);
  output.push('', '## Weak categories', '');
  const weak = weakCategories(study);
  output.push(...(weak.length ? weak.map(([category, score]) => `- ${category}: ${score.correct}/${score.total} correct`) : ['No categories with recorded misses.']));
  output.push('', '## Quiz results', '');
  if (!study.rounds.length) output.push('No completed rounds.');
  const questions = new Map(study.questions.map(question => [question.id, question]));
  for (const round of study.rounds) {
    output.push(`### ${round.date} · ${round.mode} · ${round.results.filter(result => result.correct).length}/${round.results.length}`, '');
    for (const result of round.results) {
      const question = questions.get(result.questionId);
      output.push(`- ${result.correct ? 'Correct' : 'Missed'} — ${question?.prompt}${question?.verified ? '' : ' [unverified]'} | Response: ${result.response || '(blank)'} | Answer: ${question?.answer}`);
    }
    output.push('');
  }
  output.push('', '## Flashcards marked Needs Review', '', ...study.questions.filter(question => study.cards[question.id] === 'review').map(question => `- ${question.prompt} → ${question.answer}`));
  return output.join('\n');
}

export function shuffle<T>(values: T[]): T[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}
