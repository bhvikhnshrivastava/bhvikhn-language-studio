/* Add a recall warm-up to every From Scratch lesson that declares reviewWords.
 *
 * A warm-up is two steps, both marked review:
 *   1. listen - hear the words from earlier lessons again
 *   2. point  - retrieval: tap the one you remember
 * The checkpoint also gains one item drawn from reviewWords, so every
 * checkpoint is cumulative rather than only testing today's new material.
 *
 * The canonical option text / emoji is copied from the way the item was first
 * presented, so a word looks and sounds the same when it comes back.
 *
 * Run from the repository root:  node studio/tools/review-warmups.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const studio = path.resolve(here, '..');
const journeyDir = path.join(studio, 'data', 'journey');
const journeyPath = path.join(studio, 'data', 'journey.json');

const journey = JSON.parse(fs.readFileSync(journeyPath, 'utf8'));
const lessons = journey.lessonFiles.map(file => JSON.parse(fs.readFileSync(path.join(journeyDir, file), 'utf8')));
const lexMap = new Map((journey.lexicon || []).map(item => [item.id, item]));
const letterMap = new Map((journey.letters || []).map(item => [item.id, item]));

/* How each item was shown the first time: use the same sub-label and emoji. */
const shown = new Map();
for (const lesson of lessons) {
  for (const step of lesson.steps) {
    const optionLists = [];
    if (step.type === 'checkpoint') {
      for (const item of step.items || []) optionLists.push(item.options || []);
    } else if (step.type === 'point' || step.type === 'sound' || step.type === 'read') {
      for (const round of step.rounds || []) optionLists.push(round.options || []);
    }
    for (const options of optionLists) {
      for (const option of options) {
        if (!option || option.value == null) continue;
        const prev = shown.get(option.value) || {};
        shown.set(option.value, {
          sub: prev.sub || option.sub || '',
          emoji: prev.emoji || option.emoji || '',
        });
      }
    }
  }
}

function view(id) {
  const found = lexMap.get(id) || letterMap.get(id);
  if (!found) throw new Error(`Unknown review item: ${id}`);
  const canonical = shown.get(id) || {};
  const out = {
    value: id,
    text: found.glyph || found.text || '',
    sub: found.glyph ? (found.roman || '') : (found.en || found.roman || ''),
  };
  const emoji = canonical.emoji || (found.glyph ? '' : found.emoji || '');
  if (emoji) out.emoji = emoji;
  return out;
}

let touched = 0;
for (const lesson of lessons) {
  const reviewIds = (lesson.reviewWords || []).filter(Boolean);
  const hadWarmup = lesson.steps.some(step => step.warmup);
  if (!reviewIds.length) continue;
  const base = lesson.steps.filter(step => !step.warmup);
  const ids = reviewIds.slice(0, 4);
  const roundCount = Math.min(3, ids.length);

  const rounds = [];
  for (let i = 0; i < roundCount; i++) {
    const answer = ids[i];
    const optionIds = [answer];
    for (let k = 1; k < Math.min(3, ids.length); k++) optionIds.push(ids[(i + k) % ids.length]);
    rounds.push({
      say: view(answer).text,
      prompt: 'Which one did you hear?',
      options: optionIds.map(view),
      answer,
    });
  }

  const warmListen = {
    id: 'warm-listen',
    type: 'listen',
    title: 'First, what you know',
    prompt: 'Before anything new: press play, then point to each one you remember.',
    items: ids,
    repeat: 1,
    review: true,
    warmup: true,
  };
  const warmPoint = {
    id: 'warm-point',
    type: 'point',
    title: 'Find the one you know',
    prompt: 'Listen, then tap the word or letter from an earlier lesson.',
    rounds,
    review: true,
    warmup: true,
  };

  const checkpoint = base.find(step => step.type === 'checkpoint');
  if (checkpoint) {
    checkpoint.items = (checkpoint.items || []).filter(item => !item.warmId);
    const wordIds = ids.filter(id => lexMap.has(id));
    const answerId = wordIds[0] || ids[0];
    const isLetter = letterMap.has(answerId);
    const answer = lexMap.get(answerId);
    const sameKind = id => letterMap.has(id) === isLetter;
    const distractorId =
      ids.find(id => id !== answerId && sameKind(id) && (!answer || !lexMap.get(id) || lexMap.get(id).category === answer.category)) ||
      (isLetter
        ? (journey.letters || []).map(x => x.id).find(id => id !== answerId)
        : (journey.lexicon || []).find(x => x.id !== answerId && x.category === answer.category)?.id) ||
      ids.find(id => id !== answerId);
    if (distractorId) {
      checkpoint.items.push({
        warmId: `review-${answerId}`,
        review: true,
        kind: isLetter ? 'sound' : 'point',
        say: view(answerId).text,
        prompt: isLetter ? 'From earlier: which letter did you hear?' : 'From earlier: which one did you hear?',
        options: [answerId, distractorId].map(view),
        answer: answerId,
      });
    }
  }

  lesson.steps = [warmListen, warmPoint, ...base];
  const oldMinutes = Number(lesson.minutes) || 10;
  if (!hadWarmup) lesson.minutes = Math.max(10, oldMinutes + 2);
  touched++;
  fs.writeFileSync(path.join(journeyDir, `${lesson.id}.json`), JSON.stringify(lesson, null, 2) + '\n', 'utf8');
}

console.log(`Recall warm-ups written into ${touched} lessons.`);
