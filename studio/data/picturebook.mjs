/* ==========================================================================
   Children's picture dictionary - combined index
   Words are grouped by topic and carry a localised entry for every course
   language. The topic and domain labels come from picturebook-core.mjs.
   ========================================================================== */

import { PICTURE_DOMAINS, PICTURE_TOPICS } from './picturebook-core.mjs';
import { ANIMAL_WORDS } from './picturebook-words-animals.mjs';
import { FOOD_AND_BODY_WORDS } from './picturebook-words-food-body.mjs';
import { PEOPLE_AND_CONCEPT_WORDS } from './picturebook-words-people.mjs';
import { WORLD_WORDS } from './picturebook-words-world.mjs';
import { DAILY_WORDS } from './picturebook-words-daily.mjs';
import {
  SANSKRIT_PICTURE_WORDS,
  SANSKRIT_PICTURE_DOMAIN_LABELS,
  SANSKRIT_PICTURE_TOPIC_LABELS,
} from './picturebook-sanskrit.mjs';
import {
  PUNJABI_PICTURE_WORDS,
  PUNJABI_PICTURE_DOMAIN_LABELS,
  PUNJABI_PICTURE_TOPIC_LABELS,
} from './picturebook-punjabi.mjs';
import {
  CANADIAN_FRENCH_PICTURE_WORDS,
  CANADIAN_FRENCH_PICTURE_DOMAIN_LABELS,
  CANADIAN_FRENCH_PICTURE_TOPIC_LABELS,
} from './picturebook-canadian-french.mjs';
import {
  MONGOLIAN_PICTURE_WORDS,
  MONGOLIAN_PICTURE_DOMAIN_LABELS,
  MONGOLIAN_PICTURE_TOPIC_LABELS,
} from './picturebook-mongolian.mjs';
import {
  URDU_PICTURE_WORDS,
  URDU_PICTURE_DOMAIN_LABELS,
  URDU_PICTURE_TOPIC_LABELS,
} from './picturebook-urdu.mjs';

export const PICTURE_LANGS = [
  'english', 'english-us', 'hindi', 'marathi', 'bengali', 'telugu', 'odia', 'arabic',
  'chinese', 'portuguese', 'spanish', 'french', 'german', 'russian', 'japanese', 'korean', 'italian', 'gujarati',
  'sanskrit', 'punjabi', 'canadian-french', 'mongolian', 'urdu',
];

const WORD_MODULES = {
  animals: ANIMAL_WORDS,
  'food-body': FOOD_AND_BODY_WORDS,
  people: PEOPLE_AND_CONCEPT_WORDS,
  world: WORLD_WORDS,
  daily: DAILY_WORDS,
};

const WORDS_BY_KEY = {};
for (const [moduleName, map] of Object.entries(WORD_MODULES)) {
  for (const [key, entry] of Object.entries(map)) {
    if (WORDS_BY_KEY[key]) {
      throw new Error(`Duplicate picture-word id "${key}" in ${moduleName}.mjs`);
    }
    WORDS_BY_KEY[key] = entry;
  }
}

const DOMAIN_BY_ID = new Map(PICTURE_DOMAINS.map(d => [d.id, d]));
const TOPIC_BY_ID = new Map(PICTURE_TOPICS.map(t => [t.id, t]));

// The new courses keep their translations in separate modules: one entry per
// word and one label per domain/topic, merged here before the cards are built.
const NEW_PICTUREBOOKS = [
  { id: 'sanskrit', name: 'Sanskrit', words: SANSKRIT_PICTURE_WORDS, domains: SANSKRIT_PICTURE_DOMAIN_LABELS, topics: SANSKRIT_PICTURE_TOPIC_LABELS },
  { id: 'punjabi', name: 'Punjabi', words: PUNJABI_PICTURE_WORDS, domains: PUNJABI_PICTURE_DOMAIN_LABELS, topics: PUNJABI_PICTURE_TOPIC_LABELS },
  { id: 'canadian-french', name: 'Canadian French', words: CANADIAN_FRENCH_PICTURE_WORDS, domains: CANADIAN_FRENCH_PICTURE_DOMAIN_LABELS, topics: CANADIAN_FRENCH_PICTURE_TOPIC_LABELS },
  { id: 'mongolian', name: 'Mongolian', words: MONGOLIAN_PICTURE_WORDS, domains: MONGOLIAN_PICTURE_DOMAIN_LABELS, topics: MONGOLIAN_PICTURE_TOPIC_LABELS },
  { id: 'urdu', name: 'Urdu', words: URDU_PICTURE_WORDS, domains: URDU_PICTURE_DOMAIN_LABELS, topics: URDU_PICTURE_TOPIC_LABELS },
];
for (const pack of NEW_PICTUREBOOKS) {
  for (const domain of PICTURE_DOMAINS) {
    const label = pack.domains[domain.id];
    if (!label) throw new Error(`${pack.name} picture dictionary is missing the ${domain.id} domain label.`);
    domain.labels[pack.id] = label;
  }
  for (const topic of PICTURE_TOPICS) {
    const label = pack.topics[topic.id];
    if (!label) throw new Error(`${pack.name} picture dictionary is missing the ${topic.id} topic label.`);
    topic.labels[pack.id] = label;
  }
  for (const [id, entry] of Object.entries(WORDS_BY_KEY)) {
    const translation = pack.words[id];
    if (!Array.isArray(translation) || !translation[0]) {
      throw new Error(`${pack.name} picture dictionary is missing "${id}".`);
    }
    entry.t[pack.id] = translation;
  }
}

