/* ==========================================================================
   02 audio, theme, shell, navigation, toasts
   ========================================================================== */

let voiceCache = [];
let lastMissingVoice = '';
function loadVoices() {
  try { voiceCache = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; }
  catch (err) { voiceCache = []; }
}
loadVoices();

const voiceNorm = v => String(v.lang || '').toLowerCase().replace('_', '-');
function voiceFor(langId) {
  if (!voiceCache.length) loadVoices();
  const l = LANG_MAP.get(langId) || activeLang();
  const wanted = String(l.tts || '').toLowerCase().replace('_', '-');
  const base = wanted.split('-')[0];
  return voiceCache.find(v => voiceNorm(v) === wanted)
    || voiceCache.find(v => voiceNorm(v).startsWith(base + '-'))
    || voiceCache.find(v => voiceNorm(v) === base)
    || null;
}
function speechVoiceFor(langId) {
  if (!voiceCache.length) loadVoices();
  const l = LANG_MAP.get(langId) || activeLang();
  const wanted = String(l.tts || '').toLowerCase().replace('_', '-');
  const exact = voiceCache.find(v => voiceNorm(v) === wanted);
  if (exact) return { voice: exact, fallback: false };
  // Canadian French can fall back to a French voice; the spelling is shared.
  if (langId === 'canadian-french') {
    const french = voiceCache.find(v => /^fr(-|$)/.test(voiceNorm(v)));
    if (french) return { voice: french, fallback: true, fallbackLabel: 'French' };
  }
  // Sanskrit and Punjabi rarely ship as device voices. Hindi shares most of
  // their sound inventory and is the closest widely installed fallback.
  if (langId === 'sanskrit' || langId === 'punjabi') {
    const hindi = voiceCache.find(v => /^hi(-|$)/.test(voiceNorm(v)));
    if (hindi) return { voice: hindi, fallback: true, fallbackLabel: 'Hindi' };
  }
  const direct = voiceFor(langId);
  if (direct) return { voice: direct, fallback: false };
  return { voice: null, fallback: false };
}
function voicesFor(langId) {
  if (!voiceCache.length) loadVoices();
  const l = LANG_MAP.get(langId) || activeLang();
  const base = String(l.tts || '').toLowerCase().split('-')[0];
  return voiceCache.filter(v => String(v.lang || '').toLowerCase().replace('_', '-').startsWith(base));
}
function ttsAvailable() { return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; }
function recognitionSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}
function hasRoman() { return state.settings.showRoman !== false; }

function speak(text, langId, opts = {}) {
  if (!text) return;
  if (!ttsAvailable()) { toast('Speech synthesis is not available in this browser.'); return; }
  try {
    if (!opts.queue) window.speechSynthesis.cancel();
    const l = LANG_MAP.get(langId) || activeLang();
    const u = new SpeechSynthesisUtterance(String(text));
    const { voice: v, fallback, fallbackLabel } = speechVoiceFor(langId);
    if (v) u.voice = v;
    u.lang = v ? voiceNorm(v) : (l.tts || 'en-US');
    u.rate = clamp(Number(opts.rate || state.settings.rate || 0.9), 0.5, 1.4);
    u.pitch = opts.pitch == null ? 1 : opts.pitch;
    u.onerror = (event) => {
      if (event && event.error === 'not-allowed') toast('Tap the audio button again to allow sound.');
    };
    window.speechSynthesis.speak(u);
    if (fallback && lastMissingVoice !== `fallback:${langId}`) {
      lastMissingVoice = `fallback:${langId}`;
      toast(`No ${l.name} device voice found - the ${fallbackLabel || 'closest'} voice is being used as a fallback.`, 5200);
    } else if (!v && lastMissingVoice !== langId) {
      lastMissingVoice = langId;
      toast(`No ${l.name} device voice found - the browser default was used.`, 4200);
    }
  } catch (err) {
    toast('Audio could not start on this device.');
  }
}
function speakSequence(items, langId) {
  if (!ttsAvailable()) { toast('Speech synthesis is not available in this browser.'); return; }
  try {
    window.speechSynthesis.cancel();
    const l = LANG_MAP.get(langId) || activeLang();
    const { voice: v } = speechVoiceFor(langId);
    for (const text of items) {
      if (!text) continue;
      const u = new SpeechSynthesisUtterance(String(text));
      if (v) u.voice = v;
      u.lang = v ? voiceNorm(v) : (l.tts || 'en-US');
      u.rate = clamp(Number(state.settings.rate || 0.9), 0.5, 1.4);
      window.speechSynthesis.speak(u);
    }
  } catch (err) { toast('Audio could not start on this device.'); }
}
function stopSpeaking() {
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (err) { /* ignore */ }
}
function audioBtn(text, langId, cls = '', label = 'Play device audio') {
  return `<button class="audio-btn ${cls}" type="button" data-action="speak" data-text="${esc(text)}" data-lang="${esc(langId)}" aria-label="${esc(label)}" title="${esc(label)}">${icon('volume')}</button>`;
}
function voiceStatus(langId = state.lang) {
  if (!ttsAvailable()) return { ok: false, text: 'Speech synthesis unavailable' };
  const { voice: v, fallback, fallbackLabel } = speechVoiceFor(langId);
  if (fallback) return { ok: true, text: `${fallbackLabel || 'Fallback'} fallback voice · ${v.name}` };
  if (v) return { ok: true, text: `Device voice · ${v.name}` };
  return { ok: false, text: 'No dedicated device voice · default used' };
}

