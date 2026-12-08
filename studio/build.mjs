/* ==========================================================================
   Build one self-contained, offline HTML file from data + CSS + app modules.
   Usage: node studio/build.mjs
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.dirname(root);
const distDir = path.join(root, 'dist');
const outFile = path.join(distDir, 'BHVIKHN_Language_Studio_v2.html');
const previewFile = path.join(projectRoot, 'language.html');

const read = (...parts) => fs.readFileSync(path.join(root, ...parts), 'utf8');

const courseText = read('data', 'course.json');
const course = JSON.parse(courseText);
if (!Array.isArray(course.languages) || course.languages.length !== 23) {
  throw new Error(`Expected 23 languages, found ${course.languages && course.languages.length}`);
}
if (!Array.isArray(course.sentences) || course.sentences.length < 70) {
  throw new Error(`Expected at least 70 sentences, found ${course.sentences && course.sentences.length}`);
}
if (!Array.isArray(course.words) || course.words.length < 40) {
  throw new Error(`Expected at least 40 words, found ${course.words && course.words.length}`);
}
const wordbank = JSON.parse(read('data', 'wordbank.json'));
if (!Array.isArray(wordbank.entries) || !wordbank.entries.length) {
  throw new Error('The English A1 word bank is missing or empty.');
}
if (!Array.isArray(wordbank.packs) || !Array.isArray(wordbank.topics)) {
  throw new Error('The English A1 word bank is missing its packs or topics list.');
}
const bankIds = new Set();
const bankHeadwords = new Set();
for (const entry of wordbank.entries) {
  if (!entry || !entry.id || !entry.word || !entry.normalized || !entry.meaning || !entry.level || !entry.language) {
    throw new Error(`Incomplete word-bank entry: ${entry && entry.id ? entry.id : JSON.stringify(entry)}`);
  }
  if (bankIds.has(entry.id)) throw new Error(`Duplicate word-bank id: ${entry.id}`);
  if (bankHeadwords.has(entry.normalized)) throw new Error(`Duplicate word-bank headword: ${entry.word}`);
  bankIds.add(entry.id);
  bankHeadwords.add(entry.normalized);
}
const packTotal = wordbank.packs.reduce((sum, pack) => sum + (Number(pack.count) || 0), 0);
if (packTotal !== wordbank.entries.length) {
  throw new Error(`Word-bank pack counts (${packTotal}) do not match entries (${wordbank.entries.length}).`);
}
course.wordBank = wordbank;

const phrasebook = course.phrasebook;
if (!phrasebook || !Array.isArray(phrasebook.phrases) || phrasebook.phrases.length < 24) {
  throw new Error(`Expected at least 24 British phrases, found ${phrasebook && phrasebook.phrases ? phrasebook.phrases.length : 0}`);
}
if (!Array.isArray(phrasebook.categories) || !phrasebook.categories.length) {
  throw new Error('The phrasebook is missing its categories.');
}
const phraseIds = new Set();
const phraseCategories = new Set(phrasebook.categories.map(c => c.id));
const phraseLangs = course.languages.map(l => l.id);
const nativeLangs = phraseLangs.filter(id => id !== 'english');
if (!Array.isArray(phrasebook.nativeLanguages) || phrasebook.nativeLanguages.length !== nativeLangs.length) {
  throw new Error(`Expected ${nativeLangs.length} native phrasebooks, found ${phrasebook.nativeLanguages ? phrasebook.nativeLanguages.length : 0}.`);
}
for (const lang of nativeLangs) {
  if (!phrasebook.nativeLanguages.includes(lang)) throw new Error(`Native ${lang} phrasebook is not registered.`);
}
for (const p of phrasebook.phrases) {
  if (!p.id || !p.phrase || !p.meaning || !p.usage || !p.register) {
    throw new Error(`Incomplete phrase: ${p && p.id ? p.id : JSON.stringify(p)}`);
  }
  if (phraseIds.has(p.id)) throw new Error(`Duplicate phrase id: ${p.id}`);
  phraseIds.add(p.id);
  if (!phraseCategories.has(p.category)) throw new Error(`Phrase ${p.id} uses unknown category: ${p.category}`);
  if (!Array.isArray(p.examples) || p.examples.length < 2) throw new Error(`Phrase ${p.id} needs at least two examples.`);
  if (!Array.isArray(p.synonyms) || p.synonyms.length < 2) throw new Error(`Phrase ${p.id} needs at least two synonyms.`);
  for (const lang of phraseLangs) {
    const eq = p.equivalents && p.equivalents[lang];
    if (!eq || !eq.text) throw new Error(`Phrase ${p.id} is missing its ${lang} equivalent.`);
    if (lang !== 'english') {
      if (!eq.example || !eq.exampleEn) throw new Error(`Native ${lang} phrase ${p.id} is missing its example or English translation.`);
      if (!Array.isArray(eq.synonyms) || eq.synonyms.length < 2) throw new Error(`Native ${lang} phrase ${p.id} needs at least two synonyms.`);
    }
  }
}
for (const p of phrasebook.phrases) {
  for (const rel of p.related || []) {
    if (!phraseIds.has(rel)) throw new Error(`Phrase ${p.id} links to missing phrase: ${rel}`);
  }
}

const picturebook = course.picturebook;
if (!picturebook || !Array.isArray(picturebook.domains) || !Array.isArray(picturebook.topics) || !Array.isArray(picturebook.words)) {
  throw new Error('The children\u2019s picture dictionary is missing its domains, topics or words.');
}
if (picturebook.domains.length !== 16) {
  throw new Error(`Expected 16 picture-dictionary domains, found ${picturebook.domains.length}.`);
}
if (picturebook.topics.length !== 20) {
  throw new Error(`Expected 20 picture-dictionary topics, found ${picturebook.topics.length}.`);
}
if (picturebook.words.length !== 160) {
  throw new Error(`Expected 160 picture-dictionary words, found ${picturebook.words.length}.`);
}
const langIds = course.languages.map(l => l.id);
if (!Array.isArray(picturebook.languages) || picturebook.languages.length !== langIds.length) {
  throw new Error(`Expected ${langIds.length} picture-dictionary languages, found ${picturebook.languages ? picturebook.languages.length : 0}.`);
}
for (const lang of langIds) {
  if (!picturebook.languages.includes(lang)) throw new Error(`Picture dictionary is missing the ${lang} language.`);
}
const pictureDomainIds = new Set();
for (const domain of picturebook.domains) {
  if (!domain.id || pictureDomainIds.has(domain.id)) throw new Error(`Missing or duplicate picture-dictionary domain: ${domain && domain.id}`);
  pictureDomainIds.add(domain.id);
  for (const lang of langIds) {
    if (!domain.labels || !String(domain.labels[lang] || '').trim()) {
      throw new Error(`Picture domain ${domain.id} is missing its ${lang} label.`);
    }
  }
}
const pictureTopicIds = new Set();
const coveredPictureDomains = new Set();
const topicWordTotal = picturebook.topics.reduce((sum, t) => sum + (Array.isArray(t.words) ? t.words.length : 0), 0);
if (topicWordTotal !== picturebook.words.length) {
  throw new Error(`Picture topic word lists hold ${topicWordTotal} slots but there are ${picturebook.words.length} words.`);
}
for (const topic of picturebook.topics) {
  if (!topic.id || pictureTopicIds.has(topic.id)) throw new Error(`Missing or duplicate picture-dictionary topic: ${topic && topic.id}`);
  pictureTopicIds.add(topic.id);
  if (!pictureDomainIds.has(topic.domain)) throw new Error(`Picture topic ${topic.id} uses unknown domain: ${topic.domain}`);
  if (!Array.isArray(topic.domains) || !topic.domains.length || !topic.domains.includes(topic.domain)) {
    throw new Error(`Picture topic ${topic.id} needs a domains list that includes its primary domain.`);
  }
  for (const domainId of topic.domains) {
    if (!pictureDomainIds.has(domainId)) throw new Error(`Picture topic ${topic.id} uses unknown curriculum domain: ${domainId}`);
    coveredPictureDomains.add(domainId);
  }
  if (!Array.isArray(topic.words) || topic.words.length !== 8) {
    throw new Error(`Picture topic ${topic.id} should list exactly 8 words, found ${topic.words ? topic.words.length : 0}.`);
  }
  if (!topic.description) throw new Error(`Picture topic ${topic.id} is missing its description.`);
  for (const lang of langIds) {
    if (!topic.labels || !String(topic.labels[lang] || '').trim()) {
      throw new Error(`Picture topic ${topic.id} is missing its ${lang} label.`);
    }
  }
}
for (const domain of picturebook.domains) {
  if (!coveredPictureDomains.has(domain.id)) {
    throw new Error(`Picture domain ${domain.id} has no topics and would show an empty filter.`);
  }
}
const pictureWordIds = new Set();
const pictureTopicMap = new Map(picturebook.topics.map(t => [t.id, t]));
for (const wordEntry of picturebook.words) {
  if (!wordEntry.id || pictureWordIds.has(wordEntry.id)) throw new Error(`Missing or duplicate picture-dictionary word: ${wordEntry && wordEntry.id}`);
  pictureWordIds.add(wordEntry.id);
  if (!wordEntry.en || !wordEntry.emoji) throw new Error(`Picture word ${wordEntry.id} needs an English headword and an emoji.`);
  if (!pictureDomainIds.has(wordEntry.domain)) throw new Error(`Picture word ${wordEntry.id} uses unknown domain: ${wordEntry.domain}`);
  const topic = pictureTopicMap.get(wordEntry.topic);
  if (!topic) throw new Error(`Picture word ${wordEntry.id} uses unknown topic: ${wordEntry.topic}`);
  if (!topic.words.includes(wordEntry.id)) throw new Error(`Picture word ${wordEntry.id} is not listed in topic ${wordEntry.topic}.`);
  for (const lang of langIds) {
    const translation = wordEntry.t && wordEntry.t[lang];
    if (!Array.isArray(translation) || !String(translation[0] || '').trim()) {
      throw new Error(`Picture word ${wordEntry.id} is missing its ${lang} translation.`);
    }
  }
}
for (const topic of picturebook.topics) {
  for (const id of topic.words) {
    if (!pictureWordIds.has(id)) throw new Error(`Picture topic ${topic.id} refers to missing word: ${id}`);
  }
}

const css = read('src', 'styles.css');
const oriyaFont = fs.readFileSync(path.join(root, 'src', 'noto-sans-oriya.woff2')).toString('base64');
const oriyaFontCss = `/* Noto Sans Oriya, embedded for fully offline Odia rendering.
   Copyright 2022 The Noto Project Authors. Licensed under the SIL Open Font License 1.1.
   https://scripts.sil.org/OFL */
