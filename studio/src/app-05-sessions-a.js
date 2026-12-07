/* ==========================================================================
   05a sessions: starters, question builders, flashcards, MC, reading
   ========================================================================== */

let session = null;
let activeRecognition = null;

function resetSession() {
  if (activeRecognition) {
    try { activeRecognition.abort(); } catch (err) { /* ignore */ }
    activeRecognition = null;
  }
  session = null;
}

function openSession(config) {
  closeOverlay();
  session = Object.assign({
    lang: state.lang, index: 0, attempts: 0, correct: 0, skipped: 0,
    results: [], startedAt: Date.now(), finished: false, saveResult: false,
    flashRevealed: false, answered: false, chosen: null, builder: null,
    speech: null, spokenFor: -1, role: null, revealLine: false,
    touched: new Set(),
  }, config);
  if (session.engine === 'builder') setupBuilder();
  overlayRoot().innerHTML = `<div class="overlay"><div class="overlay-panel session-panel" id="session-panel" role="dialog" aria-modal="true"></div></div>`;
  document.body.style.overflow = 'hidden';
  renderSession();
}

function sessionHeaderHtml() {
  const len = session.items.length || 1;
  const shown = Math.min(session.index + 1, len);
  const percent = session.index >= len ? 100 : Math.round(session.index / len * 100);
  return `<div class="overlay-head">
    <div class="overlay-head-copy">
      <div class="kicker">${esc(session.label || 'Practice')} · ${esc((LANG_MAP.get(session.lang) || activeLang()).name)}</div>
      <h2>${esc(session.title || 'Practice')}</h2>
      <p>${session.index >= len ? 'Session summary' : `Item ${shown} of ${len}`} · progress saved on this device</p>
      <div class="session-progress"><span style="width:${percent}%"></span></div>
    </div>
    <button class="icon-btn" type="button" data-action="close-session" aria-label="Close session">${icon('close')}</button>
  </div>`;
}

function renderSession() {
  if (!session) return;
  const panel = document.getElementById('session-panel');
  if (!panel) return;
  if (session.index >= session.items.length) {
    ensureSessionFinished();
    panel.innerHTML = sessionHeaderHtml() + sessionSummaryHtml();
    return;
  }
  panel.innerHTML = sessionHeaderHtml() + sessionBodyHtml() + sessionActionsHtml();
  maybeAutoPlay();
}

function maybeAutoPlay() {
  if (!session || state.settings.autoPlay === false) return;
  if (session.index >= session.items.length) return;
  if (session.spokenFor === session.index) return;
  const item = session.items[session.index];
  if (!item || !item.audio) return;
  const audible = item.hiddenPrompt
    || ['listening', 'sound', 'wordListen'].includes(session.kind)
    || (session.kind === 'quiz' && item.mode === 'listen')
    || (session.engine === 'dialogue' && session.role);
  if (!audible) return;
  session.spokenFor = session.index;
  setTimeout(() => {
    if (session) speak(item.audio.text, item.audio.lang || session.lang);
  }, 160);
}

function sessionBodyHtml() {
  if (session.engine === 'vocab') return vocabBodyHtml();
  if (session.engine === 'reader') return readerBodyHtml();
  if (session.engine === 'mc') return mcBodyHtml();
  if (session.engine === 'builder') return builderBodyHtml();
  if (session.engine === 'speaking') return speakingBodyHtml();
  if (session.engine === 'dialogue') return dialogueBodyHtml();
  return `<div class="session-body"><div class="empty-inline">Unknown session.</div></div>`;
}
function sessionActionsHtml() {
  if (session.engine === 'vocab') return vocabActionsHtml();
  if (session.engine === 'reader') return `<div class="session-actions"><button class="btn btn-primary" data-action="session-next">${session.index === session.items.length - 1 ? 'Finish reading' : 'Next line'} ${icon('arrow')}</button><button class="btn btn-ghost" data-action="close-session">Close</button></div>`;
  if (session.engine === 'mc') return `<div class="session-actions"><span class="tiny muted">${session.answered ? 'Answer recorded.' : 'Choose one answer to continue.'}</span>${session.answered ? `<button class="btn btn-primary" data-action="session-next">${session.index === session.items.length - 1 ? 'See summary' : 'Next question'} ${icon('arrow')}</button>` : ''}</div>`;
  if (session.engine === 'builder') return builderActionsHtml();
  if (session.engine === 'speaking') return speakingActionsHtml();
  if (session.engine === 'dialogue') return dialogueActionsHtml();
  return '';
}

