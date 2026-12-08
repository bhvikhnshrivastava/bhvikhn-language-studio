/* ==========================================================================
   06 main: event wiring, keyboard, input handling, boot
   ========================================================================== */

function isTypingTarget(el) {
  if (!el) return false;
  const tag = String(el.tagName || '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
}

function closeSidebarIfOpen() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar && sidebar.classList.contains('open')) toggleSidebar(false);
}

function focusSearchFirst() {
  const first = document.querySelector('#search-results .search-result');
  if (first) first.click();
}

function refreshClearButton(id, active) {
  const btn = document.getElementById(id);
  if (btn) btn.hidden = !active;
}

function handleAppAction(action, el) {
  const data = el.dataset || {};
  if (action === 'start-journey' || action === 'start-sampler' || action === 'pick-profile' || action.indexOf('journey-') === 0) {
    return handleJourneyAction(action, el);
  }
  switch (action) {
    case 'speak':
      speak(data.text, data.lang || state.lang);
      return true;
    case 'stop-speak':
      stopSpeaking();
      return true;
    case 'toggle-theme':
      toggleTheme();
      return true;
    case 'set-mode':
      setMode(data.mode);
      return true;
    case 'coursebook-jump':
      coursebookJump(data.target);
      return true;
    case 'set-theme':
      state.theme = ['light', 'dark', 'system'].includes(data.theme) ? data.theme : 'light';
      save(); applyTheme(); renderChrome();
      if (document.getElementById('page')) routePage(currentRoute());
      return true;
    case 'toggle-sidebar':
      toggleSidebar();
      return true;
    case 'close-sidebar':
      toggleSidebar(false);
      return true;
    case 'toggle-lang-pop':
      toggleLangPop();
      return true;
    case 'open-search':
      openSearch();
      return true;
    case 'open-word':
      openWord(data.id);
      return true;
    case 'open-sentence':
      openSentence(data.id);
      return true;
    case 'open-conversation':
      openConversation(data.id);
      return true;
    case 'open-phrase':
      openPhrase(data.id, data.source || UI.phraseSource);
      return true;
    case 'open-picture-word':
      openPictureWord(data.id);
      return true;
    case 'open-recent':
      openRecent(data.kind, data.id, data.lang, data.source);
      return true;
    case 'close-overlay':
      closeOverlay();
      return true;
    case 'search-page':
    case 'search-lesson':
    case 'search-word':
    case 'search-sentence':
    case 'search-conversation':
    case 'search-language':
    case 'search-recent':
    case 'search-bank':
    case 'search-phrase':
    case 'search-picture':
      searchPick(action, data);
      return true;
    case 'set-lang':
      chooseLanguage(data.lang, data.route || null);
      return true;
    case 'pick-lang':
      chooseLanguage(data.lang, defaultRouteForMode());
      return true;
    case 'go':
      closeOverlay();
      go(data.route);
      return true;
    case 'start-lesson':
      startLessonById(data.lesson);
      return true;
    case 'mark-study': {
      const id = data.lesson;
      const wasNew = markLessonDone(state.lang, id);
      if (wasNew) logActivity(1);
      save();
      UI.pendingLesson = null;
      routePage(currentRoute());
      renderChrome();
      toast(wasNew ? 'Marked as studied. Record saved.' : 'This lesson was already marked studied.');
      return true;
    }
    case 'start-vocab':
      startVocabPractice(Number(data.count) || 10);
      return true;
    case 'start-reader':
      startReaderPractice(Number(data.count) || 8);
      return true;
    case 'start-builder':
      startBuilderPractice(Number(data.count) || 5);
      return true;
    case 'start-sentence-quiz':
      startSentenceQuizPractice(Number(data.count) || 8);
      return true;
    case 'start-listening':
      startListeningPractice(Number(data.count) || 8);
      return true;
    case 'start-word-listen':
      startWordListenPractice(Number(data.count) || 10);
      return true;
    case 'start-sound':
      startSoundPractice(Number(data.count) || 8);
      return true;
    case 'start-quiz':
      startQuizPractice(Number(data.count) || 10);
      return true;
    case 'start-word-quiz':
      startWordQuizPractice(Number(data.count) || 10);
      return true;
    case 'start-phrase-quiz':
      startPhraseQuizPractice(Number(data.count) || 8, data.source || UI.phraseSource);
      return true;
    case 'start-picture-quiz':
      startPictureQuiz(data.topic || null);
      return true;
    case 'random-picture-word':
      randomPictureWord();
      return true;
    case 'picture-topic':
      selectPictureTopic(data.id);
      return true;
    case 'picture-domain': {
      const domainId = data.id || 'all';
      UI.pictureDomain = domainId === 'all' ? 'all' : (UI.pictureDomain === domainId ? 'all' : domainId);
      UI.pictureTopic = 'all';
      UI.pictureQuery = '';
      routePage('picturebook');
      return true;
    }
    case 'random-phrase': {
      const pool = phraseListForSource();
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) openPhrase(pick.id, pick.source);
      return true;
    }
    case 'start-speaking':
      startSpeakingPractice(Number(data.count) || 6);
      return true;
    case 'start-review':
      startReviewSession(12);
      return true;
    case 'start-speak-one':
      startSpeakOne(data.id);
      return true;
    case 'start-reader-one':
      startReaderOne(data.id);
      return true;
    case 'start-word':
      startWordOne(data.id);
      return true;
    case 'start-dialogue':
      startDialogueSession(data.id);
      return true;
    case 'build-sentence':
      startBuildOne(data.id);
      return true;
    case 'listen-dialogue': {
      const conv = CONV_MAP.get(data.id);
      if (conv) {
        const lines = conv.lines
          .map(line => { const s = SENT_MAP.get(line.sid); return s ? s.t[state.lang][0] : ''; })
          .filter(Boolean);
        speakSequence(lines, state.lang);
      }
      return true;
    }
    case 'vocab-clear':
      UI.vocabQuery = ''; UI.vocabCategory = 'all'; UI.vocabStatus = 'all';
      routePage('vocabulary');
      return true;
    case 'sentence-clear':
      UI.sentQuery = ''; UI.sentSituation = 'all';
      routePage('sentences');
      return true;
    case 'phrase-category':
      UI.phraseCategory = data.category || 'all';
      routePage('phrasebook');
      return true;
    case 'phrase-clear':
      UI.phraseQuery = ''; UI.phraseCategory = 'all';
      routePage('phrasebook');
      return true;
    case 'bank-clear':
      UI.bankQuery = ''; UI.bankSource = 'all'; UI.bankTopic = 'all'; UI.bankCount = 48;
      routePage('wordbank');
      return true;
    case 'bank-more':
      UI.bankCount += 48;
      refreshWordBank();
      return true;
    case 'picture-clear':
      UI.pictureQuery = ''; UI.pictureDomain = 'all'; UI.pictureTopic = 'all';
      routePage('picturebook');
      return true;
    case 'confirm-reset':
      openResetConfirm();
      return true;
    case 'do-reset':
      doReset();
      return true;
    case 'export-data':
      exportData();
      return true;
    case 'import-data': {
      const input = document.getElementById('import-file');
      if (input) input.click();
      return true;
    }
    case 'test-voice': {
      const word = WORD_MAP.get('w01');
      if (word) speak(word.t[state.lang][0], state.lang);
      return true;
    }
    case 'refresh-voices':
      loadVoices();
      renderChrome();
      routePage('settings');
      toast(`${voiceCache.length} device ${voiceCache.length === 1 ? 'voice' : 'voices'} reported.`);
      return true;
    default:
      return false;
  }
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (!action) return;

  if (session && handleSessionAction(action, el)) {
    event.preventDefault();
    return;
  }
  if (handleAppAction(action, el)) {
    event.preventDefault();
  }
});

