/* ==========================================================================
   04 overlays: word, sentence, conversation, search, reset, data transfer
   ========================================================================== */

function overlayCloseHtml() {
  return `<button class="icon-btn" type="button" data-action="close-overlay" aria-label="Close dialog">${icon('close')}</button>`;
}

function openWord(id, langId = state.lang) {
  const l = LANG_MAP.get(langId) || activeLang();
  const w = WORD_MAP.get(id);
  if (!w) return;
  const entry = w.t[l.id];
  const st = wordState(l.id, w.id);
  const ex = SENT_MAP.get(w.example);
  addRecent('word', id, l.id);
  save();
  const schedule = st
    ? `<div class="grid g3" style="gap:8px">
        <div class="number-cell" style="background:var(--paper)"><b style="font-family:var(--sans);font-size:14px;color:var(--ink)">${st.seen}</b><span>answers</span></div>
        <div class="number-cell" style="background:var(--paper)"><b style="font-family:var(--sans);font-size:14px;color:var(--ink)">${st.correct || 0}</b><span>successful</span></div>
        <div class="number-cell" style="background:var(--paper)"><b style="font-family:var(--sans);font-size:18px;color:var(--ink)">${dueLabel(st)}</b><span>next review</span></div>
      </div>`
    : `<div class="empty-inline">This word has no practice record yet. Open it in a vocabulary session to begin the schedule.</div>`;
  openOverlay(`
    <div class="overlay-head">
      <div class="overlay-head-copy">
        <div class="kicker">Word · ${esc(l.name)}</div>
        <h2>${esc(glossFor(w, l.id))}</h2>
        <p>${esc(w.category)} · ${esc(w.level)}</p>
      </div>
      ${overlayCloseHtml()}
    </div>
    <div class="overlay-body">
      <div class="word-detail-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</div>
      ${hasRoman() ? `<div class="word-detail-roman">${esc(entry[1])}</div>` : ''}
      <div class="row mt12">${audioBtn(entry[0], l.id, 'lg')}<span class="tiny muted">Device TTS · ${esc(l.tts)}</span>${statusPill(st)}</div>
      ${ex ? `<div class="example-box">
        <div class="kicker" style="margin-bottom:6px">In a sentence</div>
        <div class="native ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}">${esc(ex.t[l.id][0])}</div>
        ${hasRoman() ? `<div class="roman">${esc(ex.t[l.id][1])}</div>` : ''}
        <div class="en">${esc(glossFor(ex, l.id))}</div>
        <div class="row mt8">${audioBtn(ex.t[l.id][0], l.id)}<button class="link-btn" data-action="open-sentence" data-id="${ex.id}">Open the full sentence</button></div>
      </div>` : ''}
      <div class="section-head" style="margin:20px 0 10px"><div><div class="section-title" style="font-size:20px">Memory record</div><div class="section-sub">Stored on this device</div></div>${statusPill(st)}</div>
      ${schedule}
      <div class="row mt16" style="gap:8px">
        <button class="btn btn-primary" type="button" data-action="start-word" data-id="${w.id}">${icon('play')} Practise this word</button>
        <button class="btn btn-secondary" type="button" data-action="close-overlay">Done</button>
      </div>
      <div class="progress-note">A review date is not a mastery score. The word moves forward only when you answer and grade it.</div>
    </div>`, '');
}