/* ---------- theme ---------- */
const systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function resolvedTheme() {
  if (state.theme === 'system') return systemDark && systemDark.matches ? 'dark' : 'light';
  return state.theme === 'dark' ? 'dark' : 'light';
}
function applyTheme() {
  document.documentElement.dataset.theme = resolvedTheme();
  document.documentElement.classList.toggle('text-lg', Boolean(state.settings.largeText));
}
function toggleTheme() {
  state.theme = resolvedTheme() === 'dark' ? 'light' : 'dark';
  save(); applyTheme(); renderChrome();
}
function applyMode() {
  document.documentElement.dataset.mode = state.mode === 'advanced' ? 'advanced' : state.mode === 'journey' ? 'journey' : 'simple';
}
function setMode(mode) {
  const next = ['journey', 'simple', 'advanced'].includes(mode) ? mode : 'journey';
  if (next === state.mode) return;
  state.mode = next;
  save();
  applyMode();
  if (!state.onboarded) { renderOnboarding(); return; }
  const target = defaultRouteForMode();
  mountShell();
  go(target);
}
if (systemDark && systemDark.addEventListener) {
  systemDark.addEventListener('change', () => {
    if (state.theme === 'system') { applyTheme(); renderChrome(); }
  });
}

/* ---------- toast ---------- */
let toastTimer = null;
function toast(message, ms = 3000) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

/* ---------- overlay plumbing ---------- */
const overlayRoot = () => document.getElementById('overlay-root');
function openOverlay(inner, cls = '') {
  const root = overlayRoot();
  root.innerHTML = `<div class="overlay"><div class="overlay-panel ${cls}" role="dialog" aria-modal="true">${inner}</div></div>`;
  document.body.style.overflow = 'hidden';
}
function closeOverlay() {
  const root = overlayRoot();
  if (root) root.innerHTML = '';
  document.body.style.overflow = '';
  stopSpeaking();
  if (typeof resetSession === 'function') resetSession();
}
function isOverlayOpen() { return Boolean(overlayRoot() && overlayRoot().children.length); }

/* ---------- shell ---------- */
function currentRoute() {
  const raw = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
  const route = ROUTES[raw] ? raw : defaultRouteForMode();
  return routeAllowedInMode(route) ? route : defaultRouteForMode();
}