document.addEventListener('pointerdown', (event) => {
  if (!UI.langPopOpen) return;
  if (event.target.closest('.lang-switch')) return;
  UI.langPopOpen = false;
  renderChrome();
});

document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'vocab-search') {
    UI.vocabQuery = el.value;
    refreshVocabGrid();
    return;
  }
  if (el.id === 'sent-search') {
    UI.sentQuery = el.value;
    refreshSentenceGrid();
    refreshClearButton('sentence-clear', Boolean(UI.sentQuery || UI.sentSituation !== 'all'));
    return;
  }
  if (el.id === 'phrase-search') {
    UI.phraseQuery = el.value;
    refreshPhraseGrid();
    return;
  }
  if (el.id === 'bank-search') {
    UI.bankQuery = el.value;
    UI.bankCount = 48;
    refreshWordBank();
    return;
  }
  if (el.id === 'picture-search') {
    UI.pictureQuery = el.value;
    refreshPictureWords();
    return;
  }
  if (el.id === 'global-search') {
    refreshSearchResults();
    return;
  }
  if (el.matches('[data-range="rate"]')) {
    const rate = clamp(Number(el.value) / 100, 0.55, 1.25);
    state.settings.rate = rate;
    save();
    const out = document.getElementById('rate-output');
    if (out) out.textContent = `${Math.round(rate * 100)}%`;
  }
});