/* ---------- question factories ---------- */
function choiceSet(correctText, pool, render) {
  const unique = [...new Set(pool.map(x => String(x == null ? '' : x).trim()).filter(Boolean))];
  const others = unique.filter(x => x !== correctText);
  const picked = sample(others, 3);
  const arr = shuffle([correctText, ...picked]);
  return {
    choices: arr.map(x => ({ html: render(x), plain: x })),
    correctIndex: arr.indexOf(correctText),
  };
}

function nativeLine(langId, text, cls = '') {
  const l = LANG_MAP.get(langId);
  return `<div class="${cls} ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(text)}</div>`;
}

function wordQuestion(word, mode, skill = 'quiz') {
  const l = activeLang();
  const entry = word.t[l.id];
  if (mode === 'target') {
    const c = choiceSet(entry[0], WORD_LIST.map(w => w.t[l.id][0]), x => `<span class="nature" dir="${l.dir}" lang="${esc(l.tts)}">${esc(x)}</span>`);
    return {
      wordId: word.id, mode, skill, audio: { text: entry[0], lang: l.id },
      instruct: `How do you say “${word.en}” in ${l.name}?`,
      promptHtml: `<div class="session-english" style="font-size:17px">${esc(word.en)}</div>`,
      hiddenPrompt: false,
      choices: c.choices, correctIndex: c.correctIndex,
      answerHtml: `${nativeLine(l.id, entry[0], 'session-target')}${hasRoman() ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}<div class="session-english">${esc(word.en)}</div>`,
      explain: `${esc(entry[0])} · ${esc(entry[1] || '')} — ${esc(word.en)}`,
    };
  }
  const c = choiceSet(word.en, WORD_LIST.map(w => w.en), x => esc(x));
  return {
    wordId: word.id, mode, skill, audio: { text: entry[0], lang: l.id },
    instruct: 'Choose the English meaning.',
    promptHtml: `${nativeLine(l.id, entry[0], 'session-target')}${hasRoman() ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}<div class="row" style="justify-content:center">${audioBtn(entry[0], l.id)}</div>`,
    hiddenPrompt: false,
    choices: c.choices, correctIndex: c.correctIndex,
    answerHtml: `<div class="session-english" style="font-size:22px;color:var(--ink)">${esc(word.en)}</div><div class="tiny muted">${esc(word.category)}</div>`,
    explain: `${esc(entry[0])} · ${esc(entry[1] || '')} — ${esc(word.en)}`,
  };
}

function wordListenQuestion(word, skill = 'listening') {
  const l = activeLang();
  const entry = word.t[l.id];
  const c = choiceSet(word.en, WORD_LIST.map(w => w.en), x => esc(x));
  return {
    wordId: word.id, mode: 'listen', skill, audio: { text: entry[0], lang: l.id },
    instruct: 'Listen, then choose the English meaning.',
    promptHtml: `${nativeLine(l.id, entry[0], 'session-target')}${hasRoman() ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}`,
    hiddenPrompt: true,
    choices: c.choices, correctIndex: c.correctIndex,
    answerHtml: `${nativeLine(l.id, entry[0], 'session-target')}${hasRoman() ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}<div class="session-english">${esc(word.en)}</div>`,
    explain: `${esc(entry[0])} · ${esc(entry[1] || '')} — ${esc(word.en)}`,
  };
}