function navHtml() {
  const due = dueWords(state.lang).length;
  const route = currentRoute();
  const groups = state.mode === 'journey' ? JOURNEY_NAV_GROUPS : state.mode === 'simple' ? SIMPLE_NAV_GROUPS : NAV_GROUPS;
  return groups.map(([label, routes]) => `
    <div class="nav-group">
      <div class="nav-label">${label}</div>
      ${routes.map(r => {
        const meta = ROUTES[r];
        const badge = r === 'revision' && due ? `<span class="nav-badge">${due}</span>` : '';
        const pilot = r === 'journey' && journeyReady() ? `<span class="nav-badge">${journeyDoneCount()}/${JOURNEY_TOTAL}</span>` : '';
        return `<a class="nav-link ${route === r ? 'active' : ''}" href="#/${r}" data-nav="${r}">
          ${icon(meta.icon)}<span>${meta.label}</span>${badge || pilot}
        </a>`;
      }).join('')}
    </div>`).join('');
}

function modeSwitchHtml() {
  return `
    <button class="mode-option ${state.mode === 'simple' ? 'active' : ''}" type="button" data-action="set-mode" data-mode="simple" aria-pressed="${state.mode === 'simple'}" aria-label="Simple learning" title="Simple learning: every lesson on one coursebook page">
      ${icon('book')}<span class="mode-label">Simple</span>
    </button>
    <button class="mode-option ${state.mode === 'advanced' ? 'active' : ''}" type="button" data-action="set-mode" data-mode="advanced" aria-pressed="${state.mode === 'advanced'}" aria-label="Advanced learning" title="Advanced learning: the full studio">
      ${icon('layers')}<span class="mode-label">Advanced</span>
    </button>`;
}

function shellHtml() {
  const journey = state.mode === 'journey';
  const simple = state.mode === 'simple';
  const home = journey ? 'today' : simple ? 'coursebook' : 'dashboard';
  const mobileTabs = journey
    ? [['today', 'Today'], ['journey', 'Path'], ['library', 'Library'], ['languages', 'Languages']]
    : simple
      ? [['coursebook', 'Book'], ['conversations', 'Practice'], ['progress', 'Progress']]
      : [['dashboard', 'Home'], ['path', 'Path'], ['vocabulary', 'Words'], ['revision', 'Review']];
  return `
  <div class="shell">
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-inner">
        <a class="brand" href="#/${home}" aria-label="Go to the home page">
          ${logoMark()}
          <span class="brand-copy">
            <span class="brand-name">Language Studio</span>
            <span class="brand-sub">${journey ? 'From Scratch · ears first' : 'BHVIKHN · English-first'}</span>
          </span>
        </a>
        <div class="nav-scroll" id="nav-scroll"></div>
        <div class="sidebar-foot" id="sidebar-foot"></div>
      </div>
    </aside>
    <div class="scrim" id="scrim" data-action="close-sidebar"></div>
    <main class="main">
      <header class="topbar">
        <button class="icon-btn menu-btn" type="button" data-action="toggle-sidebar" aria-label="Open navigation">${icon('menu')}</button>
        <div class="topbar-crumb">
          <b id="crumb-lang"></b><span class="dot"></span><span id="crumb-route"></span>
        </div>
        <div class="top-actions">
          <button class="search-btn" type="button" data-action="open-search" aria-label="Search everything">
            ${icon('search')}<span>Search everything</span><kbd>Ctrl K</kbd>
          </button>
          ${journey ? '' : `<button class="btn btn-ghost btn-sm from-scratch-link" type="button" data-action="set-mode" data-mode="journey">${icon('sparkle')} From Scratch</button>`}
          <div class="streak-chip" id="streak-chip" title="Consecutive days with practice"></div>
          <div class="lang-switch">
            <button class="lang-pill" type="button" data-action="toggle-lang-pop" id="lang-pill" aria-haspopup="true"></button>
            <div class="lang-popover" id="lang-popover" hidden></div>
          </div>
          <button class="icon-btn" type="button" data-action="toggle-theme" id="theme-btn" aria-label="Switch light or dark theme"></button>
        </div>
      </header>
      <div id="page" class="page"></div>
      <footer class="site-foot">
        <span>BHVIKHN Language Studio · ${LANG_LIST.length} languages · From Scratch: ${JOURNEY_TOTAL} Hindi pilot lessons · Library: ${COURSE.curriculum.lessonCount} practical A1 lessons · ${BANK_ENTRIES.length} A1 bank entries</span>
        <span>${icon('info')} Progress stays in this browser. Audio is the device’s own speech engine.</span>
      </footer>
    </main>
  </div>
  <nav class="mobile-tabs" aria-label="Quick navigation">
    ${mobileTabs.map(([r, label]) =>
      `<a class="mobile-tab ${currentRoute() === r ? 'active' : ''}" href="#/${r}">${icon(ROUTES[r].icon)}<span>${label}</span></a>`).join('')}
    <button class="mobile-tab" type="button" data-action="toggle-sidebar">${icon('menu')}<span>More</span></button>
  </nav>`;
}

