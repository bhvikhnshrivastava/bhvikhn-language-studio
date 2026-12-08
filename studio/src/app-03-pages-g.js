/* ==========================================================================
   03g pages: From Scratch today, path, library, language shelf
   One active language, one short lesson, everything else kept in the library.
   ========================================================================== */

const JOURNEY_STEP_LABELS = {
  listen: 'Listen', point: 'Point', sound: 'Sound check', pair: 'Same or different',
  echo: 'Copy me', beats: 'Rhythm', trace: 'Trace', read: 'Read', story: 'Story',
  checkpoint: 'Can-do check',
};
const JOURNEY_STEP_ICONS = {
  listen: 'headphones', point: 'target', sound: 'ear', pair: 'ear', echo: 'mic',
  beats: 'clock', trace: 'pen', read: 'eye', story: 'book', checkpoint: 'check',
};

function journeyRecord(langId, id) {
  return state.journey && state.journey.lessons ? state.journey.lessons[`${langId}:${id}`] || null : null;
}
function journeyStarHtml(count, total = 3, cls = '') {
  return `<span class="j-stars ${cls}" aria-label="${count} of ${total} stars">${Array.from({ length: total }, (_, i) => `<span class="${i < count ? 'on' : ''}" aria-hidden="true">★</span>`).join('')}</span>`;
}
function journeyPilotLessons(stageId = null) {
  return JOURNEY_LESSONS.filter(lesson => !stageId || lesson.stage === stageId);
}
function journeyStageProgress(langId, stage) {
  const pilot = journeyPilotLessons(stage.id);
  const done = pilot.filter(lesson => journeyLessonDone(langId, lesson.id)).length;
  return { pilot: pilot.length, done, total: stage.lessons };
}
function journeyProfileMini() {
  const p = journeyProfile();
  return `<div class="j-profile-mini">
    <span class="j-profile-avatar" aria-hidden="true">${icon(p.id === 'child-adult' ? 'star' : p.id === 'class' ? 'globe' : p.id === 'child' ? 'sparkle' : 'headphones')}</span>
    <span><b>${esc(p.label)}</b><span>${esc(p.blurb)}</span></span>
    <a class="btn btn-ghost btn-sm" href="#/settings">Change</a>
  </div>`;
}
function journeyNextLessonCard(langId) {
  const next = journeyNextLesson(langId);
  const done = journeyDoneCount(langId);
  if (!next) {
    return `<div class="j-next j-next-done">
      <div class="j-next-glow" aria-hidden="true">🎉</div>
      <div class="j-next-copy">
        <div class="kicker">Pilot complete</div>
        <h2>You finished the ten-lesson Hindi pilot.</h2>
        <p>You listened before speaking, pointed before reading, traced letters and finished a story. That is the whole method.</p>
        <div class="row mt16">
          <button class="btn btn-primary" data-action="start-journey" data-lesson="hi-10">${icon('refresh')} Play the story again</button>
          <a class="btn btn-secondary" href="#/journey">${icon('path')} See the path</a>
        </div>
      </div>
      <div class="j-certificate" aria-label="Pilot certificate">
        <span>★</span><b>${done} / ${JOURNEY_TOTAL}</b><span>lessons</span>
        <small>${esc(journeyProfile().short)} · ${esc(activeLang().name)}</small>
      </div>
    </div>`;
  }
  const stage = journeyStageFor(next);
  const chapter = journeyChapterFor(next);
  const record = journeyRecord(langId, next.id);
  return `<div class="j-next">
    <div class="j-next-glow" aria-hidden="true">${icon(JOURNEY_STEP_ICONS[(next.steps[0] || {}).type] || 'sparkle')}</div>
    <div class="j-next-copy">
      <div class="kicker">${done ? `Next lesson · ${done} of ${JOURNEY_TOTAL} done` : 'Your first ten minutes'} · ${esc(stage ? stage.title : chapter ? chapter.title : 'From Scratch')}</div>
      <h2>${esc(next.title)}</h2>
      <p>${esc(next.subtitle)}. ${esc(next.goal)}</p>
      <div class="j-next-meta">
        <span class="pill line">${icon('clock')} ${next.minutes} min</span>
        <span class="pill line">${icon('ear')} ${esc(JOURNEY_STEP_LABELS[next.steps[0].type] || 'Listen')} first</span>
        <span class="pill line">${next.steps.filter(step => step.type === 'checkpoint').length ? 'Can-do check' : 'No test'}</span>
        ${record ? `<span class="pill teal">${icon('check')} Played before</span>` : ''}
      </div>
      <div class="row mt18">
        <button class="btn btn-primary btn-lg" data-action="start-journey" data-lesson="${next.id}">${icon('play')} ${done ? 'Continue lesson' : 'Start lesson'} ${next.number}</button>
        <a class="btn btn-ghost" href="#/journey">See all ${JOURNEY_TOTAL} pilot lessons</a>
      </div>
    </div>
    <div class="j-next-side">
      <div class="j-next-num" aria-hidden="true">${pad2(next.number)}</div>
      <div class="j-next-can">
        <span class="kicker">You will be able to</span>
        <ul>${next.canDo.slice(0, 3).map(line => `<li>${esc(line)}</li>`).join('')}</ul>
      </div>
    </div>
  </div>`;
}

