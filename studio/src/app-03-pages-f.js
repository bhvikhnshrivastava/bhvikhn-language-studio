/* ==========================================================================
   03f pages: simple-learning coursebook
   All reading content for the active language on one page. Practice stays in
   the existing session overlays; nothing here hides content behind tabs.
   ========================================================================== */

function cbSame(a, b) {
  return String(a == null ? '' : a).trim().toLowerCase() === String(b == null ? '' : b).trim().toLowerCase();
}

function cbTopLink() {
  return `<div class="cb-top-link"><button class="btn btn-ghost btn-sm" type="button" data-action="coursebook-jump" data-target="cb-contents">${icon('arrow')} Back to contents</button></div>`;
}

function cbSectionHead(id, num, kicker, title, sub = '', badge = '') {
  return `<div class="section-head cb-section-head">
    <div>
      <div class="kicker">${esc(kicker)}</div>
      <h2 class="section-title" id="${id}-title"><span class="cb-section-num" aria-hidden="true">${esc(num)}</span>${esc(title)}</h2>
      ${sub ? `<p class="section-sub">${sub}</p>` : ''}
    </div>
    ${badge ? `<span class="pill line cb-section-badge">${esc(badge)}</span>` : ''}
  </div>`;
}

function cbSection(id, num, kicker, title, sub, badge, body) {
  return `<section class="cb-section" id="${id}" aria-labelledby="${id}-title">
    ${cbSectionHead(id, num, kicker, title, sub, badge)}
    ${body}
    ${id === 'cb-start' ? '' : cbTopLink()}
  </section>`;
}

function coursebookStartHtml(l) {
  const script = l.script || { groups: [] };
  const groups = script.groups || [];
  const signs = groups.reduce((n, group) => n + (group[1] || []).length, 0);
  const s = langStats(l.id);
  const today = todayActions();
  const goal = Math.max(1, Number(state.settings.goal) || 20);
  const next = nextLesson(l.id);
  const status = voiceStatus(l.id);
  const nextAction = next
    ? `<button class="btn btn-primary" type="button" data-action="start-lesson" data-lesson="${next.lesson.id}">${icon('play')} ${s.lessonsDone ? 'Continue' : 'Start'} ${esc(l.name)}</button>`
    : `<button class="btn btn-primary" type="button" data-action="start-review">${icon('refresh')} Review what is due</button>`;
  const facts = [
    [groups.length, 'script charts'],
    [signs, 'signs and marks'],
    [WORD_LIST.length, 'core words'],
    [SENT_LIST.length, 'sentences'],
    [CONV_LIST.length, 'dialogues'],
    [PICTURE_WORDS.length, 'picture words'],
  ];
  const body = `
    <div class="cb-hero">
      <div class="cb-hero-top">
        <span class="glyph-tile lg" aria-hidden="true" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.glyph)}</span>
        <div class="cb-hero-copy">
          <div class="kicker">Active language</div>
          <h3>${esc(l.name)} <span lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.native)}</span></h3>
          <p>${esc(l.writing)} · ${esc(l.family)} · ${esc(l.region)}</p>
        </div>
        <span class="pill ${s.lessonsDone === s.lessonsTotal ? 'teal' : 'violet'}">${s.lessonsDone} / ${s.lessonsTotal} lessons</span>
      </div>
      <p class="cb-hero-note">${esc(l.note)}</p>
      <div class="cb-facts">
        ${facts.map(([value, label]) => `<div class="cb-fact"><b>${value}</b><span>${esc(label)}</span></div>`).join('')}
      </div>
      <div class="cb-start-actions">
        ${nextAction}
        <button class="btn btn-secondary" type="button" data-action="start-review">${icon('refresh')} Review due</button>
        <button class="btn btn-secondary" type="button" data-action="start-vocab" data-count="10">${icon('layers')} Practise 10 words</button>
        <span class="pill ${today >= goal ? 'teal' : 'line'}">${today} / ${goal} answers today</span>
        <span class="voice-status">${icon('volume')} ${esc(status.text)}</span>
      </div>
      <div class="cb-howto">
        <div><b>1 · Read</b><span>Everything is already open. Move down the page, or use Contents to jump.</span></div>
        <div><b>2 · Listen</b><span>Every chart cell, word, sentence, dialogue line and picture word has device audio.</span></div>
        <div><b>3 · Practise</b><span>Practice sessions count answers. Reading and scrolling never invent progress.</span></div>
      </div>
    </div>`;
  return cbSection('cb-start', '01', 'Start here', 'One page, the whole course',
    `This is the whole reading course for ${esc(l.name)}. Nothing important is hidden behind a tab or a second page.`, '', body);
}