document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'import-file') {
    importDataFile(el.files && el.files[0]);
    el.value = '';
    return;
  }
  if (el.id === 'vocab-category') {
    UI.vocabCategory = el.value;
    refreshVocabGrid();
    return;
  }
  if (el.id === 'vocab-status') {
    UI.vocabStatus = el.value;
    refreshVocabGrid();
    return;
  }
  if (el.id === 'sent-situation') {
    UI.sentSituation = el.value;
    refreshSentenceGrid();
    refreshClearButton('sentence-clear', Boolean(UI.sentQuery || UI.sentSituation !== 'all'));
    return;
  }
  if (el.id === 'phrase-source') {
    UI.phraseSource = el.value;
    if (UI.phraseLang === el.value) {
      UI.phraseLang = el.value === 'english' ? state.lang : 'english';
    }
    routePage('phrasebook');
    return;
  }
  if (el.id === 'phrase-lang') {
    UI.phraseLang = el.value;
    refreshPhraseGrid();
    return;
  }
  if (el.id === 'bank-source') {
    UI.bankSource = el.value;
    UI.bankCount = 48;
    refreshWordBank();
    return;
  }
  if (el.id === 'bank-topic') {
    UI.bankTopic = el.value;
    UI.bankCount = 48;
    refreshWordBank();
    return;
  }
  if (el.id === 'rev-status') {
    UI.revStatus = el.value;
    refreshReviewRows();
    return;
  }
  if (el.matches('[data-setting]')) {
    const key = el.dataset.setting;
    if (key === 'goal') {
      state.settings.goal = clamp(Number(el.value) || 20, 5, 200);
    } else if (key === 'largeText' || key === 'showRoman' || key === 'autoPlay') {
      state.settings[key] = Boolean(el.checked);
    }
    save();
    if (key === 'largeText') applyTheme();
    if (key === 'showRoman') {
      if (document.getElementById('page')) routePage(currentRoute());
    }
    renderChrome();
  }
});

document.addEventListener('keydown', (event) => {
  const key = String(event.key || '');
  const mod = event.ctrlKey || event.metaKey;

  if (mod && key.toLowerCase() === 'k') {
    event.preventDefault();
    if (isOverlayOpen()) closeOverlay();
    openSearch();
    return;
  }
  if (key === 'Escape') {
    if (typeof journeyPlay !== 'undefined' && journeyPlay) { journeyClosePlayer(); return; }
    if (isOverlayOpen()) { closeOverlay(); return; }
    if (UI.langPopOpen) { toggleLangPop(false); return; }
    closeSidebarIfOpen();
    return;
  }
  if (event.target && event.target.id === 'global-search') {
    if (key === 'Enter') { event.preventDefault(); focusSearchFirst(); return; }
  }
  if (key === '/' && !isTypingTarget(event.target) && !isOverlayOpen()) {
    event.preventDefault();
    openSearch();
  }
});

window.addEventListener('hashchange', onRouteHash);

window.addEventListener('resize', () => {
  if (window.innerWidth > 1080) closeSidebarIfOpen();
});

function boot() {
  applyTheme();
  applyMode();
  loadVoices();
  if (ttsAvailable() && typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      loadVoices();
      if (state.onboarded && currentRoute() === 'settings' && document.getElementById('page') && !isOverlayOpen()) {
        routePage('settings');
      }
    });
  }
  if (!state.onboarded) {
    renderOnboarding();
    return;
  }
  mountShell();
  routePage(currentRoute());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
