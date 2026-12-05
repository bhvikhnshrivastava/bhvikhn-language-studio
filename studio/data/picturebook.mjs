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

export const PICTURE_LANGS = [
  'english', 'english-us', 'hindi', 'marathi', 'bengali', 'telugu', 'odia', 'arabic',
  'chinese', 'portuguese', 'spanish', 'french', 'german', 'russian', 'japanese', 'korean', 'italian', 'gujarati',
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