function sentenceQuestion(sentence, mode, skill = 'quiz') {
  const l = activeLang();
  const entry = sentence.t[l.id];
  const c = choiceSet(sentence.en, SENT_LIST.map(s => s.en), x => esc(x));
  const prompt = `<div class="session-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}" style="font-size:clamp(26px,4.8vw,40px);line-height:1.5">${esc(entry[0])}</div>${hasRoman() ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}<div class="row" style="justify-content:center">${audioBtn(entry[0], l.id)}</div>`;
  return {
    sentenceId: sentence.id, mode, skill, audio: { text: entry[0], lang: l.id },
    instruct: mode === 'listen' ? 'Listen, then choose the meaning.' : 'Choose the English meaning.',
    promptHtml: prompt, hiddenPrompt: mode === 'listen',
    choices: c.choices, correctIndex: c.correctIndex,
    answerHtml: `<div class="session-english" style="font-size:17px;color:var(--ink);max-width:520px">${esc(sentence.en)}</div><div class="tiny muted">${esc(sentence.situation)}</div>`,
    explain: `${esc(sentence.en)}`,
  };
}

function soundQuestions(count = 8) {
  const l = activeLang();
  const focus = l.focus && l.focus.length ? l.focus : [];
  if (!focus.length) return [];
  const picked = sample(focus, Math.min(count, focus.length));
  return picked.map(f => {
    const others = focus.filter(x => x.g !== f.g);
    const c = choiceSet(f.g, [f.g, ...sample(others, 3).map(x => x.g)], x => `<span class="nature" dir="${l.dir}" lang="${esc(l.tts)}">${esc(x)}</span>`);
    const ex = f.ex || { w: f.g, r: '', en: '' };
    return {
      mode: 'sound', skill: 'listening', focus: f,
      audio: { text: ex.w, lang: l.id },
      instruct: 'Listen to the word. Which sound does it contain?',
      promptHtml: `<div class="session-target">${esc(f.g)}</div>`,
      hiddenPrompt: true,
      choices: c.choices, correctIndex: c.correctIndex,
      answerHtml: `<div class="session-target">${esc(f.g)}</div><div class="session-roman">${esc(ex.r || '')}</div><div class="session-english">${esc(ex.en || '')}</div><div class="session-sub" style="max-width:520px">${esc(f.sound || '')}${f.tip ? ' — ' + esc(f.tip) : ''}</div>`,
      explain: `${esc(f.g)} — ${esc(ex.w)} (${esc(ex.r || '')}) · ${esc(ex.en || '')}`,
    };
  });
}

function mixedQuizQuestions(count = 10) {
  const l = activeLang();
  const words = shuffle(WORD_LIST);
  const sents = shuffle(SENT_LIST);
  const out = [];
  const wordsTargets = [
    w => wordQuestion(w, 'meaning', 'quiz'),
    w => wordQuestion(w, 'target', 'quiz'),
    w => wordListenQuestion(w, 'listening'),
  ];
  const sentenceTargets = [
    s => sentenceQuestion(s, 'meaning', 'quiz'),
    s => sentenceQuestion(s, 'listen', 'listening'),
  ];
  for (let i = 0; i < count; i++) {
    if (i % 3 === 2) {
      const s = sents[i % sents.length];
      out.push(sentenceTargets[i % sentenceTargets.length](s));
    } else {
      const w = words[i % words.length];
      out.push(wordsTargets[i % wordsTargets.length](w));
    }
  }
  return out;
}

