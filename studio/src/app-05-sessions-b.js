/* ==========================================================================
   05b sessions: builder, speaking, dialogue, actions, summary
   ========================================================================== */

function setupBuilder() {
  if (!session || session.engine !== 'builder') return;
  const item = session.items[session.index];
  if (!item) { session.builder = null; return; }
  const tokens = item.sentence.tokens[session.lang] || [];
  session.builder = {
    bank: shuffle(tokens.map((text, key) => ({ text, key }))),
    built: [], checked: false, ok: false, hint: false,
  };
}

function builderBodyHtml() {
  const item = session.items[session.index];
  const l = LANG_MAP.get(session.lang);
  const s = item.sentence;
  const entry = s.t[l.id];
  if (!session.builder) setupBuilder();
  const b = session.builder;
  const tokens = s.tokens[session.lang] || [];
  const joined = b.built.map(x => x.text);
  return `<div class="session-body">
    <div class="session-kicker">${
      esc(s.situation)
    } · ${b.checked ? (b.ok ? 'Order correct' : 'Check your order') : 'Reorder the tokens'}</div>
    <div class="session-q">Build the ${esc(l.name)} sentence.</div>
    <div class="session-sub">${esc(s.en)}</div>
    <div class="row mt12">${audioBtn(entry[0], l.id)}<span class="tiny muted">Hear the model (device TTS)</span><button class="link-btn" data-action="session-play-audio">Play target</button></div>
    <div class="builder-area">
      <div class="builder-line ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}">
        ${b.built.length ? b.built.map((t, i) => `<button class="token" type="button" data-action="builder-remove" data-index="${i}">${esc(t.text)}</button>`).join('') : `<span class="tiny muted">Tap the tokens below in the right order.</span>`}
      </div>
      <div class="builder-bank">
        ${b.bank.map(t => {
          const used = b.built.some(x => x.key === t.key);
          return `<button class="token ${used ? 'used' : ''}" type="button" data-action="builder-add" data-key="${t.key}" ${used || b.checked ? 'disabled' : ''}>${esc(t.text)}</button>`;
        }).join('')}
      </div>
      ${b.hint ? `<div class="builder-hint">${icon('info')} ${esc(entry[1] || 'No romanisation for this line.')}</div>` : ''}
      ${b.checked ? `<div class="feedback ${b.ok ? 'good' : 'bad'}" style="margin-top:14px">${icon(b.ok ? 'check' : 'close')}<div><b>${b.ok ? 'Correct order.' : 'Not the course order.'}</b><br>Answer: <span dir="${l.dir}">${tokens.map(t => esc(t)).join(' ')}</span></div></div>` : ''}
    </div>
  </div>`;
}

