/* ==========================================================================
   BHVIKHN Language Studio — 01 core data, state, scheduling, audio
   Concatenated into one script by build.mjs. No external dependencies.
   ========================================================================== */

const COURSE = JSON.parse(document.getElementById('course-data').textContent);
const LANG_LIST = COURSE.languages;
const NEWEST_LANG_ID = LANG_LIST.length ? LANG_LIST[LANG_LIST.length - 1].id : '';
const LANG_MAP = new Map(LANG_LIST.map(l => [l.id, l]));
const WORD_LIST = COURSE.words;
const WORD_MAP = new Map(WORD_LIST.map(w => [w.id, w]));
const WORD_BANK = COURSE.wordBank || { entries: [], packs: [], topics: [], stats: {} };
const BANK_ENTRIES = Array.isArray(WORD_BANK.entries) ? WORD_BANK.entries : [];
const BANK_MAP = new Map(BANK_ENTRIES.map(e => [e.id, e]));
const BANK_PACKS = Array.isArray(WORD_BANK.packs) ? WORD_BANK.packs : [];
const BANK_TOPICS = Array.isArray(WORD_BANK.topics) ? WORD_BANK.topics : [];
const SENT_LIST = COURSE.sentences;
const SENT_MAP = new Map(SENT_LIST.map(s => [s.id, s]));
const CONV_LIST = COURSE.conversations;
const CONV_MAP = new Map(CONV_LIST.map(c => [c.id, c]));
const PHRASEBOOK = COURSE.phrasebook || { phrases: [], categories: [], languages: [], stats: {} };
const PHRASE_LIST = Array.isArray(PHRASEBOOK.phrases) ? PHRASEBOOK.phrases : [];
const PHRASE_MAP = new Map(PHRASE_LIST.map(p => [p.id, p]));
const PHRASE_CATS = Array.isArray(PHRASEBOOK.categories) ? PHRASEBOOK.categories : [];
const PHRASE_CAT_MAP = new Map(PHRASE_CATS.map(c => [c.id, c]));
const PHRASE_LANG_IDS = Array.isArray(PHRASEBOOK.languages) && PHRASEBOOK.languages.length
  ? PHRASEBOOK.languages
  : LANG_LIST.map(l => l.id);
const PICTUREBOOK = COURSE.picturebook || { domains: [], topics: [], words: [], languages: [], stats: {} };
const PICTURE_DOMAINS = Array.isArray(PICTUREBOOK.domains) ? PICTUREBOOK.domains : [];
const PICTURE_TOPICS = Array.isArray(PICTUREBOOK.topics) ? PICTUREBOOK.topics : [];
const PICTURE_WORDS = Array.isArray(PICTUREBOOK.words) ? PICTUREBOOK.words : [];
const PICTURE_MAP = new Map(PICTURE_WORDS.map(w => [w.id, w]));
const PICTURE_TOPIC_MAP = new Map(PICTURE_TOPICS.map(t => [t.id, t]));
const PICTURE_DOMAIN_MAP = new Map(PICTURE_DOMAINS.map(d => [d.id, d]));
const PICTURE_LANG_IDS = Array.isArray(PICTUREBOOK.languages) && PICTUREBOOK.languages.length
  ? PICTUREBOOK.languages
  : LANG_LIST.map(l => l.id);

