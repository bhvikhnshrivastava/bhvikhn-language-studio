/* ==========================================================================
   03c pages: listening, speaking, quizzes, revision
   ========================================================================== */

function accuracyText(correct, attempts) {
  return attempts ? `${Math.round(correct / attempts * 100)}%` : '—';
}
function skillAccuracy(langId, key) {
  const s = skillFor(langId);
  const x = s[key] || { attempts: 0, correct: 0 };
  return { attempts: x.attempts || 0, correct: x.correct || 0, pct: x.attempts ? Math.round((x.correct || 0) / x.attempts * 100) : 0 };
}

function pageListening(page) {
  const l = activeLang();
  const ls = skillAccuracy(l.id, 'listening');
  const recent = state.quizResults.filter(r => r.kind === 'listening' || r.kind === 'sound').slice(0, 4);
  page.innerHTML = `
  ${pageHead({
    kicker: `Listening · ${esc(l.name)}`,
    title: 'Hear it before you read it.',
    sub: `The line is played through your device’s ${esc(l.name)} voice. Choose the meaning first, then reveal the text. No microphone is needed.`,
    actions: `<button class="btn btn-primary" data-action="start-listening">${icon('play')} Start listening drill</button>`,
  })}
  <div class="stats">
    <div class="stat"><div class="stat-label">Listening answers</div><div class="stat-value">${ls.attempts}</div><div class="stat-note">Across this language</div></div>
    <div class="stat"><div class="stat-label">Correct</div><div class="stat-value">${ls.attempts ? ls.correct : '—'}</div><div class="stat-note">${ls.attempts ? accuracyText(ls.correct, ls.attempts) + ' accuracy' : 'No answers yet'}</div></div>
    <div class="stat"><div class="stat-label">Device voice</div><div class="stat-value" style="font-size:17px;line-height:1.35;margin-top:12px">${esc(voiceFor(l.id) ? 'Available' : 'Default only')}</div><div class="stat-note">${esc(voiceStatus(l.id).text)}</div></div>
    <div class="stat"><div class="stat-label">Audio source</div><div class="stat-value" style="font-size:17px;line-height:1.35;margin-top:12px">Device TTS</div><div class="stat-note">Not a studio recording</div></div>
  </div>
  <div class="practice-grid mt24">
    <div class="practice-card">
      <div class="practice-icon teal">${icon('headphones')}</div>
      <h3>Meaning first</h3>
      <p>Hear eight sentences. Choose the English meaning before the target text is revealed.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-listening" data-count="8">Start drill ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon violet">${icon('ear')}</div>
      <h3>Focus sounds</h3>
      <p>Hear an example word and choose the sound it contains. Built from this language’s focus chart.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-sound" data-count="8">Practise sounds ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon amber">${icon('book')}</div>
      <h3>Word ear</h3>
      <p>Listen to ten core words and choose the English meaning. Good for a short commute.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-word-listen" data-count="10">Train words ${icon('arrow')}</button>
    </div>
  </div>
  <div class="grid g2 mt24">
    <div class="card">
      <div class="kicker">Recent listening</div>
      ${recent.length ? `<div class="review-list">${recent.map(r => `<div class="review-row">
        <span class="status-dot">${icon('headphones')}</span>
        <span style="flex:1"><b style="font-size:12px">${esc(r.title)}</b><span class="en">${esc((LANG_MAP.get(r.lang) || {}).name || '')} · ${fmtDate(r.at)}</span></span>
        <span class="pill blue">${r.score} / ${r.total}</span>
      </div>`).join('')}</div>` : `<div class="empty-inline">No listening results yet for this browser. Finish a drill and its honest score appears here.</div>`}
    </div>
    <div class="card">
      <div class="kicker teal">What the numbers mean</div>
      <p class="small muted" style="line-height:1.7">Listening accuracy is simply correct choices divided by answered listening questions. It is not a CEFR level. The TTS voice is synthetic: it gives you a reliable model of the written line, but it can flatten the natural rhythm of a real speaker.</p>
      <div class="notice info mt12" style="padding:11px">${icon('info')}<div>Test a voice in <a class="link-btn" href="#/settings">Settings</a> before relying on it. Some systems ship no voice for smaller languages.</div></div>
    </div>
  </div>`;
}

