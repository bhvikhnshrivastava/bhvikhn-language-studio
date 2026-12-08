/* ==========================================================================
   05j journey player: teacher card, listen/point/echo/beats/pair/sound,
   trace/read/story/checkpoint, rewards and the three-step language taster.
   The player uses lesson.lang so the sampler can reuse it for any language.
   ========================================================================== */

let journeyPlay = null;

const JOURNEY_EMOJI = {
  hello: '👋', 'thank you': '🙏', please: '🤲', yes: '👍', 'no': '👎', sorry: '🙇',
  mother: '👩', father: '👨', grandmother: '👵', grandfather: '👴', brother: '👦', sister: '👧',
  one: '1️⃣', two: '2️⃣', three: '3️⃣', four: '4️⃣', five: '5️⃣',
  red: '🔴', green: '🟢', blue: '🔵', yellow: '🟡',
  cat: '🐈', dog: '🐕', elephant: '🐘', bird: '🐦', fish: '🐟',
  water: '💧', food: '🍛', mango: '🥭', name: '🏷️', book: '📖', house: '🏠',
};

function journeyEmoji(en) {
  return JOURNEY_EMOJI[String(en || '').toLowerCase()] || '💬';
}
function journeyLangMeta(langId = journeyPlay ? journeyPlay.lang : state.lang) {
  return LANG_MAP.get(langId) || activeLang();
}
function journeyItemView(item, langId = state.lang) {
  if (typeof item === 'string') {
    const found = JOURNEY_ITEM_MAP.get(item);
    if (found) {
      return {
        id: item,
        text: found.text || found.glyph || '',
        roman: found.roman || '',
        en: found.en || '',
        emoji: found.glyph ? '' : (found.emoji || journeyEmoji(found.en)),
        note: found.note || '',
        letter: Boolean(found.glyph),
      };
    }
    const w = WORD_MAP.get(item);
    if (w && w.t && w.t[langId]) {
      return {
        id: item,
        text: w.t[langId][0] || '',
        roman: w.t[langId][1] || '',
        en: glossFor(w, langId),
        emoji: journeyEmoji(w.en),
        note: '',
      };
    }
    return { text: String(item), roman: '', en: '', emoji: '💬', note: '' };
  }
  return {
    id: item.id || '',
    text: item.text || '',
    roman: item.roman || '',
    en: item.en || '',
    emoji: item.emoji || (item.text && item.text.length <= 2 ? '' : '💬'),
    note: item.note || '',
    letter: Boolean(item.glyph),
  };
}
function journeyCurrentStep() {
  if (!journeyPlay) return null;
  return journeyPlay.lesson.steps[journeyPlay.stepIndex] || null;
}
function journeyTarget(text, langId = state.lang) {
  const l = journeyLangMeta(langId);
  return `<bdi lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(text)}</bdi>`;
}
function journeyProfileNote(lesson) {
  const p = journeyProfile();
  return (lesson.teacher && lesson.teacher.notes && lesson.teacher.notes[p.id]) || '';
}
function journeyPraise(lesson) {
  const list = (lesson.teacher && lesson.teacher.praise) || [];
  return list.length ? list[journeyPlay.praiseIndex % list.length] : 'शाबाश! Well done.';
}
function journeyCorrection(lesson) {
  const list = (lesson.teacher && lesson.teacher.correct) || [];
  return list.length ? list[journeyPlay.correctionIndex % list.length] : 'Almost. Listen once more, then try again.';
}
function journeyStepFraction() {
  if (!journeyPlay) return 0;
  const step = journeyCurrentStep();
  if (!step) return 1;
  if (['point', 'sound', 'read'].includes(step.type)) {
    const n = (step.rounds || []).length || 1;
    return clamp((journeyPlay.roundIndex + (journeyPlay.roundAnswered ? 1 : 0)) / n, 0, 1);
  }
  if (step.type === 'pair') {
    const n = (step.rounds || []).length || 1;
    return clamp((journeyPlay.pairIndex + (journeyPlay.pairAnswered ? 1 : 0)) / n, 0, 1);
  }
  if (step.type === 'checkpoint') {
    const n = (step.items || []).length || 1;
    return clamp((journeyPlay.checkIndex + (journeyPlay.checkAnswered ? 1 : 0)) / n, 0, 1);
  }
  if (step.type === 'story') {
    const n = (step.questions || []).length || 1;
    return clamp((journeyPlay.storyIndex + (journeyPlay.storyAnswered ? 1 : 0)) / n, 0, 1);
  }
  if (step.type === 'beats') {
    const n = (step.beats || []).length || 1;
    return clamp(journeyPlay.beatsTapped.size / n, 0, 1);
  }
  if (step.type === 'trace') return clamp(journeyPlay.tracePoints / 30, 0, 1);
  return 0;
}
function journeyOverallPct() {
  if (!journeyPlay) return 0;
  const count = journeyPlay.lesson.steps.length || 1;
  return clamp(Math.round(((journeyPlay.stepIndex + journeyStepFraction()) / count) * 100), 0, 100);
}
function journeyStarCount() {
  const results = [...journeyPlay.questionResults, ...journeyPlay.checkResults];
  if (!results.length) return 1;
  const first = results.filter(Boolean).length;
  const ratio = first / results.length;
  return ratio >= 0.999 ? 3 : ratio >= 0.6 ? 2 : 1;
}
function journeyNewPlay(lesson, langId, sampler = false) {
  return {
    lesson, lang: langId, sampler,
    stepIndex: 0, roundIndex: 0, roundAnswered: false, roundScored: false,
    pairIndex: 0, pairAnswered: false, pairScored: false,
    checkIndex: 0, checkAnswered: false, checkScored: false,
    checkFinished: false, checkResults: [],
    storyIndex: 0, storyAnswered: false, storyChosen: null, storyOk: false,
    questionResults: [], beatsTapped: new Set(),
    tracePoints: 0, traceKey: '', teacherOpen: window.innerWidth > 900,
    praiseIndex: 0, correctionIndex: 0,
    autoPlayed: new Set(), startedAt: Date.now(),
    finished: false, result: null,
  };
}
function journeyOpenOverlay(html) {
  const root = overlayRoot();
  if (!root) return;
  root.innerHTML = `<div class="j-overlay" id="journey-overlay"><div class="j-panel" role="dialog" aria-modal="true" aria-labelledby="j-title">${html}</div></div>`;
  document.body.style.overflow = 'hidden';
}

function startJourneyLesson(lessonId) {
  const lesson = JOURNEY_MAP.get(lessonId);
  if (!lesson) { toast('That lesson could not be found.'); return; }
  state.onboarded = true;
  state.lang = lesson.lang || JOURNEY.pilotLang;
  save();
  if (!document.getElementById('page')) mountShell();
  journeyPlay = journeyNewPlay(lesson, state.lang, false);
  journeyRender();
  renderChrome();
  journeyAfterRender();
}