function coursebookAlphabetHtml(l) {
  const script = l.script || { groups: [], rules: [], note: '', name: '', dir: l.dir, type: l.writing };
  const groups = script.groups || [];
  const signs = groups.reduce((n, group) => n + (group[1] || []).length, 0);
  const focus = l.focus || [];
  const pron = l.pron || [];
  const numbers = l.numbers || [];
  const rules = script.rules || [];
  const body = `
    <div class="card cb-script-card">
      <div class="script-header">
        <span class="glyph-tile" aria-hidden="true" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.glyph)}</span>
        <div>
          <h3>${esc(script.type || l.writing)}</h3>
          <p>${groups.length} charts · ${signs} items · ${esc(l.family)} family</p>
        </div>
      </div>
      ${scriptChartsHtml(l, script)}
    </div>

    ${l.id === 'chinese' ? chineseTonesHtml() : ''}

    ${focus.length ? `<div class="card">
      <div class="spread mb12">
        <h3 class="cb-subhead">Focus sounds</h3>
        <span class="pill line">${focus.length} sounds</span>
      </div>
      <div class="focus-list">
        ${focus.map(f => `<div class="focus-card">
          <button class="focus-glyph" type="button" data-action="speak" data-text="${esc(f.ex ? f.ex.w : f.g)}" data-lang="${l.id}" lang="${esc(l.tts)}" dir="${esc(l.dir)}" aria-label="Play example">${esc(f.g)}</button>
          <div class="focus-copy">
            <div class="sound">${esc(f.sound)}</div>
            ${f.ex ? `<div class="focus-example">${targetInline(l.id, f.ex.w, 'target')} <span class="roman">${esc(f.ex.r)}</span> <span class="muted">· ${esc(f.ex.en)}</span>${audioBtn(f.ex.w, l.id)}</div>` : ''}
            ${f.tip ? `<div class="tip">${esc(f.tip)}</div>` : ''}
          </div>
        </div>`).join('')}
      </div>
    </div>` : ''}

    ${pron.length ? `<div class="card">
      <h3 class="cb-subhead">Pronunciation notes</h3>
      <div class="rule-list">${pron.map(p => `<div class="rule"><b>${esc(p.title)}</b><p>${esc(p.text)}</p></div>`).join('')}</div>
    </div>` : ''}

    ${numbers.length ? `<div class="card">
      <div class="spread mb10">
        <h3 class="cb-subhead">Numbers 1–${Math.min(numbers.length, 20)}</h3>
        ${audioBtn(numbers.slice(0, 5).map(n => n[0]).join('، '), l.id)}
      </div>
      <div class="number-strip">
        ${numbers.slice(0, 20).map((n, i) => `<button class="number-cell" type="button" data-action="speak" data-text="${esc(n[0])}" data-lang="${l.id}" lang="${esc(l.tts)}" dir="${esc(l.dir)}">
          <b lang="${esc(l.tts)}">${esc(n[0])}</b><span lang="en" dir="ltr">${i + 1} · ${esc(n[1] || '')}</span>
        </button>`).join('')}
      </div>
    </div>` : ''}

    ${rules.length ? `<div class="card">
      <h3 class="cb-subhead">How the script works</h3>
      <div class="rule-list">${rules.map(r => `<div class="rule"><b>${esc(r.title)}</b><p>${esc(r.text)}</p></div>`).join('')}</div>
    </div>` : ''}

    ${l.variant ? `<div class="card accent">
      <div class="kicker amber">${esc(l.variant.title || 'Variants')}</div>
      <p class="small" style="line-height:1.7">${esc(l.variant.text)}</p>
    </div>` : ''}

    <div class="card cb-glance">
      <h3 class="cb-subhead">Script at a glance</h3>
      <div class="cb-glance-grid">
        <div><span>Direction</span><b>${script.dir === 'rtl' ? 'Right to left' : 'Left to right'}</b></div>
        <div><span>Writing system</span><b>${esc(l.writing)}</b></div>
        <div><span>Family</span><b>${esc(l.family)}</b></div>
        <div><span>Region</span><b>${esc(l.region)}</b></div>
        <div><span>Charts</span><b>${groups.length} groups</b></div>
        <div><span>Items</span><b>${signs} signs and marks</b></div>
      </div>
    </div>`;
  return cbSection('cb-sounds', '02', 'Alphabet & sounds', 'Every chart, on this page',
    'All chart groups run one after another. There are no alphabet tabs to click through.', `${groups.length} charts`, body);
}

