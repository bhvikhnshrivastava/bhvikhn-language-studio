/* ==========================================================================
   03e pages: children's picture dictionary
   ========================================================================== */

function pictureText(bag, langId = state.lang) {
  if (!bag) return '';
  if (bag.labels) return bag.labels[langId] || bag.labels.english || '';
  return '';
}
function pictureDomainLabel(domainId, langId = state.lang) {
  return pictureText(PICTURE_DOMAIN_MAP.get(domainId), langId) || domainId;
}
function pictureTopicLabel(topicId, langId = state.lang) {
  return pictureText(PICTURE_TOPIC_MAP.get(topicId), langId) || topicId;
}
function pictureWordEntry(item, langId = state.lang) {
  return (item && item.t && (item.t[langId] || item.t.english)) || ['', ''];
}
function pictureTopicOf(item) { return PICTURE_TOPIC_MAP.get(item.topic); }
function pictureDomainOf(item) { return PICTURE_DOMAIN_MAP.get(item.domain); }
function pictureTopicDomains(topic) {
  if (!topic) return [];
  return Array.isArray(topic.domains) && topic.domains.length ? topic.domains : [topic.domain];
}
function pictureDomainWordCount(domainId) {
  return PICTURE_WORDS.filter(item => pictureTopicDomains(pictureTopicOf(item)).includes(domainId)).length;
}

function pictureMatchesQuery(item, q) {
  if (!q) return true;
  const topic = pictureTopicOf(item);
  const parts = [item.en, item.id, item.emoji];
  for (const entry of Object.values(item.t || {})) parts.push(entry[0], entry[1]);
  if (topic) {
    parts.push(topic.description, ...Object.values(topic.labels || {}));
    for (const domainId of pictureTopicDomains(topic)) {
      const domain = PICTURE_DOMAIN_MAP.get(domainId);
      if (domain) parts.push(...Object.values(domain.labels || {}));
    }
  }
  return parts.some(value => String(value || '').toLowerCase().includes(q));
}

function filteredPictureWords() {
  const q = UI.pictureQuery.trim().toLowerCase();
  return PICTURE_WORDS.filter(item => {
    const topic = pictureTopicOf(item);
    if (UI.pictureDomain !== 'all' && !pictureTopicDomains(topic).includes(UI.pictureDomain)) return false;
    if (UI.pictureTopic !== 'all' && item.topic !== UI.pictureTopic) return false;
    return pictureMatchesQuery(item, q);
  });
}

function pictureVisibleTopics() {
  return PICTURE_TOPICS.filter(topic => UI.pictureDomain === 'all' || pictureTopicDomains(topic).includes(UI.pictureDomain));
}

function pictureTopicCardHtml(topic) {
  const l = activeLang();
  const active = UI.pictureTopic === topic.id;
  const words = topic.words.map(id => PICTURE_MAP.get(id)).filter(Boolean);
  return `<article class="pb-topic tone-${esc(topic.tone || 'violet')} ${active ? 'is-active' : ''}" role="button" tabindex="0" data-action="picture-topic" data-id="${esc(topic.id)}" aria-pressed="${active}" aria-label="Show ${esc(pictureTopicLabel(topic.id, l.id))} words">
    <div class="pb-topic-top">
      <span class="pb-topic-emoji" aria-hidden="true">${topic.icon}</span>
      <span class="pb-topic-domain">${esc(pictureDomainLabel(topic.domain, l.id))}</span>
    </div>
    <h3 dir="${l.dir}" lang="${esc(l.tts)}">${esc(pictureTopicLabel(topic.id, l.id))}</h3>
    <p>${esc(topic.description)}</p>
    <div class="pb-topic-emojis" aria-hidden="true">${words.slice(0, 6).map(w => `<span>${w.emoji}</span>`).join('')}</div>
    <div class="pb-topic-foot">
      <span>${words.length} words</span>
      <button class="pb-topic-quiz" type="button" data-action="start-picture-quiz" data-topic="${esc(topic.id)}">${icon('quiz')} Quiz</button>
    </div>
  </article>`;
}

