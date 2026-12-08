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
  document.documentElement.dataset.mode = state.mode === 'advanced' ? 'advanced' : 'simple';
}
function setMode(mode) {
  const next = mode === 'advanced' ? 'advanced' : 'simple';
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
  const groups = state.mode === 'simple' ? SIMPLE_NAV_GROUPS : NAV_GROUPS;
  return groups.map(([label, routes]) => `
    <div class="nav-group">
      <div class="nav-label">${label}</div>
      ${routes.map(r => {
        const meta = ROUTES[r];
        const badge = r === 'revision' && due ? `<span class="nav-badge">${due}</span>` : '';
        return `<a class="nav-link ${route === r ? 'active' : ''}" href="#/${r}" data-nav="${r}">
          ${icon(meta.icon)}<span>${meta.label}</span>${badge}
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
  const simple = state.mode === 'simple';
  const mobileTabs = simple
    ? [['coursebook', 'Book'], ['conversations', 'Practice'], ['progress', 'Progress']]
    : [['dashboard', 'Home'], ['path', 'Path'], ['vocabulary', 'Words'], ['revision', 'Review']];
  return `
  <div class="shell">
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-inner">
        <a class="brand" href="#/${simple ? 'coursebook' : 'dashboard'}" aria-label="Go to the home page">
          ${logoMark()}
          <span class="brand-copy">
            <span class="brand-name">Language Studio</span>
            <span class="brand-sub">BHVIKHN · English-first</span>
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
          <div class="streak-chip" id="streak-chip" title="Consecutive days with practice"></div>
          <div class="mode-switch" id="mode-switch" role="group" aria-label="Learning mode">${modeSwitchHtml()}</div>
          <div class="lang-switch">
            <button class="lang-pill" type="button" data-action="toggle-lang-pop" id="lang-pill" aria-haspopup="true"></button>
            <div class="lang-popover" id="lang-popover" hidden></div>
          </div>
          <button class="icon-btn" type="button" data-action="toggle-theme" id="theme-btn" aria-label="Switch light or dark theme"></button>
        </div>
      </header>
      <div id="page" class="page"></div>
      <footer class="site-foot">
        <span>BHVIKHN Language Studio · ${LANG_LIST.length} languages · ${COURSE.sentences.length} core sentences · ${LANG_LIST.length} phrasebooks · ${COURSE.curriculum.lessonCount} lessons · ${BANK_ENTRIES.length} A1 bank entries</span>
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
      return `<button class="lang-option ${l.id === state.lang ? 'active' : ''}" type="button" data-action="set-lang" data-lang="${l.id}" style="${languageFlagStyle(l.id)}">
        <span class="glyph-tile" aria-hidden="true">${esc(l.glyph)}</span>
        <span class="lang-option-copy"><b>${esc(l.name)}</b><span>${esc(l.native)} · ${s.lessonsDone}/${s.lessonsTotal} lessons${l.id === NEWEST_LANG_ID ? ' · New' : ''}</span></span>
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
  if (foot) foot.innerHTML = `
    <a class="side-lang" href="#/languages">
      <span class="glyph-tile" aria-hidden="true">${esc(l.glyph)}</span>
      <span class="side-lang-copy"><b>${esc(l.name)} · ${esc(l.native)}</b><span>${s.lessonsDone} of ${s.lessonsTotal} lessons complete</span></span>
      ${languageFlagChips(l.id)}
      ${icon('chevronDown')}
    </a>
    <div class="side-goal">
      <div class="side-goal-top"><span>Today’s practice</span><b>${today} / ${goal}</b></div>
      <div class="goal-track"><div class="goal-fill" style="width:${clamp(pct(today, goal), 0, 100)}%"></div></div>
    </div>
    <div class="side-note">${icon('info')}<span>Progress is counted from answers and finished sessions, not from time on the page.</span></div>`;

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
  app.innerHTML = `<div class="onboard-wrap">
    <div class="onboard-hero">
      ${logoMark()}
      <div class="kicker" style="justify-content:center">BHVIKHN Language Studio | Start anywhere</div>
      <h1>Find your next<br><em>language story.</em></h1>
      <p>Choose a language and start with its writing system, sounds and everyday phrases. Every course keeps its own progress and works offline.</p>
      <div class="home-stats"><span><b>${LANG_LIST.length}</b> language paths</span><span><b>${COURSE.sentences.length}</b> core sentences</span><span><b>${COURSE.curriculum.lessonCount}</b> lessons each</span></div>
    </div>
    <div class="home-language-heading"><div class="kicker">Choose your course</div><h2>All languages, one place</h2></div>
    <div class="onboard-grid home-language-grid">
      ${LANG_LIST.map(l => `<button class="onboard-lang home-language-card" type="button" data-action="pick-lang" data-lang="${l.id}" style="${languageFlagStyle(l.id)}">
        <span class="home-language-top"><span class="glyph-tile" aria-hidden="true">${esc(l.glyph)}</span><span class="country-flags" aria-label="${esc(LANGUAGE_FLAGS[l.id].label || l.region)}" title="${esc(l.region)}">${LANGUAGE_FLAGS[l.id].flags.map(([flag, country]) => `<span role="img" aria-label="${esc(country)} flag">${flag}</span>`).join('')}</span></span>
        <span><b>${esc(l.name)}</b><br><span>${esc(l.native)} · ${esc(l.writing)}</span></span>
        <span class="home-language-tagline">${esc(l.tagline)}</span>
        <span class="home-language-cta">${l.id === NEWEST_LANG_ID ? 'New course · ' : ''}Start learning <span aria-hidden="true">→</span></span>
      </button>`).join('')}
    </div>
    <p class="onboard-note">Pick a language to begin. Every language keeps its own progress. Audio uses your device’s speech engine; the studio will tell you what is available rather than pretend to score pronunciation.</p>
  </div>`;
}