function journeySamplerLesson(langId) {
  const l = LANG_MAP.get(langId);
  if (!l) return null;
  const pool = ['w01', 'w02', 'w03', 'w04', 'w05']
    .map(id => WORD_MAP.get(id))
    .filter(w => w && w.t && w.t[langId]);
  const words = pool.slice(0, 3).map(w => ({
    id: w.id, text: w.t[langId][0], roman: w.t[langId][1] || '', en: glossFor(w, langId), emoji: journeyEmoji(w.en),
  }));
  if (words.length < 2) return null;
  const hello = words[0];
  const thanks = words[1] || words[0];
  return {
    id: 'sampler', lang: langId, number: 0, sampler: true,
    title: `${l.name} taster`, subtitle: `Three first steps in ${l.name}`,
    minutes: 3, stage: 'ears', chapter: 'ears',
    goal: `Hear, point to and copy three first ${l.name} words.`,
    canDo: [
      `I heard ${hello.text} and ${thanks.text}.`,
      'I pointed to the word I heard.',
      `I copied one ${l.name} word.`,
    ],
    newWords: words.map(w => w.id), reviewWords: [],
    teacher: {
      materials: 'This screen, sound on. Nothing else.',
      setUp: 'Sit side by side. Press play once, then let the learner point.',
      say: [`Listen. ${hello.text}.`, `Listen. ${thanks.text}.`, 'Now you. Copy the word.'],
      point: 'Point to your ear on “listen”, then to the picture cards.',
      wait: 3,
      praise: ['वाह! Good listening.', 'शाबाश! Well done!'],
      correct: ['No problem. Let us listen once more.', 'Almost. Listen for the shape of the word.'],
      ifTricky: 'If the learner speaks first, smile and say: ears first, then mouth.',
      stop: 'Three steps are enough for a taster. Stop while it is still easy.',
      notes: {
        adult: 'You are the learner and the teacher. Replay as often as you like.',
        'child-adult': 'Say the line once, then wait three seconds. Let the child point.',
        child: 'Let the child hold the device and tap. Praise the try.',
        class: 'One child points, the group echoes. Keep turns to five seconds.',
      },
    },
    steps: [
      { type: 'listen', title: 'Three first words', prompt: 'Press play. Point to each card as you hear it.', items: words, repeat: 2, review: false },
      {
        type: 'point', title: 'Point to the word', prompt: 'Listen, then tap the word you hear.',
        rounds: [{
          say: hello.text, prompt: `Which one means ${hello.en}?`,
          options: [
            { value: hello.id, text: hello.text, sub: hello.en, emoji: hello.emoji },
            { value: thanks.id, text: thanks.text, sub: thanks.en, emoji: thanks.emoji },
          ],
          answer: hello.id,
        }],
        review: false,
      },
      { type: 'echo', title: 'Copy one word', prompt: 'Listen, then say it back. No score here.', text: hello.text, roman: hello.roman, en: hello.en, note: 'One word is enough for today.', review: false },
    ],
  };
}

function startJourneySampler(langId) {
  const l = LANG_MAP.get(langId);
  if (!l) return;
  const lesson = journeySamplerLesson(langId);
  if (!lesson) { toast('There are not enough words for this taster yet.'); return; }
  state.onboarded = true;
  state.lang = langId;
  save();
  if (!document.getElementById('page')) mountShell();
  journeyPlay = journeyNewPlay(lesson, langId, true);
  journeyRender();
  renderChrome();
  journeyAfterRender();
}

function chooseProfile(profileId) {
  if (!JOURNEY_PROFILE_MAP.has(profileId)) return;
  state.profile = { kind: profileId };
  save();
  if (!state.onboarded) { renderOnboarding(); return; }
  if (document.getElementById('page')) routePage(currentRoute());
  renderChrome();
  toast(`Teacher card set to ${journeyProfile().short}.`);
}

/* ---------- rendering ---------- */
function journeyTeacherHtml(lesson) {
  if (!journeyPlay.teacherOpen) {
    return `<button class="j-teacher-toggle closed" type="button" data-action="journey-teacher-toggle">${icon('book')} Show teacher card · ${esc(journeyProfile().short)} ${icon('chevronDown')}</button>`;
  }
  const t = lesson.teacher;
  const note = journeyProfileNote(lesson);
  return `<section class="j-teacher" aria-label="Teacher card">
    <div class="j-teacher-head">
      <div><span class="kicker">Teacher card</span><b>${esc(journeyProfile().label)}</b></div>
      <button class="btn btn-ghost btn-sm" type="button" data-action="journey-teacher-toggle">${icon('chevronDown')} Hide</button>
    </div>
    ${note ? `<p class="j-teacher-note"><b>For you:</b> ${esc(note)}</p>` : ''}
    <div class="j-teacher-grid">
      <div><span>Materials</span><p>${esc(t.materials)}</p></div>
      <div><span>Set up</span><p>${esc(t.setUp)}</p></div>
      <div><span>Point at</span><p>${esc(t.point)}</p></div>
      <div><span>Wait</span><p>${t.wait} full ${t.wait === 1 ? 'second' : 'seconds'} before helping.</p></div>
      <div><span>Praise</span><p>${esc((t.praise || []).join(' · '))}</p></div>
      <div><span>If it is tricky</span><p>${esc(t.correct && t.correct[0] ? t.correct[0] : '')}</p></div>
    </div>
    <div class="j-teacher-say"><span>Say this</span><ol>${(t.say || []).map(line => `<li>“${esc(line)}”</li>`).join('')}</ol></div>
    ${t.ifTricky ? `<p class="j-teacher-tricky"><b>If tricky:</b> ${esc(t.ifTricky)}</p>` : ''}
    <p class="j-teacher-stop">${icon('clock')} ${esc(t.stop)}</p>
  </section>`;
}

function journeyPlayerHead(lesson) {
  const step = journeyCurrentStep();
  const pctDone = journeyOverallPct();
  const chapter = journeyChapterFor(lesson);
  return `<header class="j-player-head">
    <button class="icon-btn j-player-close" type="button" data-action="journey-close" aria-label="Close lesson">${icon('close')}</button>
    <div class="j-player-title">
      <div class="kicker">${lesson.sampler ? 'Three-step taster' : `Lesson ${lesson.number} of ${JOURNEY_TOTAL}`} · ${esc(chapter ? chapter.title : 'From Scratch')}</div>
      <h2 id="j-title">${esc(lesson.title)}</h2>
    </div>
    <div class="j-player-count"><b>${step ? journeyPlay.stepIndex + 1 : lesson.steps.length}</b><span>of ${lesson.steps.length} steps</span></div>
  </header>
  <div class="j-player-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pctDone}" aria-label="Lesson progress"><span style="width:${pctDone}%"></span></div>`;
}