@font-face {
  font-family: 'Noto Sans Oriya Embedded';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url(data:font/woff2;base64,${oriyaFont}) format('woff2');
  unicode-range: U+0951-0952, U+0964-0965, U+0B01-0B77, U+1CDA, U+1CF2, U+200C-200D, U+20B9, U+25CC;
}`;
const urduFont = fs.readFileSync(path.join(root, 'src', 'noto-nastaliq-urdu.woff2')).toString('base64');
const urduFontCss = `/* Noto Nastaliq Urdu, embedded for fully offline Urdu rendering.
   Copyright 2022 The Noto Project Authors. Licensed under the SIL Open Font License 1.1.
   https://scripts.sil.org/OFL */
@font-face {
  font-family: 'Noto Nastaliq Urdu Embedded';
  font-style: normal;
  font-weight: 400 700;
  font-display: swap;
  src: url(data:font/woff2;base64,${urduFont}) format('woff2');
  unicode-range: U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC;
}`;
const appFiles = fs.readdirSync(path.join(root, 'src'))
  .filter(name => /^app-.*\.js$/.test(name))
  .sort();
if (!appFiles.some(name => name.startsWith('app-06'))) {
  throw new Error('The main event-wiring module (app-06-main.js) is missing.');
}
const appJs = appFiles.map(name => `/* ---- ${name} ---- */\n${read('src', name)}`).join('\n\n');

const safeJson = JSON.stringify(course).replace(/<\/script/gi, '<\\/script');
const safeJs = appJs.replace(/<\/script/gi, '<\\/script');
const safeCss = css.replace(/<\/style/gi, '<\\/style');

const currency = new Date().toISOString().slice(0, 10);
const lessonCount = course.curriculum.lessonCount
  || course.curriculum.stages.flatMap(s => s.units.flatMap(u => u.lessons)).length;

const html = `<!DOCTYPE html>
<html lang="en" data-theme="light" data-mode="simple">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f5f1ff">
<meta name="description" content="BHVIKHN Language Studio — an English-first, offline studio for ${course.languages.length} languages: scripts, vocabulary, sentences, native phrasebooks, grammar, conversations, listening, speaking, quizzes, revision and honest progress.">
<title>BHVIKHN Language Studio · ${course.languages.length} languages</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%235a49cf'/%3E%3Ctext x='32' y='45' font-family='Georgia,serif' font-size='38' fill='%23fffdf8' text-anchor='middle'%3E%E0%A4%AD%3C/text%3E%3C/svg%3E">
<style>
${safeCss}
${oriyaFontCss}
${urduFontCss}
</style>
<script>
/* Apply the saved theme before paint to avoid a flash. The app re-applies it on boot. */
try {
  var saved = JSON.parse(localStorage.getItem('bhvikhn.language.studio.v3') || 'null');
  var t = saved && saved.theme;
  if (t === 'dark' || (t === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.dataset.theme = 'dark';
  }
  if (saved && saved.mode === 'advanced') {
    document.documentElement.dataset.mode = 'advanced';
  }
} catch (err) { /* first visit or storage unavailable */ }
</script>
</head>
<body>
<a class="sr-only" href="#page">Skip to main content</a>
<div id="app"></div>
<div id="overlay-root"></div>
<div id="toast-root" role="status" aria-live="polite"></div>
<noscript>
  <div style="max-width:640px;margin:80px auto;padding:24px;font-family:Georgia,serif;color:#211c2d;background:#fffdf8;border:1px solid #e6dccb;border-radius:16px">
    <h1 style="font-size:28px;margin:0 0 10px">JavaScript is required</h1>
    <p style="margin:0;line-height:1.6">BHVIKHN Language Studio runs entirely in this file. Enable JavaScript in your browser, then reopen it. No network connection is needed.</p>
  </div>
</noscript>
<script id="course-data" type="application/json">${safeJson}</script>
<script>
${safeJs}
</script>
<!-- Generated ${currency} · ${course.languages.length} languages · ${lessonCount} lessons · self-contained, offline, no telemetry -->
</body>
</html>
`;

fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');
fs.writeFileSync(previewFile, html, 'utf8');
const bytes = Buffer.byteLength(html, 'utf8');
console.log(`Built ${outFile}`);
console.log(`Updated preview ${previewFile}`);
console.log(`  ${(bytes / 1024).toFixed(1)} KB · ${course.languages.length} languages · ${course.sentences.length} sentences · ${course.words.length} core words · ${course.wordBank.entries.length} A1 word-bank entries · ${phraseLangs.length} phrasebooks × ${phrasebook.phrases.length} phrases · ${lessonCount} lessons`);
console.log(`  modules: ${appFiles.join(', ')}`);