function phraseQuestions(count = 8, sourceId = UI.phraseSource) {
  const source = LANG_MAP.get(sourceId) || LANG_MAP.get('english');
  const sourceLabel = sourceId === 'english' ? 'British English' : source.name;
  const sourceViews = phraseListForSource(sourceId);
  const courseLang = activeLang();
  const compareId = (sourceId === 'english' || sourceId === 'english-us')
    ? ((courseLang.id === 'english' || courseLang.id === 'english-us')
      ? (LANG_MAP.has('hindi') ? 'hindi' : 'spanish')
      : courseLang.id)
    : 'english';
  const compareLang = LANG_MAP.get(compareId) || LANG_MAP.get('english');
  const picked = sample(sourceViews, Math.min(count, sourceViews.length));
  return picked.map((p, i) => {
    const useEquivalent = i % 2 === 1 && sourceViews.length > 3;
    if (useEquivalent) {
      const eq = p.equivalents && p.equivalents[compareId];
      if (eq && eq.text) {
        const c = choiceSet(p.phrase, sourceViews.map(x => x.phrase), x => `<span class="nature" dir="${source.dir}" lang="${esc(source.tts)}">${esc(x)}</span>`);
        return {
          phraseId: p.id, mode: 'equivalent', skill: 'quiz',
          audio: { text: eq.text, lang: compareId },
          instruct: `Which ${sourceLabel} phrase means “${eq.text}”?`,
          promptHtml: `<div class="session-target ${compareLang.dir === 'rtl' ? 'rtl' : ''}" dir="${compareLang.dir}" lang="${esc(compareLang.tts)}" style="font-size:clamp(26px,4.8vw,42px)">${esc(eq.text)}</div>${eq.roman ? `<div class="session-roman">${esc(eq.roman)}</div>` : ''}<div class="row" style="justify-content:center">${audioBtn(eq.text, compareId)}<span class="tiny muted">${esc(compareLang.name)}</span></div>`,
          hiddenPrompt: false,
          choices: c.choices, correctIndex: c.correctIndex,
          answerHtml: `<div class="session-english" style="font-size:24px;color:var(--ink);font-family:var(--serif)" dir="${source.dir}" lang="${esc(source.tts)}">${esc(p.phrase)}</div>${p.roman ? `<div class="session-roman">${esc(p.roman)}</div>` : ''}<div class="session-english" style="font-size:15px">${esc(p.short)}</div><div class="tiny muted">${esc(p.register)} · ${esc(phraseCategoryLabel(p.category))}</div>`,
          explain: `${p.phrase} — ${p.short}. ${p.meaning}`,
        };
      }
    }
    const c = choiceSet(p.short, sourceViews.map(x => x.short), esc);
    return {
      phraseId: p.id, mode: 'meaning', skill: 'quiz',
      audio: { text: p.phrase, lang: source.id },
      instruct: `What does this ${sourceLabel} phrase mean?`,
      promptHtml: `<div class="session-target" dir="${source.dir}" lang="${esc(source.tts)}" style="font-family:var(--serif);font-size:clamp(30px,5vw,48px)">${esc(p.phrase)}</div>${p.roman ? `<div class="session-roman">${esc(p.roman)}</div>` : ''}<div class="row" style="justify-content:center">${audioBtn(p.phrase, source.id)}<span class="tiny muted">${esc(source.name)}</span></div><div class="tiny muted">${esc(p.register)}</div>`,
      hiddenPrompt: false,
      choices: c.choices, correctIndex: c.correctIndex,
      answerHtml: `<div class="session-english" style="font-size:24px;color:var(--ink);font-family:var(--serif)" dir="${source.dir}" lang="${esc(source.tts)}">${esc(p.phrase)}</div><div class="session-english" style="font-size:15px">${esc(p.short)}</div><div class="tiny muted" style="max-width:520px">${esc(p.meaning)}</div>`,
      explain: `${p.phrase} — ${p.short}`,
    };
  });
}

/* ---------- starters ---------- */
function startLessonById(id) {
  const entry = LESSON_MAP.get(id);
  if (!entry) return;
  const les = entry.lesson;
  UI.pendingLesson = null;
  if (les.type === 'study') {
    if (les.route === 'conversations' && les.conversationId) {
      UI.pendingLesson = { id: les.id, lang: state.lang };
      routePage('conversations');
      openConversation(les.conversationId);
      return;
    }
    const route = les.route === 'grammar' ? 'grammar' : 'alphabet';
    UI.pendingLesson = { id: les.id, lang: state.lang };
    go(route);
    toast(`Study “${les.title}”, then mark it complete.`, 3600);
    return;
  }
  startLessonSession(entry);
}

