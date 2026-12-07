/* ==========================================================================
   03b pages: vocabulary, sentences, grammar, conversations
   ========================================================================== */

function vocabularyCategories() {
  return [...new Set(WORD_LIST.map(w => w.category))];
}
function filteredWords() {
  const q = UI.vocabQuery.trim().toLowerCase();
  return WORD_LIST.filter(w => {
    if (UI.vocabCategory !== 'all' && w.category !== UI.vocabCategory) return false;
    const entry = w.t[state.lang] || ['', ''];
    const st = wordState(state.lang, w.id);
    if (UI.vocabStatus !== 'all' && statusOf(st) !== UI.vocabStatus) return false;
    if (!q) return true;
    return [w.en, entry[0], entry[1], w.category].some(x => String(x || '').toLowerCase().includes(q));
  });
}
function vocabGridHtml() {
  const l = activeLang();
  const words = filteredWords();
  if (!words.length) return `<div class="empty" style="grid-column:1/-1"><b>No words match</b><p>Try clearing the search or choosing another category. The full pack has ${WORD_LIST.length} core words.</p></div>`;
  return words.map(w => {
    const entry = w.t[l.id];
    const st = wordState(l.id, w.id);
    return `<div class="word-tile" role="button" tabindex="0" data-action="open-word" data-id="${w.id}" aria-label="${esc(glossFor(w, l.id))} in ${esc(l.name)}">
      <div class="spread"><span class="pill line">${esc(w.category)}</span>${statusPill(st)}</div>
      <div class="word-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</div>
      ${hasRoman() ? `<div class="word-roman">${esc(entry[1])}</div>` : ''}
      <div class="word-en">${esc(glossFor(w, l.id))}</div>
      <div class="word-tile-foot">${audioBtn(entry[0], l.id)}<span class="tiny muted">${esc(w.level)}</span><span class="pill line">${esc(dueLabel(st))}</span></div>
    </div>`;
  }).join('');
}
function refreshVocabGrid() {
  const grid = document.getElementById('vocab-grid');
  const count = document.getElementById('vocab-count');
  if (grid) grid.innerHTML = vocabGridHtml();
  if (count) count.textContent = `${filteredWords().length} of ${WORD_LIST.length} words`;
  const clear = document.getElementById('vocab-clear');
  if (clear) clear.hidden = !(UI.vocabQuery || UI.vocabCategory !== 'all' || UI.vocabStatus !== 'all');
}

