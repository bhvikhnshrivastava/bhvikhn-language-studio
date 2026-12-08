/* ==========================================================================
   03d pages: progress, settings
   ========================================================================== */

function heatmapHtml(days = 84) {
  const now = new Date();
  const cells = [];
  let activeDays = 0;
  for (let i = days - 1; i >= 0; i--) {
    const key = shiftDay(-i);
    const n = state.activity[key] || 0;
    if (n > 0) activeDays++;
    const level = n >= 12 ? 4 : n >= 6 ? 3 : n >= 3 ? 2 : n > 0 ? 1 : 0;
    cells.push(`<span class="heat-cell ${i === 0 ? 'today' : ''}" data-c="${level}" title="${esc(key)} · ${n} ${n === 1 ? 'action' : 'actions'}"></span>`);
  }
  return `<div class="heatmap-wrap"><div class="heatmap">${cells.join('')}</div></div>
    <div class="spread mt12"><span class="tiny muted">Last ${days} days · ${activeDays} active</span>
      <div class="heat-legend"><span>less</span><i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>more</span></div>
    </div>`;
}

function progressSummary(langId) {
  const s = langStats(langId);
  const skills = skillFor(langId);
  const rows = [
    ['Listening', skills.listening.attempts, skills.listening.correct, `${skills.listening.correct} / ${skills.listening.attempts} answers`],
    ['Quiz', skills.quiz.attempts, skills.quiz.correct, `${skills.quiz.correct} / ${skills.quiz.attempts} answers`],
    ['Builder', skills.builder.attempts, skills.builder.correct, `${skills.builder.correct} / ${skills.builder.attempts} checks`],
  ];
  return { s, skills, rows };
}