function startLessonSession(entry) {
  const les = entry.lesson;
  const title = les.title;
  const label = lessonTypeLabel(les);
  const base = { lessonId: les.id, title, label, saveResult: false };
  if (les.drill === 'vocab') return startVocabSession((les.words || []).map(id => WORD_MAP.get(id)).filter(Boolean), base);
  if (les.drill === 'reader') return startReaderSession(les.sentences || [], base);
  if (les.drill === 'builder') {
    const ids = builderIds(les.sentences || [], (les.sentences || []).length);
    return startBuilderSession(ids, base);
  }
  if (les.drill === 'sentenceQuiz') return startMcstartsWith(sentenceQuestionsFrom(les.sentences || [], les.count || 6, 'meaning'), { ...base, kind: 'sentenceQuiz', saveResult: true });
  if (les.drill === 'listening') return startMcstartsWith(sentenceQuestionsFrom(les.sentences || [], les.count || 6, 'listen'), { ...base, kind: 'listening', saveResult: true });
  if (les.drill === 'speaking') return startSpeakingSession(les.sentences || [], base);
  if (les.drill === 'quiz') return startMcstartsWith(mixedQuizQuestions(les.count || 10), { ...base, kind: 'quiz', saveResult: true });
  if (les.drill === 'sound') return startMcstartsWith(soundQuestions(les.count || 8), { ...base, kind: 'sound', saveResult: true });
  if (les.drill === 'review') return startReviewSession(les.count || 12, { ...base, title: 'Review what is due' });
  startVocabSession(sample(WORD_LIST, 8));
}

function sentenceQuestionsFrom(ids, count, mode, skill = mode === 'listen' ? 'listening' : 'quiz') {
  const list = shuffle(ids.map(id => SENT_MAP.get(id)).filter(Boolean));
  return list.slice(0, count).map(s => sentenceQuestion(s, mode, skill));
}

function builderIds(ids, count = 5) {
  const l = activeLang();
  let picked = ids.filter(id => {
    const s = SENT_MAP.get(id);
    return s && (s.tokens[l.id] || []).length >= 2;
  });
  const targetN = Math.max(count || 4, Math.min(6, ids.length || 4));
  if (picked.length < targetN) {
    const pool = SENT_LIST.filter(s => !picked.includes(s.id) && (s.tokens[l.id] || []).length >= 3).map(s => s.id);
    picked = picked.concat(sample(pool, targetN - picked.length));
  }
  return [...new Set(picked)].slice(0, targetN);
}