function cbWordRow(l, w) {
  const entry = w.t[l.id] || ['', ''];
  const english = glossFor(w, l.id);
  const example = SENT_MAP.get(w.example);
  const exampleEntry = example ? (example.t[l.id] || ['', '']) : null;
  return `<article class="cb-word">
    <div class="cb-word-copy">
      <div class="cb-word-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</div>
      ${hasRoman() && entry[1] ? `<div class="cb-word-roman">${esc(entry[1])}</div>` : ''}
      ${!cbSame(entry[0], english) ? `<div class="cb-word-en">${esc(english)}</div>` : ''}
      ${exampleEntry ? `<div class="cb-word-example">
        <div class="cb-example-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(exampleEntry[0])}</div>
        ${hasRoman() && exampleEntry[1] ? `<div class="cb-example-roman">${esc(exampleEntry[1])}</div>` : ''}
        ${!cbSame(exampleEntry[0], glossFor(example, l.id)) ? `<div class="cb-example-en">${esc(glossFor(example, l.id))}</div>` : ''}
      </div>` : ''}
    </div>
    <div class="cb-row-audio">${audioBtn(entry[0], l.id)}</div>
  </article>`;
}

function coursebookWordsHtml(l) {
  const categories = [...new Set(WORD_LIST.map(w => w.category))];
  const body = categories.map(category => {
    const words = WORD_LIST.filter(w => w.category === category);
    return `<div class="cb-group">
      <div class="cb-group-head">
        <h3>${esc(category)}</h3>
        <span>${words.length} ${words.length === 1 ? 'word' : 'words'}</span>
      </div>
      ${words.map(w => cbWordRow(l, w)).join('')}
    </div>`;
  }).join('');
  return cbSection('cb-words', '03', 'Vocabulary', 'Core words, with examples',
    `All ${WORD_LIST.length} core words are grouped by topic. Every word shows the target form, reading, English meaning and its course example.`, `${WORD_LIST.length} words`, body);
}

function coursebookSentencesHtml(l) {
  const situations = [...new Set(SENT_LIST.map(s => s.situation))];
  const body = situations.map(situation => {
    const list = SENT_LIST.filter(s => s.situation === situation);
    return `<div class="cb-group">
      <div class="cb-group-head">
        <h3>${esc(situation)}</h3>
        <span>${list.length} ${list.length === 1 ? 'line' : 'lines'}</span>
      </div>
      ${list.map(s => {
        const entry = s.t[l.id] || ['', ''];
        const english = glossFor(s, l.id);
        return `<article class="cb-sentence">
          <div class="cb-sentence-copy">
            <div class="cb-sentence-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</div>
            ${hasRoman() && entry[1] ? `<div class="cb-sentence-roman">${esc(entry[1])}</div>` : ''}
            ${!cbSame(entry[0], english) ? `<div class="cb-sentence-en">${esc(english)}</div>` : ''}
          </div>
          <div class="cb-row-audio">${audioBtn(entry[0], l.id)}</div>
        </article>`;
      }).join('')}
    </div>`;
  }).join('');
  return cbSection('cb-sentences', '04', 'Sentences', 'Whole thoughts, in context',
    `All ${SENT_LIST.length} course sentences are grouped by everyday situation. Read the target line, then check the reading and English.`, `${SENT_LIST.length} sentences`, body);
}