function journeyStepLabel(step) {
  return JOURNEY_STEP_LABELS[step.type] || 'Step';
}
function journeyStepHead(step) {
  return `<div class="j-step-head">
    <span class="j-step-type">${icon(JOURNEY_STEP_ICONS[step.type] || 'sparkle')} ${esc(journeyStepLabel(step))}</span>
    ${step.review ? '<span class="pill teal">Review</span>' : '<span class="pill line">New today</span>'}
    <h3 id="j-step-title">${esc(step.title)}</h3>
    <p>${esc(step.prompt)}</p>
  </div>`;
}
function journeyListenHtml(step) {
  const lang = journeyPlay.lang;
  const l = journeyLangMeta(lang);
  const items = (step.items || []).map(item => journeyItemView(item, lang));
  return `${journeyStepHead(step)}
    <div class="j-listen-grid">
      ${items.map(item => `<div class="j-listen-card">
        ${item.emoji ? `<span class="j-listen-emoji" aria-hidden="true">${esc(item.emoji)}</span>` : `<span class="j-listen-glyph" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(item.text)}</span>`}
        <b lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(item.text)}</b>
        ${item.roman ? `<span class="roman">${esc(item.roman)}</span>` : ''}
        ${item.en ? `<span class="j-listen-en">${esc(item.en)}</span>` : ''}
        ${item.note ? `<span class="j-listen-note">${esc(item.note)}</span>` : ''}
        <button class="audio-btn j-listen-play" type="button" data-action="journey-play" data-text="${esc(item.text)}" aria-label="Play ${esc(item.text)}">${icon('volume')}</button>
      </div>`).join('')}
    </div>
    <div class="j-step-actions">
      <button class="btn btn-secondary" type="button" data-action="journey-play-all">${icon('volume')} Play all ${items.length}</button>
      <button class="btn btn-primary" type="button" data-action="journey-step-done">${icon('arrow')} I listened</button>
    </div>`;
}
function journeyBeatsHtml(step) {
  const beats = step.beats || [];
  const all = beats.length > 0 && journeyPlay.beatsTapped.size >= beats.length;
  return `${journeyStepHead(step)}
    <div class="j-beat-card">
      <div class="j-beat-word"><span class="j-beat-target">${journeyTarget(step.text, journeyPlay.lang)}</span>${step.roman ? `<span class="roman">${esc(step.roman)}</span>` : ''}${audioBtn(step.text, journeyPlay.lang, '', 'Play the word')}</div>
      <div class="j-beats" role="group" aria-label="Word beats">
        ${beats.map((beat, index) => `<button class="j-beat ${journeyPlay.beatsTapped.has(index) ? 'tapped' : ''}" type="button" data-action="journey-beat" data-index="${index}">
          <span class="j-beat-num">${index + 1}</span><b>${esc(beat)}</b>${icon('volume')}
        </button>`).join('')}
      </div>
      <p class="j-beat-hint">${esc(step.hint || 'Tap each beat as you say it.')}</p>
      <div class="j-beat-progress"><span style="width:${pct(journeyPlay.beatsTapped.size, beats.length)}%"></span></div>
      <div class="j-step-actions">
        <button class="btn btn-secondary" type="button" data-action="journey-play" data-text="${esc(step.text)}">${icon('volume')} Hear the whole word</button>
        <button class="btn btn-primary" type="button" data-action="journey-step-done" ${all ? '' : 'disabled'}>${icon('check')} I clapped it ${all ? '' : `(${journeyPlay.beatsTapped.size}/${beats.length})`}</button>
      </div>
    </div>`;
}
function journeyEchoHtml(step) {
  const lang = journeyPlay.lang;
  const l = journeyLangMeta(lang);
  return `${journeyStepHead(step)}
    <div class="j-echo-card">
      <span class="j-echo-emoji" aria-hidden="true">${icon('mic')}</span>
      <div class="j-echo-text" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(step.text)}</div>
      ${step.roman ? `<div class="j-echo-roman">${esc(step.roman)}</div>` : ''}
      ${step.en ? `<div class="j-echo-en">${esc(step.en)}</div>` : ''}
      <button class="btn btn-secondary" type="button" data-action="journey-play" data-text="${esc(step.text)}">${icon('volume')} Play it again</button>
      ${step.note ? `<p class="j-echo-note">${esc(step.note)}</p>` : ''}
      <div class="j-echo-honest">No microphone score. This is a copy-and-listen step; your own ear is the judge.</div>
    </div>
    <div class="j-step-actions">
      <button class="btn btn-ghost" type="button" data-action="journey-play" data-text="${esc(step.text)}">${icon('refresh')} One more listen</button>
      <button class="btn btn-primary" type="button" data-action="journey-step-done">${icon('check')} I said it</button>
    </div>`;
}
function journeyTraceHtml(step) {
  const lang = journeyPlay.lang;
  const letter = JOURNEY_LETTER_MAP.get(step.letterId);
  if (!letter) return `${journeyStepHead(step)}<div class="notice">${icon('info')}<div>This letter could not be loaded.</div></div>`;
  const examples = (letter.examples || []).map(id => journeyItemView(id, lang)).filter(item => item.text);
  return `${journeyStepHead(step)}
    <div class="j-trace-layout">
      <div class="j-trace-info">
        <div class="j-trace-letter" lang="${esc(journeyLangMeta(lang).tts)}" dir="${esc(journeyLangMeta(lang).dir)}">${esc(letter.glyph)}</div>
        <div class="j-trace-sound"><b>${esc(letter.roman)}</b><span>${esc(letter.sound)}</span></div>
        <div class="j-trace-strokes"><span class="kicker">Stroke order</span><ol>${(letter.strokes || []).map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
        <div class="j-trace-tip">${icon('info')} ${esc(letter.tip || '')}</div>
        ${examples.length ? `<div class="j-trace-examples"><span class="kicker">Inside words</span><div class="row">${examples.map(item => `<button class="j-word-chip" type="button" data-action="journey-play" data-text="${esc(item.text)}"><b lang="${esc(journeyLangMeta(lang).tts)}">${esc(item.text)}</b><span>${esc(item.en)}</span>${icon('volume')}</button>`).join('')}</div></div>` : ''}
      </div>
      <div class="j-trace-pad-wrap">
        <div class="j-trace-pad-head"><span>Trace with a finger or the mouse</span><span id="j-trace-meter">0% traced</span></div>
        <canvas id="j-trace-canvas" class="j-trace-canvas" width="640" height="420" aria-label="Trace ${esc(letter.glyph)} with a finger or the mouse"></canvas>
        <div class="j-trace-pad-foot"><span>${esc(step.note || 'Cover the grey shape. Slow is better than neat.')}</span><button class="btn btn-primary" id="j-trace-done" type="button" data-action="journey-trace-done" disabled>${icon('check')} Done tracing</button></div>
      </div>
    </div>`;
}