function openSentence(id) {
  const l = activeLang();
  const s = SENT_MAP.get(id);
  if (!s) return;
  const entry = s.t[l.id];
  markSentenceSeen(l.id, id);
  addRecent('sentence', id, l.id);
  save();
  openOverlay(`
    <div class="overlay-head">
      <div class="overlay-head-copy">
        <div class="kicker">Sentence · ${esc(s.situation)}</div>
        <h2>${esc(glossFor(s, l.id))}</h2>
        <p>${esc(l.name)} · ${esc(s.level)} · ${(s.tokens[l.id] || []).length} builder tokens</p>
      </div>
      ${overlayCloseHtml()}
    </div>
    <div class="overlay-body">
      <div class="word-detail-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}" style="font-size:clamp(28px,5vw,44px);line-height:1.55">${esc(entry[0])}</div>
      ${hasRoman() ? `<div class="word-detail-roman">${esc(entry[1])}</div>` : ''}
      <div class="row mt12">${audioBtn(entry[0], l.id, 'lg')}<span class="tiny muted">Device TTS · ${esc(l.tts)}</span><span class="pill line">${esc(s.situation)}</span></div>
      <div class="example-box">
        <div class="kicker" style="margin-bottom:6px">English meaning</div>
        <div style="font-size:16px">${esc(glossFor(s, l.id))}</div>
      </div>
      <div class="sentence-detail-actions">
        <button class="btn btn-primary" data-action="build-sentence" data-id="${s.id}">${icon('layers')} Build it</button>
        <button class="btn btn-secondary" data-action="start-speak-one" data-id="${s.id}">${icon('mic')} Say it</button>
        <button class="btn btn-ghost" data-action="start-reader-one" data-id="${s.id}">${icon('book')} Reading card</button>
      </div>
      <div class="progress-note">Opening this line records it as “opened”. Practice records are separate: only a reading or quiz session counts as a worked line.</div>
    </div>`);
}

function conversationLinesHtml(c, l) {
  return c.lines.map(line => {
    const s = SENT_MAP.get(line.sid);
    const entry = s.t[l.id];
    return `<div class="dialogue-line ${line.who === 'B' ? 'b' : ''}">
      <span class="dialogue-who">${esc(line.who)}</span>
      <div class="dialogue-bubble">
        <div class="dialogue-native ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}">${esc(entry[0])}</div>
        ${hasRoman() ? `<div class="dialogue-roman">${esc(entry[1])}</div>` : ''}
        <div class="dialogue-en">${esc(glossFor(s, l.id))}</div>
        <div class="dialogue-controls">${audioBtn(entry[0], l.id)}<span class="tiny muted">${esc(s.situation)}</span></div>
      </div>
    </div>`;
  }).join('');
}

function openConversation(id) {
  const l = activeLang();
  const c = CONV_MAP.get(id);
  if (!c) return;
  addRecent('conversation', id, l.id);
  save();
  openOverlay(`
    <div class="overlay-head">
      <div class="overlay-head-copy">
        <div class="kicker">Dialogue · ${esc(c.place)} · ${esc(c.level)}</div>
        <h2>${esc(c.title)}</h2>
        <p>${esc(c.blurb)}</p>
      </div>
      ${overlayCloseHtml()}
    </div>
    <div class="overlay-body">
      <div class="conv-goal mb16"><b>Goal:</b> ${esc(c.goal)} <span class="pill ${conversationDone(l.id, id) ? 'teal' : 'line'}" style="margin-left:8px">${conversationDone(l.id, id) ? 'Finished' : 'Not finished'}</span></div>
      <div class="dialogue">${conversationLinesHtml(c, l)}</div>
      <div class="row mt16">
        <button class="btn btn-primary" data-action="start-dialogue" data-id="${c.id}">${icon('play')} Role-play this dialogue</button>
        <button class="btn btn-secondary" data-action="listen-dialogue" data-id="${c.id}">${icon('headphones')} Listen to all lines</button>
        <button class="btn btn-ghost" data-action="stop-speak">${icon('stop')} Stop audio</button>
      </div>
      <div class="notice info mt16">${icon('info')}<div>The role-play reveals your own lines one at a time. Completion is recorded when you reach the end; your accent is never graded.</div></div>
    </div>`);
}