function sessionSummaryHtml() {
  const l = LANG_MAP.get(session.lang) || activeLang();
  const scored = ['mc', 'vocab', 'builder'].includes(session.engine);
  const percent = session.attempts ? Math.round(session.correct / session.attempts * 100) : 0;
  const C = 2 * Math.PI * 40;
  const ringLabel = session.engine === 'vocab' ? 'recalled' : session.engine === 'builder' ? 'correct order' : 'score';
  const headline = session.engine === 'reader' ? 'Reading round complete.'
    : session.engine === 'speaking' ? 'Speaking round complete.'
    : session.engine === 'dialogue' ? 'Dialogue complete.'
    : session.engine === 'builder' ? 'Builder checked.'
    : session.engine === 'vocab' ? 'Review saved.'
    : 'Session complete.';
  const lines = [];
  if (session.engine === 'mc') lines.push(`${session.correct} correct of ${session.attempts} answered.`);
  if (session.engine === 'builder') lines.push(`${session.correct} correct order${session.correct === 1 ? '' : 's'} from ${session.attempts} check${session.attempts === 1 ? '' : 's'}.`);
  if (session.engine === 'vocab') lines.push(`${session.correct} self-rated recall${session.correct === 1 ? '' : 's'} from ${session.attempts} word${session.attempts === 1 ? '' : 's'}.`);
  if (session.engine === 'reader') lines.push(`${session.items.length} line${session.items.length === 1 ? '' : 's'} read with audio and meaning.`);
  if (session.engine === 'speaking') lines.push(`${session.attempts} line${session.attempts === 1 ? '' : 's'} attempted · ${session.skipped || 0} skipped. No pronunciation score is claimed.`);
  if (session.engine === 'dialogue') lines.push(`${session.items.length} lines in the role-play. The dialogue is now marked finished for this language.`);
  if (session.kind === 'sentenceQuiz' || session.kind === 'listening' || session.kind === 'quiz' || session.kind === 'wordListen' || session.kind === 'sound') {
    lines.push('The result is stored under Quizzes exactly as answered.');
  }
  const next = session.lessonId ? nextLessonAfter(session.lessonId) : null;
  return `<div class="session-summary">
    ${scored ? `<div class="big-ring">
      <svg viewBox="0 0 92 92" aria-hidden="true"><circle class="bg" cx="46" cy="46" r="40"></circle>
      <circle class="fg" cx="46" cy="46" r="40" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - percent / 100)).toFixed(1)}"></circle></svg>
      <b>${percent}%</b>
    </div><div class="tiny muted center" style="margin-top:-10px">${ringLabel}</div>` : `<div class="practice-icon" style="margin:4px auto 14px;width:56px;height:56px">${icon(session.engine === 'speaking' ? 'mic' : session.engine === 'dialogue' ? 'chat' : 'book')}</div>`}
    <h2>${esc(headline)}</h2>
    <p>${lines.map(esc).join(' ')}</p>
    ${session.lessonId ? `<div class="notice ${session.lessonJustCompleted ? 'info' : ''}" style="justify-content:center;margin-top:16px">${icon('check')}<div>${session.lessonJustCompleted ? 'Lesson marked complete. The record is saved on this device.' : 'This lesson was already in your completed record.'}</div></div>` : ''}
    <div class="summary-stats">
      ${session.engine === 'mc' ? `<div class="summary-stat"><b>${session.correct}</b><span>correct</span></div><div class="summary-stat"><b>${session.attempts}</b><span>answered</span></div>` : ''}
      ${session.engine === 'vocab' ? `<div class="summary-stat"><b>${session.attempts}</b><span>words</span></div><div class="summary-stat"><b>${session.correct}</b><span>recalled</span></div>` : ''}
      ${session.engine === 'builder' ? `<div class="summary-stat"><b>${session.correct}</b><span>correct</span></div><div class="summary-stat"><b>${session.attempts}</b><span>checks</span></div>` : ''}
      ${session.engine === 'reader' ? `<div class="summary-stat"><b>${session.items.length}</b><span>lines</span></div>` : ''}
      ${session.engine === 'speaking' ? `<div class="summary-stat"><b>${session.attempts}</b><span>attempts</span></div><div class="summary-stat"><b>${session.skipped || 0}</b><span>skipped</span></div>` : ''}
      ${session.engine === 'dialogue' ? `<div class="summary-stat"><b>${session.items.length}</b><span>lines</span></div><div class="summary-stat"><b>${esc(session.role === 'read' ? 'read' : 'role ' + session.role)}</b><span>mode</span></div>` : ''}
    </div>
    <div class="row mt24" style="justify-content:center">
      ${next ? `<button class="btn btn-primary" data-action="next-lesson" data-lesson="${next.lesson.id}">${icon('arrow')} Next lesson</button>` : ''}
      <button class="btn ${next ? 'btn-secondary' : 'btn-primary'}" data-action="close-session">Home</button>
      <button class="btn btn-ghost" data-action="go" data-route="progress">See progress</button>
    </div>
    <div class="progress-note center" style="margin-top:16px">Saved in this browser · ${fmtDateLong(Date.now())} · ${esc(l.name)}</div>
  </div>`;
}

function ensureSessionFinished() {
  if (!session || session.finished) return;
  session.finished = true;
  session.finishedAt = Date.now();
  if (session.engine === 'dialogue' && session.conversationId) {
    markConversationDone(session.lang, session.conversationId);
  }
  if (session.lessonId) {
    session.lessonJustCompleted = markLessonDone(session.lang, session.lessonId);
    if (session.lessonJustCompleted) UI.pendingLesson = null;
  }
  logActivity(2);
  if (session.saveResult) recordQuizResult(session);
  save();
}