function pictureTopicGridHtml() {
  const topics = pictureVisibleTopics();
  if (!topics.length) return '';
  return `<div class="pb-topic-grid">${topics.map(pictureTopicCardHtml).join('')}</div>`;
}

function pictureWordCardHtml(item) {
  const l = activeLang();
  const entry = pictureWordEntry(item, l.id);
  const topic = pictureTopicOf(item);
  const emoji = item.emoji || '⭐';
  return `<article class="pb-word tone-${esc((topic && topic.tone) || 'violet')}" role="button" tabindex="0" data-action="open-picture-word" data-id="${esc(item.id)}" aria-label="Open picture word: ${esc(item.en)}">
    <div class="pb-word-emoji" aria-hidden="true">${emoji}</div>
    <div class="pb-word-copy">
      <div class="pb-word-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</div>
      ${hasRoman() && entry[1] ? `<div class="pb-word-roman">${esc(entry[1])}</div>` : ''}
      <div class="pb-word-en">${esc(item.en)}</div>
    </div>
    <div class="pb-word-foot">
      <span>${esc(pictureTopicLabel(item.topic, l.id))}</span>
      ${audioBtn(entry[0], l.id)}
    </div>
  </article>`;
}

function pictureGridHtml() {
  const list = filteredPictureWords();
  if (!list.length) {
    return `<div class="empty" style="grid-column:1/-1"><b>No picture words match</b><p>Try a shorter word, a language translation, or clear the topic and domain filters.</p></div>`;
  }
  return list.map(pictureWordCardHtml).join('');
}

function pictureWordsHeadHtml() {
  const l = activeLang();
  const list = filteredPictureWords();
  const topic = UI.pictureTopic !== 'all' ? PICTURE_TOPIC_MAP.get(UI.pictureTopic) : null;
  const domain = UI.pictureDomain !== 'all' ? PICTURE_DOMAIN_MAP.get(UI.pictureDomain) : null;
  const title = topic
    ? pictureTopicLabel(topic.id, l.id)
    : domain ? pictureDomainLabel(domain.id, l.id) : UI.pictureQuery ? 'Search the picture dictionary' : 'All first words';
  const sub = topic
    ? `${topic.description} ${list.length} of ${topic.words.length} cards shown.`
    : domain
      ? `${list.length} words across ${pictureVisibleTopics().length} topics in this learning domain.`
      : UI.pictureQuery
        ? `${list.length} of ${PICTURE_WORDS.length} words match “${UI.pictureQuery}”.`
        : `${PICTURE_WORDS.length} picture cards across ${PICTURE_TOPICS.length} topics. Tap a card to hear it and see it in all ${LANG_LIST.length} languages.`;
  return `<div>
      <div class="kicker">Picture words · ${esc(l.name)}</div>
      <h2 class="section-title">${esc(title)}</h2>
      <div class="section-sub">${esc(sub)}</div>
    </div>
    <div class="page-actions">
      <button class="btn btn-secondary" type="button" data-action="start-picture-quiz" ${topic ? `data-topic="${esc(topic.id)}"` : ''}>${icon('quiz')} ${topic ? 'Quiz this topic' : 'Picture quiz'}</button>
      <button class="btn btn-ghost" type="button" data-action="random-picture-word">${icon('sparkle')} Random word</button>
    </div>`;
}

function refreshPictureWords() {
  const grid = document.getElementById('picture-grid');
  const count = document.getElementById('picture-count');
  const head = document.getElementById('picture-words-head');
  if (grid) grid.innerHTML = pictureGridHtml();
  if (count) count.textContent = `${filteredPictureWords().length} of ${PICTURE_WORDS.length} words`;
  if (head) head.innerHTML = pictureWordsHeadHtml();
  refreshClearButton('picture-clear', Boolean(UI.pictureQuery || UI.pictureDomain !== 'all' || UI.pictureTopic !== 'all'));
}