function openPhrase(id) {
  const p = PHRASE_MAP.get(id);
  if (!p) return;
  const category = phraseCategoryLabel(p.category);
  const related = (p.related || []).map(rid => PHRASE_MAP.get(rid)).filter(Boolean);
  addRecent('phrase', id, state.lang);
  save();
  openOverlay(`
    <div class="overlay-head phrase-overlay-head">
      <div class="overlay-head-copy">
        <div class="kicker">${esc(category)} · British English</div>
        <h2>${esc(p.phrase)}</h2>
        <p>${esc(p.short)} · ${esc(p.register)}</p>
        <div class="row mt8">${audioBtn(p.phrase, 'english')}<span class="pill line">${esc(category)}</span><span class="pill amber">${esc(p.register)}</span></div>
      </div>
      ${overlayCloseHtml()}
    </div>
    <div class="overlay-body">
      <div class="phrase-detail-grid">
        <div class="phrase-detail-main">
          <section class="phrase-block">
            <div class="kicker">What it means</div>
            <p>${esc(p.meaning)}</p>
          </section>
          <section class="phrase-block">
            <div class="kicker">How and when to use it</div>
            <p>${esc(p.usage)}</p>
          </section>
          ${p.literal ? `<section class="phrase-block phrase-literal"><div class="kicker">Literally</div><p>${esc(p.literal)}</p></section>` : ''}
          <section class="phrase-block">
            <div class="kicker">Examples</div>
            <ol class="phrase-example-list">
              ${p.examples.map(ex => `<li><p class="phrase-example-text">${esc(ex.text)}</p><span class="phrase-example-context">${esc(ex.context)}</span></li>`).join('')}
            </ol>
          </section>
          <section class="phrase-block">
            <div class="kicker">Synonyms</div>
            <div class="row phrase-chip-row">${p.synonyms.map(s => `<span class="pill line">${esc(s)}</span>`).join('')}</div>
          </section>
          ${related.length ? `<section class="phrase-block">
            <div class="kicker">Related phrases</div>
            <div class="row phrase-related-row">${related.map(r => `<button class="phrase-related" type="button" data-action="open-phrase" data-id="${r.id}">${esc(r.phrase)} ${icon('arrow')}</button>`).join('')}</div>
          </section>` : ''}
        </div>
        <aside class="phrase-side">
          <div class="phrase-side-head">
            <div class="kicker">In all ${PHRASE_LANG_IDS.length} languages</div>
            <p>Natural equivalents, not word-for-word glosses.</p>
          </div>
          <div class="phrase-eq-list">
            ${PHRASE_LANG_IDS.map(langId => {
              const lang = LANG_MAP.get(langId);
              const eq = p.equivalents && p.equivalents[langId];
              if (!lang || !eq) return '';
              return `<div class="phrase-eq-row">
                <div class="phrase-eq-lang"><b>${esc(lang.name)}</b><span>${esc(lang.native)}</span></div>
                <div class="phrase-eq-main">
                  <div class="phrase-eq-target ${lang.dir === 'rtl' ? 'rtl' : ''}" dir="${lang.dir}" lang="${esc(lang.tts)}">${esc(eq.text)}</div>
                  ${eq.roman ? `<div class="phrase-eq-roman">${esc(eq.roman)}</div>` : ''}
                  ${eq.note ? `<div class="phrase-eq-note">${esc(eq.note)}</div>` : ''}
                </div>
                ${audioBtn(eq.text, langId)}
              </div>`;
            }).join('')}
          </div>
        </aside>
      </div>
      <div class="notice info mt16">${icon('info')}<div><strong>Use the register note.</strong> A phrase that is affectionate between friends can be rude to a stranger. Listen first, then choose your moment.</div></div>
      <div class="row mt16">
        <button class="btn btn-primary" data-action="start-phrase-quiz">${icon('quiz')} Practise the phrasebook</button>
        <button class="btn btn-secondary" data-action="close-overlay">Close</button>
      </div>
    </div>`, 'phrase-panel');
}