/* A topic keeps one primary domain for its cards, but the curriculum
   taxonomy is deliberately multi-domain: a classroom topic also teaches
   literacy and digital skills, a home topic also builds executive function,
   and food is both health and sensory learning. These links make every one
   of the 16 domains browsable without inventing extra topics. */
const TOPIC_EXTRA_DOMAINS = {
  school: ['literacy', 'digital'],
  shapes: ['stem'],
  toys: ['approaches'],
  home: ['executive'],
  food: ['sensory'],
  colours: ['sensory'],
  family: ['dei'],
  jobs: ['digital'],
  nature: ['sensory'],
  weather: ['environment'],
};

const coveredDomains = new Set();
for (const topic of PICTURE_TOPICS) {
  if (!DOMAIN_BY_ID.has(topic.domain)) {
    throw new Error(`Picture topic "${topic.id}" points at missing domain "${topic.domain}"`);
  }
  coveredDomains.add(topic.domain);
  for (const domainId of TOPIC_EXTRA_DOMAINS[topic.id] || []) coveredDomains.add(domainId);
}
for (const domain of PICTURE_DOMAINS) {
  if (!coveredDomains.has(domain.id)) {
    throw new Error(`Picture domain "${domain.id}" has no topics; every curriculum domain must be browsable.`);
  }
}
for (const [topicId, extra] of Object.entries(TOPIC_EXTRA_DOMAINS)) {
  if (!TOPIC_BY_ID.has(topicId)) throw new Error(`Extra domains point at missing picture topic "${topicId}"`);
  for (const domainId of extra) {
    if (!DOMAIN_BY_ID.has(domainId)) throw new Error(`Picture topic "${topicId}" points at missing extra domain "${domainId}"`);
  }
}

const words = [];
const seen = new Set();
for (const topic of PICTURE_TOPICS) {
  for (const key of topic.words) {
    const source = WORDS_BY_KEY[key];
    if (!source) throw new Error(`Picture topic "${topic.id}" refers to missing word "${key}"`);
    if (seen.has(key)) throw new Error(`Picture word "${key}" is listed in more than one topic`);
    seen.add(key);
    words.push({
      id: key,
      en: source.en,
      emoji: source.emoji,
      domain: topic.domain,
      topic: topic.id,
      t: source.t,
    });
  }
}
for (const key of Object.keys(WORDS_BY_KEY)) {
  if (!seen.has(key)) throw new Error(`Picture word "${key}" is not used by any topic`);
}

const languages = PICTURE_LANGS.length;
const translations = words.reduce((sum, w) => sum + Object.keys(w.t).length, 0);

export const PICTUREBOOK = {
  version: 1,
  languages: PICTURE_LANGS,
  domains: PICTURE_DOMAINS,
  topics: PICTURE_TOPICS.map(topic => ({
    id: topic.id,
    domain: topic.domain,
    domains: [topic.domain, ...(TOPIC_EXTRA_DOMAINS[topic.id] || [])],
    icon: topic.icon,
    tone: topic.tone,
    description: topic.description,
    labels: topic.labels,
    words: [...topic.words],
  })),
  words,
  stats: {
    domains: PICTURE_DOMAINS.length,
    topics: PICTURE_TOPICS.length,
    words: words.length,
    languages,
    translations,
  },
};

export { WORDS_BY_KEY };