function journeyTodayPlanHtml(lesson) {
  if (!lesson) return '';
  const familiar = [...new Set(lesson.reviewWords || [])].length;
  const fresh = (lesson.newWords || []).length;
  const items = [
    ['Recall first', familiar ? `${familiar} familiar ${familiar === 1 ? 'sound or word comes' : 'sounds and words come'} back before anything new.` : 'A short listening warm-up before anything new.'],
    ['The new piece', fresh ? `${fresh} new ${fresh === 1 ? 'item arrives' : 'items arrive'} by ear, then by point. No reading race.` : 'A small new step, heard before it is read.'],
    ['A real checkpoint', lesson.canDo[0] ? lesson.canDo[0] : 'A short can-do check at the end.'],
    ['Stop while it is easy', 'The lesson ends while it is still fun. Replaying is part of the method.'],
  ];
  return `<div class="j-plan-grid">${items.map(([title, text], index) => `<div class="j-plan-item">
    <span class="j-plan-num">${index + 1}</span>
    <div><b>${esc(title)}</b><p>${esc(text)}</p></div>
  </div>`).join('')}</div>`;
}

function pageToday(page) {
  const l = activeLang();
  const pilot = journeyReady(l.id);
  const next = pilot ? journeyNextLesson(l.id) : null;
  const done = journeyDoneCount(l.id);
  const stars = journeyStars(l.id);
  const streak = streakDays();
  const today = todayActions();
  const goal = Math.max(1, Number(state.settings.goal) || 20);
  const profile = journeyProfile();
  const stage = next ? journeyStageFor(next) : null;
  const sampler = state.journey && state.journey.samplers ? state.journey.samplers[l.id] : null;

  page.innerHTML = `
  ${pageHead({
    kicker: `Today · ${esc(l.name)} · ${esc(profile.short)}`,
    title: pilot && next ? `One small lesson. Then stop.` : pilot ? 'The pilot is finished. Keep it warm.' : `${esc(l.name)} is on the shelf.`,
    sub: pilot
      ? `A short lesson, ears first. ${done ? `${done} of ${JOURNEY_TOTAL} pilot lessons are complete.` : 'No letters before sounds, no speaking before listening.'}`
      : `The full From Scratch course is being built in Hindi first. Every language still has a practical A1 library, and ${esc(l.name)} has a three-step taster.`,
    actions: `<a class="btn btn-ghost" href="#/languages">${icon('globe')} Language shelf</a>`,
  })}

  ${pilot ? journeyNextLessonCard(l.id) : `<div class="j-next j-next-sampler">
    <div class="j-next-glow" aria-hidden="true">${icon('ear')}</div>
    <div class="j-next-copy">
      <div class="kicker">${sampler && sampler.done ? 'You tried the sampler' : 'Three steps, no commitment'}</div>
      <h2>Hear ${esc(l.name)} before you choose it.</h2>
      <p>Listen to three first words, point to the one you hear, and copy one back. The Hindi pilot has the full ten-lesson course; this taster uses the same method with the words already in the library.</p>
      <div class="row mt16">
        <button class="btn btn-primary btn-lg" data-action="start-sampler" data-lang="${l.id}">${icon('play')} ${sampler && sampler.done ? 'Try the taster again' : 'Start the 3-step taster'}</button>
        <a class="btn btn-secondary" href="#/library">${icon('book')} Open the ${esc(l.name)} library</a>
      </div>
    </div>
    <div class="j-next-side">
      <div class="j-next-num" aria-hidden="true">3</div>
      <div class="j-next-can"><span class="kicker">Taster</span><ul><li>Listen to three words.</li><li>Point to the one you hear.</li><li>Copy one word back.</li></ul></div>
    </div>
  </div>`}

  <div class="j-stat-row">
    <div class="j-stat"><span class="j-stat-icon">${icon('path')}</span><b>${pilot ? `${done}/${JOURNEY_TOTAL}` : '—'}</b><span>Pilot lessons</span></div>
    <div class="j-stat"><span class="j-stat-icon">${icon('star')}</span><b>${pilot ? stars : '—'}</b><span>Stars earned</span></div>
    <div class="j-stat"><span class="j-stat-icon">${icon('flame')}</span><b>${streak}</b><span>Day streak</span></div>
    <div class="j-stat"><span class="j-stat-icon">${icon('target')}</span><b>${today}/${goal}</b><span>Today’s practice</span></div>
  </div>

  ${pilot && next ? `<div class="j-two-col">
    <section class="j-card">
      <div class="section-head"><div><div class="kicker">The shape of today</div><div class="section-title">A short loop</div><div class="section-sub">${esc(stage ? stage.title : 'From Scratch')} · ${esc(next.title)}</div></div><span class="pill violet">Recall first</span></div>
      ${journeyTodayPlanHtml(next)}
      <div class="j-teacher-peek mt16">
        <div class="kicker">Teacher card for ${esc(profile.short)}</div>
        <p>${esc(profile.note)}</p>
        <div class="row mt10"><button class="btn btn-soft btn-sm" data-action="start-journey" data-lesson="${next.id}">${icon('play')} Open the lesson</button><span class="tiny muted">The full card is inside, before step one.</span></div>
      </div>
    </section>
    <aside class="j-stack">
      <section class="j-card">
        <div class="kicker">Your teacher setting</div>
        <h3 class="serif">${esc(profile.label)}</h3>
        <p class="small muted">${esc(profile.age)} · ${esc(profile.blurb)}</p>
        ${journeyProfileMini()}
      </section>
      <section class="j-card">
        <div class="kicker">One language at a time</div>
        <h3 class="serif">${esc(l.name)} <span class="muted" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.native)}</span></h3>
        <p class="small muted">${esc(l.writing)} · ${esc(l.family)} · ${esc(l.region)}</p>
        <div class="j-mini-track"><span style="width:${pct(done, JOURNEY_TOTAL)}%"></span></div>
        <div class="row mt12"><span class="tiny muted">${done} of ${JOURNEY_TOTAL} pilot lessons</span><a class="tiny" href="#/languages">Switch shelf</a></div>
      </section>
    </aside>
  </div>` : ''}

  ${pilot && !next ? `<div class="j-two-col">
    <section class="j-card"><div class="kicker">What you can do now</div><h3 class="serif">The pilot, in plain words.</h3>
      <ul class="j-cando-list">${JOURNEY_LESSONS.slice(-1)[0].canDo.map(line => `<li>${icon('check')}<span>${esc(line)}</span></li>`).join('')}</ul>
      <div class="row mt16"><a class="btn btn-primary" href="#/journey">${icon('path')} Plan the full course</a><a class="btn btn-ghost" href="#/library">${icon('book')} Practise in the library</a></div>
    </section>
    <aside class="j-stack"><section class="j-card"><div class="kicker">Teacher setting</div>${journeyProfileMini()}</section></aside>
  </div>` : ''}

  ${!pilot ? `<div class="j-two-col">
    <section class="j-card"><div class="kicker">Why a taster first</div><h3 class="serif">Choose with your ears.</h3><p class="small muted">A language is a sound before it is a page. The taster asks you to listen, point and copy once. If it feels good, the library has a practical A1 course ready now, and the full From Scratch course will follow the Hindi pilot.</p><div class="row mt16"><a class="btn btn-secondary btn-sm" href="#/languages">${icon('globe')} Compare all ${LANG_LIST.length}</a><a class="btn btn-ghost btn-sm" href="#/coursebook">${icon('book')} Coursebook</a></div></section>
    <aside class="j-stack"><section class="j-card"><div class="kicker">Hindi is the pilot</div><h3 class="serif">Ten lessons, start to story.</h3><p class="small muted">Switch to Hindi to see the full sequence: sounds, first words, tracing अ and आ, decoding मन and नाम, then a picture story.</p><button class="btn btn-soft btn-sm mt10" data-action="set-lang" data-lang="hindi">${icon('arrow')} Open Hindi</button></section></aside>
  </div>` : ''}
  `;
}