function mountShell() {
  const app = document.getElementById('app');
  app.innerHTML = shellHtml();
  document.getElementById('nav-scroll').innerHTML = navHtml();
  const themeBtn = document.getElementById('theme-btn');
  if (themeBtn) themeBtn.innerHTML = icon(resolvedTheme() === 'dark' ? 'sun' : 'moon');
  renderChrome();
}

function langPopoverHtml() {
  const orderedLangs = [...LANG_LIST].sort((a, b) => {
    if (a.id === state.lang) return -1;
    if (b.id === state.lang) return 1;
    if (a.id === NEWEST_LANG_ID) return -1;
    if (b.id === NEWEST_LANG_ID) return 1;
    return 0;
  });
  return `
    <div class="lang-popover-head">Choose a course · ${LANG_LIST.length} languages</div>
    ${orderedLangs.map(l => {
      const s = langStats(l.id);
      const pilot = l.id === JOURNEY.pilotLang && JOURNEY_TOTAL;
      const line = state.mode === 'journey'
        ? pilot ? `${journeyDoneCount(l.id)}/${JOURNEY_TOTAL} pilot lessons · ${esc(l.native)}` : `Sampler + library · ${esc(l.native)}`
        : `${esc(l.native)} · ${s.lessonsDone}/${s.lessonsTotal} lessons`;
      return `<button class="lang-option ${l.id === state.lang ? 'active' : ''}" type="button" data-action="set-lang" data-lang="${l.id}" style="${languageFlagStyle(l.id)}">
        <span class="glyph-tile" aria-hidden="true">${esc(l.glyph)}</span>
        <span class="lang-option-copy"><b>${esc(l.name)}${pilot ? ' · Pilot' : ''}</b><span>${line}</span></span>
        ${languageFlagChips(l.id)}
        ${l.id === state.lang ? icon('check', 'check') : ''}
      </button>`;
    }).join('')}
    <div class="lang-popover-foot">
      <a class="btn btn-secondary btn-sm" href="#/languages">Compare all languages</a>
      <span class="tiny muted" style="align-self:center">Separate progress for each</span>
    </div>`;
}

