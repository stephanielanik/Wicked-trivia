import assert from 'node:assert/strict';
import test from 'node:test';
import researchBank from '../research/wicked-part-one-question-bank.json' with { type: 'json' };
import { categories, scenes, seeds } from '../src/content.ts';
import { emptyStudy, exportMarkdown, importQuestions, latestResults, loadStudy, normalize, parseBackup, weakCategories, withBundledQuestions } from '../src/study.ts';

const sample = () => {
  const study = emptyStudy();
  study.scenes[scenes[0].id] = { done: true, notes: 'Review the banners', checks: [0] };
  study.notes.push({ id: 'note-1', scene: scenes[0].id, timestamp: '0:03', observation: 'A banner', category: categories[2], prompt: 'What does it say?', answer: '', confidence: 'Tentative', source: 'Rewatch at 0:03' });
  study.rounds.push({ date: '2026-12-13T18:00:00Z', mode: 'Free response', results: [{ questionId: seeds[0].id, response: 'Unsure', correct: false }] });
  study.cards[seeds[0].id] = 'review';
  return study;
};

test('a full JSON backup round-trips notes, scene progress, quiz results and flashcards', () => {
  const study = sample();
  const restored = parseBackup(JSON.parse(JSON.stringify(study)));
  assert.deepEqual(restored, study);
  assert.equal(exportMarkdown(restored), exportMarkdown(study));
  assert.equal(latestResults(restored.rounds).get(seeds[0].id), false);
  assert.deepEqual(weakCategories(restored), [[seeds[0].category, { correct: 0, total: 1 }]]);
  for (const text of ['Review the banners', 'What does it say?', 'Unverified information', '0:03', 'Quiz results', 'Unsure', 'Weak categories', 'Needs Review']) {
    assert.ok(exportMarkdown(restored).includes(text), text);
  }
});

test('backups with dangling question references or invalid checks are rejected', () => {
  const study = sample();
  assert.throws(() => parseBackup({ ...study, questions: [] }), /missing question references/);
  study.scenes[scenes[0].id].checks.push(1000);
  assert.throws(() => parseBackup(study), /invalid scene data/);
});

test('bank imports skip normalized duplicate prompts and IDs without replacing existing questions', () => {
  const study = sample();
  const [original] = study.questions;
  const fresh = { ...original, id: 'fresh', prompt: 'What should be investigated?', verified: false, source: '' };
  const { questions, added, skipped } = importQuestions({ questions: [
    { ...original, id: 'duplicate', prompt: '  WHO plays Elphaba?!' },
    { ...original, prompt: 'A different question with the same ID?' },
    fresh, { ...fresh, id: 'duplicate-fresh' },
  ] }, study.questions);
  assert.equal(added, 1);
  assert.equal(skipped, 3);
  assert.deepEqual(questions.slice(0, -1), study.questions);
  assert.deepEqual(parseBackup({ ...study, questions }).rounds, study.rounds);
  assert.throws(() => importQuestions([fresh, { prompt: 'incomplete' }], study.questions), /Question 2/);
});

test('first-time installs include all starters and research questions with their original metadata', () => {
  const { questions } = loadStudy(null);
  assert.equal(questions.length, 58);
  assert.equal(questions.filter(question => question.verified).length, 25);
  assert.equal(questions.filter(question => !question.verified).length, 33);
  assert.equal(new Set(questions.map(question => normalize(question.prompt))).size, 58);
  assert.deepEqual(questions, [...seeds, ...researchBank.questions]);
});

test('existing-user migration and old backups preserve notes, question IDs, and progress', () => {
  const legacy = sample();
  const [lead] = researchBank.questions;
  const previouslyImported = { ...lead, id: 'already-imported', prompt: `  ${lead.prompt.toUpperCase()}!  ` };
  const custom = { ...seeds[0], id: 'personal-question', prompt: 'What did I notice in the opening?' };
  legacy.questions = [...seeds, previouslyImported, custom];
  legacy.cards[previouslyImported.id] = 'known';
  const date = '2026-12-13T18:14:00Z';
  legacy.rounds.push({ date, mode: 'Free response', results: [{ questionId: previouslyImported.id, response: 'Tentative', correct: true }] });

  const raw = JSON.stringify(legacy);
  const migrated = loadStudy(raw);
  assert.deepEqual(migrated, { ...legacy, questions: [...legacy.questions, ...researchBank.questions.slice(1)] });
  assert.deepEqual(JSON.parse(raw), legacy);
  assert.deepEqual(loadStudy(JSON.stringify(migrated)), migrated);
  assert.strictEqual(withBundledQuestions(migrated), migrated);
  assert.deepEqual(withBundledQuestions(parseBackup(JSON.parse(raw))), migrated);
  const duplicateImport = importQuestions(researchBank, migrated.questions);
  assert.equal(duplicateImport.added, 0);
  assert.equal(duplicateImport.skipped, 46);
  assert.deepEqual(duplicateImport.questions, migrated.questions);
});

test('legacy checklist migration clears outdated ticks and preserves the rest of the study', () => {
  const legacy = sample();
  delete legacy.checklistRevision;
  legacy.scenes.balloon = { checks: [0, 2], done: true, notes: 'Old finale note' };
  legacy.scenes.roommates = { checks: [1], done: false, notes: 'Room assignment note' };
  let raw = JSON.stringify(legacy);
  let writes = 0;
  const persist = study => { raw = JSON.stringify(study); writes++; };
  const migrated = loadStudy(raw, persist);
  assert.deepEqual(migrated, {
    ...legacy,
    checklistRevision: 2,
    scenes: Object.fromEntries(Object.entries(legacy.scenes).map(([id, entry]) => [id, { ...entry, checks: [] }])),
  });
  assert.equal(writes, 1);
  const saved = JSON.parse(raw);
  saved.scenes.roommates.checks = [3];
  raw = JSON.stringify(saved);
  assert.deepEqual(loadStudy(raw, persist), saved);
  assert.equal(writes, 1);
});

test('new study data and current backups retain their revised checklist ticks', () => {
  const fresh = loadStudy(null, () => assert.fail('New study should not run a migration'));
  assert.deepEqual(fresh.scenes, {});
  fresh.scenes.roommates = { checks: [4], done: true, notes: 'New guide note' };
  assert.deepEqual(loadStudy(JSON.stringify(fresh), () => assert.fail('Current revision should not migrate')), fresh);
});