function pageJourney(page) {
  const l = activeLang();
  const pilot = journeyReady(l.id);
  const done = journeyDoneCount(l.id);
  const next = journeyNextLesson(l.id);
  const profile = journeyProfile();
  if (!pilot) {
    page.innerHTML = `
    ${pageHead({
      kicker: `Path · ${esc(l.name)}`,
      title: 'The full path starts in Hindi.',
      sub: 'From Scratch is being built one language at a time. Hindi is the pilot: ten lessons now, forty in the finished course. Every language keeps its practical A1 library.',
      actions: `<button class="btn btn-primary" data-action="start-sampler" data-lang="${l.id}">${icon('play')} Try the ${esc(l.name)} taster</button>`,
    })}
    <div class="notice info mb16">${icon('info')}<div><strong>One method, many scripts.</strong> The same sequence is planned for Devanagari, Arabic, Latin, Cyrillic, Hangul, kana/kanji, hanzi, Gurmukhi, Bengali, Telugu, Odia and Gujarati. Hindi proves the method first.</div></div>
    <div class="j-stage-list">
      ${JOURNEY_STAGES.map(stage => `<div class="j-stage planned">
        <div class="j-stage-rail"><span>${stage.number}</span></div>
        <div class="j-stage-copy"><div class="j-stage-head"><div><div class="kicker">${esc(stage.title)}</div><h3>${esc(stage.goal)}</h3></div><span class="pill line">${stage.lessons} lessons planned</span></div>
        <p class="small muted">In build after the Hindi pilot. The method and teacher card are already written; the language content comes next.</p></div>
      </div>`).join('')}
    </div>
    <div class="row mt18"><button class="btn btn-primary" data-action="set-lang" data-lang="hindi">${icon('arrow')} Open the Hindi pilot</button><a class="btn btn-ghost" href="#/library">${icon('book')} Open the library</a></div>`;
    return;
  }
  page.innerHTML = `
  ${pageHead({
    kicker: `Path · ${esc(l.name)} · ${esc(profile.short)}`,
    title: 'Ten lessons, in the order a child learns.',
    sub: 'Ears before eyes. Sounds before letters. Letters before words. Words before sentences. Sentences before stories. Every lesson is short and ends with something you can do.',
    actions: `${next ? `<button class="btn btn-primary" data-action="start-journey" data-lesson="${next.id}">${icon('play')} Continue lesson ${next.number}</button>` : `<button class="btn btn-primary" data-action="start-journey" data-lesson="hi-10">${icon('refresh')} Replay the story</button>`}
      <a class="btn btn-ghost" href="#/today">${icon('sun')} Today</a>`,
  })}
  <div class="j-path-summary">
    <div class="j-path-ring">${ringSvg(pct(done, JOURNEY_TOTAL), 'pilot')}</div>
    <div class="j-path-copy"><div class="kicker">Hindi pilot · ${JOURNEY_TOTAL} of ${JOURNEY_STAGES.reduce((n, s) => n + s.lessons, 0)} course lessons</div><h3>${done ? `${done} finished. ${JOURNEY_TOTAL - done} to go.` : 'Start at the very beginning.'}</h3><p>${done ? 'Every finished lesson stays replayable. Stars are a record of first tries, not a grade.' : 'Lesson one asks you to listen and point. It does not ask you to read a single letter.'}</p><div class="j-mini-track"><span style="width:${pct(done, JOURNEY_TOTAL)}%"></span></div></div>
    <div class="j-path-profile">${journeyProfileMini()}</div>
  </div>

  ${JOURNEY_CHAPTERS.map(chapter => {
    const lessons = chapter.lessonIds.map(id => JOURNEY_MAP.get(id)).filter(Boolean);
    const chapterDone = lessons.filter(lesson => journeyLessonDone(l.id, lesson.id)).length;
    const stage = JOURNEY_STAGES.find(s => s.id === (lessons[0] || {}).stage);
    return `<section class="j-chapter">
      <div class="j-chapter-head">
        <div class="j-chapter-badge" aria-hidden="true">${stage ? pad2(stage.number) : '—'}</div>
        <div><div class="kicker">${esc(chapter.kicker)} · ${esc(stage ? stage.title : '')}</div><h2>${esc(chapter.title)}</h2><p>${esc(chapter.blurb)}</p></div>
        <span class="pill ${chapterDone === lessons.length ? 'teal' : 'violet'}">${chapterDone} / ${lessons.length}</span>
      </div>
      <div class="j-lesson-list">
        ${lessons.map(lesson => {
          const record = journeyRecord(l.id, lesson.id);
          const isNext = next && next.id === lesson.id;
          return `<button class="j-lesson ${record && record.done ? 'done' : ''} ${isNext ? 'current' : ''}" type="button" data-action="start-journey" data-lesson="${lesson.id}">
            <span class="j-lesson-num">${pad2(lesson.number)}</span>
            <span class="j-lesson-copy"><b>${esc(lesson.title)}</b><span>${esc(lesson.subtitle)} · ${lesson.minutes} min</span></span>
            <span class="j-lesson-meta">${record && record.done ? `<span class="pill teal">${icon('check')} Done</span>${journeyStarHtml(record.stars || 1)}` : `<span class="pill line">${esc(JOURNEY_STEP_LABELS[lesson.steps[0].type] || 'Listen')} first</span><span class="j-lesson-go">${isNext ? 'Start' : 'Open'} ${icon('chevron')}</span>`}</span>
          </button>`;
        }).join('')}
      </div>
    </section>`;
  }).join('')}

  <section class="j-after">
    <div class="kicker">After the pilot</div>
    <h2>The full forty-lesson course</h2>
    <p>The pilot is the first slice. The remaining lessons extend the same sequence rather than switching methods.</p>
    <div class="j-after-grid">
      ${JOURNEY_STAGES.map(stage => {
        const progress = journeyStageProgress(l.id, stage);
        return `<div class="j-after-card">
          <span class="j-after-num">${stage.number}</span>
          <b>${esc(stage.title)}</b>
          <span>${progress.pilot ? `${progress.done}/${progress.pilot} pilot lessons done` : 'Planned'}</span>
          <span class="tiny muted">${stage.lessons} lessons in the finished course</span>
        </div>`;
      }).join('')}
    </div>
  </section>

  <div class="j-method">
    <div class="kicker">How every lesson works</div>
    <div class="j-method-grid">
      <div><b>1 · Listen</b><p>Hear the sound before seeing the spelling.</p></div>
      <div><b>2 · Point</b><p>Show you understood without producing the word.</p></div>
      <div><b>3 · Copy</b><p>Say, clap, or trace with the teacher card beside you.</p></div>
      <div><b>4 · Check</b><p>Two or three can-do questions, then stop.</p></div>
    </div>
  </div>`;
}