function journeyOptionButton(option, round, answered, chosen) {
  const correct = String(option.value) === String(round.answer);
  const cls = answered && correct ? 'correct' : chosen != null && String(chosen) === String(option.value) && !correct ? 'wrong' : '';
  return `<button class="j-option ${cls}" type="button" data-action="journey-answer" data-value="${esc(option.value)}" ${answered ? 'aria-disabled="true"' : ''}>
    ${option.emoji ? `<span class="j-option-emoji" aria-hidden="true">${esc(option.emoji)}</span>` : ''}
    <span class="j-option-text">${esc(option.text || option.value)}</span>
    ${option.sub ? `<span class="j-option-sub">${esc(option.sub)}</span>` : ''}
    <span class="j-option-mark" aria-hidden="true">${answered && correct ? '✓' : ''}</span>
  </button>`;
}
function journeyFeedbackHtml(ok, step, item) {
  if (ok) {
    return `<div class="j-feedback good"><span class="j-feedback-icon">${icon('check')}</span><div><b>${esc(journeyPraise(step.lesson || journeyPlay.lesson))}</b><span>${esc(item && item.kind === 'read' ? 'You read it. Now hear it once to check the sound.' : 'That is the one. Move on when you are ready.')}</span></div>${item && item.kind === 'read' ? `<button class="audio-btn" type="button" data-action="journey-play" data-text="${esc(item.text || '')}" aria-label="Hear the word">${icon('volume')}</button>` : ''}</div>`;
  }
  return `<div class="j-feedback try"><span class="j-feedback-icon">${icon('refresh')}</span><div><b>Not quite. That is why we listen.</b><span>${esc(journeyCorrection(journeyPlay.lesson))}</span></div></div>`;
}
function journeyQuestionHtml(step) {
  const rounds = step.rounds || [];
  const round = rounds[journeyPlay.roundIndex] || rounds[0];
  if (!round) return `${journeyStepHead(step)}<div class="notice">${icon('info')}<div>No question loaded for this step.</div></div>`;
  const answered = Boolean(journeyPlay.roundAnswered);
  const lang = journeyPlay.lang;
  const l = journeyLangMeta(lang);
  return `${journeyStepHead(step)}
    <div class="j-question">
      <div class="j-question-top">
        <span class="j-round-count">Round ${journeyPlay.roundIndex + 1} of ${rounds.length}</span>
        ${step.type === 'read'
          ? `<div class="j-read-target" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(round.text)}</div>${round.roman && answered ? `<div class="j-read-roman">${esc(round.roman)}</div>` : ''}`
          : `<div class="j-listen-prompt"><button class="j-big-play" type="button" data-action="journey-play" data-text="${esc(round.say || '')}" aria-label="Play the prompt">${icon('volume')}</button><span><b>Listen</b><small>Press the button as often as you need.</small></span></div>${round.scene ? `<div class="j-scene" aria-hidden="true">${esc(round.scene)}</div>` : ''}`}
      </div>
      <p class="j-question-prompt">${esc(round.prompt || 'Which one?')}</p>
      <div class="j-options">${(round.options || []).map(option => journeyOptionButton(option, round, answered, journeyPlay.roundChosen)).join('')}</div>
      ${answered ? journeyFeedbackHtml(true, step, null) : journeyPlay.roundChosen != null ? journeyFeedbackHtml(false, step, null) : '<p class="j-hint">One tap. There is no timer.</p>'}
      <div class="j-step-actions">
        ${answered ? `<button class="btn btn-primary" type="button" data-action="journey-round-next">${icon('arrow')} ${journeyPlay.roundIndex + 1 < rounds.length ? 'Next round' : 'Continue'}</button>` : '<span class="tiny muted">Tap an answer to continue.</span>'}
      </div>
    </div>`;
}
function journeyPairHtml(step) {
  const rounds = step.rounds || [];
  const round = rounds[journeyPlay.pairIndex] || rounds[0];
  if (!round) return `${journeyStepHead(step)}<div class="notice">${icon('info')}<div>No pair loaded for this step.</div></div>`;
  const answered = Boolean(journeyPlay.pairAnswered);
  return `${journeyStepHead(step)}
    <div class="j-pair">
      <div class="j-pair-count">Pair ${journeyPlay.pairIndex + 1} of ${rounds.length}</div>
      <div class="j-pair-row">
        <button class="j-pair-card" type="button" data-action="journey-play" data-text="${esc(round.a)}"><span class="j-pair-letter">${esc(round.a)}</span><span class="j-pair-play">${icon('volume')} Play A</span></button>
        <span class="j-pair-vs">or</span>
        <button class="j-pair-card" type="button" data-action="journey-play" data-text="${esc(round.b)}"><span class="j-pair-letter">${esc(round.b)}</span><span class="j-pair-play">${icon('volume')} Play B</span></button>
      </div>
      ${step.hint ? `<p class="j-hint">${esc(step.hint)}</p>` : ''}
      <div class="j-pair-choices">
        <button class="btn btn-secondary" type="button" data-action="journey-pair" data-same="1" ${answered ? 'disabled' : ''}>Same</button>
        <button class="btn btn-secondary" type="button" data-action="journey-pair" data-same="0" ${answered ? 'disabled' : ''}>Different</button>
      </div>
      ${answered ? journeyFeedbackHtml(true, step, null) : journeyPlay.pairChosen != null ? journeyFeedbackHtml(false, step, null) : '<p class="j-hint">Listen to A, then B. Tap same or different.</p>'}
      <div class="j-step-actions">
        ${answered ? `<button class="btn btn-primary" type="button" data-action="journey-pair-next">${icon('arrow')} ${journeyPlay.pairIndex + 1 < rounds.length ? 'Next pair' : 'Continue'}</button>` : ''}
      </div>
    </div>`;
}
function journeyStoryHtml(step) {
  const lang = journeyPlay.lang;
  const l = journeyLangMeta(lang);
  const questions = step.questions || [];
  const current = questions[journeyPlay.storyIndex] || null;
  return `${journeyStepHead(step)}
    <div class="j-story-panels">
      ${(step.panels || []).map((panel, index) => `<button class="j-story-panel" type="button" data-action="journey-play" data-text="${esc(panel.text || '')}" aria-label="Panel ${index + 1}: ${esc(panel.text || '')}">
        <span class="j-story-emoji" aria-hidden="true">${esc(panel.emoji || '📖')}</span>
        <b lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(panel.text || '')}</b>
        ${panel.roman ? `<span class="roman">${esc(panel.roman)}</span>` : ''}
        ${panel.en ? `<span class="j-story-en">${esc(panel.en)}</span>` : ''}
        <span class="j-story-play">${icon('volume')}</span>
      </button>`).join('')}
    </div>
    ${questions.length ? `<div class="j-story-quiz">
      <div class="j-round-count">Question ${Math.min(journeyPlay.storyIndex + 1, questions.length)} of ${questions.length}</div>
      ${current ? `<p class="j-question-prompt">${esc(current.prompt)}</p>
      <div class="j-options">${(current.options || []).map(option => `<button class="j-option ${journeyPlay.storyAnswered && String(option.value) === String(current.answer) ? 'correct' : journeyPlay.storyChosen != null && String(journeyPlay.storyChosen) === String(option.value) && String(option.value) !== String(current.answer) ? 'wrong' : ''}" type="button" data-action="journey-story-answer" data-value="${esc(option.value)}" ${journeyPlay.storyAnswered ? 'aria-disabled="true"' : ''}>
        ${option.emoji ? `<span class="j-option-emoji" aria-hidden="true">${esc(option.emoji)}</span>` : ''}<span class="j-option-text">${esc(option.text || option.value)}</span>${option.sub ? `<span class="j-option-sub">${esc(option.sub)}</span>` : ''}<span class="j-option-mark" aria-hidden="true">${journeyPlay.storyAnswered && String(option.value) === String(current.answer) ? '✓' : ''}</span>
      </button>`).join('')}</div>
      ${journeyPlay.storyAnswered ? journeyFeedbackHtml(true, step, null) : journeyPlay.storyChosen != null ? journeyFeedbackHtml(false, step, null) : '<p class="j-hint">Look back at the pictures whenever you need them.</p>'}
      <div class="j-step-actions">${journeyPlay.storyAnswered ? `<button class="btn btn-primary" type="button" data-action="journey-story-next">${icon('arrow')} ${journeyPlay.storyIndex + 1 < questions.length ? 'Next question' : 'Finish the story'}</button>` : ''}</div>` : ''}
    </div>` : `<div class="j-step-actions"><button class="btn btn-primary" type="button" data-action="journey-step-done">${icon('check')} I followed the story</button></div>`}`;
}
function journeyCheckpointHtml(step) {
  const items = step.items || [];
  const item = items[journeyPlay.checkIndex] || null;
  const lang = journeyPlay.lang;
  const l = journeyLangMeta(lang);
  if (journeyPlay.checkFinished) {
    const stars = journeyStarCount();
    return `${journeyStepHead(step)}
      <div class="j-check-done">
        <div class="j-check-stars">${journeyStarHtml(stars)}</div>
        <h4>${stars === 3 ? 'Three first tries. Beautiful.' : stars === 2 ? 'A solid can-do check.' : 'You finished. That counts.'}</h4>
        <p>${journeyPlay.checkResults.filter(Boolean).length} of ${journeyPlay.checkResults.length} can-do questions were right on the first try. Replaying is part of the method, not a penalty.</p>
        <ul class="j-cando-list">${(step.canDo || journeyPlay.lesson.canDo).map(line => `<li>${icon('check')}<span>${esc(line)}</span></li>`).join('')}</ul>
        <button class="btn btn-primary btn-lg" type="button" data-action="journey-check-finish">${icon('star')} See my result</button>
      </div>`;
  }
  if (!item) return `${journeyStepHead(step)}<div class="notice">${icon('info')}<div>No checkpoint items loaded.</div></div>`;
  const answered = Boolean(journeyPlay.checkAnswered);
  return `${journeyStepHead(step)}
    <div class="j-checkpoint">
      <div class="j-check-top"><span class="j-round-count">Can-do check · ${journeyPlay.checkIndex + 1} of ${items.length}</span><span class="pill teal">${icon('check')} No grade</span></div>
      <div class="j-check-question">
        ${item.kind === 'read' ? `<div class="j-read-target" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(item.text || '')}</div>${item.roman && answered ? `<div class="j-read-roman">${esc(item.roman)}</div>` : ''}` : `<div class="j-listen-prompt"><button class="j-big-play" type="button" data-action="journey-play" data-text="${esc(item.say || '')}" aria-label="Play the question">${icon('volume')}</button><span><b>Listen</b><small>${esc(item.kind === 'sound' ? 'Which letter did you hear?' : 'Which one matches?')}</small></span></div>${item.scene ? `<div class="j-scene" aria-hidden="true">${esc(item.scene)}</div>` : ''}`}
        <p class="j-question-prompt">${esc(item.prompt || 'Which one?')}</p>
        <div class="j-options">${(item.options || []).map(option => journeyOptionButton(option, item, answered, journeyPlay.checkChosen)).join('')}</div>
        ${answered ? journeyFeedbackHtml(true, step, item) : journeyPlay.checkChosen != null ? journeyFeedbackHtml(false, step, item) : '<p class="j-hint">One answer at a time. Wrong is information, not failure.</p>'}
      </div>
      <div class="j-step-actions">
        ${answered ? `<button class="btn btn-primary" type="button" data-action="journey-check-next">${icon('arrow')} ${journeyPlay.checkIndex + 1 < items.length ? 'Next can-do' : 'See my result'}</button>` : ''}
      </div>
    </div>`;
}
function journeyStepHtml(step) {
  if (!step) return '';
  switch (step.type) {
    case 'listen': return journeyListenHtml(step);
    case 'beats': return journeyBeatsHtml(step);
    case 'echo': return journeyEchoHtml(step);
    case 'trace': return journeyTraceHtml(step);
    case 'point':
    case 'sound':
    case 'read': return journeyQuestionHtml(step);
    case 'pair': return journeyPairHtml(step);
    case 'story': return journeyStoryHtml(step);
    case 'checkpoint': return journeyCheckpointHtml(step);
    default: return `${journeyStepHead(step)}<div class="notice">${icon('info')}<div>Unknown step type: ${esc(step.type)}</div></div>`;
  }
}
function journeyRewardHtml() {
  const lesson = journeyPlay.lesson;
  const result = journeyPlay.result || { stars: 1, first: 0, total: 1 };
  const isSampler = journeyPlay.sampler;
  const l = journeyLangMeta(journeyPlay.lang);
  const next = !isSampler ? JOURNEY_LESSONS[JOURNEY_LESSONS.findIndex(item => item.id === lesson.id) + 1] : null;
  const route = currentRoute();
  const backLabel = route === 'today' ? 'Back to Today' : route === 'journey' ? 'Back to the path' : route === 'languages' ? 'Back to the shelf' : route === 'library' ? 'Back to the library' : 'Back';
  return `<div class="j-reward">
    <div class="j-reward-top">
      <span class="j-reward-kicker">${isSampler ? 'Taster complete' : `Lesson ${lesson.number} complete`} · ${esc(l.name)}</span>
      <div class="j-reward-stars">${Array.from({ length: 3 }, (_, i) => `<span class="${i < result.stars ? 'on' : ''}" aria-hidden="true">★</span>`).join('')}</div>
      <h2 id="j-title">${isSampler ? `You heard ${esc(l.name)}.` : result.stars === 3 ? 'Three first tries. That is the whole shape.' : result.stars === 2 ? 'You finished the lesson.' : 'You stayed with it. That counts.'}</h2>
      <p>${isSampler ? 'Three steps, no commitment. If the sound feels right, the Hindi pilot is the full course; every language also has its practical A1 library.' : `${esc(lesson.title)} is in your record. The next lesson builds on it; replaying this one never removes the stars.`}</p>
    </div>
    ${!isSampler ? `<div class="j-reward-cando"><div class="kicker">You can now</div><ul class="j-cando-list">${lesson.canDo.map(line => `<li>${icon('check')}<span>${esc(line)}</span></li>`).join('')}</ul></div>` : `<div class="j-reward-cando"><div class="kicker">You just did</div><ul class="j-cando-list"><li>${icon('ear')}<span>Listened to three ${esc(l.name)} words.</span></li><li>${icon('target')}<span>Pointed to the word you heard.</span></li><li>${icon('mic')}<span>Copied one word back.</span></li></ul></div>`}
    <div class="j-reward-meta">
      <span class="pill line">${icon('clock')} ${Math.max(1, Math.round((Date.now() - journeyPlay.startedAt) / 60000))} min</span>
      <span class="pill line">${icon('layers')} ${lesson.steps.length} steps</span>
      <span class="pill line">${icon('star')} ${result.first}/${result.total || '—'} first tries</span>
      ${!isSampler ? `<span class="pill ${next || lesson.id === JOURNEY_LESSONS[JOURNEY_LESSONS.length - 1].id ? 'violet' : 'line'}">${lesson.id === JOURNEY_LESSONS[JOURNEY_LESSONS.length - 1].id ? 'Pilot complete' : next ? `Next: ${esc(next.title)}` : 'Path'}</span>` : ''}
    </div>
    <div class="j-reward-actions">
      ${isSampler ? `<button class="btn btn-primary btn-lg" type="button" data-action="journey-start-hindi">${icon('star')} Open the Hindi pilot</button>` : next ? `<button class="btn btn-primary btn-lg" type="button" data-action="journey-next-lesson">${icon('arrow')} Next: ${esc(next.title)}</button>` : `<button class="btn btn-primary btn-lg" type="button" data-action="journey-go-path">${icon('path')} See the completed path</button>`}
      <button class="btn btn-secondary" type="button" data-action="journey-restart">${icon('refresh')} ${isSampler ? 'Try the taster again' : 'Play this lesson again'}</button>
      <button class="btn btn-ghost" type="button" data-action="journey-close">${esc(backLabel)}</button>
    </div>
    ${lesson.id === JOURNEY_LESSONS[JOURNEY_LESSONS.length - 1].id && !isSampler ? `<div class="j-certificate-note">${icon('star')} <b>Hindi pilot complete.</b> You listened before speaking, pointed before reading, traced letters, decoded words and finished a story.</div>` : ''}
  </div>`;
}
function journeyRender() {
  if (!journeyPlay) return;
  const lesson = journeyPlay.lesson;
  if (journeyPlay.finished) {
    journeyOpenOverlay(journeyRewardHtml());
    return;
  }
  const step = journeyCurrentStep();
  journeyOpenOverlay(`${journeyPlayerHead(lesson)}
    ${journeyTeacherHtml(lesson)}
    <main class="j-player-stage" id="j-stage">${journeyStepHtml(step)}</main>`);
  journeyAfterRender();
  if (step && step.type === 'trace') journeyBindTrace();
}