function coursebookGrammarHtml(l) {
  const g = l.grammar || {};
  const has = value => value && (!Array.isArray(value) || value.length);
  const first = SENT_MAP.get('s01');
  const firstEntry = first ? (first.t[l.id] || ['', '']) : ['', ''];
  const blocks = [
    ['Nouns & articles', g.nouns],
    ['Verbs & time', g.verbs],
    ['Questions', g.questions],
    ['Negation', g.negation],
    ['Adjectives & agreement', g.adjectives],
    ['What comes later', g.advanced],
  ].filter(([, text]) => has(text));
  const body = `
    <div class="card grammar-card cb-grammar-order">
      <div class="kicker">${icon('layers')} Word order first</div>
      <h3>${esc(g.order || 'Word order is explained in the lessons and practised in the builder.')}</h3>
      ${first ? `<p class="mt8">A real course sentence to read with that rule in mind: ${audioBtn(firstEntry[0], l.id)} ${targetInline(l.id, firstEntry[0], 'target')} <span class="roman">${esc(firstEntry[1] || '')}</span> — ${esc(glossFor(first, l.id))}</p>` : ''}
    </div>

    ${has(g.pronouns) ? `<div class="card grammar-card">
      <h3>Pronouns</h3>
      <p>English meaning, target form and the romanisation used in this studio.</p>
      <div class="cb-table-wrap">
        <table class="mini-table"><thead><tr><th>English</th><th>${esc(l.name)}</th><th>Say it</th><th></th></tr></thead><tbody>
          ${g.pronouns.map(p => `<tr><td>${esc(p[0])}</td><td class="native" dir="${l.dir}" lang="${esc(l.tts)}">${esc(p[1])}</td><td class="roman">${esc(p[2] || '')}</td><td>${audioBtn(p[1], l.id)}</td></tr>`).join('')}
        </tbody></table>
      </div>
    </div>` : ''}

    ${blocks.map(([title, text]) => `<div class="card grammar-card"><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join('')}

    ${has(g.qwords) ? `<div class="card grammar-card">
      <h3>Question words</h3>
      <p>Tap any form to hear it. The question word often takes the place of the answer.</p>
      <div class="qword-grid">
        ${g.qwords.map(q => `<button class="qword" type="button" data-action="speak" data-text="${esc(q[1])}" data-lang="${l.id}">
          <b dir="${l.dir}" lang="${esc(l.tts)}">${esc(q[1])}</b><span>${esc(q[0])} · ${esc(q[2] || '')}</span>
        </button>`).join('')}
      </div>
    </div>` : ''}

    <div class="card">
      <div class="kicker teal">About this language</div>
      <p class="small" style="line-height:1.75">${esc(l.note)}</p>
      <div class="row mt12"><span class="pill line">${esc(l.family)}</span><span class="pill line">${esc(l.writing)}</span><span class="pill line">${esc(l.region)}</span></div>
    </div>`;
  return cbSection('cb-grammar', '05', 'Grammar', 'The rules behind the phrases',
    `A plain-English map of ${esc(l.name)} grammar. It is a reference, not a claim that grammar alone makes fluency.`, '', body);
}

function cbDialogueHtml(l, conversation) {
  const lines = conversation.lines.map((line, index) => {
    const sentence = SENT_MAP.get(line.sid);
    if (!sentence) return '';
    const entry = sentence.t[l.id] || ['', ''];
    const english = glossFor(sentence, l.id);
    return `<div class="cb-line ${index % 2 ? 'alt' : ''}">
      <span class="cb-speaker" aria-hidden="true">${esc(line.who)}</span>
      <div class="cb-line-copy">
        <div class="cb-line-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</div>
        ${hasRoman() && entry[1] ? `<div class="cb-line-roman">${esc(entry[1])}</div>` : ''}
        ${!cbSame(entry[0], english) ? `<div class="cb-line-en">${esc(english)}</div>` : ''}
      </div>
      <div class="cb-row-audio">${audioBtn(entry[0], l.id)}</div>
    </div>`;
  }).join('');
  return `<article class="cb-dialogue">
    <div class="cb-dialogue-head">
      <div>
        <h3>${esc(conversation.title)}</h3>
        <p>${esc(conversation.place)} · ${esc(conversation.level)}</p>
      </div>
      <button class="btn btn-secondary btn-sm" type="button" data-action="listen-dialogue" data-id="${conversation.id}">${icon('headphones')} Listen</button>
    </div>
    <p class="cb-dialogue-blurb">${esc(conversation.blurb)}</p>
    <div class="cb-dialogue-goal"><b>Goal:</b> ${esc(conversation.goal)}</div>
    <div class="cb-dialogue-lines">${lines}</div>
  </article>`;
}

function coursebookDialoguesHtml(l) {
  const body = CONV_LIST.map(conversation => cbDialogueHtml(l, conversation)).join('');
  return cbSection('cb-dialogues', '06', 'Dialogues', 'Every line, already open',
    `All ${CONV_LIST.length} course dialogues are shown in full. Read both sides, hear any line, or play the whole conversation.`, `${CONV_LIST.length} dialogues`, body);
}

function cbPhraseHtml(l, phrase) {
  const view = phraseView(phrase, l.id);
  const nativeEq = view.equivalents ? view.equivalents[l.id] : null;
  const englishEq = phrase.equivalents
    ? (phrase.equivalents[l.id === 'english-us' ? 'english-us' : 'english'] || phrase.equivalents.english)
    : null;
  const isEnglish = l.id === 'english' || l.id === 'english-us';
  const showEnglish = !isEnglish && englishEq && !cbSame(view.phrase, englishEq.text);
  const example = view.examples && view.examples[0];
  return `<article class="cb-phrase">
    <div class="cb-phrase-head">
      <span class="pill amber">${esc(view.register || 'Everyday')}</span>
      <div class="cb-row-audio">${audioBtn(view.phrase, l.id)}</div>
    </div>
    <div class="cb-phrase-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(view.phrase)}</div>
    ${hasRoman() && view.roman ? `<div class="cb-phrase-roman">${esc(view.roman)}</div>` : ''}
    ${showEnglish ? `<div class="cb-phrase-en">English: ${esc(englishEq.text)}</div>` : ''}
    <div class="cb-phrase-meaning">${esc(view.short || '')}</div>
    ${!isEnglish && nativeEq && nativeEq.note ? `<div class="cb-phrase-note">${esc(nativeEq.note)}</div>` : ''}
    ${example ? `<div class="cb-phrase-example">
      <span class="cb-phrase-example-text" dir="${l.dir}" lang="${esc(l.tts)}">${esc(example.text)}</span>
      ${example.context ? `<span class="cb-phrase-example-en">${esc(example.context)}</span>` : ''}
    </div>` : ''}
  </article>`;
}

function coursebookPhrasesHtml(l) {
  const body = PHRASE_CATS.map(category => {
    const list = PHRASE_LIST.filter(p => p.category === category.id);
    if (!list.length) return '';
    return `<div class="cb-group">
      <div class="cb-group-head">
        <h3>${esc(category.label)}</h3>
        <span>${list.length} ${list.length === 1 ? 'phrase' : 'phrases'}</span>
      </div>
      <p class="cb-group-blurb">${esc(category.blurb)}</p>
      ${list.map(phrase => cbPhraseHtml(l, phrase)).join('')}
    </div>`;
  }).join('');
  return cbSection('cb-phrases', '07', 'Phrases', 'The natural phrase, then the English',
    `All ${PHRASE_LIST.length} phrasebook concepts in ${esc(l.name)} and English. This is the active-language phrasebook, not a 23-language comparison table.`, `${PHRASE_LIST.length} phrases`, body);
}

function cbPictureWordHtml(l, item) {
  const entry = pictureWordEntry(item, l.id);
  const english = item.en || '';
  return `<div class="cb-pic">
    <span class="cb-pic-emoji" aria-hidden="true">${item.emoji || '⭐'}</span>
    <div class="cb-pic-copy">
      <div class="cb-pic-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</div>
      ${hasRoman() && entry[1] ? `<div class="cb-pic-roman">${esc(entry[1])}</div>` : ''}
      ${!cbSame(entry[0], english) ? `<div class="cb-pic-en">${esc(english)}</div>` : ''}
    </div>
    ${audioBtn(entry[0], l.id)}
  </div>`;
}

function coursebookPicturesHtml(l) {
  const body = PICTURE_TOPICS.map(topic => {
    const words = topic.words.map(id => PICTURE_MAP.get(id)).filter(Boolean);
    if (!words.length) return '';
    return `<article class="cb-picture-topic">
      <div class="cb-picture-head">
        <span class="cb-picture-icon" aria-hidden="true">${topic.icon || '⭐'}</span>
        <div>
          <h3 dir="${l.dir}" lang="${esc(l.tts)}">${esc(pictureTopicLabel(topic.id, l.id))}</h3>
          <p>${esc(topic.labels && topic.labels.english ? topic.labels.english : topic.id)} · ${esc(pictureDomainLabel(topic.domain, l.id))}</p>
        </div>
        <span class="pill line">${words.length} words</span>
      </div>
      <p class="cb-picture-desc">${esc(topic.description)}</p>
      <div class="cb-pic-grid">${words.map(item => cbPictureWordHtml(l, item)).join('')}</div>
    </article>`;
  }).join('');
  return cbSection('cb-pictures', '08', 'Picture words', 'A first dictionary, in full',
    `All ${PICTURE_WORDS.length} picture words across ${PICTURE_TOPICS.length} topics. Each card shows the emoji cue, target word, reading and English.`, `${PICTURE_WORDS.length} words`, body);
}

function coursebookJump(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const heading = target.querySelector('h2');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
}

function pageCoursebook(page) {
  const l = activeLang();
  const script = l.script || { groups: [] };
  const charts = (script.groups || []).length;
  const contents = [
    ['cb-start', 'Start'],
    ['cb-sounds', 'Sounds'],
    ['cb-words', 'Words'],
    ['cb-sentences', 'Sentences'],
    ['cb-grammar', 'Grammar'],
    ['cb-dialogues', 'Dialogues'],
    ['cb-phrases', 'Phrases'],
    ['cb-pictures', 'Pictures'],
  ];
  page.innerHTML = `
  <div class="coursebook">
    <div class="page-head cb-page-head">
      <div>
        <div class="kicker">Simple learning · ${esc(l.name)}</div>
        <h1 class="page-title">${esc(l.name)}, from first sound to first conversation.</h1>
        <p class="page-sub">Every script chart, core word, sentence, grammar note, dialogue, phrase and picture word is already open below. Read straight down, use Contents to jump, and tap any audio button. No alphabet tabs, no page-under-page.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" type="button" data-action="start-vocab" data-count="10">${icon('layers')} Practise 10 words</button>
        <button class="btn btn-secondary" type="button" data-action="set-mode" data-mode="advanced">${icon('dashboard')} Advanced studio</button>
      </div>
    </div>

    <nav class="cb-contents" id="cb-contents" aria-label="Coursebook contents">
      <span class="cb-contents-label">Contents</span>
      <div class="cb-contents-links">
        ${contents.map(([id, label], index) => `<button type="button" data-action="coursebook-jump" data-target="${id}"><span>${pad2(index + 1)}</span>${esc(label)}</button>`).join('')}
      </div>
    </nav>

    ${coursebookStartHtml(l)}
    ${coursebookAlphabetHtml(l)}
    ${coursebookWordsHtml(l)}
    ${coursebookSentencesHtml(l)}
    ${coursebookGrammarHtml(l)}
    ${coursebookDialoguesHtml(l)}
    ${coursebookPhrasesHtml(l)}
    ${coursebookPicturesHtml(l)}
  </div>`;
}