/* ---------- From Scratch journey ---------- */
const JOURNEY = COURSE.journey || {
  id: 'from-scratch', title: 'From Scratch', pilotLang: 'hindi', pilotLessons: 0,
  profiles: [], stagePlan: [], chapters: [], lexicon: [], letters: [], lessons: [],
};
const JOURNEY_LESSONS = Array.isArray(JOURNEY.lessons) ? JOURNEY.lessons : [];
const JOURNEY_MAP = new Map(JOURNEY_LESSONS.map(lesson => [lesson.id, lesson]));
const JOURNEY_LEXICON = Array.isArray(JOURNEY.lexicon) ? JOURNEY.lexicon : [];
const JOURNEY_LETTERS = Array.isArray(JOURNEY.letters) ? JOURNEY.letters : [];
const JOURNEY_LEX_MAP = new Map(JOURNEY_LEXICON.map(item => [item.id, item]));
const JOURNEY_LETTER_MAP = new Map(JOURNEY_LETTERS.map(item => [item.id, item]));
const JOURNEY_ITEM_MAP = new Map([...JOURNEY_LEXICON, ...JOURNEY_LETTERS].map(item => [item.id, item]));
const JOURNEY_CHAPTERS = Array.isArray(JOURNEY.chapters) ? JOURNEY.chapters : [];
const JOURNEY_STAGES = Array.isArray(JOURNEY.stagePlan) ? JOURNEY.stagePlan : [];
const JOURNEY_PROFILES = Array.isArray(JOURNEY.profiles) ? JOURNEY.profiles : [];
const JOURNEY_PROFILE_MAP = new Map(JOURNEY_PROFILES.map(profile => [profile.id, profile]));
const JOURNEY_TOTAL = JOURNEY_LESSONS.length;
const DEFAULT_PROFILE = JOURNEY_PROFILES[0] || { id: 'adult', label: 'Adult, on my own', short: 'Adult solo', note: '' };
const journeyProfile = () => JOURNEY_PROFILE_MAP.get(state.profile && state.profile.kind) || DEFAULT_PROFILE;
const journeyItem = id => JOURNEY_ITEM_MAP.get(id) || null;
const journeyLessonDone = (langId, id) => Boolean(
  state.journey && state.journey.lessons && state.journey.lessons[`${langId}:${id}`] &&
  state.journey.lessons[`${langId}:${id}`].done
);
const journeyDoneCount = (langId = state.lang) => JOURNEY_LESSONS.filter(lesson => journeyLessonDone(langId, lesson.id)).length;
const journeyNextLesson = (langId = state.lang) => JOURNEY_LESSONS.find(lesson => !journeyLessonDone(langId, lesson.id)) || null;
const journeyReady = (langId = state.lang) => langId === JOURNEY.pilotLang && JOURNEY_TOTAL > 0;
const journeyStars = (langId = state.lang) => JOURNEY_LESSONS.reduce((sum, lesson) => {
  const record = state.journey && state.journey.lessons ? state.journey.lessons[`${langId}:${lesson.id}`] : null;
  return sum + (record && record.stars ? record.stars : 0);
}, 0);
const journeyStageFor = lesson => JOURNEY_STAGES.find(stage => stage.id === (lesson && lesson.stage)) || null;
const journeyChapterFor = lesson => JOURNEY_CHAPTERS.find(chapter => chapter.id === (lesson && lesson.chapter)) || null;


const LESSON_LIST = [];
const LESSON_MAP = new Map();
for (const stage of COURSE.curriculum.stages) {
  for (const unit of stage.units) {
    for (const lesson of unit.lessons) {
      const entry = { lesson, unit, stage };
      LESSON_LIST.push(entry);
      LESSON_MAP.set(lesson.id, entry);
    }
  }
}
const LESSON_TOTAL = LESSON_LIST.length;
const STORE_KEY = 'bhvikhn.language.studio.v3';
const DAY_MS = 86400000;

const ROUTES = {
  today: { label: 'Today', icon: 'sun', group: 'Learn' },
  journey: { label: 'Path', icon: 'path', group: 'Learn' },
  library: { label: 'Library', icon: 'book', group: 'Library' },
  coursebook: { label: 'Coursebook', icon: 'book', group: 'Library' },
  start: { label: 'Simple Start', icon: 'sparkle', group: 'Library' },
  dashboard: { label: 'Dashboard', icon: 'dashboard', group: 'Studio' },
  languages: { label: 'Languages', icon: 'globe', group: 'Languages' },
  path: { label: 'Practical A1 path', icon: 'path', group: 'Library' },
  alphabet: { label: 'Alphabet & Sounds', icon: 'alphabet', group: 'Library' },
  vocabulary: { label: 'Vocabulary', icon: 'book', group: 'Library' },
  wordbank: { label: 'Word Bank', icon: 'layers', group: 'Library' },
  picturebook: { label: 'Picture Dictionary', icon: 'star', group: 'Library' },
  sentences: { label: 'Sentences', icon: 'message', group: 'Library' },
  phrasebook: { label: 'Phrasebook', icon: 'sparkle', group: 'Library' },
  grammar: { label: 'Grammar', icon: 'grammar', group: 'Library' },
  conversations: { label: 'Conversations', icon: 'chat', group: 'Practise' },
  listening: { label: 'Listening', icon: 'headphones', group: 'Practise' },
  speaking: { label: 'Speaking', icon: 'mic', group: 'Practise' },
  quizzes: { label: 'Quizzes', icon: 'quiz', group: 'Practise' },
  revision: { label: 'Revision', icon: 'refresh', group: 'Practise' },
  progress: { label: 'Progress', icon: 'chart', group: 'Library' },
  settings: { label: 'Settings', icon: 'settings', group: 'Studio' },
};