function nextLessonAfter(id) {
  const idx = LESSON_LIST.findIndex(x => x.lesson.id === id);
  if (idx < 0) return null;
  for (let i = idx + 1; i < LESSON_LIST.length; i++) {
    if (!lessonDone(state.lang, LESSON_LIST[i].lesson.id)) return LESSON_LIST[i];
  }
  return LESSON_LIST.find(x => !lessonDone(state.lang, x.lesson.id)) || null;
}

function sessionNext() {
  if (!session) return;
  session.index++;
  session.answered = false;
  session.chosen = null;
  session.flashRevealed = false;
  session.speech = null;
  session.revealLine = false;
  session.spokenFor = -1;
  if (session.engine === 'builder') setupBuilder();
  renderSession();
}

function closeSession() {
  closeOverlay();
  if (state.onboarded) go('dashboard');
  renderChrome();
}

function handleSessionAction(action, el) {
  if (!session) return false;
  const data = el ? el.dataset : {};
  if (action === 'close-session') { closeSession(); return true; }
  if (action === 'reveal-word') { session.flashRevealed = true; renderSession(); return true; }
  if (action === 'grade-word') {
    const grade = data.grade;
    const item = session.items[session.index];
    if (!item || !['again', 'hard', 'good', 'easy'].includes(grade)) return true;
    applyGrade(session.lang, item.word.id, grade);
    session.attempts++;
    if (grade !== 'again') session.correct++;
    session.results.push({ word: item.word.id, grade });
    logActivity(1);
    save();
    sessionNext();
    return true;
  }
  if (action === 'session-next') {
    if (session.engine === 'mc' && !session.answered) return true;
    if (session.engine === 'builder' && session.builder && !session.builder.checked) return true;
    sessionNext();
    return true;
  }
  if (action === 'session-choice') {
    if (session.answered) return true;
    const idx = Number(data.index);
    const item = session.items[session.index];
    if (!item || !item.choices[idx]) return true;
    session.answered = true;
    session.chosen = idx;
    const ok = idx === item.correctIndex;
    session.attempts++;
    if (ok) session.correct++;
    if (item.wordId) applyGrade(session.lang, item.wordId, ok ? 'good' : 'again');
    if (item.sentenceId) markSentenceSeen(session.lang, item.sentenceId);
    const skill = item.skill || (session.kind === 'listening' ? 'listening' : 'quiz');
    bumpSkill(session.lang, skill, ok);
    logActivity(1);
    save();
    renderSession();
    return true;
  }
  if (action === 'session-play-audio') {
    const item = session.items[session.index];
    if (item && item.audio) speak(item.audio.text, item.audio.lang || session.lang);
    return true;
  }
  if (action === 'builder-add') {
    if (!session.builder || session.builder.checked) return true;
    const key = Number(data.key);
    const token = session.builder.bank.find(t => t.key === key);
    if (!token || session.builder.built.some(t => t.key === key)) return true;
    session.builder.built.push(token);
    renderSession();
    return true;
  }
  if (action === 'builder-remove') {
    if (!session.builder || session.builder.checked) return true;
    const i = Number(data.index);
    if (i >= 0 && i < session.builder.built.length) session.builder.built.splice(i, 1);
    renderSession();
    return true;
  }
  if (action === 'builder-clear') {
    if (session.builder && !session.builder.checked) session.builder.built = [];
    renderSession();
    return true;
  }
  if (action === 'builder-hint') {
    if (session.builder) session.builder.hint = true;
    renderSession();
    return true;
  }
  if (action === 'builder-check') {
    if (!session.builder || session.builder.checked) return true;
    const item = session.items[session.index];
    if (!item) return true;
    const tokens = item.sentence.tokens[session.lang] || [];
    const built = session.builder.built.map(t => t.text);
    if (built.length !== tokens.length) return true;
    const ok = built.every((t, i) => t === tokens[i]);
    session.builder.checked = true;
    session.builder.ok = ok;
    session.attempts++;
    if (ok) session.correct++;
    bumpSkill(session.lang, 'builder', ok);
    markSentenceSeen(session.lang, item.sentence.id);
    logActivity(1);
    save();
    renderSession();
    return true;
  }
  if (action === 'builder-retry') {
    if (!session.builder) return true;
    session.builder = { ...session.builder, built: [], checked: false, ok: false };
    renderSession();
    return true;
  }
  if (action === 'builder-next') {
    if (session.builder && session.builder.checked) sessionNext();
    return true;
  }
  if (action === 'recognize') { startSpeechRecognition(); return true; }
  if (action === 'stop-recognition') {
    if (activeRecognition) { try { activeRecognition.stop(); } catch (err) { /* ignore */ } }
    return true;
  }
  if (action === 'speak-self') {
    const ok = data.ok === '1';
    selfReportSpeaking(ok);
    return true;
  }
  if (action === 'speak-skip') {
    session.skipped = (session.skipped || 0) + 1;
    sessionNext();
    return true;
  }
  if (action === 'dialogue-role') {
    session.role = data.role === 'B' ? 'B' : data.role === 'read' ? 'read' : 'A';
    session.revealLine = session.role === 'read';
    session.spokenFor = -1;
    renderSession();
    return true;
  }
  if (action === 'dialogue-reveal') {
    session.revealLine = true;
    renderSession();
    return true;
  }
  if (action === 'dialogue-play') {
    const item = session.items[session.index];
    const entry = item.sentence.t[session.lang];
    if (entry) speak(entry[0], session.lang);
    return true;
  }
  if (action === 'next-lesson') {
    const next = LESSON_MAP.get(data.lesson);
    closeOverlay();
    if (next) startLessonById(next.lesson.id);
    return true;
  }
  return false;
}