function startVocabSession(words, opts = {}) {
  if (!words.length) { toast('No words available for this session.'); return; }
  openSession({
    engine: 'vocab', kind: 'vocab', label: opts.label || 'Vocabulary',
    title: opts.title || 'Word practice', lessonId: opts.lessonId || null,
    items: words.map(word => ({ word })), saveResult: false,
  });
}
function startReviewSession(count = 12, opts = {}) {
  const l = activeLang();
  const due = dueWords(l.id).map(x => x.word);
  const seen = WORD_LIST.filter(w => {
    const st = wordState(l.id, w.id);
    return st && st.seen && !due.includes(w);
  }).sort((a, b) => (wordState(l.id, a.id).due || 0) - (wordState(l.id, b.id).due || 0));
  const unseen = WORD_LIST.filter(w => !wordState(l.id, w.id) || !wordState(l.id, w.id).seen);
  let words = due.slice(0, count);
  let extra = 0;
  if (words.length < count) { const add = seen.slice(0, count - words.length); words = words.concat(add); extra += add.length; }
  if (words.length < count) { const add = unseen.slice(0, count - words.length); words = words.concat(add); extra += add.length; }
  if (!words.length) { toast('No words are available yet.'); return; }
  const label = opts.label || 'Spaced review';
  const dueCount = due.length;
  openSession({
    engine: 'vocab', kind: 'review', label,
    title: opts.title || 'Review queue', lessonId: opts.lessonId || null,
    items: words.map(word => ({ word })),
    subtitle: dueCount ? `${Math.min(dueCount, count)} due · ${extra} extra` : `No words due — ${extra} preview cards`,
    extra, saveResult: false,
  });
}
function startReaderSession(ids, opts = {}) {
  const sentences = ids.map(id => SENT_MAP.get(id)).filter(Boolean);
  if (!sentences.length) { toast('No lines available.'); return; }
  openSession({
    engine: 'reader', kind: 'reader', label: opts.label || 'Reading',
    title: opts.title || 'Guided reading', lessonId: opts.lessonId || null,
    items: sentences.map(s => ({ sentence: s })), saveResult: false,
  });
}
function startBuilderSession(ids, opts = {}) {
  const l = activeLang();
  const sentences = ids.map(id => SENT_MAP.get(id)).filter(s => s && (s.tokens[l.id] || []).length >= 2);
  if (!sentences.length) { toast('Not enough tokenised lines for the builder in this language.'); return; }
  openSession({
    engine: 'builder', kind: 'builder', label: opts.label || 'Build',
    title: opts.title || 'Sentence builder', lessonId: opts.lessonId || null,
    items: sentences.map(s => ({ sentence: s })), saveResult: false,
  });
}
function startSpeakingSession(ids, opts = {}) {
  const sentences = ids.map(id => SENT_MAP.get(id)).filter(Boolean);
  if (!sentences.length) { toast('No lines available.'); return; }
  openSession({
    engine: 'speaking', kind: 'speaking', label: opts.label || 'Speaking',
    title: opts.title || 'Say it aloud', lessonId: opts.lessonId || null,
    items: sentences.map(s => ({ sentence: s })), saveResult: false,
  });
}
function startMcstartsWith(questions, opts = {}) {
  if (!questions.length) { toast('This practice has no questions for the chosen language.'); return; }
  openSession({
    engine: 'mc', kind: opts.kind || 'quiz', label: opts.label || 'Quiz',
    title: opts.title || 'Quiz', lessonId: opts.lessonId || null,
    items: questions, saveResult: opts.saveResult !== false,
  });
}
function startDialogueSession(id) {
  const l = activeLang();
  const c = CONV_MAP.get(id);
  if (!c) return;
  let lessonId = null;
  if (UI.pendingLesson && UI.pendingLesson.lang === l.id) {
    const entry = LESSON_MAP.get(UI.pendingLesson.id);
    if (entry && entry.lesson.conversationId === id) lessonId = entry.lesson.id;
  }
  openSession({
    engine: 'dialogue', kind: 'dialogue', label: 'Role-play',
    title: c.title, lessonId, conversationId: id,
    items: c.lines.map(line => ({ line, sentence: SENT_MAP.get(line.sid) })),
    saveResult: false,
  });
}

function startVocabPractice(count = 10) { startVocabSession(sample(WORD_LIST, count), { title: `${count} words`, label: 'Vocabulary practice' }); }
function startReaderPractice(count = 8) { startReaderSession(sample(SENT_LIST, count).map(s => s.id), { title: 'Guided reading', label: 'Reading practice' }); }
function startBuilderPractice(count = 5) { startBuilderSession(builderIds(sample(SENT_LIST, 12).map(s => s.id), count), { title: 'Sentence builder', label: 'Builder' }); }
function startSentenceQuizPractice(count = 8) { startMcstartsWith(sentenceQuestionsFrom(sample(SENT_LIST, 20).map(s => s.id), count, 'meaning'), { kind: 'sentenceQuiz', title: 'Sentence meanings', label: 'Meaning check', saveResult: true }); }
function startListeningPractice(count = 8) { startMcstartsWith(sentenceQuestionsFrom(sample(SENT_LIST, 20).map(s => s.id), count, 'listen'), { kind: 'listening', title: 'Listening practice', label: 'Listening', saveResult: true }); }
function startWordListenPractice(count = 10) { startMcstartsWith(sample(WORD_LIST, count).map(w => wordListenQuestion(w)), { kind: 'wordListen', title: 'Word ear', label: 'Listening', saveResult: true }); }
function startSoundPractice(count = 8) { startMcstartsWith(soundQuestions(count), { kind: 'sound', title: 'Focus sounds', label: 'Sound check', saveResult: true }); }
function startQuizPractice(count = 10) { startMcstartsWith(mixedQuizQuestions(count), { kind: 'quiz', title: 'Mixed quiz', label: 'Quiz', saveResult: true }); }
function startWordQuizPractice(count = 10) {
  const words = sample(WORD_LIST, count);
  const qs = words.map((w, i) => i % 2 === 0 ? wordQuestion(w, 'meaning', 'quiz') : wordQuestion(w, 'target', 'quiz'));
  startMcstartsWith(qs, { kind: 'quiz', title: 'Vocabulary check', label: 'Quiz', saveResult: true });
}
function startPhraseQuizPractice(count = 8, sourceId = UI.phraseSource) {
  const source = LANG_MAP.get(sourceId) || LANG_MAP.get('english');
  const title = `${sourceId === 'english' ? 'British English' : source.name} phrasebook`;
  startMcstartsWith(phraseQuestions(count, sourceId), { kind: 'phraseQuiz', title, label: 'Phrase check', saveResult: true });
}
function startSpeakingPractice(count = 6) { startSpeakingSession(sample(SENT_LIST, count).map(s => s.id), { title: 'Guided read-aloud', label: 'Speaking' }); }
function startSpeakOne(id) { startSpeakingSession([id], { title: 'Say one line', label: 'Speaking' }); }
function startReaderOne(id) { startReaderSession([id], { title: 'Reading card', label: 'Reading' }); }
function startBuildOne(id) { startBuilderSession(builderIds([id], 1), { title: 'Build one line', label: 'Builder' }); }
function startWordOne(id) { const w = WORD_MAP.get(id); if (w) startVocabSession([w], { title: w.en, label: 'Word practice' }); }