/* ---------- audio, ink and progress ---------- */
function journeyPlayListen(step) {
  const items = (step.items || []).map(item => journeyItemView(item, journeyPlay.lang)).map(item => item.text).filter(Boolean);
  if (items.length) speakSequence(items, journeyPlay.lang);
}
function journeyAfterRender() {
  if (!journeyPlay || journeyPlay.finished) return;
  if (!state.settings.autoPlay) return;
  const step = journeyCurrentStep();
  if (!step) return;
  const key = `${journeyPlay.stepIndex}:${journeyPlay.roundIndex}:${journeyPlay.pairIndex}:${journeyPlay.checkIndex}:${journeyPlay.storyIndex}`;
  if (journeyPlay.autoPlayed.has(key)) return;
  journeyPlay.autoPlayed.add(key);
  const play = text => {
    if (!text) return;
    setTimeout(() => {
      if (!journeyPlay || journeyPlay.finished) return;
      if (`${journeyPlay.stepIndex}:${journeyPlay.roundIndex}:${journeyPlay.pairIndex}:${journeyPlay.checkIndex}:${journeyPlay.storyIndex}` !== key) return;
      speak(text, journeyPlay.lang);
    }, 420);
  };
  try {
    if (step.type === 'listen') {
      setTimeout(() => {
        if (!journeyPlay || journeyPlay.finished) return;
        if (`${journeyPlay.stepIndex}:${journeyPlay.roundIndex}` !== `${key.split(':')[0]}:${key.split(':')[1]}`) return;
        journeyPlayListen(step);
      }, 420);
    } else if (step.type === 'point' || step.type === 'sound') {
      const round = (step.rounds || [])[journeyPlay.roundIndex];
      play(round && round.say);
    } else if (step.type === 'pair') {
      const round = (step.rounds || [])[journeyPlay.pairIndex];
      if (round) {
        setTimeout(() => {
          if (!journeyPlay || journeyPlay.finished) return;
          if (journeyPlay.stepIndex !== Number(key.split(':')[0]) || journeyPlay.pairIndex !== Number(key.split(':')[2])) return;
          speakSequence([round.a, round.b], journeyPlay.lang);
        }, 420);
      }
    } else if (step.type === 'echo') {
      play(step.text);
    } else if (step.type === 'checkpoint') {
      const item = (step.items || [])[journeyPlay.checkIndex];
      if (item && item.kind !== 'read') play(item.say);
    }
  } catch (err) { /* audio is a bonus, never a gate */ }
}