const NAV_GROUPS = [
  ['Learn', ['start', 'dashboard', 'path', 'alphabet', 'vocabulary', 'wordbank', 'picturebook', 'sentences', 'phrasebook', 'grammar']],
  ['Practise', ['conversations', 'listening', 'speaking', 'quizzes', 'revision']],
  ['Library', ['languages', 'progress']],
  ['Studio', ['settings']],
];

// The new From Scratch shell keeps five doors: today, the path, the library,
// the language shelf and settings. Everything old is reachable from Library.
const JOURNEY_NAV_GROUPS = [
  ['Learn', ['today', 'journey', 'library']],
  ['Languages', ['languages']],
  ['Studio', ['settings']],
];

// Simple learning keeps the reading material on one Coursebook page. Practice,
// library and settings stay available, but the older Learn subpages are hidden.
const SIMPLE_NAV_GROUPS = [
  ['Study', ['coursebook']],
  ['Practise', ['conversations', 'listening', 'speaking', 'quizzes', 'revision']],
  ['Library', ['languages', 'progress']],
  ['Studio', ['settings']],
];
const SIMPLE_ROUTES = new Set(['coursebook', 'conversations', 'listening', 'speaking', 'quizzes', 'revision', 'languages', 'progress', 'settings']);
const defaultRouteForMode = (mode = state.mode) => mode === 'journey' ? 'today' : mode === 'advanced' ? 'dashboard' : 'coursebook';
const routeAllowedInMode = (route, mode = state.mode) => mode === 'journey' ? Boolean(ROUTES[route]) : mode === 'simple' ? SIMPLE_ROUTES.has(route) : route !== 'coursebook';

const STATUS_META = {
  new: { label: 'New', tone: '', dot: 'new' },
  learning: { label: 'Learning', tone: 'violet', dot: 'learning' },
  needs: { label: 'Needs revision', tone: 'rose', dot: 'needs' },
  mastered: { label: 'Mastered', tone: 'teal', dot: 'mastered' },
};

const UI = {
  vocabQuery: '',
  vocabCategory: 'all',
  vocabStatus: 'all',
  bankQuery: '',
  bankSource: 'all',
  bankTopic: 'all',
  bankCount: 48,
  pictureQuery: '',
  pictureDomain: 'all',
  pictureTopic: 'all',
  sentQuery: '',
  sentSituation: 'all',
  phraseQuery: '',
  phraseCategory: 'all',
  phraseSource: 'english',
  phraseLang: null,
  revStatus: 'all',
  pendingLesson: null,
  langPopOpen: false,
};

/* ---------- tiny helpers ---------- */
const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[ch]));

const pad2 = n => String(n).padStart(2, '0');
const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const todayKey = () => dateKey(new Date());
const shiftDay = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return dateKey(d); };
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const pct = (a, b) => b > 0 ? Math.round((a / b) * 100) : 0;
const shuffle = (arr) => { const out = arr.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
const sample = (arr, n) => shuffle(arr).slice(0, n);
const uniqueBy = (arr, fn) => { const seen = new Set(); return arr.filter(x => { const k = fn(x); if (seen.has(k)) return false; seen.add(k); return true; }); };
const hashString = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
const fmtDate = (ts) => new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(new Date(ts));
const fmtDateLong = (ts) => new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(ts));