/* ---------- flashcard UI ---------- */
function vocabBodyHtml() {
  const item = session.items[session.index];
  const l = LANG_MAP.get(session.lang);
  const w = item.word;
  const entry = w.t[l.id];
  const st = wordState(l.id, w.id);
  const ex = SENT_MAP.get(w.example);
  return `<div class="session-body">
    <div class="session-kicker">${statusPill(st)} ${session.kind === 'review' ? 'Spaced review' : 'Vocabulary'}</div>
    <div class="session-center" style="align-items:flex-start;text-align:left;justify-content:flex-start;flex:0 0 auto;padding-top:4px">
      <div class="session-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}" style="text-align:${l.dir === 'rtl' ? 'right' : 'left'}">${esc(entry[0])}</div>
      ${hasRoman() ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}
      <div class="row">${audioBtn(entry[0], l.id)}<span class="tiny muted">Device TTS · ${esc(l.tts)}</span><span class="pill line">${esc(w.category)}</span></div>
      ${session.flashRevealed ? `
        <div class="divider" style="width:100%;margin:14px 0 10px"></div>
        <div class="session-english" style="font-size:24px;color:var(--ink)">${esc(glossFor(w, l.id))}</div>
        ${ex ? `<div class="example-box" style="width:100%;margin-top:12px"><div class="native ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(ex.t[l.id][0])}</div>${hasRoman() ? `<div class="roman">${esc(ex.t[l.id][1])}</div>` : ''}<div class="en">${esc(glossFor(ex, l.id))}</div></div>` : ''}
        <div class="builder-note" style="width:100%;margin-top:12px">${icon('info')}<div>Grade your own recall. This decides the next review date — be honest rather than optimistic.</div></div>` : `
        <div class="builder-note" style="width:100%;margin-top:14px">${icon('info')}<div>Say the word, recall the meaning, then reveal. The grade you choose sets the next interval.</div></div>`}
    </div>
  </div>`;
}
function vocabActionsHtml() {
  if (!session.flashRevealed) {
    return `<div class="session-actions"><button class="btn btn-primary btn-lg" data-action="reveal-word">${icon('eye')} Reveal meaning</button><button class="btn btn-ghost" data-action="close-session">Close</button></div>`;
  }
  return `<div class="session-actions" style="flex-direction:column;align-items:center">
    <span class="tiny muted">How easy was that recall?</span>
    <div class="grade-grid">
      <button class="grade-btn again" data-action="grade-word" data-grade="again">Again<small>10 min</small></button>
      <button class="grade-btn" data-action="grade-word" data-grade="hard">Hard<small>short</small></button>
      <button class="grade-btn easy" data-action="grade-word" data-grade="good">Good<small>normal</small></button>
      <button class="grade-btn easy" data-action="grade-word" data-grade="easy">Easy<small>long</small></button>
    </div>
  </div>`;
}