function pageSpeaking(page) {
  const l = activeLang();
  const supported = recognitionSupported();
  const sp = skillFor(l.id).speaking;
  const tips = (l.pron || []).slice(0, 3);
  page.innerHTML = `
  ${pageHead({
    kicker: `Speaking · ${esc(l.name)}`,
    title: 'Say it out loud. Keep the evidence honest.',
    sub: `Read a line, record yourself where the browser supports it, and compare the transcript. A transcript is not an accent score. Where recognition is unavailable, the studio asks you to self-check instead of inventing a result.`,
    actions: `<button class="btn btn-primary" data-action="start-speaking">${icon('mic')} Start read-aloud</button>`,
  })}
  <div class="notice ${supported ? 'info' : ''} mb16" id="recognition-note">${icon(supported ? 'mic' : 'alert')}
    <div><strong>${supported ? 'Speech recognition is available in this browser.' : 'This browser does not expose speech recognition.'}</strong>
    ${supported ? 'Recording is started by you, used once, and never stored by the studio. The match percentage compares the raw transcript with the written line — nothing more.' : 'You can still practise aloud: listen to the model, read the line, then mark your own attempt. No score will be invented.'}</div>
  </div>
  <div class="stats">
    <div class="stat"><div class="stat-label">Speaking attempts</div><div class="stat-value">${sp.attempts || 0}</div><div class="stat-note">Lines tested aloud</div></div>
    <div class="stat"><div class="stat-label">Transcript matches</div><div class="stat-value">${sp.matched || 0}</div><div class="stat-note">Raw word/character match over 70%</div></div>
    <div class="stat"><div class="stat-label">Recognition</div><div class="stat-value" style="font-size:17px;line-height:1.35;margin-top:12px">${supported ? 'Available' : 'Not available'}</div><div class="stat-note">Browser capability</div></div>
    <div class="stat"><div class="stat-label">Audio model</div><div class="stat-value" style="font-size:17px;line-height:1.35;margin-top:12px">Device TTS</div><div class="stat-note">${esc(voiceStatus(l.id).text)}</div></div>
  </div>
  <div class="practice-grid mt24">
    <div class="practice-card">
      <div class="practice-icon violet">${icon('mic')}</div>
      <h3>Guided read-aloud</h3>
      <p>Six short lines, one at a time. Listen, speak, optionally record, then reveal the comparison.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-speaking">Start ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon teal">${icon('chat')}</div>
      <h3>Role-play</h3>
      <p>Take one side of a real course dialogue. Your lines stay hidden until you try them.</p>
      <button class="btn btn-secondary btn-sm" data-action="open-conversation" data-id="c1">Open a dialogue ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon amber">${icon('headphones')}</div>
      <h3>Shadow a line</h3>
      <p>Listen to the model, pause, copy the rhythm. Use any sentence from the library.</p>
      <button class="btn btn-secondary btn-sm" data-action="go" data-route="sentences">Open sentences ${icon('arrow')}</button>
    </div>
  </div>
  <div class="grid g2 mt24">
    <div class="card">
      <div class="spread mb10"><h3 class="serif" style="font-size:21px">Lines to try now</h3><span class="tiny muted">${esc(l.name)}</span></div>
      <div class="audio-list">
        ${SENT_LIST.slice(0, 6).map(s => {
          const entry = s.t[l.id];
          return `<div class="audio-row">
            <button class="audio-btn" type="button" data-action="speak" data-text="${esc(entry[0])}" data-lang="${l.id}" aria-label="Hear the line">${icon('volume')}</button>
            <div class="audio-row-copy"><b dir="${l.dir}" lang="${esc(l.tts)}">${esc(entry[0])}</b><span>${esc(glossFor(s, l.id))}</span></div>
            <button class="btn btn-ghost btn-sm" type="button" data-action="start-speak-one" data-id="${s.id}">Try ${icon('chevron')}</button>
          </div>`;
        }).join('')}
      </div>
    </div>
    <div class="card">
      <div class="kicker">A fair speaking routine</div>
      <div class="stack mt12">
        ${(tips.length ? tips.map(t => `<div class="rule"><b>${esc(t.title)}</b><p>${esc(t.text)}</p></div>`).join('') : `<div class="rule"><b>Listen, then speak</b><p>Play the line once. Pause. Repeat it without reading. Then compare what you said with the written line.</p></div>`)}
        <div class="rule"><b>No pronunciation score is claimed</b><p>The browser may return a transcript, and the studio shows its raw match. That is a text comparison, not an assessment of your accent.</p></div>
      </div>
    </div>
  </div>`;
}