function pictureDomainChipsHtml() {
  const l = activeLang();
  const all = UI.pictureDomain === 'all' && UI.pictureTopic === 'all';
  return `<div class="pb-domain-strip" role="group" aria-label="Filter picture words by learning domain">
    <button class="pb-domain-chip ${all ? 'is-active' : ''}" type="button" data-action="picture-domain" data-id="all" aria-pressed="${all}">${icon('star')} All domains <span class="pb-domain-count">${PICTURE_WORDS.length}</span></button>
    ${PICTURE_DOMAINS.map(domain => {
      const active = UI.pictureDomain === domain.id;
      return `<button class="pb-domain-chip ${active ? 'is-active' : ''}" type="button" data-action="picture-domain" data-id="${esc(domain.id)}" aria-pressed="${active}">${icon(domain.icon || 'star')} ${esc(pictureText(domain, l.id))} <span class="pb-domain-count">${pictureDomainWordCount(domain.id)}</span></button>`;
    }).join('')}
  </div>`;
}

function pagePicturebook(page) {
  if (!PICTURE_WORDS.length) {
    page.innerHTML = `${pageHead({
      kicker: 'Picture dictionary',
      title: 'The picture dictionary is not loaded.',
      sub: 'Rebuild the studio to attach the children’s picture dictionary.',
    })}<div class="empty"><b>No picture data</b><p>The build expects <code>studio/data/picturebook.mjs</code>.</p></div>`;
    return;
  }
  const l = activeLang();
  const stats = PICTUREBOOK.stats || {};
  page.innerHTML = `
  ${pageHead({
    kicker: `Picture dictionary · ${esc(l.name)}`,
    title: 'A first dictionary for curious eyes.',
    sub: `${stats.words || PICTURE_WORDS.length} everyday words in ${esc(l.name)} across ${stats.topics || PICTURE_TOPICS.length} child-friendly topics and ${stats.domains || PICTURE_DOMAINS.length} learning domains. Every card carries a natural equivalent in all ${LANG_LIST.length} course languages.`,
    actions: `<button class="btn btn-primary" data-action="start-picture-quiz">${icon('quiz')} Mixed picture quiz</button>
      <button class="btn btn-ghost" data-action="random-picture-word">${icon('sparkle')} Surprise me</button>`,
  })}
  <div class="pb-band">
    <div class="pb-band-emojis" aria-hidden="true"><span>🐶</span><span>🍎</span><span>🚌</span><span>🌈</span><span>🧸</span><span>🌳</span></div>
    <div class="pb-band-copy"><b>Point, listen, say it.</b><span>Tap a picture to hear the word in ${esc(l.name)}, read the romanisation, and compare all ${LANG_LIST.length} languages. No score, no rush.</span></div>
  </div>
  ${pictureDomainChipsHtml()}
  ${UI.pictureQuery ? '' : `<div class="section-head">
    <div><div class="kicker">Browse by topic</div><div class="section-title">${pictureVisibleTopics().length} picture topics</div><div class="section-sub">Start with a subject a child already loves. Each topic holds eight first words.</div></div>
  </div>
  ${pictureTopicGridHtml()}`}
  <div class="section-head" id="picture-words">${pictureWordsHeadHtml()}</div>
  <div class="toolbar">
    <label class="filter-input">${icon('search')}<input type="search" id="picture-search" placeholder="Search English, ${esc(l.name)}, romanisation or a topic" value="${esc(UI.pictureQuery)}" autocomplete="off" aria-label="Search the picture dictionary"></label>
    <button class="btn btn-ghost btn-sm" type="button" id="picture-clear" data-action="picture-clear" ${!(UI.pictureQuery || UI.pictureDomain !== 'all' || UI.pictureTopic !== 'all') ? 'hidden' : ''}>Clear</button>
    <span class="toolbar-count" id="picture-count">${filteredPictureWords().length} of ${PICTURE_WORDS.length} words</span>
  </div>
  <div class="pb-word-grid" id="picture-grid">${pictureGridHtml()}</div>
  <div class="notice info mt24">${icon('info')}<div><strong>A picture dictionary, not a test.</strong> The cards are a vocabulary reference for young learners. Emoji artwork is used as a friendly visual cue; the audio is your device’s text-to-speech voice, so the exact accent will vary. Topic quizzes record an honest score under Quizzes.</div></div>`;
}