function openRecent(kind, id, langId) {
  if (langId && langId !== state.lang) {
    state.lang = langId; save(); renderChrome();
  }
  if (kind === 'word') openWord(id);
  else if (kind === 'sentence') openSentence(id);
  else if (kind === 'conversation') openConversation(id);
  else if (kind === 'phrase') openPhrase(id);
}

/* ---------- global search ---------- */
function openSearch() {
  openOverlay(`
    <div class="search-input-wrap">
      ${icon('search')}
      <input id="global-search" class="search-input" type="search" placeholder="Search words, phrases, sentences, lessons…" autocomplete="off" spellcheck="false" aria-label="Search the studio">
      <kbd class="search-kbd">Esc</kbd>
    </div>
    <div class="search-results" id="search-results">${searchResultsHtml('')}</div>
    <div class="search-foot"><span>Words, sentences, British phrases and the English A1 bank are searched together.</span><span>Enter opens the first result</span></div>`, 'search-panel');
  requestAnimationFrame(() => {
    const input = document.getElementById('global-search');
    if (input) input.focus();
  });
}

function searchResultsHtml(query) {
  const q = query.trim().toLowerCase();
  if (!q) {
    const pages = ['dashboard', 'path', 'alphabet', 'vocabulary', 'wordbank', 'sentences', 'phrasebook', 'grammar', 'conversations', 'quizzes', 'revision', 'progress'];
    return `<div class="search-group">
      <div class="search-group-label">Jump to</div>
      ${pages.map(r => `<button class="search-result" type="button" data-action="search-page" data-route="${r}">
        <span class="search-result-glyph">${icon(ROUTES[r].icon)}</span>
        <span class="search-result-copy"><b>${ROUTES[r].label}</b><span>Studio section</span></span>
      </button>`).join('')}
      </div>
      ${state.recent.length ? `<div class="search-group"><div class="search-group-label">Recently opened</div>${state.recent.slice(0, 5).map(r => {
        const lang = LANG_MAP.get(r.lang);
        let title = '', sub = lang ? lang.name : '';
        if (r.kind === 'word') { const x = WORD_MAP.get(r.id); title = x ? x.t[r.lang][0] : r.id; sub += x ? ' · ' + glossFor(x, r.lang) : ''; }
        if (r.kind === 'sentence') { const x = SENT_MAP.get(r.id); title = x ? glossFor(x, r.lang) : r.id; sub += ' · sentence'; }
        if (r.kind === 'conversation') { const x = CONV_MAP.get(r.id); title = x ? x.title : r.id; sub += ' · dialogue'; }
        if (r.kind === 'phrase') { const x = PHRASE_MAP.get(r.id); title = x ? x.phrase : r.id; sub = 'British phrase · ' + (x ? x.short : ''); }
        return `<button class="search-result" type="button" data-action="search-recent" data-kind="${r.kind}" data-id="${r.id}" data-lang="${r.lang}">
          <span class="search-result-glyph">${icon(r.kind === 'word' ? 'book' : r.kind === 'sentence' ? 'message' : r.kind === 'phrase' ? 'sparkle' : 'chat')}</span>
          <span class="search-result-copy"><b>${esc(title)}</b><span>${esc(sub)}</span></span>
          <span class="lang-tag">${esc(lang ? lang.name : '')}</span>
        </button>`;
      }).join('')}</div>` : ''}
      <div class="search-empty">Type an English word, a British phrase, a target-script phrase, a language name, or a lesson title.</div>`;
  }

  const groups = [];
  const pages = Object.entries(ROUTES).filter(([r, m]) => m.label.toLowerCase().includes(q)).slice(0, 4);
  if (pages.length) groups.push({
    label: 'Sections',
    items: pages.map(([r, m]) => `<button class="search-result" type="button" data-action="search-page" data-route="${r}">
      <span class="search-result-glyph">${icon(m.icon)}</span>
      <span class="search-result-copy"><b>${m.label}</b><span>Studio section</span></span>
    </button>`),
  });

  const matchedLangs = LANG_LIST.filter(l => [l.name, l.native, l.writing, l.family, l.tagline, l.region].some(v => String(v || '').toLowerCase().includes(q))).slice(0, 5);
  if (matchedLangs.length) groups.push({
    label: 'Languages',
    items: matchedLangs.map(l => `<button class="search-result" type="button" data-action="search-language" data-lang="${l.id}">
      <span class="search-result-glyph" aria-hidden="true">${esc(l.glyph)}</span>
      <span class="search-result-copy"><b>${esc(l.name)} · ${esc(l.native)}</b><span>${esc(l.writing)} · ${esc(l.family)}</span></span>
      <span class="lang-tag">${l.id === state.lang ? 'Active' : 'Switch'}</span>
    </button>`),
  });

  const lessons = LESSON_LIST.filter(x => [x.lesson.title, x.lesson.blurb, x.unit.title, x.stage.title].some(v => String(v).toLowerCase().includes(q))).slice(0, 5);
  if (lessons.length) groups.push({
    label: 'Lessons',
    items: lessons.map(x => `<button class="search-result" type="button" data-action="search-lesson" data-lesson="${x.lesson.id}" data-lang="${state.lang}">
      <span class="search-result-glyph">${icon(lessonTypeIcon(x.lesson))}</span>
      <span class="search-result-copy"><b>${esc(x.lesson.title)}</b><span>${esc(x.stage.title)} · ${esc(x.unit.title)}</span></span>
      <span class="lang-tag">${esc(activeLang().name)}</span>
    </button>`),
  });

  const words = [];
  for (const l of LANG_LIST) {
    for (const w of WORD_LIST) {
      const entry = w.t[l.id];
      if (!entry) continue;
      if ([w.en, entry[0], entry[1], w.category].some(v => String(v || '').toLowerCase().includes(q))) {
        words.push({ l, w, entry });
        if (words.length >= 10) break;
      }
    }
    if (words.length >= 10) break;
  }
  if (words.length) groups.push({
    label: 'Words · all languages',
    items: words.map(({ l, w, entry }) => `<button class="search-result" type="button" data-action="search-word" data-id="${w.id}" data-lang="${l.id}">
      <span class="search-result-glyph" dir="${l.dir}">${esc(entry[0])}</span>
      <span class="search-result-copy"><b>${esc(entry[0])} <span style="font-weight:400;color:var(--muted)">· ${esc(w.en)}</span></b><span>${esc(entry[1] || '')} · ${esc(w.category)}</span></span>
      <span class="lang-tag">${esc(l.name)}</span>
    </button>`),
  });

  const bank = BANK_ENTRIES.filter(e => [e.word, e.meaning, e.topic, e.ipa].some(v => String(v || '').toLowerCase().includes(q))).slice(0, 8);
  if (bank.length) groups.push({
    label: 'English A1 word bank',
    items: bank.map(e => `<button class="search-result" type="button" data-action="search-bank" data-id="${e.id}">
      <span class="search-result-glyph">${icon(e.kind === 'phrase' ? 'message' : 'book')}</span>
      <span class="search-result-copy"><b>${esc(e.word)}</b><span>${esc(e.ipa)} · ${esc(e.meaning)}</span></span>
      <span class="lang-tag">English A1</span>
    </button>`),
  });

  const phrases = PHRASE_LIST.filter(p => {
    const eqs = Object.values(p.equivalents || {}).flatMap(e => [e && e.text, e && e.roman, e && e.note]);
    return [p.phrase, p.short, p.meaning, p.usage, p.register, phraseCategoryLabel(p.category), ...(p.synonyms || []), ...eqs]
      .some(v => String(v || '').toLowerCase().includes(q));
  }).slice(0, 6);
  if (phrases.length) groups.push({
    label: 'British phrasebook',
    items: phrases.map(p => `<button class="search-result" type="button" data-action="search-phrase" data-id="${p.id}">
      <span class="search-result-glyph">${icon('sparkle')}</span>
      <span class="search-result-copy"><b>${esc(p.phrase)}</b><span>${esc(p.short)} · ${esc(phraseCategoryLabel(p.category))}</span></span>
      <span class="lang-tag">British phrase</span>
    </button>`),
  });

  const sentences = [];
  for (const l of LANG_LIST) {
    for (const s of SENT_LIST) {
      const entry = s.t[l.id];
      if (!entry) continue;
      if ([s.en, entry[0], entry[1], s.situation].some(v => String(v || '').toLowerCase().includes(q))) {
        sentences.push({ l, s, entry });
        if (sentences.length >= 8) break;
      }
    }
    if (sentences.length >= 8) break;
  }
  if (sentences.length) groups.push({
    label: 'Sentences · all languages',
    items: sentences.map(({ l, s, entry }) => `<button class="search-result" type="button" data-action="search-sentence" data-id="${s.id}" data-lang="${l.id}">
      <span class="search-result-glyph" dir="${l.dir}">${esc(entry[0].slice(0, 2))}</span>
      <span class="search-result-copy"><b>${esc(s.en)}</b><span dir="${l.dir}">${esc(entry[0])} · ${esc(l.name)}</span></span>
      <span class="lang-tag">${esc(l.name)}</span>
    </button>`),
  });

  const convs = CONV_LIST.filter(c => [c.title, c.place, c.blurb, c.goal].some(v => String(v).toLowerCase().includes(q))).slice(0, 4);
  if (convs.length) groups.push({
    label: 'Dialogues',
    items: convs.map(c => `<button class="search-result" type="button" data-action="search-conversation" data-id="${c.id}">
      <span class="search-result-glyph">${icon('chat')}</span>
      <span class="search-result-copy"><b>${esc(c.title)}</b><span>${esc(c.place)} · ${c.lines.length} lines</span></span>
      <span class="lang-tag">${esc(activeLang().name)}</span>
    </button>`),
  });

  if (!groups.length) return `<div class="search-empty">No result for “${esc(query)}”. Try the English meaning, a shorter fragment, or a language name.</div>`;
  return groups.map(g => `<div class="search-group"><div class="search-group-label">${esc(g.label)}</div>${g.items.join('')}</div>`).join('');
}