function pageQuizzes(page) {
  const l = activeLang();
  const quiz = skillAccuracy(l.id, 'quiz');
  const recent = state.quizResults.slice(0, 8);
  page.innerHTML = `
  ${pageHead({
    kicker: `Quizzes · ${esc(l.name)}`,
    title: 'Check what stayed.',
    sub: `Every question is drawn from the same ${WORD_LIST.length} words, ${SENT_LIST.length} sentences and ${LANG_LIST.length} phrasebooks. Results are recorded exactly as answered, with no rounding up and no invented pass mark.`,
    actions: `<button class="btn btn-primary" data-action="start-quiz">${icon('quiz')} Mixed quiz · 10</button>`,
  })}
  <div class="stats">
    <div class="stat"><div class="stat-label">Quiz answers</div><div class="stat-value">${quiz.attempts}</div><div class="stat-note">All quiz modes</div></div>
    <div class="stat"><div class="stat-label">Quiz accuracy</div><div class="stat-value">${quiz.attempts ? quiz.pct + '%' : '—'}</div><div class="stat-note">${quiz.attempts ? `${quiz.correct} correct of ${quiz.attempts}` : 'No answers yet'}</div></div>
    <div class="stat"><div class="stat-label">Words mastered</div><div class="stat-value">${langStats(l.id).statuses.mastered}</div><div class="stat-note">From spaced recall</div></div>
    <div class="stat"><div class="stat-label">Results saved</div><div class="stat-value">${state.quizResults.length}</div><div class="stat-note">On this device</div></div>
  </div>
  <div class="practice-grid mt24">
    <div class="practice-card">
      <div class="practice-icon violet">${icon('quiz')}</div>
      <h3>Mixed check</h3><p>Ten questions: word meaning, target recall, sentence reading and listening.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-quiz">Start ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon teal">${icon('book')}</div>
      <h3>Vocabulary check</h3><p>Ten core words alternating English-to-target and target-to-English.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-word-quiz">Start ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon amber">${icon('message')}</div>
      <h3>Sentence check</h3><p>Eight full sentences. Choose the English meaning while the target stays visible.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-sentence-quiz">Start ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon teal">${icon('headphones')}</div>
      <h3>Listening check</h3><p>Six lines played aloud. The target text stays hidden until you answer.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-listening" data-count="6">Start ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon amber">${icon('layers')}</div>
      <h3>Builder check</h3><p>Four scrambled sentences. Rebuild the target word order and check it.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-builder" data-count="4">Start ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon violet">${icon('ear')}</div>
      <h3>Sound check</h3><p>Eight focus sounds from the writing system, tested by ear.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-sound" data-count="8">Start ${icon('arrow')}</button>
    </div>
    <div class="practice-card">
      <div class="practice-icon amber">${icon('sparkle')}</div>
      <h3>Phrasebook check</h3><p>Eight questions from the ${esc(phraseSourceLabel())} phrasebook, mixing meanings with equivalents.</p>
      <button class="btn btn-secondary btn-sm" data-action="start-phrase-quiz" data-count="8">Start ${icon('arrow')}</button>
    </div>
  </div>
  <div class="card mt24">
    <div class="spread mb10"><h3 class="serif" style="font-size:21px">Recent results</h3><span class="tiny muted">Stored on this device</span></div>
    ${recent.length ? `<div class="review-list">${recent.map(r => {
      const lang = LANG_MAP.get(r.lang);
      const width = pct(r.score, r.total);
      return `<div class="review-row">
        <span class="recent-icon">${icon('quiz')}</span>
        <span style="flex:1;min-width:0"><b style="font-size:12px">${esc(r.title)}</b><span class="en">${esc(lang ? lang.name : '')} · ${fmtDate(r.at)}</span></span>
        <span class="meter" style="width:70px;flex:0 0 70px"><span style="width:${width}%"></span></span>
        <span class="pill ${width >= 80 ? 'teal' : width >= 50 ? 'amber' : 'rose'}">${r.score} / ${r.total}</span>
      </div>`;
    }).join('')}</div>` : `<div class="empty-inline">No quiz results yet. Finish a quiz and it will be listed here exactly as scored.</div>`}
    <div class="progress-note">A result is only “correct” when the chosen answer is the course answer. Skipped lines are not counted as correct. No result is edited after the fact.</div>
  </div>`;
}