const activeLang = () => LANG_MAP.get(state.lang) || LANG_LIST[0];
// The American English course reuses the shared English concept keys. When the
// US target differs (bill/check, bathroom/restroom), display the US form in the
// course itself while keeping the shared key for search and exercises.
const glossFor = (item, langId = state.lang) => {
  if (!item) return '';
  return langId === 'english-us' && item.usEn ? item.usEn : item.en;
};
const targetSpan = (langId, text, cls = '') => {
  const l = LANG_MAP.get(langId) || activeLang();
  return `<span class="target ${cls} ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(text)}</span>`;
};
const targetInline = (langId, text, cls = '') => {
  const l = LANG_MAP.get(langId) || activeLang();
  return `<span class="${cls}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(text)}</span>`;
};

/* ---------- phrasebook views ---------- */
const PHRASE_DEFAULT_REGISTER = {
  approval: 'Approving · common',
  thanks: 'Thanks · common',
  feelings: 'Feeling · descriptive',
  character: 'Evaluative · informal',
  everyday: 'Everyday · common',
  idioms: 'Idiom · informal',
};

const phraseSourceLabel = (id = UI.phraseSource) => {
  if (id === 'english') return 'British English';
  const l = LANG_MAP.get(id);
  return l ? l.name : 'British English';
};

const phraseSource = () => LANG_MAP.get(UI.phraseSource) || LANG_MAP.get('english') || LANG_LIST[0];

const phraseUsageForRegister = (register) => {
  if (/polite/i.test(register)) return 'Polite and safe with people you do not know well. It keeps everyday requests and thanks smooth.';
  if (/dated/i.test(register)) return 'Dated or playful. Use it with a light touch; some listeners may find it old-fashioned.';
  if (/idiom/i.test(register)) return 'A fixed expression. Use it in informal conversation, not in a formal report.';
  if (/slang/i.test(register)) return 'Slang. Use it with people you know well; slang dates quickly.';
  if (/neutral/i.test(register)) return 'Neutral and common. It works in most everyday situations.';
  if (/approving/i.test(register)) return 'A common way to show approval. It is safe in relaxed conversation and friendly messages.';
  if (/thanks/i.test(register)) return 'A standard way to give thanks. It works with friends, colleagues and strangers.';
  if (/feeling/i.test(register)) return 'Describes a feeling or physical state. Pair it with a person or a situation so the meaning is clear.';
  if (/evaluative/i.test(register)) return 'An evaluative word. It can sound blunt, so keep the tone friendly and be careful with strangers.';
  if (/common/i.test(register)) return 'Common and neutral. It works in most everyday situations.';
  return 'Informal. Use it with friends, family or relaxed settings, not in formal writing.';
};

// A native phrasebook reuses the British concept (meaning, category, related
// links) but promotes that language's natural equivalent to the headword and
// gives it its own example and synonyms. The equivalents row is shared, so the
// app never duplicates the full language matrix.
const phraseView = (p, sourceId = UI.phraseSource) => {
  if (!p) return null;
  const src = LANG_MAP.get(sourceId) || LANG_MAP.get('english') || LANG_LIST[0];
  if (sourceId === 'english') {
    return { ...p, source: 'english', sourceLabel: 'British English', dir: 'ltr', tts: 'en-GB', equivalents: p.equivalents };
  }
  const eq = (p.equivalents && p.equivalents[sourceId]) || {};
  const register = eq.register || PHRASE_DEFAULT_REGISTER[p.category] || 'Informal · common';
  const examples = Array.isArray(eq.examples) && eq.examples.length
    ? eq.examples
    : (eq.example ? [{ text: eq.example, context: eq.exampleEn || 'Example' }] : p.examples);
  const synonyms = Array.isArray(eq.synonyms) && eq.synonyms.length ? eq.synonyms : p.synonyms;
  return {
    ...p,
    source: sourceId,
    sourceLabel: phraseSourceLabel(sourceId),
    dir: src.dir,
    tts: src.tts,
    phrase: eq.text || p.phrase,
    roman: eq.roman || '',
    register,
    short: eq.short || p.short,
    usage: eq.usage || phraseUsageForRegister(register),
    literal: eq.literal || '',
    examples,
    synonyms,
    equivalents: p.equivalents,
    base: p,
  };
};

const phraseListForSource = (sourceId = UI.phraseSource) => PHRASE_LIST.map(p => phraseView(p, sourceId));