function journeyTraceMeter() {
  if (!journeyPlay) return;
  const meter = document.getElementById('j-trace-meter');
  const btn = document.getElementById('j-trace-done');
  const points = journeyPlay.tracePoints;
  const ready = points >= 30;
  if (meter) meter.textContent = ready ? 'Ready — the shape is covered' : `${Math.min(100, Math.round((points / 30) * 100))}% traced`;
  if (btn) btn.disabled = !ready;
}
function journeyBindTrace() {
  const canvas = document.getElementById('j-trace-canvas');
  if (!canvas || !journeyPlay) return;
  const step = journeyCurrentStep();
  if (!step || step.type !== 'trace') return;
  const key = `${journeyPlay.stepIndex}:${step.letterId}`;
  if (journeyPlay.traceKey !== key) {
    journeyPlay.traceKey = key;
    journeyPlay.tracePoints = 0;
  }
  const letter = JOURNEY_LETTER_MAP.get(step.letterId);
  const glyph = letter ? letter.glyph : '';
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) { setTimeout(journeyBindTrace, 60); return; }
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = rect.width;
  const h = rect.height;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--ink').trim() || '#1d1b35';
  const violet = css.getPropertyValue('--violet').trim() || '#6548e8';
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.12;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${Math.min(w, h) * 0.66}px "Noto Sans Devanagari","Nirmala UI","Segoe UI",sans-serif`;
  ctx.fillText(glyph, w / 2, h / 2 + h * 0.03);
  ctx.restore();
  ctx.strokeStyle = violet;
  ctx.lineWidth = Math.max(5, Math.min(w, h) * 0.022);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  let drawing = false;
  let last = null;
  const point = event => {
    const r = canvas.getBoundingClientRect();
    return { x: event.clientX - r.left, y: event.clientY - r.top };
  };
  const begin = event => {
    event.preventDefault();
    drawing = true;
    last = point(event);
    try { canvas.setPointerCapture(event.pointerId); } catch (err) { /* ignore */ }
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
  };
  const move = event => {
    if (!drawing) return;
    event.preventDefault();
    const p = point(event);
    const dx = p.x - last.x;
    const dy = p.y - last.y;
    if (Math.abs(dx) + Math.abs(dy) < 1.2) return;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
    journeyPlay.tracePoints += 1;
    if (journeyPlay.tracePoints % 3 === 0) journeyTraceMeter();
  };
  const end = event => {
    if (!drawing) return;
    drawing = false;
    last = null;
    try { canvas.releasePointerCapture(event.pointerId); } catch (err) { /* ignore */ }
    journeyTraceMeter();
  };
  canvas.addEventListener('pointerdown', begin);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', end);
  journeyTraceMeter();
}

function journeySaveResult(stars, first, total) {
  if (!journeyPlay) return;
  const key = `${journeyPlay.lang}:${journeyPlay.lesson.id}`;
  if (journeyPlay.sampler) {
    state.journey.samplers[journeyPlay.lang] = { done: true, at: Date.now(), steps: journeyPlay.lesson.steps.length };
  } else {
    const prev = state.journey.lessons[key] || {};
    state.journey.lessons[key] = {
      done: true, stars: Math.max(stars, Number(prev.stars) || 0),
      lastStars: stars, score: first, total,
      at: Date.now(), profile: journeyProfile().id,
      attempts: (Number(prev.attempts) || 0) + 1,
    };
  }
  logActivity(Math.max(4, journeyPlay.lesson.steps.length));
  state.onboarded = true;
  save();
}
function journeyFinishLesson() {
  if (!journeyPlay) return;
  const results = [...journeyPlay.questionResults, ...journeyPlay.checkResults];
  const total = results.length || 1;
  const first = results.filter(Boolean).length;
  const stars = journeyStarCount();
  journeySaveResult(stars, first, total);
  journeyPlay.result = { stars, first, total };
  journeyPlay.finished = true;
  journeyRender();
  renderChrome();
}
function journeyAdvanceStep() {
  if (!journeyPlay) return;
  journeyPlay.stepIndex += 1;
  journeyPlay.roundIndex = 0;
  journeyPlay.roundAnswered = false;
  journeyPlay.roundScored = false;
  journeyPlay.roundChosen = null;
  journeyPlay.pairIndex = 0;
  journeyPlay.pairAnswered = false;
  journeyPlay.pairScored = false;
  journeyPlay.pairChosen = null;
  journeyPlay.checkIndex = 0;
  journeyPlay.checkAnswered = false;
  journeyPlay.checkScored = false;
  journeyPlay.checkFinished = false;
  journeyPlay.storyIndex = 0;
  journeyPlay.storyAnswered = false;
  journeyPlay.storyChosen = null;
  journeyPlay.storyOk = false;
  journeyPlay.beatsTapped = new Set();
  journeyPlay.tracePoints = 0;
  journeyPlay.traceKey = '';
  if (journeyPlay.stepIndex >= journeyPlay.lesson.steps.length) journeyFinishLesson();
  else journeyRender();
}
function journeyStepDone() {
  if (!journeyPlay) return;
  const step = journeyCurrentStep();
  if (!step) return;
  if (step.type === 'beats' && journeyPlay.beatsTapped.size < (step.beats || []).length) {
    toast('Tap each beat first. That is the rhythm.');
    return;
  }
  if (step.type === 'trace' && journeyPlay.tracePoints < 30) {
    toast('Trace a little more of the grey shape first.');
    return;
  }
  journeyAdvanceStep();
}
function journeyRoundNext() {
  if (!journeyPlay) return;
  const step = journeyCurrentStep();
  const rounds = (step && step.rounds) || [];
  if (journeyPlay.roundIndex + 1 < rounds.length) {
    journeyPlay.roundIndex += 1;
    journeyPlay.roundAnswered = false;
    journeyPlay.roundScored = false;
    journeyPlay.roundChosen = null;
    journeyRender();
  } else {
    journeyAdvanceStep();
  }
}
function journeyPairNext() {
  if (!journeyPlay) return;
  const step = journeyCurrentStep();
  const rounds = (step && step.rounds) || [];
  if (journeyPlay.pairIndex + 1 < rounds.length) {
    journeyPlay.pairIndex += 1;
    journeyPlay.pairAnswered = false;
    journeyPlay.pairScored = false;
    journeyPlay.pairChosen = null;
    journeyRender();
  } else {
    journeyAdvanceStep();
  }
}
function journeyStoryNext() {
  if (!journeyPlay) return;
  const step = journeyCurrentStep();
  const questions = (step && step.questions) || [];
  if (journeyPlay.storyIndex + 1 < questions.length) {
    journeyPlay.storyIndex += 1;
    journeyPlay.storyAnswered = false;
    journeyPlay.storyChosen = null;
    journeyRender();
  } else {
    journeyAdvanceStep();
  }
}
function journeyCheckNext() {
  if (!journeyPlay) return;
  const step = journeyCurrentStep();
  const items = (step && step.items) || [];
  if (journeyPlay.checkIndex + 1 < items.length) {
    journeyPlay.checkIndex += 1;
    journeyPlay.checkAnswered = false;
    journeyPlay.checkScored = false;
    journeyPlay.checkChosen = null;
    journeyRender();
  } else {
    journeyPlay.checkFinished = true;
    journeyRender();
  }
}
function journeyAnswer(value) {
  if (!journeyPlay) return;
  const step = journeyCurrentStep();
  if (!step) return;
  if (step.type === 'checkpoint') {
    if (journeyPlay.checkAnswered || journeyPlay.checkFinished) return;
    const item = (step.items || [])[journeyPlay.checkIndex];
    if (!item) return;
    const ok = String(value) === String(item.answer);
    if (!journeyPlay.checkScored) {
      journeyPlay.checkScored = true;
      journeyPlay.checkResults.push(ok);
    }
    journeyPlay.checkChosen = value;
    if (ok) {
      journeyPlay.checkAnswered = true;
      if (item.kind === 'read') bumpSkill(journeyPlay.lang, 'reading', true);
      else bumpSkill(journeyPlay.lang, 'listening', true);
    } else {
      journeyPlay.correctionIndex += 1;
    }
    journeyRender();
    return;
  }
  if (!['point', 'sound', 'read'].includes(step.type)) return;
  if (journeyPlay.roundAnswered) return;
  const round = (step.rounds || [])[journeyPlay.roundIndex];
  if (!round) return;
  const ok = String(value) === String(round.answer);
  if (!journeyPlay.roundScored) {
    journeyPlay.roundScored = true;
    journeyPlay.questionResults.push(ok);
  }
  journeyPlay.roundChosen = value;
  if (ok) {
    journeyPlay.roundAnswered = true;
    journeyPlay.praiseIndex += 1;
    if (step.type === 'read') bumpSkill(journeyPlay.lang, 'reading', true);
    else bumpSkill(journeyPlay.lang, 'listening', true);
  } else {
    journeyPlay.correctionIndex += 1;
  }
  journeyRender();
}
function journeyPairAnswer(same) {
  if (!journeyPlay) return;
  const step = journeyCurrentStep();
  if (!step || step.type !== 'pair' || journeyPlay.pairAnswered) return;
  const round = (step.rounds || [])[journeyPlay.pairIndex];
  if (!round) return;
  const picked = same === '1' || same === 'true' || same === true;
  const ok = picked === Boolean(round.same);
  if (!journeyPlay.pairScored) {
    journeyPlay.pairScored = true;
    journeyPlay.questionResults.push(ok);
  }
  journeyPlay.pairChosen = picked ? '1' : '0';
  if (ok) {
    journeyPlay.pairAnswered = true;
    journeyPlay.praiseIndex += 1;
    bumpSkill(journeyPlay.lang, 'listening', true);
  } else {
    journeyPlay.correctionIndex += 1;
  }
  journeyRender();
}
function journeyStoryAnswer(value) {
  if (!journeyPlay) return;
  const step = journeyCurrentStep();
  if (!step || step.type !== 'story' || journeyPlay.storyAnswered) return;
  const question = (step.questions || [])[journeyPlay.storyIndex];
  if (!question) return;
  const ok = String(value) === String(question.answer);
  journeyPlay.storyChosen = value;
  if (ok) {
    journeyPlay.storyAnswered = true;
    bumpSkill(journeyPlay.lang, 'reading', true);
  } else {
    journeyPlay.correctionIndex += 1;
  }
  journeyRender();
}

/* ---------- actions ---------- */
function journeyClosePlayer() {
  journeyPlay = null;
  closeOverlay();
  if (!document.getElementById('page')) { mountShell(); go('today'); }
  else routePage(currentRoute());
  renderChrome();
}
function handleJourneyAction(action, el) {
  const data = el.dataset || {};
  if (action === 'start-journey') { startJourneyLesson(data.lesson); return true; }
  if (action === 'start-sampler') { startJourneySampler(data.lang || state.lang); return true; }
  if (action === 'pick-profile') { chooseProfile(data.profile); return true; }
  if (!journeyPlay) return false;
  switch (action) {
    case 'journey-close':
      journeyClosePlayer();
      return true;
    case 'journey-teacher-toggle':
      journeyPlay.teacherOpen = !journeyPlay.teacherOpen;
      journeyRender();
      return true;
    case 'journey-play':
      if (data.text) speak(data.text, journeyPlay.lang);
      return true;
    case 'journey-play-all': {
      const step = journeyCurrentStep();
      if (step && step.type === 'listen') journeyPlayListen(step);
      return true;
    }
    case 'journey-step-done':
      journeyStepDone();
      return true;
    case 'journey-beat': {
      const index = Number(data.index);
      const step = journeyCurrentStep();
      if (!step || step.type !== 'beats' || !step.beats || !step.beats[index]) return true;
      journeyPlay.beatsTapped.add(index);
      speak(step.beats[index], journeyPlay.lang);
      journeyRender();
      return true;
    }
    case 'journey-answer':
      journeyAnswer(data.value);
      return true;
    case 'journey-round-next':
      journeyRoundNext();
      return true;
    case 'journey-pair':
      journeyPairAnswer(data.same);
      return true;
    case 'journey-pair-next':
      journeyPairNext();
      return true;
    case 'journey-story-answer':
      journeyStoryAnswer(data.value);
      return true;
    case 'journey-story-next':
      journeyStoryNext();
      return true;
    case 'journey-check-next':
      journeyCheckNext();
      return true;
    case 'journey-check-finish':
      journeyFinishLesson();
      return true;
    case 'journey-trace-done':
      if (journeyPlay.tracePoints < 30) { toast('Trace a little more first.'); return true; }
      bumpSkill(journeyPlay.lang, 'script', true);
      journeyPlay.praiseIndex += 1;
      journeyAdvanceStep();
      return true;
    case 'journey-restart': {
      const lesson = journeyPlay.lesson;
      const sampler = journeyPlay.sampler;
      journeyPlay = journeyNewPlay(lesson, state.lang, sampler);
      journeyRender();
      return true;
    }
    case 'journey-next-lesson': {
      const current = journeyPlay.lesson;
      const index = JOURNEY_LESSONS.findIndex(lesson => lesson.id === current.id);
      const next = JOURNEY_LESSONS[index + 1];
      if (next) startJourneyLesson(next.id);
      else { journeyClosePlayer(); toast('You finished the pilot.'); }
      return true;
    }
    case 'journey-start-hindi':
      state.lang = JOURNEY.pilotLang;
      save();
      journeyPlay = null;
      closeOverlay();
      if (!document.getElementById('page')) mountShell();
      routePage('today');
      renderChrome();
      return true;
    case 'journey-go-path':
      journeyPlay = null;
      closeOverlay();
      if (!document.getElementById('page')) mountShell();
      go('journey');
      renderChrome();
      return true;
    default:
      return false;
  }
}