function renderChrome() {
  if (!document.getElementById('nav-scroll')) return;
  const route = currentRoute();
  const l = activeLang();
  const s = langStats(l.id);
  const goal = Math.max(1, Number(state.settings.goal) || 20);
  const today = todayActions();
  const streak = streakDays();
  const due = s.due;
  const flagPalette = (LANGUAGE_FLAGS[l.id] && LANGUAGE_FLAGS[l.id].palette) || ['#7657e8', '#06a893', '#f59d38'];
  document.documentElement.style.setProperty('--active-primary', flagPalette[0]);
  document.documentElement.style.setProperty('--active-secondary', flagPalette[1]);
  document.documentElement.style.setProperty('--active-tertiary', flagPalette[2]);

  const navScroll = document.getElementById('nav-scroll');
  navScroll.innerHTML = navHtml();
  const modeSwitch = document.getElementById('mode-switch');
  if (modeSwitch) modeSwitch.innerHTML = modeSwitchHtml();
  const crumbLang = document.getElementById('crumb-lang');
  const crumbRoute = document.getElementById('crumb-route');
  if (crumbLang) crumbLang.textContent = l.name;
  if (crumbRoute) crumbRoute.textContent = ROUTES[route].label;

  const pill = document.getElementById('lang-pill');
  if (pill) {
    pill.style.cssText = `--pack-accent:${flagPalette[0]};--flag-primary:${flagPalette[0]};--flag-secondary:${flagPalette[1]};--flag-tertiary:${flagPalette[2]};`;
    pill.innerHTML = `
    <span class="glyph-tile" aria-hidden="true">${esc(l.glyph)}</span>
    <span class="lang-pill-text"><b>${esc(l.name)}</b><small>${esc(l.native)}</small></span>
    ${languageFlagChips(l.id)}
    ${icon('chevronDown', 'chev')}`;
  }

  const pop = document.getElementById('lang-popover');
  if (pop) {
    pop.hidden = !UI.langPopOpen;
    if (UI.langPopOpen) pop.innerHTML = langPopoverHtml();
  }

  const streakChip = document.getElementById('streak-chip');
  if (streakChip) streakChip.innerHTML = `${icon('flame')}<b>${streak}</b><span>${streak === 1 ? 'day' : 'days'}</span>`;

  const foot = document.getElementById('sidebar-foot');
  if (foot) {
    if (state.mode === 'journey') {
      const pilot = journeyReady(l.id);
      const jd = journeyDoneCount(l.id);
      const next = journeyNextLesson(l.id);
      foot.innerHTML = `
    <a class="side-lang" href="#/languages">
      <span class="glyph-tile" aria-hidden="true">${esc(l.glyph)}</span>
      <span class="side-lang-copy"><b>${esc(l.name)} · ${esc(l.native)}</b><span>${pilot ? `${jd} of ${JOURNEY_TOTAL} pilot lessons` : 'Sampler + library'}</span></span>
      ${languageFlagChips(l.id)}
      ${icon('chevronDown')}
    </a>
    ${pilot ? `<div class="side-goal">
      <div class="side-goal-top"><span>${next ? `Next: ${esc(next.title)}` : 'Pilot complete'}</span><b>${jd} / ${JOURNEY_TOTAL}</b></div>
      <div class="goal-track"><div class="goal-fill" style="width:${clamp(pct(jd, JOURNEY_TOTAL), 0, 100)}%"></div></div>
    </div>` : ''}
    <div class="side-goal">
      <div class="side-goal-top"><span>Today’s practice</span><b>${today} / ${goal}</b></div>
      <div class="goal-track"><div class="goal-fill" style="width:${clamp(pct(today, goal), 0, 100)}%"></div></div>
    </div>
    <div class="side-note">${icon('info')}<span>One language at a time. Ears first, then words, letters and a first story.</span></div>`;
    } else {
      foot.innerHTML = `
    <a class="side-lang" href="#/languages">
      <span class="glyph-tile" aria-hidden="true">${esc(l.glyph)}</span>
      <span class="side-lang-copy"><b>${esc(l.name)} · ${esc(l.native)}</b><span>${s.lessonsDone} of ${s.lessonsTotal} library lessons complete</span></span>
      ${languageFlagChips(l.id)}
      ${icon('chevronDown')}
    </a>
    <div class="side-goal">
      <div class="side-goal-top"><span>Today’s practice</span><b>${today} / ${goal}</b></div>
      <div class="goal-track"><div class="goal-fill" style="width:${clamp(pct(today, goal), 0, 100)}%"></div></div>
    </div>
    <div class="side-note">${icon('info')}<span>Progress is counted from answers and finished sessions, not from time on the page.</span></div>`;
    }
  }

  document.querySelectorAll('.mobile-tab').forEach(tab => {
    const href = tab.getAttribute('href') || '';
    tab.classList.toggle('active', href === `#/${route}`);
  });
  if (themeBtnEl()) themeBtnEl().innerHTML = icon(resolvedTheme() === 'dark' ? 'sun' : 'moon');
  document.title = `${ROUTES[route].label} · ${l.name} · BHVIKHN Language Studio`;
}

function themeBtnEl() { return document.getElementById('theme-btn'); }

function toggleSidebar(force) {
  const sidebar = document.getElementById('sidebar');
  const scrim = document.getElementById('scrim');
  if (!sidebar) return;
  const open = force == null ? !sidebar.classList.contains('open') : Boolean(force);
  sidebar.classList.toggle('open', open);
  if (scrim) scrim.classList.toggle('show', open);
}

function toggleLangPop(force) {
  UI.langPopOpen = force == null ? !UI.langPopOpen : Boolean(force);
  renderChrome();
  if (UI.langPopOpen) {
    const first = document.querySelector('#lang-popover .lang-option.active');
    if (first) first.focus();
  }
}