/* ---------- state ---------- */
function freshState() {
  return {
    version: 4,
    onboarded: false,
    lang: 'hindi',
    theme: 'light',
    mode: 'journey',
    profile: { kind: 'adult' },
    settings: { showRoman: true, autoPlay: true, rate: 0.9, goal: 20, largeText: false },
    progress: { lessons: {}, words: {}, sentences: {}, conversations: {} },
    journey: { lessons: {}, samplers: {} },
    skills: {},
    activity: {},
    quizResults: [],
    recent: [],
  };
}

function loadState() {
  const base = freshState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    const merged = Object.assign(base, parsed);
    merged.settings = Object.assign({}, base.settings, parsed.settings || {});
    merged.progress = Object.assign({}, base.progress, parsed.progress || {});
    merged.profile = Object.assign({ kind: 'adult' }, parsed.profile || {});
    merged.journey = Object.assign({ lessons: {}, samplers: {} }, parsed.journey || {});
    merged.journey.lessons = merged.journey.lessons || {};
    merged.journey.samplers = merged.journey.samplers || {};
    merged.skills = parsed.skills || {};
    merged.activity = parsed.activity || {};
    merged.quizResults = Array.isArray(parsed.quizResults) ? parsed.quizResults : [];
    merged.recent = Array.isArray(parsed.recent) ? parsed.recent : [];
    // Existing v3 records keep their progress, but the redesign lands them in
    // the new Today screen once. After that their own choice of mode persists.
    if (Number(parsed.version) < 4) merged.mode = 'journey';
    merged.mode = ['journey', 'simple', 'advanced'].includes(parsed.mode) && Number(parsed.version) >= 4
      ? parsed.mode
      : 'journey';
    merged.version = 4;
    if (!JOURNEY_PROFILE_MAP.has(merged.profile.kind)) merged.profile.kind = 'adult';
    if (!LANG_MAP.has(merged.lang)) merged.lang = 'hindi';
    return merged;
  } catch (err) {
    console.warn('Could not read saved progress', err);
    return base;
  }
}

let state = loadState();
let saveTimer = null;
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save progress', err);
  }
}

/* ---------- progress helpers ---------- */
const wordKey = (langId, id) => `${langId}:${id}`;
const lessonKey = (langId, id) => `${langId}:${id}`;

function wordState(langId, id) { return state.progress.words[wordKey(langId, id)] || null; }

function statusOf(st) {
  if (!st || !st.seen) return 'new';
  const now = Date.now();
  if (st.interval >= 21 && st.reps >= 3 && st.due > now) return 'mastered';
  if (!st.due || st.due <= now) return 'needs';
  return 'learning';
}

function lessonDone(langId, id) { return Boolean(state.progress.lessons[lessonKey(langId, id)]); }
function sentenceSeen(langId, id) { return Boolean(state.progress.sentences[`${langId}:${id}`]); }
function conversationDone(langId, id) { return Boolean(state.progress.conversations[`${langId}:${id}`]); }

function markLessonDone(langId, id) {
  if (!id || lessonDone(langId, id)) return false;
  state.progress.lessons[lessonKey(langId, id)] = Date.now();
  return true;
}
function markSentenceSeen(langId, id) {
  if (!id) return;
  state.progress.sentences[`${langId}:${id}`] = Date.now();
}
function markConversationDone(langId, id) {
  if (!id) return;
  state.progress.conversations[`${langId}:${id}`] = Date.now();
}

function skillFor(langId) {
  if (!state.skills[langId]) {
    state.skills[langId] = {
      listening: { attempts: 0, correct: 0 },
      speaking: { attempts: 0, matched: 0 },
      quiz: { attempts: 0, correct: 0 },
      builder: { attempts: 0, correct: 0 },
      reading: 0,
      scriptDays: [],
    };
  }
  const s = state.skills[langId];
  if (!s.listening) s.listening = { attempts: 0, correct: 0 };
  if (!s.speaking) s.speaking = { attempts: 0, matched: 0 };
  if (!s.quiz) s.quiz = { attempts: 0, correct: 0 };
  if (!s.builder) s.builder = { attempts: 0, correct: 0 };
  if (typeof s.reading !== 'number') s.reading = 0;
  if (!Array.isArray(s.scriptDays)) s.scriptDays = [];
  return s;
}