function pageProgress(page) {
  const l = activeLang();
  const ps = progressSummary(l.id);
  const totals = LANG_LIST.reduce((acc, lang) => {
    const s = langStats(lang.id);
    acc.lessons += s.lessonsDone; acc.words += s.wordsSeen; acc.due += s.due;
    acc.convs += s.conversationsDone; acc.sentences += s.sentencesOpened;
    return acc;
  }, { lessons: 0, words: 0, due: 0, convs: 0, sentences: 0 });
  const activeDays = Object.values(state.activity).filter(n => n > 0).length;
  page.innerHTML = `
  ${pageHead({
    kicker: 'Progress · honest record',
    title: 'What you have actually done.',
    sub: `Totals across ${LANG_LIST.length} separate language records. These are activity counts, not a fluency rating. The studio has no placement test, no fake CEFR level and no completion percentage invented from page views.`,
    actions: `<button class="btn btn-secondary" data-action="export-data">${icon('download')} Export progress</button>`,
  })}
  <div class="stats">
    <div class="stat"><div class="stat-label">Lessons finished</div><div class="stat-value">${totals.lessons}<small> / ${LESSON_TOTAL * LANG_LIST.length}</small></div><div class="stat-note">Across all languages</div></div>
    <div class="stat"><div class="stat-label">Words met</div><div class="stat-value">${totals.words}<small> / ${WORD_LIST.length * LANG_LIST.length}</small></div><div class="stat-note">All language records</div></div>
    <div class="stat"><div class="stat-label">Due now</div><div class="stat-value">${totals.due}</div><div class="stat-note">Waiting for review</div></div>
    <div class="stat"><div class="stat-label">Active days</div><div class="stat-value">${activeDays}</div><div class="stat-note">${totalActions()} total recorded actions</div></div>
  </div>
  <div class="grid g2 mt24">
    <div class="card heatmap-card">
      <div class="spread mb12"><div><h3 class="serif" style="font-size:21px">Practice rhythm</h3><div class="tiny muted">Every answered question, graded word and completed session.</div></div>${icon('chart')}</div>
      ${heatmapHtml(84)}
    </div>
    <div class="card">
      <div class="spread mb12"><div><h3 class="serif" style="font-size:21px">This week</h3><div class="tiny muted">Recorded actions per day</div></div><span class="pill line">${todayActions()} today</span></div>
      ${weeklyBarsHtml(7)}
      <div class="progress-note">No time-on-page tracking, no hidden telemetry. Activity is written to localStorage only when you answer, grade or finish something.</div>
    </div>
  </div>

  <div class="section-head"><div><div class="section-title">${esc(l.name)} in detail</div><div class="section-sub">The active course’s real numbers</div></div><div class="chip-row"><span class="pill line">${esc(l.native)}</span><span class="pill violet">${ps.s.lessonsDone} / ${ps.s.lessonsTotal} lessons</span></div></div>
  <div class="grid g2">
    <div class="card">
      <div class="kicker teal">Skills with recorded attempts</div>
      ${ps.rows.map(([name, attempts, correct, note]) => `<div class="skill-row">
        <span class="skill-name">${name}</span>
        <span class="bar"><span style="width:${attempts ? Math.round(correct / attempts * 100) : 0}%"></span></span>
        <b>${attempts ? Math.round(correct / attempts * 100) + '%' : '—'}</b>
      </div><div class="tiny muted" style="margin:-4px 0 6px 102px">${esc(note)}</div>`).join('')}
      <div class="skill-row"><span class="skill-name">Reading lines</span><span class="bar"><span style="width:${clamp(Math.round(ps.skills.reading / Math.max(1, SENT_LIST.length) * 100), 0, 100)}%"></span></span><b>${ps.skills.reading}</b></div>
      <div class="tiny muted" style="margin:-4px 0 6px 102px">Lines worked through in reader sessions</div>
      <div class="skill-row"><span class="skill-name">Speaking tries</span><span class="bar"><span style="width:0%"></span></span><b>${ps.skills.speaking.attempts}</b></div>
      <div class="tiny muted" style="margin:-4px 0 6px 102px">No accuracy bar is shown: a browser transcript is not pronunciation assessment.</div>
      <div class="progress-note">Script opened on ${ps.skills.scriptDays.length} ${ps.skills.scriptDays.length === 1 ? 'day' : 'days'}.</div>
    </div>
    <div class="card">
      <div class="kicker amber">The active word queue</div>
      <div class="status-summary" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">
        ${[['new', ps.s.statuses.new], ['learning', ps.s.statuses.learning], ['needs', ps.s.statuses.needs], ['mastered', ps.s.statuses.mastered]].map(([key, n]) => `<div class="status-card"><span class="dot ${STATUS_META[key].dot}"></span><b>${n}</b><span>${STATUS_META[key].label}</span></div>`).join('')}
      </div>
      <div class="divider"></div>
      <div class="kicker" style="margin-bottom:6px">Forecast · 7 days</div>
      ${forecastHtml(l.id)}
      <div class="row mt16"><button class="btn btn-soft btn-sm" data-action="start-review">${icon('refresh')} Open a review</button><a class="link-btn" href="#/revision">See the queue</a></div>
    </div>
  </div>

  <div class="section-head"><div><div class="section-title">All ${LANG_LIST.length} records</div><div class="section-sub">Nothing shared, nothing copied between languages.</div></div></div>
  <div class="card" style="overflow:auto">
    <table class="progress-table">
      <thead><tr><th>Language</th><th>Lessons</th><th>Words met</th><th>Mastered</th><th>Due</th><th>Dialogues</th><th>Opened</th></tr></thead>
      <tbody>
        ${LANG_LIST.map(lang => {
          const s = langStats(lang.id);
          return `<tr style="cursor:pointer" data-action="set-lang" data-lang="${lang.id}" data-route="progress">
            <td><b>${esc(lang.name)}</b><br><span class="tiny muted">${esc(lang.native)}</span></td>
            <td>${s.lessonsDone} / ${s.lessonsTotal}</td>
            <td>${s.wordsSeen} / ${s.wordsTotal}</td>
            <td>${s.statuses.mastered}</td>
            <td>${s.due ? `<span class="pill rose">${s.due}</span>` : '<span class="muted">—</span>'}</td>
            <td>${s.conversationsDone} / ${COURSE.conversations.length}</td>
            <td>${state.progress.lessons[`${lang.id}:${LESSON_LIST[0].lesson.id}`] ? 'Started' : 'Not yet'}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>
  <div class="notice info mt16">${icon('info')}<div><strong>Opened</strong> means the first lesson of that record has been completed. A language with no activity stays honestly blank. Export includes all ${LANG_LIST.length} records in one JSON file.</div></div>`;
}

function voiceCheckRows() {
  return LANG_LIST.map(l => {
    const { voice: v, fallback, fallbackLabel } = speechVoiceFor(l.id);
    const label = v ? `${fallback ? `${fallbackLabel || 'Fallback'} fallback - ` : ''}${v.name}` : 'No dedicated voice';
    return `<tr>
      <td><b>${esc(l.name)}</b><br><span class="tiny muted">${esc(l.tts)}</span></td>
      <td style="text-align:right"><span class="${v ? 'ok' : 'off'}">${esc(label)}</span></td>
      <td style="width:38px;text-align:right">${audioBtn(WORD_MAP.get('w01').t[l.id][0], l.id)}</td>
    </tr>`;
  }).join('');
}

function pageSettings(page) {
  const l = activeLang();
  const supported = recognitionSupported();
  const tts = ttsAvailable();
  const rate = Math.round(Number(state.settings.rate || 0.9) * 100);
  page.innerHTML = `
  ${pageHead({
    kicker: 'Studio settings',
    title: 'Make it comfortable. Keep it honest.',
    sub: `Preferences and local data. Nothing here is sent to a server; the entire studio is one offline HTML file.`,
  })}
  <div class="settings-grid">
    <div class="stack">
      <section class="card setting-card">
        <div class="setting-head"><h3>Appearance</h3><p>The reading layout, the warm paper palette or its low-light counterpart.</p></div>
        <div class="setting-body">
          <div class="setting-row">
            <div class="setting-copy"><b>Learning mode</b><span>From Scratch is the guided journey. Coursebook keeps every reading lesson on one page. Advanced restores the full studio.</span></div>
            <div class="theme-options mode-options">
              ${[['journey', 'From Scratch'], ['simple', 'Coursebook'], ['advanced', 'Advanced']].map(([mode, label]) => `<button class="theme-option ${state.mode === mode ? 'active' : ''}" type="button" data-action="set-mode" data-mode="${mode}" aria-pressed="${state.mode === mode}">${label}</button>`).join('')}
            </div>
          </div>
          <div class="setting-row setting-row-wrap">
            <div class="setting-copy"><b>Learner profile</b><span>Changes the teacher card wording and the amount of help. The curriculum stays the same.</span></div>
            <div class="theme-options profile-options">
              ${JOURNEY_PROFILES.map(profile => `<button class="theme-option ${state.profile.kind === profile.id ? 'active' : ''}" type="button" data-action="pick-profile" data-profile="${profile.id}" aria-pressed="${state.profile.kind === profile.id}" title="${esc(profile.blurb)}">${esc(profile.short)}</button>`).join('')}
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><b>Theme</b><span>System follows your device setting.</span></div>
            <div class="theme-options">
              ${[['light', 'Light'], ['dark', 'Dark'], ['system', 'System']].map(([v, label]) => `<button class="theme-option ${state.theme === v ? 'active' : ''}" type="button" data-action="set-theme" data-theme="${v}">${label}</button>`).join('')}
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><b>Comfortable type</b><span>Increases body text and target-language sizes across the studio.</span></div>
            <div class="setting-ctrl"><label class="switch"><input type="checkbox" data-setting="largeText" ${state.settings.largeText ? 'checked' : ''}><span></span></label></div>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><b>Show romanisation</b><span>Pinyin, transliteration or Latin-script pronunciation under target text.</span></div>
            <div class="setting-ctrl"><label class="switch"><input type="checkbox" data-setting="showRoman" ${state.settings.showRoman ? 'checked' : ''}><span></span></label></div>
          </div>
        </div>
      </section>

      <section class="card setting-card">
        <div class="setting-head"><h3>Audio &amp; speech</h3><p>Device speech synthesis, checked per language.</p></div>
        <div class="setting-body">
          <div class="setting-row">
            <div class="setting-copy"><b>Voice speed</b><span>Slower is useful for new scripts. Range ${rate}%.</span></div>
            <div class="setting-ctrl row" style="gap:10px"><input class="range" type="range" min="55" max="125" step="5" value="${rate}" data-range="rate" aria-label="Voice speed"><output id="rate-output" class="tiny muted" style="width:36px">${rate}%</output></div>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><b>Auto-play listening questions</b><span>Play the line once when a listening question appears. Replay is always manual.</span></div>
            <div class="setting-ctrl"><label class="switch"><input type="checkbox" data-setting="autoPlay" ${state.settings.autoPlay ? 'checked' : ''}><span></span></label></div>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><b>Daily practice goal</b><span>Counts answers, grades and completed sessions. Not minutes.</span></div>
            <div class="setting-ctrl">
              <select class="select" data-setting="goal">
                ${[10, 20, 30, 50].map(n => `<option value="${n}" ${Number(state.settings.goal) === n ? 'selected' : ''}>${n} actions</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><b>Speech recognition</b><span>${supported ? 'Available. Used only when you press a record button.' : 'Not available in this browser. Speaking practice uses honest self-check.'}</span></div>
            <div class="setting-ctrl"><span class="pill ${supported ? 'teal' : 'rose'}">${supported ? 'Available' : 'Unavailable'}</span></div>
          </div>
        </div>
      </section>

      <section class="card setting-card">
        <div class="setting-head"><h3>Voice check · all ${LANG_LIST.length} languages</h3><p>Read live from this browser. A missing voice is reported, never hidden.</p></div>
        <div class="setting-body">
          <div class="voice-status mb10" style="font-size:10.5px">${icon('volume')} ${tts ? `${voiceCache.length} system voices reported` : 'Speech synthesis unavailable'}</div>
          <table class="voice-table" id="voice-table"><tbody>${voiceCheckRows()}</tbody></table>
          <div class="disclaimer mt12">Device voices are synthetic. They may not distinguish dialect, connected speech or tone perfectly. Your browser may also return no voice until its voice list has loaded; reopen this page after a moment if every row says “No dedicated voice”.</div>
          <div class="row mt12"><button class="btn btn-secondary btn-sm" data-action="test-voice">${icon('volume')} Test ${esc(l.name)} voice</button><button class="btn btn-ghost btn-sm" data-action="refresh-voices">${icon('refresh')} Recheck voices</button></div>
        </div>
      </section>

      <section class="card setting-card danger-zone">
        <div class="setting-head"><h3>Your data</h3><p>Stored locally under <code>${esc(STORE_KEY)}</code>.</p></div>
        <div class="setting-body">
          <div class="setting-row">
            <div class="setting-copy"><b>Export a backup</b><span>One JSON file with all ${LANG_LIST.length} language records, reviews and quiz results.</span></div>
            <div class="setting-ctrl"><button class="btn btn-secondary btn-sm" data-action="export-data">${icon('download')} Export</button></div>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><b>Import a backup</b><span>Replaces this browser’s studio data after validation.</span></div>
            <div class="setting-ctrl"><button class="btn btn-secondary btn-sm" data-action="import-data">${icon('upload')} Choose file</button><input type="file" id="import-file" accept="application/json,.json" hidden></div>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><b>Reset progress</b><span>Clears lessons, words, reviews, activity and results. Preferences stay.</span></div>
            <div class="setting-ctrl"><button class="btn btn-danger btn-sm" data-action="confirm-reset">${icon('trash')} Reset progress</button></div>
          </div>
        </div>
      </section>
    </div>

    <aside class="stack">
      <div class="card">
        <div class="kicker">Active course</div>
        <div class="row mt8"><span class="glyph-tile lg" aria-hidden="true" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.glyph)}</span><div><b class="serif" style="font-size:20px">${esc(l.name)}</b><div class="tiny muted"><span lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.native)}</span> · ${esc(l.family)}</div></div></div>
        <div class="divider"></div>
        <div class="row"><span class="pill line">${esc(l.writing)}</span><span class="pill line">${l.dir === 'rtl' ? 'Right to left' : 'Left to right'}</span><span class="pill line">${esc(l.tts)}</span></div>
        <p class="small muted mt12" style="line-height:1.6">${esc(l.note)}</p>
        <button class="btn btn-soft btn-sm mt12" data-action="go" data-route="languages">Switch language</button>
      </div>
      <div class="card">
        <div class="kicker teal">Honest defaults</div>
        <div class="rule"><b>No account required</b><p>Everything works offline. Browser storage may be cleared by your browser or by private mode.</p></div>
        <div class="rule"><b>No pronunciation grade</b><p>Speech recognition returns a transcript. It is compared as text and labelled as such.</p></div>
        <div class="rule"><b>No synthetic urgency</b><p>Streaks and goals exist only to reflect real activity. Missing a day does not invent a penalty.</p></div>
        <div class="rule"><b>No fake completion</b><p>Lesson completion means you reached the end. Word status follows the actual review schedule.</p></div>
      </div>
      <div class="card flat">
        <div class="kicker">About</div>
        <p class="small muted" style="line-height:1.65">BHVIKHN Language Studio v3 · built ${esc(String(COURSE.built || '').slice(0, 10))}.<br>${LANG_LIST.length} language packs · ${SENT_LIST.length} sentences each · ${WORD_LIST.length} core words each · ${LESSON_TOTAL} lessons per language.</p>
        <p class="disclaimer mt12">All content stays inside this file. Device TTS and recognition depend on the browser and operating system; availability is not guaranteed.</p>
      </div>
    </aside>
  </div>`;
}