function reviewWordRows() {
  const l = activeLang();
  let list = WORD_LIST.map(w => ({ w, st: wordState(l.id, w.id) }));
  if (UI.revStatus !== 'all') list = list.filter(x => statusOf(x.st) === UI.revStatus);
  list.sort((a, b) => {
    const rank = { needs: 0, learning: 1, new: 2, mastered: 3 };
    const d = rank[statusOf(a.st)] - rank[statusOf(b.st)];
    if (d) return d;
    return (a.st && a.st.due ? a.st.due : 0) - (b.st && b.st.due ? b.st.due : 0);
  });
  if (!list.length) return `<div class="empty-inline">No words in this status for ${esc(l.name)} yet.</div>`;
  return list.map(({ w, st }) => `<div class="review-row">
    <button class="audio-btn" type="button" data-action="speak" data-text="${esc(w.t[l.id][0])}" data-lang="${l.id}" aria-label="Play word">${icon('volume')}</button>
    <span style="flex:1;min-width:0"><span class="target" dir="${l.dir}" lang="${esc(l.tts)}">${esc(w.t[l.id][0])}</span><span class="en">${esc(glossFor(w, l.id))}</span><br><span class="tiny muted">${esc(w.category)} · ${esc(dueLabel(st))}</span></span>
    ${statusPill(st)}
    <button class="btn btn-ghost btn-sm" data-action="open-word" data-id="${w.id}">Open</button>
  </div>`).join('');
}
function refreshReviewRows() {
  const el = document.getElementById('review-rows');
  if (el) el.innerHTML = reviewWordRows();
  const count = document.getElementById('review-count');
  if (count) count.textContent = `${filteredReviewCount()} words shown`;
}
function filteredReviewCount() {
  const l = activeLang();
  return WORD_LIST.filter(w => UI.revStatus === 'all' || statusOf(wordState(l.id, w.id)) === UI.revStatus).length;
}
function forecastHtml(langId) {
  const days = forecast(langId, 7);
  const max = Math.max(1, ...days.map(d => d.count));
  return `<div class="forecast">
    ${days.map((d, i) => `<div class="forecast-day">
      <div class="forecast-track"><span style="height:${d.count ? Math.max(12, Math.round(d.count / max * 100)) : 3}%"></span></div>
      <b>${d.count}</b><small>${i === 0 ? 'Today' : new Date(d.day).toLocaleDateString(undefined, { weekday: 'short' })}</small>
    </div>`).join('')}
  </div>`;
}