function journeyLibraryCard({ route = null, action = '', lang = '', mode = '', iconName = 'book', kicker, title, text, meta = '', tone = '' }) {
  const inside = `<span class="j-lib-icon">${icon(iconName)}</span>
    <span class="j-lib-copy"><span class="kicker">${esc(kicker)}</span><b>${esc(title)}</b><span>${esc(text)}</span>${meta ? `<span class="j-lib-meta">${meta}</span>` : ''}</span>
    <span class="j-lib-go">${icon('arrow')}</span>`;
  if (route) return `<a class="j-lib-card ${tone}" href="#/${route}">${inside}</a>`;
  return `<button class="j-lib-card ${tone}" type="button" data-action="${action}" ${lang ? `data-lang="${lang}"` : ''} ${mode ? `data-mode="${mode}"` : ''}>${inside}</button>`;
}

function pageLibrary(page) {
  const l = activeLang();
  const s = langStats(l.id);
  const pilot = journeyReady(l.id);
  const jd = journeyDoneCount(l.id);
  const sampler = state.journey && state.journey.samplers ? state.journey.samplers[l.id] : null;
  page.innerHTML = `
  ${pageHead({
    kicker: `Library · ${esc(l.name)}`,
    title: 'Everything you have, kept in one place.',
    sub: `From Scratch is the guided course. The library holds the full reading coursebook, the practical ${COURSE.curriculum.lessonCount}-lesson A1 path, the script charts, vocabulary, sentences, phrasebook, picture dictionary and every practice room.`,
    actions: `<button class="btn btn-ghost" data-action="open-search">${icon('search')} Find anything</button>`,
  })}

  <section class="j-lib-section">
    <div class="j-lib-head"><div><div class="kicker">Guided course</div><h2>From Scratch</h2></div><span class="pill violet">${pilot ? `${jd}/${JOURNEY_TOTAL} Hindi pilot` : 'Hindi pilot'}</span></div>
    <div class="j-lib-grid">
      ${journeyLibraryCard({ route: 'today', iconName: 'sun', kicker: 'Today', title: 'The next ten minutes', text: pilot ? (journeyNextLesson(l.id) ? journeyNextLesson(l.id).title : 'The pilot is complete') : 'A three-step taster in your active language', tone: 'accent' })}
      ${journeyLibraryCard({ route: 'journey', iconName: 'path', kicker: 'Path', title: pilot ? 'Ten lessons in order' : 'The planned course', text: pilot ? 'Sounds, words, script, story. Every lesson has a teacher card.' : 'The full method is being built in Hindi first.' })}
      ${journeyLibraryCard({ route: 'languages', iconName: 'globe', kicker: 'Languages', title: `${LANG_LIST.length} on the shelf`, text: 'One active language at a time. Switch whenever you like.' })}
    </div>
  </section>

  <section class="j-lib-section">
    <div class="j-lib-head"><div><div class="kicker">Reading course</div><h2>The full coursebook</h2></div><span class="pill line">${esc(l.writing)}</span></div>
    <div class="j-lib-grid">
      ${journeyLibraryCard({ route: 'coursebook', iconName: 'book', kicker: 'Coursebook', title: `${esc(l.name)} from sound to conversation`, text: 'Every script chart, core word, sentence, grammar note, dialogue and phrase on one page.', meta: `<span>${(l.script.groups || []).length} script charts</span><span>${WORD_LIST.length} core words</span>` })}
      ${journeyLibraryCard({ route: 'start', iconName: 'sparkle', kicker: 'Simple Start', title: 'A ten-minute loop', text: 'Sounds, five words, three lines and two spoken lines, then stop.' })}
      ${journeyLibraryCard({ route: 'path', iconName: 'layers', kicker: 'Practical A1', title: `${COURSE.curriculum.lessonCount} lessons in four stages`, text: 'The older practical path: situations, listening, speaking, reading and review.', meta: `<span>${s.lessonsDone}/${s.lessonsTotal} complete in ${esc(l.name)}</span>` })}
    </div>
  </section>

  <section class="j-lib-section">
    <div class="j-lib-head"><div><div class="kicker">Reference</div><h2>Words, sounds and pictures</h2></div></div>
    <div class="j-lib-grid compact">
      ${journeyLibraryCard({ route: 'alphabet', iconName: 'alphabet', kicker: 'Script', title: 'Alphabet & sounds', text: 'Charts, rules, focus sounds and numbers.' })}
      ${journeyLibraryCard({ route: 'vocabulary', iconName: 'book', kicker: 'Words', title: 'Vocabulary', text: `${WORD_LIST.length} core words with review status.` })}
      ${journeyLibraryCard({ route: 'wordbank', iconName: 'layers', kicker: 'Words', title: 'A1 word bank', text: `${BANK_ENTRIES.length} extra entries with packs and topics.` })}
      ${journeyLibraryCard({ route: 'picturebook', iconName: 'star', kicker: 'Pictures', title: 'Picture dictionary', text: 'Child-friendly picture words across topics.' })}
      ${journeyLibraryCard({ route: 'sentences', iconName: 'message', kicker: 'Sentences', title: 'Core sentences', text: `${SENT_LIST.length} sentences for real situations.` })}
      ${journeyLibraryCard({ route: 'phrasebook', iconName: 'sparkle', kicker: 'Phrases', title: 'Native phrasebook', text: '32 phrases with audio and English support.' })}
      ${journeyLibraryCard({ route: 'grammar', iconName: 'grammar', kicker: 'Grammar', title: 'Grammar notes', text: 'Patterns explained without jargon.' })}
    </div>
  </section>

  <section class="j-lib-section">
    <div class="j-lib-head"><div><div class="kicker">Practice rooms</div><h2>Use what you know</h2></div><span class="pill line">${s.due} due</span></div>
    <div class="j-lib-grid compact">
      ${journeyLibraryCard({ route: 'conversations', iconName: 'chat', kicker: 'Speak', title: 'Conversations', text: 'Short dialogues with roles and playback.' })}
      ${journeyLibraryCard({ route: 'listening', iconName: 'headphones', kicker: 'Listen', title: 'Listening', text: 'Hear a line and choose the meaning.' })}
      ${journeyLibraryCard({ route: 'speaking', iconName: 'mic', kicker: 'Speak', title: 'Speaking', text: 'Record and compare, or self-check honestly.' })}
      ${journeyLibraryCard({ route: 'quizzes', iconName: 'quiz', kicker: 'Check', title: 'Quizzes', text: 'Words, sentences, phrases and pictures.' })}
      ${journeyLibraryCard({ route: 'revision', iconName: 'refresh', kicker: 'Review', title: 'Revision', text: 'The spaced-review queue, nothing invented.' })}
      ${journeyLibraryCard({ route: 'progress', iconName: 'chart', kicker: 'Record', title: 'Progress', text: 'Activity, skills, quiz results and reviews.' })}
    </div>
  </section>

  <section class="j-lib-section">
    <div class="j-lib-head"><div><div class="kicker">Studio</div><h2>Settings and the old studio</h2></div></div>
    <div class="j-lib-grid compact">
      ${journeyLibraryCard({ route: 'settings', iconName: 'settings', kicker: 'Settings', title: 'Profile, audio and data', text: 'Learner profile, voice speed, theme and backup.' })}
      ${journeyLibraryCard({ action: 'set-mode', mode: 'advanced', iconName: 'layout', kicker: 'Advanced', title: 'Full studio', text: 'The dashboard, path, word bank and every older room with its original navigation.' })}
    </div>
    ${!pilot ? `<div class="j-lib-sampler"><div><div class="kicker">${sampler && sampler.done ? 'Sampler complete' : 'Try before you commit'}</div><b>${esc(l.name)} in three steps</b><span>Listen, point, copy. About three minutes.</span></div><button class="btn btn-primary" data-action="start-sampler" data-lang="${l.id}">${icon('play')} Start the taster</button></div>` : ''}
  </section>`;
}