function bumpSkill(langId, key, ok) {
  const s = skillFor(langId);
  if (key === 'reading') { s.reading += 1; return; }
  if (key === 'script') {
    const k = todayKey();
    if (!s.scriptDays.includes(k)) s.scriptDays.push(k);
    return;
  }
  if (!s[key]) s[key] = { attempts: 0, correct: 0, matched: 0 };
  s[key].attempts = (s[key].attempts || 0) + 1;
  if (ok) s[key].correct = (s[key].correct || 0) + 1;
  if (key === 'speaking' && ok) s[key].matched = (s[key].matched || 0) + 1;
}

function touchScript(langId) {
  const s = skillFor(langId);
  const k = todayKey();
  if (!s.scriptDays.includes(k)) { s.scriptDays.push(k); save(); }
}

function applyGrade(langId, wordId, grade) {
  const key = wordKey(langId, wordId);
  const now = Date.now();
  const st = state.progress.words[key] || { seen: 0, correct: 0, reps: 0, lapses: 0, ease: 2.5, interval: 0, due: now, last: 0 };
  st.seen = (st.seen || 0) + 1;
  st.last = now;
  if (grade === 'again') {
    st.lapses = (st.lapses || 0) + 1;
    st.ease = Math.max(1.3, st.ease - 0.2);
    st.interval = 1 / 144; // ten minutes, held as a fraction of a day
    st.due = now + 10 * 60 * 1000;
  } else if (grade === 'hard') {
    st.ease = Math.max(1.3, st.ease - 0.1);
    st.interval = st.interval ? Math.max(0.5, st.interval * 1.2) : 0.5;
    st.due = now + st.interval * DAY_MS;
    st.reps = (st.reps || 0) + 1;
    st.correct = (st.correct || 0) + 1;
  } else if (grade === 'easy') {
    st.ease = Math.min(3.1, st.ease + 0.15);
    st.interval = st.interval ? Math.max(4, st.interval * st.ease * 1.35) : 4;
    st.due = now + st.interval * DAY_MS;
    st.reps = (st.reps || 0) + 1;
    st.correct = (st.correct || 0) + 1;
  } else {
    st.interval = st.interval ? Math.max(1, st.interval * st.ease) : 1;
    st.due = now + st.interval * DAY_MS;
    st.reps = (st.reps || 0) + 1;
    st.correct = (st.correct || 0) + 1;
  }
  state.progress.words[key] = st;
  return st;
}

function dueWords(langId) {
  const now = Date.now();
  return WORD_LIST
    .map(w => ({ word: w, st: wordState(langId, w.id) }))
    .filter(x => x.st && x.st.seen && x.st.due <= now)
    .sort((a, b) => (a.st.due || 0) - (b.st.due || 0));
}

function langStats(langId) {
  const lessonsDone = LESSON_LIST.filter(x => lessonDone(langId, x.lesson.id)).length;
  const words = WORD_LIST.map(w => ({ word: w, st: wordState(langId, w.id) }));
  const seen = words.filter(x => x.st && x.st.seen).length;
  const statuses = { new: 0, learning: 0, needs: 0, mastered: 0 };
  for (const x of words) statuses[statusOf(x.st)]++;
  const due = words.filter(x => x.st && x.st.seen && x.st.due <= Date.now()).length;
  const sentencesOpened = Object.keys(state.progress.sentences).filter(k => k.startsWith(langId + ':')).length;
  const conversationsDone = Object.keys(state.progress.conversations).filter(k => k.startsWith(langId + ':')).length;
  return {
    langId, lessonsDone, lessonsTotal: LESSON_TOTAL,
    wordsSeen: seen, wordsTotal: WORD_LIST.length, statuses, due,
    sentencesOpened, conversationsDone,
    pct: pct(lessonsDone, LESSON_TOTAL),
  };
}

function nextLesson(langId) {
  return LESSON_LIST.find(x => !lessonDone(langId, x.lesson.id)) || null;
}