function go(route) {
  UI.langPopOpen = false;
  const target = routeAllowedInMode(route) ? route : defaultRouteForMode();
  if (currentRoute() === target && location.hash) {
    routePage(target);
  } else {
    location.hash = '#/' + target;
  }
}

function chooseLanguage(langId, nextRoute = null) {
  if (!LANG_MAP.has(langId)) return;
  state.lang = langId;
  state.onboarded = true;
  UI.vocabQuery = ''; UI.vocabCategory = 'all'; UI.vocabStatus = 'all';
  UI.sentQuery = ''; UI.sentSituation = 'all'; UI.revStatus = 'all';
  UI.phraseQuery = ''; UI.phraseCategory = 'all'; UI.phraseLang = null;
  UI.pendingLesson = null;
  save();
  applyTheme();
  closeOverlay();
  if (!document.getElementById('page')) mountShell();
  if (nextRoute) go(nextRoute); else routePage(currentRoute());
  renderChrome();
}

function routePage(route) {
  if (!state.onboarded) { renderOnboarding(); return; }
  if (!document.getElementById('page')) mountShell();
  if (isOverlayOpen()) closeOverlay();
  UI.langPopOpen = false;
  toggleSidebar(false);
  const page = document.getElementById('page');
  if (!page) return;
  const target = routeAllowedInMode(route) ? route : defaultRouteForMode();
  if (location.hash !== '#/' + target) {
    history.replaceState(null, '', '#/' + target);
  }
  renderRoutePage(target, page);
  renderChrome();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function onRouteHash() {
  if (!state.onboarded) { renderOnboarding(); return; }
  if (!document.getElementById('page')) mountShell();
  routePage(currentRoute());
}

/* ---------- generic snippets ---------- */
function pageHead({ kicker, title, sub = '', actions = '' }) {
  return `<div class="page-head">
    <div>
      <div class="kicker">${kicker}</div>
      <h1 class="page-title">${title}</h1>
      ${sub ? `<p class="page-sub">${sub}</p>` : ''}
    </div>
    ${actions ? `<div class="page-actions">${actions}</div>` : ''}
  </div>`;
}
function statusPill(st) {
  const meta = STATUS_META[statusOf(st)];
  return `<span class="pill ${meta.tone}"><span class="dot ${meta.dot}"></span>${meta.label}</span>`;
}
function dueLabel(st) {
  if (!st || !st.seen) return 'Not started';
  const now = Date.now();
  if (st.due <= now) return 'Due now';
  const days = st.due - now;
  if (days < DAY_MS) return 'Due today';
  if (days < 2 * DAY_MS) return 'Due tomorrow';
  return `Due ${fmtDate(st.due)}`;
}
function lessonTypeLabel(lesson) {
  if (lesson.type === 'study') return 'Study';
  const map = { vocab: 'Vocabulary', reader: 'Reading', builder: 'Build', sentenceQuiz: 'Meaning check', listening: 'Listening', speaking: 'Speaking', quiz: 'Quiz', review: 'Review', sound: 'Sound' };
  return map[lesson.drill] || 'Practice';
}
function lessonTypeIcon(lesson) {
  const map = { vocab: 'book', reader: 'message', builder: 'layers', sentenceQuiz: 'quiz', listening: 'headphones', speaking: 'mic', quiz: 'quiz', review: 'refresh', sound: 'ear' };
  if (lesson.type === 'study') return lesson.route === 'conversations' ? 'chat' : lesson.route === 'grammar' ? 'grammar' : 'alphabet';
  return map[lesson.drill] || 'book';
}

/* ---------- onboarding ---------- */
function renderOnboarding() {
  const app = document.getElementById('app');
  const profile = journeyProfile();
  const hindi = LANG_MAP.get(JOURNEY.pilotLang) || LANG_LIST[0];
  const others = LANG_LIST.filter(l => l.id !== hindi.id);
  app.innerHTML = `<div class="onboard-wrap j-onboard">
    <div class="onboard-hero j-onboard-hero">
      ${logoMark()}
      <div class="kicker" style="justify-content:center">BHVIKHN Language Studio · From Scratch</div>
      <h1>Learn one language<br><em>the way a child does.</em></h1>
      <p>Ears before eyes. Sounds before letters. Letters before words. Words before stories. One short lesson at a time, with an exact teacher card beside you.</p>
      <div class="home-stats"><span><b>${JOURNEY_TOTAL}</b> Hindi pilot lessons</span><span><b>${LANG_LIST.length}</b> languages on the shelf</span><span><b>3</b> steps in every taster</span></div>
    </div>

    <section class="j-onboard-section">
      <div class="j-onboard-head"><span class="j-onboard-num">1</span><div><div class="kicker">Who is learning?</div><h2>Choose the teacher card that fits.</h2><p>One curriculum. Four ways to sit with it. You can change this later in Settings.</p></div></div>
      <div class="j-profile-grid">
        ${JOURNEY_PROFILES.map(item => `<button class="j-profile-card ${item.id === profile.id ? 'active' : ''}" type="button" data-action="pick-profile" data-profile="${item.id}" aria-pressed="${item.id === profile.id}">
          <span class="j-profile-avatar">${icon(item.id === 'child-adult' ? 'star' : item.id === 'class' ? 'globe' : item.id === 'child' ? 'sparkle' : 'headphones')}</span>
          <span class="j-profile-copy"><b>${esc(item.label)}</b><span>${esc(item.age)} · ${esc(item.blurb)}</span></span>
          <span class="j-profile-check">${item.id === profile.id ? icon('check') : ''}</span>
        </button>`).join('')}
      </div>
    </section>

    <section class="j-onboard-section">
      <div class="j-onboard-head"><span class="j-onboard-num">2</span><div><div class="kicker">Pick the first language</div><h2>One active language. The rest wait on the shelf.</h2><p>Hindi has the full ten-lesson pilot. Every other language has a three-step taster and the complete practical A1 library.</p></div></div>
      <div class="j-onboard-pilot" style="${languageFlagStyle(hindi.id)}">
        <div class="j-onboard-pilot-art"><span class="glyph-tile xl" aria-hidden="true" lang="${esc(hindi.tts)}" dir="${esc(hindi.dir)}">${esc(hindi.glyph)}</span>${languageFlagChips(hindi.id)}</div>
        <div class="j-onboard-pilot-copy">
          <span class="pill violet">${icon('star')} Full pilot</span>
          <h3>${esc(hindi.name)} <span lang="${esc(hindi.tts)}" dir="${esc(hindi.dir)}">${esc(hindi.native)}</span></h3>
          <p>${esc(hindi.tagline)}. Ten lessons: sounds, first words, tracing अ and आ, decoding मन and नाम, then a picture story.</p>
          <div class="row mt12"><button class="btn btn-primary btn-lg" type="button" data-action="pick-lang" data-lang="${hindi.id}">${icon('play')} Start the Hindi pilot</button><span class="tiny muted">${esc(profile.short)} teacher card · about 10 minutes a lesson</span></div>
        </div>
      </div>
      <div class="j-onboard-shelf">
        ${others.map(l => `<div class="j-onboard-lang" style="${languageFlagStyle(l.id)}">
          <div class="j-onboard-lang-top"><span class="glyph-tile" aria-hidden="true" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.glyph)}</span>${languageFlagChips(l.id)}</div>
          <b>${esc(l.name)}</b>
          <span class="j-onboard-native" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.native)}</span>
          <span class="j-onboard-writing">${esc(l.writing)}</span>
          <div class="j-onboard-actions">
            <button class="btn btn-ghost btn-sm" type="button" data-action="pick-lang" data-lang="${l.id}">Open</button>
            <button class="btn btn-soft btn-sm" type="button" data-action="start-sampler" data-lang="${l.id}">${icon('ear')} Taster</button>
          </div>
        </div>`).join('')}
      </div>
    </section>

    <p class="onboard-note">${icon('info')} Everything is offline and stored in this browser. Audio uses your device’s speech engine; the app never pretends to grade pronunciation. Flags mark language origin, not ownership.</p>
  </div>`;
}