function pageVocabulary(page) {
  const l = activeLang();
  const s = langStats(l.id);
  page.innerHTML = `
  ${pageHead({
    kicker: `Vocabulary · ${esc(l.name)}`,
    title: 'The words worth carrying.',
    sub: `${WORD_LIST.length} core words, each tied to a full example sentence. English is the explanation language; every target word has romanisation and device audio. Romanisation can be hidden in Settings.`,
    actions: `<button class="btn btn-secondary" data-action="start-vocab">${icon('layers')} Practise 10 words</button>`,
  })}
  <div class="stats">
    <div class="stat"><div class="stat-label">Words met</div><div class="stat-value">${s.wordsSeen}<small> / ${s.wordsTotal}</small></div><div class="stat-note">Seen in a practice session</div></div>
    <div class="stat"><div class="stat-label">Learning</div><div class="stat-value">${s.statuses.learning}</div><div class="stat-note">Answered but not due yet</div></div>
    <div class="stat"><div class="stat-label">Needs revision</div><div class="stat-value">${s.statuses.needs}</div><div class="stat-note">Due or missed</div></div>
    <div class="stat"><div class="stat-label">Mastered</div><div class="stat-value">${s.statuses.mastered}</div><div class="stat-note">Earned across spaced reviews</div></div>
  </div>
  <div class="toolbar">
    <label class="filter-input">${icon('search')}<input type="search" id="vocab-search" placeholder="Search English, target or romanisation" value="${esc(UI.vocabQuery)}" autocomplete="off"></label>
    <select class="select" id="vocab-category" aria-label="Filter by category">
      <option value="all">All categories</option>
      ${vocabularyCategories().map(c => `<option value="${esc(c)}" ${UI.vocabCategory === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
    </select>
    <select class="select" id="vocab-status" aria-label="Filter by memory status">
      <option value="all">All statuses</option>
      <option value="new" ${UI.vocabStatus === 'new' ? 'selected' : ''}>New</option>
      <option value="learning" ${UI.vocabStatus === 'learning' ? 'selected' : ''}>Learning</option>
      <option value="needs" ${UI.vocabStatus === 'needs' ? 'selected' : ''}>Needs revision</option>
      <option value="mastered" ${UI.vocabStatus === 'mastered' ? 'selected' : ''}>Mastered</option>
    </select>
    <button class="btn btn-ghost btn-sm" type="button" id="vocab-clear" data-action="vocab-clear" ${!(UI.vocabQuery || UI.vocabCategory !== 'all' || UI.vocabStatus !== 'all') ? 'hidden' : ''}>Clear</button>
    <span class="toolbar-count" id="vocab-count">${filteredWords().length} of ${WORD_LIST.length} words</span>
  </div>
  <div class="vocab-grid" id="vocab-grid">${vocabGridHtml()}</div>
  <div class="notice info mt24">${icon('info')}<div><strong>Memory status is not a score.</strong> “Needs revision” simply means the next review date has passed. “Mastered” requires at least three successful spaced recalls and a three-week interval. Open a word to see its schedule.</div></div>`;
}

function filteredBankEntries() {
  const q = UI.bankQuery.trim().toLowerCase();
  return BANK_ENTRIES.filter(e => {
    if (UI.bankSource !== 'all' && e.packId !== UI.bankSource) return false;
    if (UI.bankTopic !== 'all' && e.topic !== UI.bankTopic) return false;
    if (!q) return true;
    return [e.word, e.meaning, e.ipa, e.topic, e.packLabel].some(v => String(v || '').toLowerCase().includes(q));
  });
}
function bankCardHtml(e) {
  return `<article class="bank-card ${e.kind === 'phrase' ? 'is-phrase' : ''}">
    <div class="bank-card-top">
      <span class="pill line bank-topic" title="${esc(e.topic)}">${esc(e.topic)}</span>
      <span class="pill bank-level">${esc(e.level)}</span>
    </div>
    <div class="bank-word-row">
      <h3 class="bank-word">${esc(e.word)}</h3>
      ${audioBtn(e.word, 'english')}
    </div>
    <div class="bank-pron">${e.pos ? `<span class="bank-pos">${esc(e.pos)}</span>` : ''}${e.ipa ? `<span class="bank-ipa">${esc(e.ipa)}</span>` : ''}</div>
    <p class="bank-meaning">${esc(e.meaning)}</p>
    <div class="bank-card-foot"><span>${esc(e.packLabel)}</span><span>${e.kind === 'phrase' ? 'Phrase' : 'Word'}</span></div>
  </article>`;
}
function bankGridHtml() {
  const list = filteredBankEntries();
  if (!list.length) return `<div class="empty" style="grid-column:1/-1"><b>No entries match</b><p>Try another topic or source, or clear the search. The bank has ${BANK_ENTRIES.length} A1 entries across ${BANK_TOPICS.length} topics; core concepts stay in Vocabulary.</p></div>`;
  return list.slice(0, UI.bankCount).map(bankCardHtml).join('');
}
function refreshWordBank() {
  const list = filteredBankEntries();
  const grid = document.getElementById('bank-grid');
  const count = document.getElementById('bank-count');
  const more = document.getElementById('bank-more');
  if (grid) grid.innerHTML = bankGridHtml();
  if (count) count.textContent = `${list.length} of ${BANK_ENTRIES.length} entries`;
  refreshClearButton('bank-clear', Boolean(UI.bankQuery || UI.bankSource !== 'all' || UI.bankTopic !== 'all'));
  if (more) {
    const remaining = list.length - UI.bankCount;
    more.hidden = remaining <= 0;
    if (remaining > 0) more.innerHTML = `${icon('chevronDown')} Show ${Math.min(48, remaining)} more`;
  }
}
function pageWordBank(page) {
  if (!BANK_ENTRIES.length) {
    page.innerHTML = `${pageHead({
      kicker: 'Word bank · English A1',
      title: 'The A1 source bank is not loaded.',
      sub: 'Rebuild the studio to attach the generated English A1 word bank.',
    })}<div class="empty"><b>No bank data</b><p>The build expects <code>studio/data/wordbank.json</code>.</p></div>`;
    return;
  }
  const stats = WORD_BANK.stats || {};
  const wordlistPack = BANK_PACKS.find(p => p.id === 'a1-wordlist') || { count: 0 };
  const phrasePack = BANK_PACKS.find(p => p.id === 'a1-phrases') || { count: 0 };
  const removed = stats.duplicatesRemoved != null
    ? stats.duplicatesRemoved
    : (stats.duplicatesAgainstCore || 0) + (stats.duplicatesWithinWordlist || 0) + (stats.duplicatesWithinPhrases || 0) + (stats.duplicatesBetweenPacks || 0);
  const activeFilters = UI.bankQuery || UI.bankSource !== 'all' || UI.bankTopic !== 'all';
  page.innerHTML = `
  ${pageHead({
    kicker: 'Word bank · English A1',
    title: 'A wider English A1 bank.',
    sub: `${BANK_ENTRIES.length} deduplicated entries across ${BANK_TOPICS.length} topics. The two source PDFs contributed ${stats.rawWordlist || 0} wordlist rows and ${stats.rawPhrases || 0} word-and-phrase rows; ${removed} repeats were removed. This bank stays separate from the ${WORD_LIST.length} shared core concepts, so the ${LANG_LIST.length}-language course is untouched.`,
    actions: `<button class="btn btn-secondary" data-action="go" data-route="vocabulary">${icon('book')} Core ${WORD_LIST.length} words</button>`,
  })}
  <div class="stats">
    <div class="stat"><div class="stat-label">A1 entries</div><div class="stat-value">${BANK_ENTRIES.length}</div><div class="stat-note">Deduplicated reference rows</div></div>
    <div class="stat"><div class="stat-label">From the wordlist</div><div class="stat-value">${wordlistPack.count}</div><div class="stat-note">LanGeek A1 wordlist</div></div>
    <div class="stat"><div class="stat-label">Words &amp; phrases</div><div class="stat-value">${phrasePack.count}</div><div class="stat-note">Wordmastery A1 pack</div></div>
    <div class="stat"><div class="stat-label">Repeats removed</div><div class="stat-value">${removed}</div><div class="stat-note">Core, wordlist and pack duplicates</div></div>
  </div>
  <div class="toolbar">
    <label class="filter-input">${icon('search')}<input type="search" id="bank-search" placeholder="Search word, meaning, IPA or topic" value="${esc(UI.bankQuery)}" autocomplete="off"></label>
    <select class="select" id="bank-source" aria-label="Filter by source pack">
      <option value="all">All sources</option>
      ${BANK_PACKS.map(p => `<option value="${esc(p.id)}" ${UI.bankSource === p.id ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
    </select>
    <select class="select" id="bank-topic" aria-label="Filter by topic">
      <option value="all">All topics</option>
      ${BANK_TOPICS.map(t => `<option value="${esc(t)}" ${UI.bankTopic === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
    </select>
    <button class="btn btn-ghost btn-sm" type="button" id="bank-clear" data-action="bank-clear" ${!activeFilters ? 'hidden' : ''}>Clear</button>
    <span class="toolbar-count" id="bank-count">${filteredBankEntries().length} of ${BANK_ENTRIES.length} entries</span>
  </div>
  <div class="bank-grid" id="bank-grid">${bankGridHtml()}</div>
  <div class="bank-more-row"><button class="btn btn-secondary" type="button" id="bank-more" data-action="bank-more" ${filteredBankEntries().length <= UI.bankCount ? 'hidden' : ''}>${icon('chevronDown')} Show ${Math.min(48, Math.max(0, filteredBankEntries().length - UI.bankCount))} more</button></div>
  <div class="notice info mt24">${icon('info')}<div><strong>A reference layer, not a score.</strong> These A1 entries are searchable and playable, but they are not yet part of the spaced-repetition queue. Practice still uses the core ${WORD_LIST.length} concepts. Duplicate headwords were removed against the core course (${stats.duplicatesAgainstCore || 0}), within the wordlist (${stats.duplicatesWithinWordlist || 0}), and across the two source packs (${stats.duplicatesBetweenPacks || 0}).</div></div>`;
}

function sentenceSituations() { return [...new Set(SENT_LIST.map(s => s.situation))]; }
function filteredSentences() {
  const q = UI.sentQuery.trim().toLowerCase();
  return SENT_LIST.filter(s => {
    if (UI.sentSituation !== 'all' && s.situation !== UI.sentSituation) return false;
    if (!q) return true;
    const entry = s.t[state.lang] || ['', ''];
    return [s.en, entry[0], entry[1], s.situation].some(x => String(x || '').toLowerCase().includes(q));
  });
}
function sentenceGridHtml() {
  const l = activeLang();
  const list = filteredSentences();
  if (!list.length) return `<div class="empty" style="grid-column:1/-1"><b>No sentences match</b><p>Try another situation or clear the search.</p></div>`;
  return list.map(s => {
    const entry = s.t[l.id];
    return `<article class="sentence-card" role="button" tabindex="0" data-action="open-sentence" data-id="${s.id}" aria-label="Open sentence: ${esc(glossFor(s, l.id))}">
      <div class="spread"><span class="pill line">${esc(s.situation)}</span><span class="tiny muted">${esc(s.level)}</span></div>
      <div class="sentence-native ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</div>
      ${hasRoman() ? `<div class="sentence-roman">${esc(entry[1])}</div>` : ''}
      <div class="sentence-en">${esc(glossFor(s, l.id))}</div>
      <div class="sentence-meta">
        <span class="pill line">${(s.tokens[l.id] || []).length} tokens</span>
        ${sentenceSeen(l.id, s.id) ? `<span class="status-dot"><span class="dot mastered"></span>Opened</span>` : ''}
        <button class="btn btn-ghost btn-sm" type="button" data-action="build-sentence" data-id="${s.id}" aria-label="Build this sentence">${icon('layers')} Build</button>
        ${audioBtn(entry[0], l.id)}
      </div>
    </article>`;
  }).join('');
}
function refreshSentenceGrid() {
  const grid = document.getElementById('sentence-grid');
  const count = document.getElementById('sentence-count');
  if (grid) grid.innerHTML = sentenceGridHtml();
  if (count) count.textContent = `${filteredSentences().length} of ${SENT_LIST.length} sentences`;
  const clear = document.getElementById('sentence-clear');
  if (clear) clear.hidden = !(UI.sentQuery || UI.sentSituation !== 'all');
}

function pageSentences(page) {
  const l = activeLang();
  const s = langStats(l.id);
  page.innerHTML = `
  ${pageHead({
    kicker: `Sentences · ${esc(l.name)}`,
    title: 'Whole thoughts, not word lists.',
    sub: `${SENT_LIST.length} practical lines across ${sentenceSituations().length} situations. Read them, hear them, rebuild them with the token builder, or use them in a dialogue. Every line is stored in all ${LANG_LIST.length} languages.`,
    actions: `<button class="btn btn-secondary" data-action="start-reader">${icon('message')} Guided reading</button>
      <button class="btn btn-ghost" data-action="start-builder">${icon('layers')} Random builder</button>`,
  })}
  <div class="toolbar">
    <label class="filter-input">${icon('search')}<input type="search" id="sent-search" placeholder="Search English, target or romanisation" value="${esc(UI.sentQuery)}" autocomplete="off"></label>
    <select class="select" id="sent-situation" aria-label="Filter by situation">
      <option value="all">All situations</option>
      ${sentenceSituations().map(x => `<option value="${esc(x)}" ${UI.sentSituation === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}
    </select>
    <button class="btn btn-ghost btn-sm" type="button" data-action="sentence-clear" ${!(UI.sentQuery || UI.sentSituation !== 'all') ? 'hidden' : ''} id="sentence-clear">Clear</button>
    <span class="toolbar-count" id="sentence-count">${filteredSentences().length} of ${SENT_LIST.length} sentences</span>
  </div>
  <div class="sentence-grid" id="sentence-grid">${sentenceGridHtml()}</div>
  <div class="grid g3 mt24">
    <div class="card"><div class="practice-icon">${icon('ear')}</div><h3 class="serif mt12" style="font-size:19px">Audio is a model</h3><p class="small muted">Device voices vary. Use the line as a rhythm guide, then try it yourself. The studio does not score pronunciation.</p></div>
    <div class="card"><div class="practice-icon teal">${icon('layers')}</div><h3 class="serif mt12" style="font-size:19px">Build for order</h3><p class="small muted">The token builder scrambles the target words. Reconstruct the sentence and check your order honestly.</p></div>
    <div class="card"><div class="practice-icon amber">${icon('pen')}</div><h3 class="serif mt12" style="font-size:19px">Say it in context</h3><p class="small muted">Sentences reappear inside conversations. Finish a dialogue to record the situation as practised.</p></div>
  </div>`;
}

function phraseCategoryLabel(id) {
  const c = PHRASE_CAT_MAP.get(id);
  return c ? c.label : id;
}
function phraseCompareLang() {
  const fallback = UI.phraseSource === 'english' ? activeLang().id : 'english';
  return LANG_MAP.get(UI.phraseLang) || LANG_MAP.get(fallback) || activeLang();
}
function filteredPhrases() {
  const q = UI.phraseQuery.trim().toLowerCase();
  return phraseListForSource().filter(p => {
    if (UI.phraseCategory !== 'all' && p.category !== UI.phraseCategory) return false;
    if (!q) return true;
    const eqs = Object.values(p.equivalents || {}).flatMap(e => [e && e.text, e && e.roman, e && e.note]);
    return [p.phrase, p.roman, p.short, p.meaning, p.usage, p.register, phraseCategoryLabel(p.category), ...(p.synonyms || []), ...eqs]
      .some(v => String(v || '').toLowerCase().includes(q));
  });
}
function phraseCardHtml(p) {
  const l = phraseCompareLang();
  const eq = (p.equivalents && p.equivalents[l.id]) || { text: '', roman: '', note: '' };
  const same = l.id === p.source;
  return `<article class="phrase-card" role="button" tabindex="0" data-action="open-phrase" data-id="${p.id}" data-source="${p.source}" aria-label="${esc(p.phrase)} — ${esc(p.short)}">
    <div class="phrase-card-top">
      <span class="pill line">${esc(phraseCategoryLabel(p.category))}</span>
      <span class="pill amber">${esc(p.register)}</span>
    </div>
    <div class="phrase-card-title">
      <h3 dir="${p.dir}" lang="${esc(p.tts)}">${esc(p.phrase)}</h3>
      ${audioBtn(p.phrase, p.source)}
    </div>
    ${p.roman ? `<div class="phrase-card-roman">${esc(p.roman)}</div>` : ''}
    <p class="phrase-card-short">${esc(p.short)}</p>
    <div class="phrase-eq">
      <div class="phrase-eq-label"><span>${same ? `${esc(l.name)} · same phrase` : esc(l.name)}</span>${audioBtn(eq.text, l.id)}</div>
      <div class="phrase-eq-text ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(eq.text)}</div>
      ${eq.roman ? `<div class="phrase-eq-roman">${esc(eq.roman)}</div>` : ''}
      ${eq.note ? `<div class="phrase-eq-note">${esc(eq.note)}</div>` : ''}
    </div>
    <div class="phrase-card-foot">
      <span>${p.examples.length} ${p.examples.length === 1 ? 'example' : 'examples'} · ${p.synonyms.length} synonyms</span>
      <span class="phrase-open">Open ${icon('arrow')}</span>
    </div>
  </article>`;
}
function phraseGridHtml() {
  const list = filteredPhrases();
  if (!list.length) return `<div class="empty" style="grid-column:1/-1"><b>No phrases match</b><p>Try clearing the search or choosing another category. This phrasebook holds ${phraseListForSource().length} ${esc(phraseSourceLabel())} phrases across ${PHRASE_CATS.length} categories.</p></div>`;
  return list.map(phraseCardHtml).join('');
}
function refreshPhraseGrid() {
  const grid = document.getElementById('phrase-grid');
  const count = document.getElementById('phrase-count');
  if (grid) grid.innerHTML = phraseGridHtml();
  if (count) count.textContent = `${filteredPhrases().length} of ${phraseListForSource().length} phrases`;
  refreshClearButton('phrase-clear', Boolean(UI.phraseQuery || UI.phraseCategory !== 'all'));
}
function pagePhrasebook(page) {
  const source = phraseSource();
  const sourceId = source.id;
  const sourceLabel = sourceId === 'english' ? 'British English' : source.name;
  const sourceLower = sourceId === 'english' ? 'British' : source.name;
  const sourcePhrases = phraseListForSource(sourceId);
  const compare = phraseCompareLang();
  const examples = sourcePhrases.reduce((n, p) => n + p.examples.length, 0);
  const equivalents = PHRASE_LIST.length * LANG_LIST.length;
  page.innerHTML = `
  ${pageHead({
    kicker: `Phrasebook · ${esc(sourceLabel)}`,
    title: 'Say it like you mean it.',
    sub: `${sourcePhrases.length} ${esc(sourceLower)} idioms and slang phrases, each with a plain-English meaning, register note, worked examples, synonyms and a natural equivalent in all ${LANG_LIST.length} course languages. Switch the phrasebook language to compare the same concept in another language.`,
    actions: `<button class="btn btn-primary" data-action="start-phrase-quiz">${icon('quiz')} Practise 8 phrases</button>
      <button class="btn btn-ghost" data-action="random-phrase">${icon('sparkle')} Surprise me</button>`,
  })}
  <div class="stats">
    <div class="stat"><div class="stat-label">Phrases</div><div class="stat-value">${sourcePhrases.length}</div><div class="stat-note">${esc(sourceLower)} idioms and slang</div></div>
    <div class="stat"><div class="stat-label">Categories</div><div class="stat-value">${PHRASE_CATS.length}</div><div class="stat-note">From approval to weather</div></div>
    <div class="stat"><div class="stat-label">Phrasebooks</div><div class="stat-value">${LANG_LIST.length}</div><div class="stat-note">One per course language</div></div>
    <div class="stat"><div class="stat-label">Equivalents</div><div class="stat-value">${equivalents}</div><div class="stat-note">${examples} worked examples</div></div>
  </div>
  <div class="phrase-toolbar-wrap">
    <div class="toolbar">
      <label class="filter-input">${icon('search')}<input type="search" id="phrase-search" placeholder="Search phrase, meaning, synonym or any language" value="${esc(UI.phraseQuery)}" autocomplete="off"></label>
      <select class="select phrase-source-select" id="phrase-source" aria-label="Choose the phrasebook language">
        ${LANG_LIST.map(x => `<option value="${x.id}" ${sourceId === x.id ? 'selected' : ''}>${esc(x.id === 'english' ? 'British English' : x.name)} phrasebook</option>`).join('')}
      </select>
      <select class="select" id="phrase-lang" aria-label="Choose the language for equivalents">
        ${LANG_LIST.map(x => `<option value="${x.id}" ${compare.id === x.id ? 'selected' : ''}>Compare in ${esc(x.name)}</option>`).join('')}
      </select>
      <button class="btn btn-ghost btn-sm" type="button" id="phrase-clear" data-action="phrase-clear" ${!(UI.phraseQuery || UI.phraseCategory !== 'all') ? 'hidden' : ''}>Clear</button>
      <span class="toolbar-count" id="phrase-count">${filteredPhrases().length} of ${sourcePhrases.length} phrases</span>
    </div>
    <div class="phrase-cats" role="group" aria-label="Filter phrases by category">
      <button class="phrase-cat ${UI.phraseCategory === 'all' ? 'active' : ''}" type="button" data-action="phrase-category" data-category="all">All <span>${sourcePhrases.length}</span></button>
      ${PHRASE_CATS.map(c => `<button class="phrase-cat ${UI.phraseCategory === c.id ? 'active' : ''}" type="button" data-action="phrase-category" data-category="${c.id}" title="${esc(c.blurb)}">${esc(c.label)} <span>${sourcePhrases.filter(p => p.category === c.id).length}</span></button>`).join('')}
    </div>
  </div>
  <div class="phrase-grid" id="phrase-grid">${phraseGridHtml()}</div>
  <div class="grid g3 mt24">
    <div class="card"><div class="practice-icon violet">${icon('info')}</div><h3 class="serif mt12" style="font-size:19px">Meaning before translation</h3><p class="small muted">Each entry explains what the phrase does and when it is used. The equivalent in another language is the natural thing a speaker would say — often not a literal translation.</p></div>
    <div class="card"><div class="practice-icon amber">${icon('star')}</div><h3 class="serif mt12" style="font-size:19px">Register is part of meaning</h3><p class="small muted">A warm phrase and a very informal phrase sit at different points on the register scale. The register pill tells you where a phrase belongs before you use it.</p></div>
    <div class="card"><div class="practice-icon teal">${icon('chat')}</div><h3 class="serif mt12" style="font-size:19px">Say it, then check</h3><p class="small muted">Open a phrase to hear it, read the example, and compare all ${LANG_LIST.length} equivalents. The quiz mixes meanings with language equivalents.</p></div>
  </div>
  <div class="notice info mt24">${icon('info')}<div><strong>Accuracy note.</strong> ${esc(sourceLower)} usage varies by region, age and social setting. The register notes describe the common case, not a rule. Slang dates quickly; use these phrases with care and listen to the people around you.</div></div>`;
}


function pageGrammar(page) {
  const l = activeLang();
  const g = l.grammar || {};
  const has = v => v && (!Array.isArray(v) || v.length);
  page.innerHTML = `
  ${pendingStudyHtml()}
  ${pageHead({
    kicker: `Grammar · ${esc(l.name)}`,
    title: 'The rules behind the phrases.',
    sub: `A plain-English map of ${esc(l.name)} grammar, written for a beginner with no prior knowledge. It is a reference — not a claim that grammar alone makes fluency.`,
    actions: `<button class="btn btn-secondary" data-action="start-quiz">${icon('quiz')} Mixed practice</button>`,
  })}
  <div class="grammar-grid">
    <div class="card grammar-card" style="grid-column:1/-1;background:linear-gradient(150deg,var(--paper),var(--violet-mist))">
      <div class="kicker">${icon('layers')} Word order first</div>
      <h3 style="font-size:24px;max-width:780px">${esc(g.order || 'Word order is explained in the lessons and practised in the builder.')}</h3>
      <p class="mt8">Read a sentence from the course with this rule in mind: ${audioBtn((SENT_MAP.get('s01').t[l.id] || ['', ''])[0], l.id)} ${targetInline(l.id, (SENT_MAP.get('s01').t[l.id] || ['', ''])[0], 'target')} <span class="roman">${esc((SENT_MAP.get('s01').t[l.id] || ['', ''])[1] || '')}</span> — ${esc(glossFor(SENT_MAP.get('s01'), l.id))}</p>
    </div>

    ${has(g.pronouns) ? `<div class="card grammar-card">
      <h3>Pronouns</h3><p>English meaning, target form, and the romanisation used in this studio.</p>
      <table class="mini-table"><thead><tr><th>English</th><th>${esc(l.name)}</th><th>Say it</th><th></th></tr></thead><tbody>
        ${g.pronouns.map(p => `<tr><td>${esc(p[0])}</td><td class="native" dir="${l.dir}" lang="${esc(l.tts)}">${esc(p[1])}</td><td class="roman">${esc(p[2] || '')}</td><td>${audioBtn(p[1], l.id)}</td></tr>`).join('')}
      </tbody></table>
    </div>` : ''}

    ${has(g.nouns) ? `<div class="card grammar-card"><h3>Nouns &amp; articles</h3><p>${esc(g.nouns)}</p></div>` : ''}
    ${has(g.verbs) ? `<div class="card grammar-card"><h3>Verbs &amp; time</h3><p>${esc(g.verbs)}</p></div>` : ''}
    ${has(g.questions) ? `<div class="card grammar-card"><h3>Questions</h3><p>${esc(g.questions)}</p></div>` : ''}
    ${has(g.negation) ? `<div class="card grammar-card"><h3>Negation</h3><p>${esc(g.negation)}</p></div>` : ''}
    ${has(g.adjectives) ? `<div class="card grammar-card"><h3>Adjectives &amp; agreement</h3><p>${esc(g.adjectives)}</p></div>` : ''}
    ${has(g.advanced) ? `<div class="card grammar-card"><h3>What comes later</h3><p>${esc(g.advanced)}</p></div>` : ''}

    ${has(g.qwords) ? `<div class="card grammar-card" style="grid-column:1/-1">
      <h3>Question words</h3><p>Tap any form to hear it. The question word often takes the place of the answer in ${esc(l.name)}.</p>
      <div class="qword-grid">
        ${g.qwords.map(q => `<button class="qword" type="button" data-action="speak" data-text="${esc(q[1])}" data-lang="${l.id}">
          <b dir="${l.dir}" lang="${esc(l.tts)}">${esc(q[1])}</b><span>${esc(q[0])} · ${esc(q[2] || '')}</span>
        </button>`).join('')}
      </div>
    </div>` : ''}
  </div>
  <div class="grid g2 mt24">
    <div class="card">
      <div class="kicker teal">About this language</div>
      <p class="small" style="line-height:1.7">${esc(l.note)}</p>
      <div class="row mt12"><span class="pill line">${esc(l.family)}</span><span class="pill line">${esc(l.writing)}</span><span class="pill line">${esc(l.region)}</span></div>
    </div>
    <div class="card">
      <div class="kicker amber">Use grammar honestly</div>
      <p class="small muted" style="line-height:1.7">Rules are a map, not the territory. This course keeps its examples inside a practical A1–A2 core and does not claim that reading a grammar card makes you fluent. Use the builder, listening and role-play to make the pattern automatic.</p>
      <button class="btn btn-soft btn-sm mt12" data-action="go" data-route="path">Find grammar lessons ${icon('arrow')}</button>
    </div>
  </div>`;
}

function pageConversations(page) {
  const l = activeLang();
  const done = COURSE.conversations.filter(c => conversationDone(l.id, c.id)).length;
  page.innerHTML = `
  ${pageHead({
    kicker: `Conversations · ${esc(l.name)}`,
    title: 'Eight situations worth rehearsing.',
    sub: `Each dialogue is built only from the course’s ${SENT_LIST.length} core sentences, so nothing appears that you have not met. Open one to hear it, read it, then take a role. Completion means you reached the end — not that your accent was graded.`,
    actions: `<button class="btn btn-secondary" data-action="start-listening">${icon('headphones')} Listening warm-up</button>`,
  })}
  <div class="spread mb16"><span class="pill line">${done} / ${COURSE.conversations.length} dialogues finished in ${esc(l.name)}</span><span class="tiny muted">Progress is saved per language</span></div>
  <div class="conv-grid">
    ${COURSE.conversations.map(c => {
      const complete = conversationDone(l.id, c.id);
      return `<div class="conv-card" role="button" tabindex="0" data-action="open-conversation" data-id="${c.id}" aria-label="Open dialogue: ${esc(c.title)}">
        <div class="conv-top">
          <span class="conv-icon">${icon('chat')}</span>
          <div style="flex:1"><div class="conv-title">${esc(c.title)}</div><div class="conv-place">${esc(c.place)} · ${esc(c.level)}</div></div>
          ${complete ? `<span class="pill teal">${icon('check')} Done</span>` : `<span class="pill line">${c.lines.length} lines</span>`}
        </div>
        <div class="conv-blurb">${esc(c.blurb)}</div>
        <div class="conv-goal"><b>Goal:</b> ${esc(c.goal)}</div>
        <div class="conv-actions">
          <span class="btn btn-soft btn-sm">Open dialogue ${icon('arrow')}</span>
          <span class="tiny muted" style="align-self:center">English + ${esc(l.name)} + romanisation</span>
        </div>
      </div>`;
    }).join('')}
  </div>
  <div class="notice info mt24">${icon('info')}<div><strong>Role-play without theatre:</strong> in a dialogue you can hide your own lines until you have tried them. The browser’s speech recognition, when available, compares the raw transcript only; it is not an accent or pronunciation score.</div></div>`;
}