/* ---------- reading UI ---------- */
function readerBodyHtml() {
  const item = session.items[session.index];
  const s = item.sentence;
  const l = LANG_MAP.get(session.lang);
  const entry = s.t[l.id];
  if (!session.touched.has(session.index)) {
    session.touched.add(session.index);
    markSentenceSeen(l.id, s.id);
    bumpSkill(l.id, 'reading', true);
    logActivity(1);
    save();
  }
  return `<div class="session-body">
    <div class="session-kicker">${esc(s.situation)} · ${esc(s.level)}</div>
    <div class="session-center" style="justify-content:flex-start;text-align:left;align-items:flex-start;padding-top:2px">
      <div class="session-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}" style="font-size:clamp(28px,5vw,44px);text-align:${l.dir === 'rtl' ? 'right' : 'left'}">${esc(entry[0])}</div>
      ${hasRoman() ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}
      <div class="row">${audioBtn(entry[0], l.id)}<span class="tiny muted">Device TTS · ${esc(l.tts)}</span></div>
      <div class="example-box" style="width:100%;margin-top:14px">
        <div class="kicker" style="margin-bottom:5px">English</div>
        <div style="font-size:16px">${esc(glossFor(s, l.id))}</div>
      </div>
      <button class="link-btn mt12" data-action="build-sentence" data-id="${s.id}">${icon('layers')} Rebuild this sentence</button>
    </div>
  </div>`;
}

/* ---------- multiple choice UI ---------- */
function mcBodyHtml() {
  const item = session.items[session.index];
  const l = LANG_MAP.get(session.lang);
  const answered = session.answered;
  const hidden = item.hiddenPrompt && !answered;
  return `<div class="session-body">
    <div class="session-kicker">Question ${session.index + 1} · ${esc(session.label)}</div>
    <div class="session-q">${esc(item.instruct)}</div>
    <div class="session-center" style="justify-content:flex-start">
      ${hidden ? `
        <button class="audio-btn lg" type="button" data-action="session-play-audio" aria-label="Play the audio again" style="width:78px;height:78px;flex-basis:78px">${icon('volume')}</button>
        <div class="session-sub">The text stays hidden until you answer. Use the button to replay.</div>
        ${item.audio && item.audio.text ? `<div class="tiny muted">Device TTS · ${esc(l.name)}</div>` : ''}
      ` : item.promptHtml}
    </div>
    <div class="choice-list">
      ${item.choices.map((choice, i) => {
        let cls = '';
        if (answered) {
          if (i === item.correctIndex) cls = 'correct';
          else if (i === session.chosen) cls = 'wrong';
        }
        return `<button class="choice ${cls}" type="button" data-action="session-choice" data-index="${i}" ${answered ? 'disabled' : ''}>
          <span class="marker">${answered && i === item.correctIndex ? icon('check') : String.fromCharCode(65 + i)}</span>
          <span>${choice.html}</span>
        </button>`;
      }).join('')}
    </div>
    ${answered ? `<div class="feedback ${session.chosen === item.correctIndex ? 'good' : 'bad'}">
      ${icon(session.chosen === item.correctIndex ? 'check' : 'close')}
      <div><b>${session.chosen === item.correctIndex ? 'Correct.' : 'Not quite.'}</b> ${item.correctIndex !== session.chosen ? `The answer is <b>${esc(item.choices[item.correctIndex].plain)}</b>.` : ''}<br>${item.explain ? esc(item.explain) : ''}</div>
    </div>
    <div class="mt12">${item.answerHtml || ''}</div>
    <div class="row mt8">${audioBtn(item.audio.text, item.audio.lang || l.id)}<span class="tiny muted">Hear it once more</span></div>` : ''}
  </div>`;
}