function logActivity(n = 1) {
  const k = todayKey();
  state.activity[k] = (state.activity[k] || 0) + n;
}
const todayActions = () => state.activity[todayKey()] || 0;
function streakDays() {
  let i = state.activity[todayKey()] ? 0 : 1;
  let count = 0;
  while (state.activity[shiftDay(-i)] > 0 && i < 4000) { count++; i++; }
  return count;
}
function totalActions() { return Object.values(state.activity).reduce((a, b) => a + (Number(b) || 0), 0); }

function addRecent(kind, id, langId, source = null) {
  state.recent = [{ kind, id, lang: langId, source, at: Date.now() }, ...state.recent
    .filter(r => !(r.kind === kind && r.id === id && r.lang === langId && (r.source || null) === source))].slice(0, 10);
}
function recordQuizResult(session) {
  if (!session || !session.attempts || !session.saveResult) return;
  state.quizResults.unshift({
    kind: session.kind, title: session.title, score: session.correct,
    total: session.attempts, lang: session.lang, at: Date.now(),
  });
  state.quizResults = state.quizResults.slice(0, 30);
}

function forecast(langId, days = 7) {
  const out = [];
  const now = Date.now();
  for (let d = 0; d < days; d++) {
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() + d);
    const end = start.getTime() + DAY_MS;
    let n = 0;
    for (const w of WORD_LIST) {
      const st = wordState(langId, w.id);
      if (!st || !st.seen) continue;
      if (d === 0) { if (st.due <= now && st.due >= start.getTime()) n++; else if (d === 0 && st.due <= now) n++; }
      else if (st.due >= start.getTime() && st.due < end) n++;
    }
    out.push({ day: start, count: n });
  }
  return out;
}

function wordOfDay(langId) {
  const idx = hashString(todayKey() + ':' + langId) % WORD_LIST.length;
  return WORD_LIST[idx];
}

/* ---------- icons ---------- */
const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.6 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.6-3.8-9S9.5 5.5 12 3Z"/>',
  path: '<circle cx="6" cy="19" r="2.4"/><circle cx="18" cy="5" r="2.4"/><path d="M8.4 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.6"/>',
  alphabet: '<path d="M4 6V4h16v2M9 4v16M7 20h4M15 4v16M13 20h4"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
  message: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H8l-4.5 3v-6.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 10h8M8 14h5"/>',
  grammar: '<path d="M4 6h16M4 12h10M4 18h16"/><path d="M18 10v4M16 12h4"/>',
  chat: '<path d="M8 8h9a4 4 0 0 1 4 4v1a4 4 0 0 1-4 4h-4l-4 3v-4a4 4 0 0 1-.9-7.9Z"/><path d="M3 6a4 4 0 0 1 4-4h6"/>',
  headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14a2 2 0 0 1 2-2h1v6H6a2 2 0 0 1-2-2Zm16 0a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2Z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.9.6-1.5 1.1-1.5 2.3M12 17h.01"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  volume: '<path d="M11 5 7 9H3v6h4l4 4Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-1 3-3 4-4 7-1-1-1.5-2-1.5-3C7 11 5 13 5 15c0 4 3 7 7 7Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  upload: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  alert: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8Z"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9Z"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  ear: '<path d="M6 9a6 6 0 1 1 12 0c0 3-2 4-3.5 5.5S13 18 13 19a3 3 0 0 1-6 0"/><path d="M9 9a3 3 0 1 1 6 0c0 2-2 2.5-2 4"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/>',
};
function icon(name, cls = '') {
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.sparkle}</svg>`;
}
function logoMark() {
  return `<span class="brand-mark" aria-hidden="true"><svg class="brand-symbol" viewBox="0 0 48 48" focusable="false">
    <circle cx="24" cy="18" r="12" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".9"/>
    <path d="M12 18h24M24 6c4 3.3 6 7.3 6 12s-2 8.7-6 12c-4-3.3-6-7.3-6-12s2-8.7 6-12Z" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".9"/>
    <path d="M7 28.5c6.1-2.2 11.7-1.3 17 2.8 5.3-4.1 10.9-5 17-2.8v11c-6.1-2.3-11.7-1.4-17 2.7-5.3-4.1-10.9-5-17-2.7v-11Z" fill="rgba(255,255,255,.16)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M24 31.5v10" stroke="currentColor" stroke-width="1.6"/>
  </svg></span>`;
}