function selectPictureTopic(topicId) {
  UI.pictureTopic = UI.pictureTopic === topicId ? 'all' : topicId;
  UI.pictureDomain = 'all';
  UI.pictureQuery = '';
  routePage('picturebook');
  requestAnimationFrame(() => {
    const target = document.getElementById('picture-words');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function randomPictureWord() {
  const pool = filteredPictureWords().length ? filteredPictureWords() : PICTURE_WORDS;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  if (pick) openPictureWord(pick.id);
}

/* ---------- picture quiz ---------- */
function pictureQuestion(item, mode, pool) {
  const l = activeLang();
  const entry = pictureWordEntry(item, l.id);
  const targets = pool.map(word => pictureWordEntry(word, l.id)[0]);
  const emoji = item.emoji || '⭐';
  if (mode === 'target') {
    const choice = choiceSet(entry[0], targets, value => `<span class="pb-choice-target" dir="${l.dir}" lang="${esc(l.tts)}">${esc(value)}</span>`);
    return {
      pictureId: item.id, mode, skill: 'quiz', audio: { text: entry[0], lang: l.id },
      instruct: `How do you say “${item.en}” in ${l.name}?`,
      promptHtml: `<div class="pb-question-emoji" aria-hidden="true">${emoji}</div><div class="pb-question-english">${esc(item.en)}</div>`,
      hiddenPrompt: false,
      choices: choice.choices, correctIndex: choice.correctIndex,
      answerHtml: `${nativeLine(l.id, entry[0], 'session-target')}${hasRoman() && entry[1] ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}<div class="session-english">${emoji} ${esc(item.en)}</div>`,
      explain: `${esc(entry[0])}${entry[1] ? ` · ${esc(entry[1])}` : ''} — ${esc(item.en)}`,
    };
  }
  const choice = choiceSet(item.en, pool.map(word => word.en), value => esc(value));
  const prompt = `${nativeLine(l.id, entry[0], 'session-target')}${hasRoman() && entry[1] ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}<div class="pb-question-emoji" aria-hidden="true">${emoji}</div><div class="row" style="justify-content:center">${audioBtn(entry[0], l.id)}</div>`;
  return {
    pictureId: item.id, mode, skill: mode === 'listen' ? 'listening' : 'quiz',
    audio: { text: entry[0], lang: l.id },
    instruct: mode === 'listen' ? 'Listen, then choose the English meaning.' : 'Choose the English meaning.',
    promptHtml: prompt, hiddenPrompt: mode === 'listen',
    choices: choice.choices, correctIndex: choice.correctIndex,
    answerHtml: `${nativeLine(l.id, entry[0], 'session-target')}${hasRoman() && entry[1] ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}<div class="session-english">${emoji} ${esc(item.en)}</div><div class="tiny muted">${esc(pictureTopicLabel(item.topic, l.id))}</div>`,
    explain: `${esc(entry[0])}${entry[1] ? ` · ${esc(entry[1])}` : ''} — ${esc(item.en)}`,
  };
}

function startPictureQuiz(topicId = null) {
  let pool = PICTURE_WORDS;
  if (topicId && PICTURE_TOPIC_MAP.has(topicId)) {
    pool = PICTURE_WORDS.filter(word => word.topic === topicId);
  } else {
    const visible = filteredPictureWords();
    if (visible.length) pool = visible;
  }
  const picked = sample(pool, Math.min(8, pool.length));
  const questions = picked.map((item, index) => pictureQuestion(item, index % 3 === 2 ? 'listen' : index % 2 === 0 ? 'meaning' : 'target', PICTURE_WORDS));
  const topic = topicId ? PICTURE_TOPIC_MAP.get(topicId) : null;
  const title = topic
    ? `${pictureTopicLabel(topic.id, activeLang().id)} picture quiz`
    : UI.pictureDomain !== 'all'
      ? `${pictureDomainLabel(UI.pictureDomain, activeLang().id)} picture quiz`
      : 'First-words picture quiz';
  startMcstartsWith(questions, { kind: 'pictureQuiz', title, label: 'Picture quiz', saveResult: true });
}
