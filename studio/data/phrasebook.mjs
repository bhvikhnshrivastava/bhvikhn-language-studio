/* ==========================================================================
   British phrasebook · index and validation
   Combines the three data parts and checks the shape the app relies on.
   ========================================================================== */

import { PHRASE_CATEGORIES, PHRASES_A } from './phrasebook-a.mjs';
import { PHRASES_B } from './phrasebook-b.mjs';
import { PHRASES_C } from './phrasebook-c.mjs';

export const PHRASE_LANGS = [
  'english', 'english-us', 'hindi', 'marathi', 'bengali', 'telugu', 'odia', 'arabic',
  'chinese', 'portuguese', 'spanish', 'french', 'german', 'russian', 'japanese', 'korean', 'italian', 'gujarati',
];

export const PHRASES = [...PHRASES_A, ...PHRASES_B, ...PHRASES_C];

export function validatePhrasebook() {
  if (!Array.isArray(PHRASES) || PHRASES.length < 24) {
    throw new Error(`Expected at least 24 British phrases, found ${PHRASES && PHRASES.length}`);
  }
  const categoryIds = new Set(PHRASE_CATEGORIES.map(c => c.id));
  const phraseIds = new Set(PHRASES.map(p => p.id));
  const required = ['id', 'phrase', 'category', 'register', 'short', 'meaning', 'usage'];
  for (const p of PHRASES) {
    for (const field of required) {
      if (!p[field] || typeof p[field] !== 'string') {
        throw new Error(`Phrase ${p.id || '(no id)'} is missing a non-empty “${field}”.`);
      }
    }
    if (!categoryIds.has(p.category)) {
      throw new Error(`Phrase ${p.id} uses unknown category “${p.category}”.`);
    }
    if (!Array.isArray(p.examples) || p.examples.length < 2) {
      throw new Error(`Phrase ${p.id} needs at least two usage examples.`);
    }
    for (const ex of p.examples) {
      if (!ex || !ex.text || !ex.context) throw new Error(`Phrase ${p.id} has an incomplete example.`);
    }
    if (!Array.isArray(p.synonyms) || p.synonyms.length < 2) {
      throw new Error(`Phrase ${p.id} needs at least two synonyms.`);
    }
    if (!Array.isArray(p.related)) throw new Error(`Phrase ${p.id} needs a related list.`);
    for (const rel of p.related) {
      if (!phraseIds.has(rel)) throw new Error(`Phrase ${p.id} links to missing phrase “${rel}”.`);
    }
    if (!p.equivalents || typeof p.equivalents !== 'object') {
      throw new Error(`Phrase ${p.id} has no equivalents object.`);
    }
    for (const lang of PHRASE_LANGS) {
      const eq = p.equivalents[lang];
      if (!eq || typeof eq !== 'object' || !eq.text || !String(eq.text).trim()) {
        throw new Error(`Phrase ${p.id} is missing a ${lang} equivalent.`);
      }
    }
  }
  const ids = new Set();
  for (const p of PHRASES) {
    if (ids.has(p.id)) throw new Error(`Duplicate phrase id: ${p.id}`);
    ids.add(p.id);
  }
  return {
    phrases: PHRASES.length,
    categories: PHRASE_CATEGORIES.length,
    languages: PHRASE_LANGS.length,
    examples: PHRASES.reduce((n, p) => n + p.examples.length, 0),
    equivalents: PHRASES.length * PHRASE_LANGS.length,
  };
}

export const PHRASEBOOK = {
  phrases: PHRASES,
  categories: PHRASE_CATEGORIES,
  languages: PHRASE_LANGS,
  stats: validatePhrasebook(),
};