function refreshSearchResults() {
  const input = document.getElementById('global-search');
  const results = document.getElementById('search-results');
  if (!input || !results) return;
  results.innerHTML = searchResultsHtml(input.value);
}

function searchPick(action, dataset) {
  if (action === 'search-page') { closeOverlay(); go(dataset.route); return; }
  if (action === 'search-language') {
    closeOverlay();
    chooseLanguage(dataset.lang, 'dashboard');
    return;
  }
  if (action === 'search-recent') {
    closeOverlay();
    openRecent(dataset.kind, dataset.id, dataset.lang);
    return;
  }
  if (action === 'search-lesson') {
    if (dataset.lang && dataset.lang !== state.lang) { state.lang = dataset.lang; save(); }
    closeOverlay();
    if (!document.getElementById('page')) mountShell();
    if (currentRoute() !== 'path') history.replaceState(null, '', '#/path');
    routePage('path');
    startLessonById(dataset.lesson);
    return;
  }
  if (action === 'search-word') {
    if (dataset.lang && dataset.lang !== state.lang) { state.lang = dataset.lang; save(); applyTheme(); }
    closeOverlay();
    if (!document.getElementById('page')) mountShell();
    if (currentRoute() !== 'vocabulary') history.replaceState(null, '', '#/vocabulary');
    routePage('vocabulary');
    openWord(dataset.id);
    return;
  }
  if (action === 'search-sentence') {
    if (dataset.lang && dataset.lang !== state.lang) { state.lang = dataset.lang; save(); }
    closeOverlay();
    if (!document.getElementById('page')) mountShell();
    if (currentRoute() !== 'sentences') history.replaceState(null, '', '#/sentences');
    routePage('sentences');
    openSentence(dataset.id);
    return;
  }
  if (action === 'search-conversation') {
    closeOverlay();
    if (!document.getElementById('page')) mountShell();
    if (currentRoute() !== 'conversations') history.replaceState(null, '', '#/conversations');
    routePage('conversations');
    openConversation(dataset.id);
    return;
  }
  if (action === 'search-bank') {
    const entry = BANK_MAP.get(dataset.id);
    closeOverlay();
    if (!document.getElementById('page')) mountShell();
    UI.bankQuery = entry ? entry.word : '';
    UI.bankSource = 'all';
    UI.bankTopic = 'all';
    UI.bankCount = 48;
    if (currentRoute() !== 'wordbank') history.replaceState(null, '', '#/wordbank');
    routePage('wordbank');
    return;
  }
  if (action === 'search-phrase') {
    closeOverlay();
    if (!document.getElementById('page')) mountShell();
    if (currentRoute() !== 'phrasebook') history.replaceState(null, '', '#/phrasebook');
    routePage('phrasebook');
    openPhrase(dataset.id);
    return;
  }
}

