/* ==========================================================================
   British phrasebook · index and validation
   Combines the three data parts and checks the shape the app relies on.
   ========================================================================== */

import { PHRASE_CATEGORIES, PHRASES_A } from './phrasebook-a.mjs';
import { PHRASES_B } from './phrasebook-b.mjs';
import { PHRASES_C } from './phrasebook-c.mjs';
import { NATIVE_BY_LANG, NATIVE_LANGS } from './phrasebook-native.mjs';
import { SANSKRIT_PHRASE_EQUIVALENTS } from './phrasebook-sanskrit.mjs';
import { PUNJABI_PHRASE_EQUIVALENTS } from './phrasebook-punjabi.mjs';
import { CANADIAN_FRENCH_PHRASE_EQUIVALENTS } from './phrasebook-canadian-french.mjs';
import { MONGOLIAN_PHRASE_EQUIVALENTS } from './phrasebook-mongolian.mjs';
import { URDU_PHRASE_EQUIVALENTS } from './phrasebook-urdu.mjs';

export const PHRASE_LANGS = [
  'english', 'english-us', 'hindi', 'marathi', 'bengali', 'telugu', 'odia', 'arabic',
  'chinese', 'portuguese', 'spanish', 'french', 'german', 'russian', 'japanese', 'korean', 'italian', 'gujarati',
  'sanskrit', 'punjabi', 'canadian-french', 'mongolian', 'urdu',
];

export const PHRASES = [...PHRASES_A, ...PHRASES_B, ...PHRASES_C];

// New courses live in their own modules so the British source phrases stay
// readable. Attach each equivalent before the native example metadata is
// merged below.
for (const p of PHRASES) {
  const sanskrit = SANSKRIT_PHRASE_EQUIVALENTS[p.id];
  if (!sanskrit) throw new Error(`Sanskrit phrasebook is missing "${p.id}".`);
  p.equivalents.sanskrit = { ...sanskrit };
  const punjabi = PUNJABI_PHRASE_EQUIVALENTS[p.id];
  if (!punjabi) throw new Error(`Punjabi phrasebook is missing "${p.id}".`);
  p.equivalents.punjabi = { ...punjabi };
  const canadianFrench = CANADIAN_FRENCH_PHRASE_EQUIVALENTS[p.id];
  if (!canadianFrench) throw new Error(`Canadian French phrasebook is missing "${p.id}".`);
  p.equivalents['canadian-french'] = { ...canadianFrench };
  const mongolian = MONGOLIAN_PHRASE_EQUIVALENTS[p.id];
  if (!mongolian) throw new Error(`Mongolian phrasebook is missing "${p.id}".`);
  p.equivalents.mongolian = { ...mongolian };
  const urdu = URDU_PHRASE_EQUIVALENTS[p.id];
  if (!urdu) throw new Error(`Urdu phrasebook is missing "${p.id}".`);
  p.equivalents.urdu = { ...urdu };
}

// Merge the native example and synonym metadata into each language equivalent.
// The British phrase (source language "english") keeps its own examples and
// synonyms; every other language can be viewed as a phrasebook in its own right.
for (const [langId, byPhrase] of Object.entries(NATIVE_BY_LANG)) {
  for (const p of PHRASES) {
    const native = byPhrase[p.id];
    if (native) Object.assign(p.equivalents[langId], native);
  }
}

export function validatePhrasebook() {
  if (!Array.isArray(PHRASES) || PHRASES.length < 24) {
    throw new Error(`Expected at least 24 British phrases, found ${PHRASES && PHRASES.length}`);
  }
  const expectedNative = PHRASE_LANGS.filter(id => id !== 'english');
  for (const langId of expectedNative) {
    if (!NATIVE_BY_LANG[langId]) {
      throw new Error(`Native phrasebook metadata is missing for “${langId}”.`);
    }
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
  for (const langId of NATIVE_LANGS) {
    const byPhrase = NATIVE_BY_LANG[langId];
    for (const p of PHRASES) {
      const native = byPhrase[p.id];
      if (!native) throw new Error(`Native ${langId} phrasebook is missing “${p.id}”.`);
      if (!native.example || !native.exampleEn) {
        throw new Error(`Native ${langId} phrase “${p.id}” needs an example and an English translation.`);
      }
      if (!Array.isArray(native.synonyms) || native.synonyms.length < 2) {
        throw new Error(`Native ${langId} phrase “${p.id}” needs at least two synonyms.`);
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
    phrasebooks: PHRASE_LANGS.length,
    examples: PHRASES.reduce((n, p) => n + p.examples.length, 0),
    equivalents: PHRASES.length * PHRASE_LANGS.length,
    nativeLanguages: NATIVE_LANGS.length,
    nativePhrases: PHRASES.length * NATIVE_LANGS.length,
  };
}

export const PHRASEBOOK = {
  phrases: PHRASES,
  categories: PHRASE_CATEGORIES,
  languages: PHRASE_LANGS,
  nativeLanguages: NATIVE_LANGS,
  stats: validatePhrasebook(),
};