function pageLanguagesShelf(page) {
  const l = activeLang();
  const p = journeyProfile();
  const ordered = [l, ...LANG_LIST.filter(x => x.id !== l.id)];
  const pilotDone = journeyDoneCount('hindi');
  page.innerHTML = `
  ${pageHead({
    kicker: `Language shelf · ${LANG_LIST.length} packs · one active`,
    title: 'One language at a time. Twenty-three on the shelf.',
    sub: 'The active language owns the Today screen, the path and the teacher card. Switching keeps every record separate. Hindi is the From Scratch pilot; every other language has a three-step taster and the full practical A1 library.',
    actions: `<a class="btn btn-ghost" href="#/today">${icon('sun')} Today</a>`,
  })}
  <div class="j-active-lang">
    <div class="j-active-art" style="${languageFlagStyle(l.id)}"><span class="glyph-tile xl" aria-hidden="true" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.glyph)}</span>${languageFlagChips(l.id)}</div>
    <div class="j-active-copy">
      <div class="kicker">Active language</div>
      <h2>${esc(l.name)} <span class="muted" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.native)}</span></h2>
      <p>${esc(l.tagline)} · ${esc(l.writing)} · ${esc(l.family)}</p>
      <div class="j-active-meta"><span class="pill line">${esc(p.short)}</span><span class="pill ${journeyReady(l.id) ? 'violet' : 'line'}">${journeyReady(l.id) ? `${journeyDoneCount(l.id)}/${JOURNEY_TOTAL} pilot lessons` : 'Taster + A1 library'}</span><span class="pill line">${langStats(l.id).lessonsDone}/${langStats(l.id).lessonsTotal} A1 lessons</span></div>
      <div class="row mt14">
        ${journeyReady(l.id) ? `<button class="btn btn-primary" data-action="start-journey" data-lesson="${(journeyNextLesson(l.id) || JOURNEY_LESSONS[0]).id}">${icon('play')} ${journeyDoneCount(l.id) ? 'Continue' : 'Start'} the pilot</button>` : `<button class="btn btn-primary" data-action="start-sampler" data-lang="${l.id}">${icon('play')} Try the 3-step taster</button>`}
        <a class="btn btn-secondary" href="#/library">${icon('book')} Open the library</a>
      </div>
    </div>
    <div class="j-active-side"><div class="j-pilot-flag">${icon('star')}<b>Hindi pilot</b><span>${pilotDone}/${JOURNEY_TOTAL} lessons</span><button class="btn btn-soft btn-sm" data-action="set-lang" data-lang="hindi">Open Hindi</button></div></div>
  </div>

  <div class="j-shelf-note">${icon('info')}<div><b>How the shelf works.</b> Pick a language to make it active. Hindi opens the full ten-lesson pilot. Every other language opens a three-step taster now, with the practical A1 coursebook and library behind it. Full From Scratch courses are added one language at a time.</div></div>

  <div class="j-shelf-head"><div class="kicker">All ${LANG_LIST.length} languages</div><h2>The shelf</h2><p>Active first, then the rest. Flags mark language origin, not a claim that a language belongs to one country.</p></div>
  <div class="j-shelf-grid">
    ${ordered.map(item => {
      const active = item.id === l.id;
      const pilot = item.id === 'hindi';
      const done = pilot ? journeyDoneCount('hindi') : 0;
      return `<div class="j-shelf-card ${active ? 'active' : ''}" style="${languageFlagStyle(item.id)}">
        <div class="j-shelf-top"><span class="glyph-tile lg" aria-hidden="true" lang="${esc(item.tts)}" dir="${esc(item.dir)}">${esc(item.glyph)}</span>${languageFlagChips(item.id)}${active ? '<span class="pill violet">Active</span>' : pilot ? '<span class="pill teal">Pilot</span>' : ''}</div>
        <div class="j-shelf-name"><b>${esc(item.name)}</b><span lang="${esc(item.tts)}" dir="${esc(item.dir)}">${esc(item.native)}</span></div>
        <p>${esc(item.writing)} · ${esc(item.region)}</p>
        <div class="j-shelf-progress">${pilot ? `<span style="width:${pct(done, JOURNEY_TOTAL)}%"></span>` : `<span style="width:${langStats(item.id).pct}%"></span>`}</div>
        <div class="j-shelf-foot">
          <span class="tiny muted">${pilot ? `${done}/${JOURNEY_TOTAL} pilot` : `${langStats(item.id).lessonsDone}/${langStats(item.id).lessonsTotal} A1`}</span>
          <span class="row"><button class="btn btn-ghost btn-sm" data-action="set-lang" data-lang="${item.id}">${active ? 'Active' : 'Open'}</button>${!pilot ? `<button class="btn btn-soft btn-sm" data-action="start-sampler" data-lang="${item.id}">Taster</button>` : ''}</span>
        </div>
      </div>`;
    }).join('')}
  </div>

  <section class="j-shelf-profile">
    <div><div class="kicker">Learner profile</div><h3>${esc(p.label)}</h3><p>${esc(p.note)}</p></div>
    <div class="j-profile-actions">${JOURNEY_PROFILES.map(profile => `<button class="j-profile-chip ${profile.id === p.id ? 'active' : ''}" type="button" data-action="pick-profile" data-profile="${profile.id}"><b>${esc(profile.short)}</b><span>${esc(profile.age)}</span></button>`).join('')}</div>
  </section>`;
}

function renderLanguagesRoute(page) {
  if (state.mode === 'journey') pageLanguagesShelf(page);
  else pageLanguages(page);
}