function pageRevision(page) {
  const l = activeLang();
  const s = langStats(l.id);
  page.innerHTML = `
  ${pageHead({
    kicker: `Revision · ${esc(l.name)}`,
    title: 'Review only what is ready.',
    sub: `This is a simple spaced-repetition queue, not a streak machine. A word becomes due when its interval ends; your honest grade chooses the next interval. Nothing is marked mastered by opening this page.`,
    actions: `<button class="btn btn-primary" data-action="start-review">${icon('refresh')} ${s.due ? `Review ${s.due} due` : 'Review now'}</button>`,
  })}
  <div class="status-summary">
    ${[['new', s.statuses.new], ['learning', s.statuses.learning], ['needs', s.statuses.needs], ['mastered', s.statuses.mastered]].map(([key, n]) => {
      const meta = STATUS_META[key];
      return `<div class="status-card"><span class="dot ${meta.dot}"></span><b>${n}</b><span>${meta.label} · of ${s.wordsTotal} words</span></div>`;
    }).join('')}
  </div>
  <div class="grid g2 mt24">
    <div class="card">
      <div class="spread mb12"><div><div class="kicker amber">Due now</div><h3 class="serif" style="font-size:25px;margin-top:4px">${s.due ? `${s.due} ${s.due === 1 ? 'word' : 'words'} to revisit` : 'Nothing waiting'}</h3></div><button class="btn btn-primary btn-sm" data-action="start-review" ${s.due ? '' : 'disabled'}>Start review</button></div>
      <p class="small muted">If nothing is due, a review session will preview the nearest words in your queue and label them as extra practice. Grades still move the schedule forward honestly.</p>
      <div class="divider"></div>
      <div class="kicker" style="margin-bottom:6px">Next seven days</div>
      ${forecastHtml(l.id)}
      <div class="progress-note">Forecast counts scheduled reviews, not words learned or a promise of fluency.</div>
    </div>
    <div class="card">
      <div class="kicker">How a grade changes the queue</div>
      <div class="rule"><b>Again</b><p>Ten minutes, a lower ease. The word returns today. It is not hidden.</p></div>
      <div class="rule"><b>Hard</b><p>A short interval that grows slowly. Useful when recall took real effort.</p></div>
      <div class="rule"><b>Good</b><p>The normal interval, multiplied by the word’s current ease.</p></div>
      <div class="rule"><b>Easy</b><p>A longer interval and a slightly higher ease. Use it only when recall was immediate.</p></div>
      <div class="notice info mt12" style="padding:11px">${icon('info')}<div>Mastered needs an interval of 21 days or more and three successful recalls. Any word can fall back to “Needs revision” when its review is due.</div></div>
    </div>
  </div>
  <div class="section-head">
    <div><div class="section-title">Your word queue</div><div class="section-sub">Ordered by memory status and next due date.</div></div>
    <select class="select" id="rev-status" aria-label="Filter review words">
      <option value="all" ${UI.revStatus === 'all' ? 'selected' : ''}>All statuses</option>
      <option value="new" ${UI.revStatus === 'new' ? 'selected' : ''}>New</option>
      <option value="learning" ${UI.revStatus === 'learning' ? 'selected' : ''}>Learning</option>
      <option value="needs" ${UI.revStatus === 'needs' ? 'selected' : ''}>Needs revision</option>
      <option value="mastered" ${UI.revStatus === 'mastered' ? 'selected' : ''}>Mastered</option>
    </select>
  </div>
  <div class="spread mb10"><span class="tiny muted" id="review-count">${filteredReviewCount()} words shown</span><span class="tiny muted">New words are introduced through lessons and vocabulary practice.</span></div>
  <div class="review-list" id="review-rows">${reviewWordRows()}</div>`;
}