/* ---------- reset & data transfer ---------- */
function openResetConfirm() {
  openOverlay(`
    <div class="overlay-head">
      <div class="overlay-head-copy"><div class="kicker">Your data</div><h2>Reset all progress?</h2><p>This cannot be undone unless you exported a backup.</p></div>
      ${overlayCloseHtml()}
    </div>
    <div class="overlay-body">
      <div class="notice">${icon('alert')}<div><strong>This clears:</strong> every language’s lessons, word schedules, reviews, activity, quiz results and dialogues. Your theme and preferences stay.</div></div>
      <div class="row mt16"><button class="btn btn-danger" data-action="do-reset">Yes, clear my progress</button><button class="btn btn-secondary" data-action="close-overlay">Keep my progress</button></div>
      <div class="progress-note">Exporting first is a good idea if you have worked through several lessons.</div>
    </div>`, '');
}

function doReset() {
  state.progress = { lessons: {}, words: {}, sentences: {}, conversations: {} };
  state.skills = {};
  state.activity = {};
  state.quizResults = [];
  state.recent = [];
  save();
  closeOverlay();
  routePage(currentRoute());
  toast('Progress cleared. Preferences kept.');
}

function exportData() {
  const payload = { app: 'BHVIKHN Language Studio', version: 3, exportedAt: new Date().toISOString(), state };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bhvikhn-language-studio-progress-${todayKey()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
  toast('Backup exported.');
}

function importDataFile(file) {
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { toast('That file is too large to be a studio backup.'); return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const raw = JSON.parse(String(reader.result || '{}'));
      const incoming = raw && raw.state ? raw.state : raw;
      if (!incoming || typeof incoming !== 'object' || !incoming.progress || !incoming.settings) throw new Error('shape');
      const base = freshState();
      const next = Object.assign(base, incoming);
      next.settings = Object.assign({}, base.settings, incoming.settings || {});
      next.progress = Object.assign({}, base.progress, incoming.progress || {});
      next.skills = incoming.skills || {};
      next.activity = incoming.activity || {};
      next.quizResults = Array.isArray(incoming.quizResults) ? incoming.quizResults : [];
      next.recent = Array.isArray(incoming.recent) ? incoming.recent : [];
      if (!LANG_MAP.has(next.lang)) next.lang = 'hindi';
      state = next;
      save(); applyTheme();
      if (!document.getElementById('page')) mountShell();
      closeOverlay();
      routePage(currentRoute());
      toast('Backup imported. Welcome back.');
    } catch (err) {
      toast('That file is not a valid studio backup.');
    }
  };
  reader.onerror = () => toast('The file could not be read.');
  reader.readAsText(file);
}