/* ---------- builder action buttons ---------- */
function builderActionsHtml() {
  if (!session.builder) return '';
  const b = session.builder;
  const tokens = (session.items[session.index].sentence.tokens[session.lang] || []);
  if (b.checked) {
    return `<div class="session-actions">
      <button class="btn btn-primary" data-action="builder-next">${session.index === session.items.length - 1 ? 'See summary' : 'Next sentence'} ${icon('arrow')}</button>
      ${!b.ok ? `<button class="btn btn-secondary" data-action="builder-retry">Try again</button>` : ''}
      <button class="btn btn-ghost" data-action="close-session">Close</button>
    </div>`;
  }
  return `<div class="session-actions" style="justify-content:flex-start">
    <button class="btn btn-primary" data-action="builder-check" ${b.built.length !== tokens.length ? 'disabled' : ''}>Check order</button>
    <button class="btn btn-secondary" data-action="builder-clear">Clear</button>
    <button class="btn btn-ghost" data-action="builder-hint">${icon('info')} Hint</button>
    <button class="btn btn-ghost" data-action="close-session">Close</button>
  </div>`;
}

/* ---------- speaking ---------- */
function speakingBodyHtml() {
  const item = session.items[session.index];
  const s = item.sentence;
  const l = LANG_MAP.get(session.lang);
  const entry = s.t[l.id];
  if (!session.speech) {
    session.speech = { forIndex: session.index, transcript: '', match: 0, status: 'idle', error: '', attempted: false, counted: false, selfOk: null };
  }
  const sp = session.speech;
  const supported = recognitionSupported();
  return `<div class="session-body">
    <div class="session-kicker">${esc(s.situation)} · try it aloud</div>
    <div class="session-q">Read this line out loud.</div>
    <div class="session-center" style="justify-content:flex-start;align-items:flex-start;text-align:left;padding-top:4px">
      <div class="session-target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}" style="font-size:clamp(28px,5vw,42px);text-align:${l.dir === 'rtl' ? 'right' : 'left'}">${esc(entry[0])}</div>
      ${hasRoman() ? `<div class="session-roman">${esc(entry[1])}</div>` : ''}
      <div class="session-english">${esc(glossFor(s, l.id))}</div>
      <div class="row mt8">${audioBtn(entry[0], l.id)}<span class="tiny muted">Listen first · device TTS</span></div>
      <div class="builder-note" style="width:100%;margin-top:14px">${icon('info')}<div>${supported ? 'The microphone compares the raw transcript to the written line. It does not assess pronunciation, accent or tone quality.' : 'This browser has no speech recognition. Read the line aloud, then record your attempt honestly. No score is invented.'}</div></div>
      ${supported ? `<div class="row mt12" style="justify-content:flex-start">
        ${sp.status === 'listening'
          ? `<button class="btn btn-danger btn-sm" data-action="stop-recognition"><span class="recording-dot"></span> Stop recording</button>`
          : `<button class="btn btn-teal btn-sm" data-action="recognize">${icon('mic')} Record my voice</button>`}
        ${sp.attempted ? `<button class="btn btn-ghost btn-sm" data-action="recognize">Try again</button>` : ''}
      </div>` : `<div class="row mt12">
        <button class="btn btn-teal btn-sm" data-action="speak-self" data-ok="1">${icon('check')} I said it</button>
        <button class="btn btn-secondary btn-sm" data-action="speak-self" data-ok="0">Not yet</button>
      </div>`}
      ${sp.transcript ? `<div class="transcript-box"><b>What the browser heard:</b> “${esc(sp.transcript)}”</div>
        <div class="match-bar"><span style="width:${clamp(sp.match, 0, 100)}%"></span></div>
        <div class="tiny muted mt8">Raw transcript match: ${Math.round(sp.match)}%. This is a text comparison, not a pronunciation score.</div>` : ''}
      ${sp.status === 'listening' ? `<div class="tiny muted mt8"><span class="recording-dot"></span>Listening… speak the line now.</div>` : ''}
      ${sp.error ? `<div class="feedback bad mt12">${icon('alert')}<div>${esc(sp.error === 'not-allowed' ? 'Microphone permission was blocked. Allow it in the browser or use the self-check.' : 'The browser did not return a transcript. Try again closer to the microphone, or use the self-check.')}</div></div>` : ''}
      ${sp.attempted ? `<div class="feedback good mt12">${icon('check')}<div>Attempt recorded.${sp.selfOk === false ? ' You marked this one as “not yet”; try it again when ready.' : ''}</div></div>` : ''}
    </div>
  </div>`;
}
function speakingActionsHtml() {
  const sp = session.speech || {};
  return `<div class="session-actions">
    ${sp.attempted
      ? `<button class="btn btn-primary" data-action="session-next">${session.index === session.items.length - 1 ? 'See summary' : 'Next line'} ${icon('arrow')}</button>`
      : ''}
    <button class="btn btn-ghost" data-action="speak-skip">Skip this line</button>
    <button class="btn btn-ghost" data-action="close-session">Close</button>
  </div>`;
}
function selfReportSpeaking(ok) {
  if (!session || !session.speech) return;
  const sp = session.speech;
  if (sp.attempted) return;
  sp.attempted = true;
  sp.selfOk = ok;
  session.attempts++;
  bumpSkill(session.lang, 'speaking', false);
  const item = session.items[session.index];
  if (item && item.sentence) markSentenceSeen(session.lang, item.sentence.id);
  logActivity(1);
  save();
  renderSession();
}
function startSpeechRecognition() {
  if (!session || session.engine !== 'speaking') return;
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) { toast('This browser does not expose speech recognition.'); return; }
  const item = session.items[session.index];
  const l = LANG_MAP.get(session.lang);
  const target = item.sentence.t[l.id][0];
  if (!session.speech) session.speech = { forIndex: session.index, transcript: '', match: 0, status: 'idle', error: '', attempted: false, counted: false };
  const sp = session.speech;
  try {
    if (activeRecognition) { try { activeRecognition.abort(); } catch (err) { /* ignore */ } }
    const rec = new Ctor();
    rec.lang = l.tts;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    sp.status = 'listening';
    sp.error = '';
    sp.transcript = '';
    sp.counted = false;
    sp.attempted = false;
    activeRecognition = rec;
    renderSession();
    rec.onresult = (event) => {
      if (!session || session.speech !== sp) return;
      let text = '';
      for (let i = 0; i < event.results.length; i++) text += event.results[i][0].transcript + ' ';
      sp.transcript = text.trim();
      sp.match = Math.round(similarity(sp.transcript, target) * 100);
      sp.status = 'heard';
      renderSession();
    };
    rec.onerror = (event) => {
      if (!session || session.speech !== sp) return;
      sp.status = 'error';
      sp.error = (event && event.error) || 'no-speech';
      renderSession();
    };
    rec.onend = () => {
      activeRecognition = null;
      if (!session || session.speech !== sp) return;
      if (sp.status === 'listening') sp.status = 'idle';
      if (sp.transcript && !sp.counted) {
        sp.counted = true;
        sp.attempted = true;
        session.attempts++;
        bumpSkill(session.lang, 'speaking', sp.match >= 70);
        if (item && item.sentence) markSentenceSeen(session.lang, item.sentence.id);
        logActivity(1);
        save();
      }
      renderSession();
    };
    rec.start();
  } catch (err) {
    sp.status = 'error'; sp.error = 'start-failed'; renderSession();
  }
}
function similarity(a, b) {
  const norm = s => String(s || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .trim();
  const A = norm(a), B = norm(b);
  if (!A && !B) return 1;
  const max = Math.max(A.length, B.length);
  if (!max) return 0;
  const dp = new Array(B.length + 1);
  for (let j = 0; j <= B.length; j++) dp[j] = j;
  for (let i = 1; i <= A.length; i++) {
    let prev = dp[0]; dp[0] = i;
    for (let j = 1; j <= B.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (A[i - 1] === B[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return clamp(1 - dp[B.length] / max, 0, 1);
}

/* ---------- dialogue ---------- */
function dialogueBodyHtml() {
  const item = session.items[session.index];
  const s = item.sentence;
  const l = LANG_MAP.get(session.lang);
  const entry = s.t[l.id];
  const c = CONV_MAP.get(session.conversationId);
  if (!session.role) {
    return `<div class="session-body">
      <div class="kicker">${icon('chat')} ${esc(c.place)} · ${esc(c.level)}</div>
      <div class="session-q">${esc(c.title)}</div>
      <div class="session-sub" style="max-width:560px">${esc(c.blurb)}</div>
      <div class="builder-note mt16">${icon('target')}<div><b>Goal:</b> ${esc(c.goal)}</div></div>
      <div class="divider"></div>
      <div class="kicker" style="margin-bottom:8px">Choose how you want to rehearse</div>
      <div class="row">
        <button class="btn btn-primary" data-action="dialogue-role" data-role="A">${icon('chat')} Role A</button>
        <button class="btn btn-secondary" data-action="dialogue-role" data-role="B">${icon('chat')} Role B</button>
        <button class="btn btn-ghost" data-action="dialogue-role" data-role="read">Just read together</button>
      </div>
      <div class="progress-note">You can hear every line with device TTS. Your own lines stay hidden until you reveal them. A role-play is a rehearsal, not an accent test.</div>
    </div>`;
  }
  const userLine = session.role !== 'read' && item.line.who === session.role;
  const hidden = userLine && !session.revealLine;
  return `<div class="session-body">
    <div class="session-kicker">Line ${session.index + 1} of ${session.items.length} · ${session.role === 'read' ? 'read together' : 'you are ' + esc(session.role)}</div>
    <div class="dialogue-session">
      <div class="dialogue-line ${item.line.who === 'B' ? 'b' : ''}">
        <span class="dialogue-who">${esc(item.line.who)}</span>
        <div class="dialogue-bubble">
          <div class="role-tag">${userLine ? 'Your line' : session.role === 'read' ? 'Dialogue line' : 'Partner'}</div>
          <div class="dialogue-native ${hidden ? 'dialogue-hidden' : ''} ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</div>
          ${hidden ? `<div class="tiny muted mt8">Try the line before you reveal it.</div>` : hasRoman() ? `<div class="dialogue-roman">${esc(entry[1])}</div>` : ''}
          <div class="dialogue-en">${esc(glossFor(s, l.id))}</div>
          <div class="dialogue-controls">
            ${audioBtn(entry[0], l.id)}
            ${hidden ? `<button class="btn btn-soft btn-sm" data-action="dialogue-reveal">Reveal my line</button>` : ''}
          </div>
        </div>
      </div>
      <div class="builder-note mt16">${icon('info')}<div>${userLine ? 'Say your line aloud, then reveal it to check. The audio button plays the model.' : 'Read or listen to the partner’s line, then continue.'} ${session.role === 'read' ? '' : 'Your own lines are hidden until you choose to reveal them.'}</div></div>
    </div>
  </div>`;
}
function dialogueActionsHtml() {
  if (!session.role) return '';
  const item = session.items[session.index];
  const userLine = session.role !== 'read' && item.line.who === session.role;
  return `<div class="session-actions">
    ${userLine && !session.revealLine ? `<button class="btn btn-secondary" data-action="dialogue-reveal">Reveal my line</button>` : ''}
    <button class="btn btn-primary" data-action="session-next">${session.index === session.items.length - 1 ? 'Finish dialogue' : 'Next line'} ${icon('arrow')}</button>
    <button class="btn btn-ghost" data-action="dialogue-play">${icon('volume')} Play line</button>
  </div>`;
}
