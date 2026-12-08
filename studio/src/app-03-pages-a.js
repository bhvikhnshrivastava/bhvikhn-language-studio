/* ==========================================================================
   03 pages: dashboard, languages, path, alphabet
   ========================================================================== */

const LANGUAGE_FLAGS = {
  english: { flags: [['🇬🇧', 'United Kingdom']], palette: ['#012169', '#ffffff', '#c8102e'], label: 'English is used worldwide; UK flag shown as a language-origin marker' },
  'english-us': { flags: [['🇺🇸', 'United States']], palette: ['#e21d3c', '#fffefa', '#304b91'] },
  hindi: { flags: [['🇮🇳', 'India']], palette: ['#ff9933', '#ffffff', '#138808', '#000080'], origin: 'india' },
  marathi: { flags: [['🇮🇳', 'India']], palette: ['#ff9933', '#ffffff', '#138808', '#000080'], origin: 'india' },
  bengali: { flags: [[String.fromCodePoint(0x1F1EE,0x1F1F3), 'India']], palette: ['#d97706', '#fffefa', '#087a40', '#000080'], origin: 'india' },
  telugu: { flags: [['🇮🇳', 'India']], palette: ['#ff9933', '#ffffff', '#138808', '#000080'], origin: 'india' },
  odia: { flags: [['🇮🇳', 'India']], palette: ['#ff9933', '#ffffff', '#138808', '#000080'], origin: 'india' },
  gujarati: { flags: [['🇮🇳', 'India']], palette: ['#ff9933', '#ffffff', '#138808', '#000080'], origin: 'india' },
  sanskrit: { flags: [['🇮🇳', 'India']], palette: ['#ff9933', '#ffffff', '#138808', '#000080'], origin: 'india' },
  punjabi: { flags: [['🇮🇳', 'India']], palette: ['#ff9933', '#ffffff', '#138808', '#000080'], origin: 'india' },
  arabic: { flags: [['🇪🇬', 'Egypt'], ['🇸🇦', 'Saudi Arabia'], ['🇲🇦', 'Morocco']], palette: ['#ce1126', '#ffffff', '#000000'], origin: 'egypt' },
  chinese: { flags: [['🇨🇳', 'China'], ['🇸🇬', 'Singapore']], palette: ['#de2910', '#ffde00'], origin: 'china' },
  portuguese: { flags: [['🇧🇷', 'Brazil'], ['🇵🇹', 'Portugal']], palette: ['#009c3b', '#ffdf00', '#002776'], origin: 'brazil' },
  spanish: { flags: [['🇪🇸', 'Spain'], ['🇲🇽', 'Mexico'], ['🇦🇷', 'Argentina']], palette: ['#aa151b', '#f1bf00'], origin: 'spain' },
  french: { flags: [['🇫🇷', 'France'], ['🇨🇦', 'Canada'], ['🇸🇳', 'Senegal']], palette: ['#0055a4', '#ffffff', '#ef4135'], origin: 'france' },
  'canadian-french': { flags: [['🇨🇦', 'Canada']], palette: ['#d80621', '#ffffff', '#d80621'], origin: 'canada' },
  german: { flags: [['🇩🇪', 'Germany'], ['🇦🇹', 'Austria'], ['🇨🇭', 'Switzerland']], palette: ['#000000', '#dd0000', '#ffce00'], origin: 'germany' },
  russian: { flags: [['🇷🇺', 'Russia'], ['🇰🇿', 'Kazakhstan']], palette: ['#0039a6', '#ffffff', '#d52b1e'], origin: 'russia' },
  japanese: { flags: [['🇯🇵', 'Japan']], palette: ['#bc002d', '#ffffff'], origin: 'japan' },
  korean: { flags: [['🇰🇷', 'South Korea'], ['🇰🇵', 'North Korea']], palette: ['#cd2e3a', '#0047a0', '#ffffff', '#000000'], origin: 'south-korea' },
  italian: { flags: [['🇮🇹', 'Italy'], ['🇨🇭', 'Switzerland']], palette: ['#009246', '#ffffff', '#ce2b37'], origin: 'italy' },
  mongolian: { flags: [['🇲🇳', 'Mongolia']], palette: ['#c4272f', '#015197', '#f9cf02'], origin: 'mongolia' },
  urdu: { flags: [['🇵🇰', 'Pakistan'], ['🇮🇳', 'India']], palette: ['#01411c', '#ffffff', '#01411c'], origin: 'pakistan' },
};

const LANGUAGE_ORIGIN_LABELS = {
  english: 'United Kingdom', 'english-us': 'United States', hindi: 'India', marathi: 'India',
  bengali: 'India', telugu: 'India', odia: 'India', gujarati: 'India', sanskrit: 'India', punjabi: 'India',
  arabic: 'Egypt', chinese: 'China',
  portuguese: 'Brazil', spanish: 'Spain', french: 'France', 'canadian-french': 'Canada', german: 'Germany', russian: 'Russia',
  japanese: 'Japan', korean: 'South Korea', italian: 'Italy', mongolian: 'Mongolia',
  urdu: 'Pakistan',
};

const ORIGIN_CODES = {
  'United Kingdom': 'GB', 'United States': 'US', India: 'IN', Bangladesh: 'BD', Egypt: 'EG',
  China: 'CN', Brazil: 'BR', Spain: 'ES', France: 'FR', Canada: 'CA', Germany: 'DE', Russia: 'RU',
  Japan: 'JP', 'South Korea': 'KR', Italy: 'IT', Mongolia: 'MN', Pakistan: 'PK',
};

const ORIGIN_FLAG_SVGS = {
  GB: '<rect width="48" height="24" fill="#012169"/><path d="M0 0l48 24M48 0L0 24" stroke="#fff" stroke-width="6"/><path d="M0 0l48 24M48 0L0 24" stroke="#c8102e" stroke-width="2.5"/><path d="M24 0v24M0 12h48" stroke="#fff" stroke-width="9"/><path d="M24 0v24M0 12h48" stroke="#c8102e" stroke-width="5"/>',
  US: '<rect width="48" height="24" fill="#fff"/><path d="M0 0h48v1.85H0zm0 3.7h48v1.85H0zm0 3.7h48v1.85H0zm0 3.7h48v1.85H0zm0 3.7h48v1.85H0zm0 3.7h48v1.85H0zm0 3.7h48v1.85H0z" fill="#b22234"/><rect width="20" height="13" fill="#3c3b6e"/><g fill="#fff"><circle cx="3" cy="3" r=".8"/><circle cx="8" cy="3" r=".8"/><circle cx="13" cy="3" r=".8"/><circle cx="18" cy="3" r=".8"/><circle cx="5.5" cy="6.2" r=".8"/><circle cx="10.5" cy="6.2" r=".8"/><circle cx="15.5" cy="6.2" r=".8"/><circle cx="3" cy="9.5" r=".8"/><circle cx="8" cy="9.5" r=".8"/><circle cx="13" cy="9.5" r=".8"/><circle cx="18" cy="9.5" r=".8"/></g>',
  IN: '<rect width="48" height="8" fill="#ff9933"/><rect y="8" width="48" height="8" fill="#fff"/><rect y="16" width="48" height="8" fill="#138808"/><circle cx="24" cy="12" r="3.1" fill="none" stroke="#000080" stroke-width=".8"/><path d="M24 8.9v6.2M20.9 12h6.2M21.8 9.8l4.4 4.4m0-4.4-4.4 4.4" stroke="#000080" stroke-width=".45"/>',
  BD: '<rect width="48" height="24" fill="#006a4e"/><circle cx="22" cy="12" r="6.5" fill="#f42a41"/>',
  EG: '<rect width="48" height="8" fill="#ce1126"/><rect y="8" width="48" height="8" fill="#fff"/><rect y="16" width="48" height="8" fill="#000"/><circle cx="24" cy="12" r="2" fill="#c9a227"/>',
  CN: '<rect width="48" height="24" fill="#de2910"/><path d="M9 3l1.3 3.8h4L11 9.1l1.5 3.8L9 10.5l-3.5 2.4L7 9.1 3.7 6.8h4z" fill="#ffde00"/><circle cx="17" cy="4" r="1.1" fill="#ffde00"/><circle cx="20" cy="7" r="1.1" fill="#ffde00"/><circle cx="20" cy="11" r="1.1" fill="#ffde00"/><circle cx="17" cy="14" r="1.1" fill="#ffde00"/>',
  BR: '<rect width="48" height="24" fill="#009c3b"/><path d="M24 3L43 12 24 21 5 12z" fill="#ffdf00"/><circle cx="24" cy="12" r="6" fill="#002776"/><path d="M18.5 10.5q5-2 11 1" fill="none" stroke="#fff" stroke-width=".8"/>',
  ES: '<rect width="48" height="6" fill="#aa151b"/><rect y="6" width="48" height="12" fill="#f1bf00"/><rect y="18" width="48" height="6" fill="#aa151b"/>',
  FR: '<rect width="16" height="24" fill="#0055a4"/><rect x="16" width="16" height="24" fill="#fff"/><rect x="32" width="16" height="24" fill="#ef4135"/>',
  CA: '<rect width="48" height="24" fill="#d80621"/><rect x="12" width="24" height="24" fill="#fff"/><path d="M24 4.4l1.5 3.9 3.6-1.1-1.6 3.9 3.9.9-2.8 3.1 2.2 2.9-4.2-.4.3 4.3-2.9-2.4-2.9 2.4.3-4.3-4.2.4 2.2-2.9-2.8-3.1 3.9-.9-1.6-3.9 3.6 1.1z" fill="#d80621"/>',
  DE: '<rect width="48" height="8"/><rect y="8" width="48" height="8" fill="#dd0000"/><rect y="16" width="48" height="8" fill="#ffce00"/>',
  RU: '<rect width="48" height="8" fill="#fff"/><rect y="8" width="48" height="8" fill="#0039a6"/><rect y="16" width="48" height="8" fill="#d52b1e"/>',
  JP: '<rect width="48" height="24" fill="#fff"/><circle cx="24" cy="12" r="6.5" fill="#bc002d"/>',
  KR: '<rect width="48" height="24" fill="#fff"/><path d="M18 12a6 6 0 0 1 12 0 3 3 0 0 1-6 0 3 3 0 0 0-6 0" fill="#cd2e3a"/><path d="M30 12a6 6 0 0 1-12 0 3 3 0 0 1 6 0 3 3 0 0 0 6 0" fill="#0047a0"/><g stroke="#111" stroke-width="1.4"><path d="M6 5h7m-7 2h7m-7 2h7M35 15h7m-7 2h7m-7 2h7"/></g>',
  IT: '<rect width="16" height="24" fill="#009246"/><rect x="16" width="16" height="24" fill="#fff"/><rect x="32" width="16" height="24" fill="#ce2b37"/>',
  MN: '<rect width="48" height="24" fill="#c4272f"/><rect x="16" width="16" height="24" fill="#015197"/><g fill="#f9cf02"><circle cx="8" cy="4.2" r="1.6"/><path d="M6.6 7.2h2.8v1H6.6zm0 2h2.8v1H6.6zm.4 2.2h2v1.4h-2zm.4 2.4h1.2v1.6H7.4zm-.6 2.2h2.4v.9H6.8z"/><path d="M7.4 16.4h1.2v2.2H7.4zm2.4 0h1.2v2.2H9.8z"/></g>',
  PK: '<rect width="48" height="24" fill="#01411c"/><rect width="12" height="24" fill="#fff"/><path d="M33.4 6.4a7.6 7.6 0 1 0 5.6 12.6 6.2 6.2 0 1 1-5.6-12.6z" fill="#fff"/><g fill="#fff"><path d="M36.2 7.2l.8 1.9 2 .2-1.5 1.4.4 2-1.7-1.1-1.8 1.1.4-2-1.5-1.4 2-.2z"/></g>',
};

function originFlagEmoji(country) {
  const code = ORIGIN_CODES[country] || 'UN';
  return String.fromCodePoint(...[...code].map(ch => 0x1f1e6 + ch.charCodeAt(0) - 65));
}

function flagStar(cx, cy, radius, points = 5) {
  const coords = Array.from({ length: points * 2 }, (_, i) => {
    const angle = -Math.PI / 2 + i * Math.PI / points;
    const r = i % 2 ? radius * .43 : radius;
    return `${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`;
  }).join(' ');
  return `<polygon points="${coords}"/>`;
}

function detailedOriginFlag(code) {
  if (code === 'US') {
    const stripes = Array.from({ length: 13 }, (_, i) => `<rect y="${i * (24 / 13)}" width="48" height="${24 / 13}" fill="${i % 2 ? '#fff' : '#e21d3c'}"/>`).join('');
    const stars = Array.from({ length: 9 }, (_, row) => Array.from({ length: row % 2 ? 5 : 6 }, (_, col) => {
      const x = (row % 2 ? 2.8 : 1.2) + col * 3.2;
      return `<g fill="#fff">${flagStar(x, 1 + row * 1.36, .66)}</g>`;
    }).join('')).join('');
    return `${stripes}<rect width="19.2" height="12.92" fill="#304b91"/>${stars}`;
  }
  if (code === 'IN') {
    const spokes = Array.from({ length: 24 }, (_, i) => `<path d="M24 8.6v6.8" transform="rotate(${i * 15} 24 12)"/>`).join('');
    return `<rect width="48" height="8" fill="#ff9933"/><rect y="8" width="48" height="8" fill="#fff"/><rect y="16" width="48" height="8" fill="#138808"/><circle cx="24" cy="12" r="3.45" fill="none" stroke="#000080" stroke-width=".65"/><g stroke="#000080" stroke-width=".32">${spokes}</g>`;
  }
  if (code === 'CN') {
    const stars = [[17,3.8,1.35],[20.1,6.3,.8],[20.5,9.4,.8],[18.9,12.3,.8]];
    return `<rect width="48" height="24" fill="#de2910"/><g fill="#ffde00">${flagStar(8.5,6.1,3.2)}${stars.map(([x,y,r])=>flagStar(x,y,r)).join('')}</g>`;
  }
  if (code === 'BR') {
    const stars = [[20,9, .5],[22,10.2,.48],[24.3,9.1,.5],[27,10.5,.46],[19,12,.42],[22,12.6,.48],[25,12.1,.44],[28,13,.4],[21,14,.4],[24,14.7,.45],[27,15,.38],[30,11.8,.35]];
    return `<rect width="48" height="24" fill="#009739"/><path d="M24 2.2 45.5 12 24 21.8 2.5 12Z" fill="#ffdf00"/><circle cx="24" cy="12" r="6.9" fill="#002776"/><path d="M17.3 10.1q6.7-2.1 13.4 1" fill="none" stroke="#fff" stroke-width=".65"/>${stars.map(([x,y,r])=>`<g fill="#fff">${flagStar(x,y,r)}</g>`).join('')}`;
  }
  if (code === 'EG') return '<rect width="48" height="8" fill="#ce1126"/><rect y="8" width="48" height="8" fill="#fff"/><rect y="16" width="48" height="8" fill="#000"/><path d="M21 10.2h6l1 1.6-1 3.4-3 1.2-3-1.2-1-3.4z" fill="#c9a227"/><path d="M22 11h4m-3 1h2m-2 1h2" stroke="#fff" stroke-width=".4"/>';
  if (code === 'ES') return '<rect width="48" height="6" fill="#aa151b"/><rect y="6" width="48" height="12" fill="#f1bf00"/><rect y="18" width="48" height="6" fill="#aa151b"/><path d="M12.2 8.4h4.4v7.2h-4.4z" fill="#aa151b"/><path d="M13 9.2h2.8v2.4H13z" fill="#f1bf00"/><path d="M13 12.2h2.8v2.5H13z" fill="#c7352c"/><path d="M12.5 15.8h3.8" stroke="#aa151b" stroke-width=".7"/>';
  if (code === 'KR') return '<rect width="48" height="24" fill="#fff"/><path d="M24 5.8a6.2 6.2 0 0 1 0 12.4 3.1 3.1 0 0 0 0-6.2 3.1 3.1 0 0 1 0-6.2" fill="#cd2e3a"/><path d="M24 18.2a6.2 6.2 0 0 1 0-12.4 3.1 3.1 0 0 0 0 6.2 3.1 3.1 0 0 1 0 6.2" fill="#0047a0"/><g fill="#111"><path d="M5 3h8v1.2H5zm0 2h8v1.2H5zm0 2h8v1.2H5zM35 17h8v1.2h-8zm0 2h8v1.2h-8zm0 2h8v1.2h-8z"/><path d="M35 3h3v1.2h-3zm5 0h3v1.2h-3zm-5 2h8v1.2h-8zm0 2h3v1.2h-3zm5 0h3v1.2h-3zM5 17h3v1.2H5zm5 0h3v1.2h-3zm-5 2h8v1.2H5zm0 2h3v1.2H5zm5 0h3v1.2h-3z"/></g>';
  return '';
}

function originFlagArt(country) {
  const code = ORIGIN_CODES[country] || 'IN';
  const art = detailedOriginFlag(code) || ORIGIN_FLAG_SVGS[code] || ORIGIN_FLAG_SVGS.IN;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 24">${art}</svg>`;
  const encodedSvg = encodeURIComponent(svg).replace(/[!'()*]/g, ch => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
  // Keep the URL unquoted because this value is embedded in an HTML style attribute.
  return `url(data:image/svg+xml,${encodedSvg})`;
}

function languageOrigin(langId) {
  const info = LANGUAGE_FLAGS[langId] || { flags: [] };
  const country = LANGUAGE_ORIGIN_LABELS[langId] || info.flags[0]?.[1] || 'Worldwide';
  const flag = originFlagEmoji(country);
  return { country, flag };
}

const LANGUAGE_FLAG_DESIGNS = {
  english: 'linear-gradient(90deg,transparent 40%,#ffffff 40% 60%,transparent 60%),linear-gradient(0deg,transparent 33%,#ffffff 33% 67%,transparent 67%),linear-gradient(90deg,transparent 46%,#c8102e 46% 54%,transparent 54%),linear-gradient(0deg,transparent 42%,#c8102e 42% 58%,transparent 58%),linear-gradient(33deg,transparent 41%,#ffffff 41% 48%,#c8102e 48% 52%,#ffffff 52% 59%,transparent 59%),linear-gradient(-33deg,transparent 41%,#ffffff 41% 48%,#c8102e 48% 52%,#ffffff 52% 59%,transparent 59%),linear-gradient(#012169,#012169)',
  'english-us': 'linear-gradient(#3c3b6e,#3c3b6e),repeating-linear-gradient(to bottom,#b22234 0 7.69%,#ffffff 7.69% 15.38%)',
  india: 'radial-gradient(circle at 50% 50%,#000080 0 1.5px,transparent 2px),linear-gradient(to bottom,#ff9933 0 33.33%,#ffffff 33.33% 66.66%,#138808 66.66%)',
  bangladesh: 'radial-gradient(circle at 43% 50%,#f42a41 0 18%,transparent 19%)',
  egypt: 'linear-gradient(to bottom,#ce1126 0 33.33%,#ffffff 33.33% 66.66%,#000000 66.66%)',
  china: 'radial-gradient(circle at 28% 35%,#ffde00 0 5%,transparent 6%),radial-gradient(circle at 40% 20%,#ffde00 0 2.5%,transparent 3%),radial-gradient(circle at 44% 34%,#ffde00 0 2.5%,transparent 3%),radial-gradient(circle at 42% 50%,#ffde00 0 2.5%,transparent 3%),radial-gradient(circle at 36% 63%,#ffde00 0 2.5%,transparent 3%)',
  brazil: 'radial-gradient(circle at 50% 50%,#002776 0 12%,transparent 13%),linear-gradient(32deg,transparent 34%,#ffdf00 34% 66%,transparent 66%)',
  spain: 'linear-gradient(to bottom,#aa151b 0 25%,#f1bf00 25% 75%,#aa151b 75%)',
  france: 'linear-gradient(90deg,#0055a4 0 33.33%,#ffffff 33.33% 66.66%,#ef4135 66.66%)',
  canada: 'linear-gradient(90deg,#d80621 0 25%,#ffffff 25% 75%,#d80621 75%)',
  germany: 'linear-gradient(to bottom,#000000 0 33.33%,#dd0000 33.33% 66.66%,#ffce00 66.66%)',
  russia: 'linear-gradient(to bottom,#ffffff 0 33.33%,#0039a6 33.33% 66.66%,#d52b1e 66.66%)',
  japan: 'radial-gradient(circle at 50% 50%,#bc002d 0 18%,transparent 19%)',
  'south-korea': 'radial-gradient(ellipse at 50% 43%,#cd2e3a 0 14%,transparent 15%),radial-gradient(ellipse at 50% 57%,#0047a0 0 14%,transparent 15%)',
  italy: 'linear-gradient(90deg,#009246 0 33.33%,#ffffff 33.33% 66.66%,#ce2b37 66.66%)',
  mongolia: 'radial-gradient(circle at 16.6% 17%,#f9cf02 0 4%,transparent 4.5%),radial-gradient(circle at 16.6% 45%,#f9cf02 0 3%,transparent 3.5%),linear-gradient(90deg,#c4272f 0 33.33%,#015197 33.33% 66.66%,#c4272f 66.66%)',
  pakistan: 'radial-gradient(circle at 64% 42%,#ffffff 0 13%,transparent 14%),radial-gradient(circle at 67% 46%,#01411c 0 12%,transparent 13%),linear-gradient(90deg,#ffffff 0 25%,#01411c 25%)',
};

function languageFlagStyle(langId) {
  const flagInfo = LANGUAGE_FLAGS[langId] || {};
  const palette = flagInfo.palette || ['#7657e8', '#06a893', '#f59d38'];
  const stops = palette.map((color, index) => {
    const start = (index / palette.length * 100).toFixed(2);
    const end = ((index + 1) / palette.length * 100).toFixed(2);
    return `${color} ${start}% ${end}%`;
  }).join(',');
  const design = LANGUAGE_FLAG_DESIGNS[flagInfo.origin || langId] || `linear-gradient(90deg,${stops})`;
  const designSize = langId === 'english-us' ? '19px 13px,48px 24px' : '48px 24px';
  const designPosition = langId === 'english-us' ? 'left top,left center' : 'left center';
  const origin = LANGUAGE_ORIGIN_LABELS[langId] || flagInfo.flags[0]?.[1] || 'India';
  return `--flag-primary:${palette[0]};--flag-secondary:${palette[1]};--flag-tertiary:${palette[2] || palette[0]};--flag-gradient:linear-gradient(90deg,${stops});--flag-design:${design};--flag-art:${originFlagArt(origin)};--flag-size:${designSize};--flag-position:${designPosition};--pack-accent:${palette[0]};--home-accent:${palette[0]}`;
}

function languageFlagChips(langId) {
  const origin = languageOrigin(langId);
  return `<span class="country-flags origin-country-flag" aria-label="Origin flag: ${esc(origin.country)}" title="Origin: ${esc(origin.country)}">
    <span role="img" aria-label="${esc(origin.country)} flag">${origin.flag}</span>
  </span>`;
}

function renderRoutePage(route, pageEl) {
  const map = {
    today: pageToday, journey: pageJourney, library: pageLibrary,
    coursebook: pageCoursebook,
    dashboard: pageDashboard, languages: renderLanguagesRoute, path: pagePath,
    start: pageSimpleStart,
    alphabet: pageAlphabet, vocabulary: pageVocabulary, wordbank: pageWordBank, picturebook: pagePicturebook, sentences: pageSentences,
    phrasebook: pagePhrasebook,
    grammar: pageGrammar, conversations: pageConversations, listening: pageListening,
    speaking: pageSpeaking, quizzes: pageQuizzes, revision: pageRevision,
    progress: pageProgress, settings: pageSettings,
  };
  (map[route] || pageDashboard)(pageEl);
}

function studyBanner() {
  if (!UI.pendingLesson) return '';
  const entry = LESSON_MAP.get(UI.pendingLesson.id);
  if (!entry || UI.pendingLesson.lang !== state.lang) return '';
  const done = lessonDone(state.lang, entry.lesson.id);
  return `<div class="notice info mb16" style="align-items:center">
    ${icon('info')}
    <div style="flex:1"><strong>${esc(entry.lesson.title)}</strong> · ${esc(entry.unit.title)}<br>
      Read the page at your own pace. Mark it studied only when you have finished it.</div>
    ${done
      ? `<span class="pill teal">${icon('check')} Studied</span>`
      : `<button class="btn btn-teal btn-sm" type="button" data-action="mark-study" data-lesson="${entry.lesson.id}">Mark as studied</button>`}
  </div>`;
}

function ringSvg(percent, label = 'lessons') {
  const C = 2 * Math.PI * 40;
  return `<div class="ring">
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <circle class="ring-bg" cx="48" cy="48" r="40"></circle>
      <circle class="ring-fg" cx="48" cy="48" r="40"
        stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - clamp(percent, 0, 100) / 100)).toFixed(1)}"></circle>
    </svg>
    <div class="ring-label"><b>${percent}%</b><span>${label}</span></div>
  </div>`;
}

function weeklyBarsHtml(days = 7) {
  const values = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = shiftDay(-i);
    values.push({ key, value: state.activity[key] || 0, label: new Date(key + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'narrow' }) });
  }
  const max = Math.max(1, ...values.map(v => v.value));
  return `<div class="mini-bars">
    ${values.map(v => `<div class="mini-bar">
      <div class="mini-bar-track"><span style="height:${Math.max(v.value ? 10 : 3, Math.round(v.value / max * 100))}%"></span></div>
      <b>${v.value}</b><small>${esc(v.label)}</small>
    </div>`).join('')}
  </div>`;
}

function pageDashboard(page) {
  const l = activeLang();
  const s = langStats(l.id);
  const nl = nextLesson(l.id);
  const due = s.due;
  const goal = Math.max(1, Number(state.settings.goal) || 20);
  const today = todayActions();
  const w = wordOfDay(l.id);
  const example = SENT_MAP.get(w.example);
  const plan = LESSON_LIST.filter(x => !lessonDone(l.id, x.lesson.id)).slice(0, 3);
  const miniLangs = LANG_LIST.filter(x => x.id !== l.id).slice(-4).reverse();

  const welcome = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  page.innerHTML = `
  ${pageHead({
    kicker: `Active course · ${esc(l.writing)}`,
    title: `${welcome}. This is your ${esc(l.name)} studio.`,
    sub: `Every number below comes from something you did on this device. ${due ? `${due} ${due === 1 ? 'word is' : 'words are'} ready for review.` : 'No reviews are due right now.'}`,
    actions: `${due ? `<button class="btn btn-secondary" data-action="start-review">${icon('refresh')} Review ${due} due</button>` : ''}
      <button class="btn btn-ghost" data-action="open-search">${icon('search')} Find anything</button>`,
  })}
  <a class="simple-banner" href="#/start">
    <span class="simple-banner-num" aria-hidden="true">10</span>
    <span class="simple-banner-copy">
      <span class="kicker">Simple Start</span>
      <b>Ten minutes. One language. That is the whole plan.</b>
      <span>Sounds, five words, three lines, two spoken lines — then stop. Your ${esc(l.name)} loop is ready.</span>
    </span>
    <span class="simple-banner-go">Open ${icon('arrow')}</span>
  </a>
  <div class="hero">
    <div class="hero-grid">
      <div>
        <div class="hero-kicker">${icon('sparkle')} ${nl ? 'Next on your path' : 'Core path finished'} · ${esc(l.family)}</div>
        <h2>${nl ? `${esc(nl.lesson.title)}` : `${esc(l.name)} foundations complete`}</h2>
        <p>${nl ? `${esc(nl.lesson.blurb)} You are in ${esc(nl.unit.title)} of ${esc(nl.stage.title)}.` : 'All 41 core lessons have been visited. Keep the words alive with spaced review and mixed practice.'}</p>
        <div class="hero-actions">
          ${nl
            ? `<button class="btn btn-primary" data-action="start-lesson" data-lesson="${nl.lesson.id}">${icon('play')} Continue lesson</button>`
            : `<button class="btn btn-primary" data-action="start-review">${icon('refresh')} Review what is due</button>`}
          <button class="btn btn-secondary" data-action="go" data-route="path">See the whole path</button>
        </div>
        <div class="hero-stat-row">
          <div class="hero-stat"><b>${s.lessonsDone} / ${s.lessonsTotal}</b>lessons complete</div>
          <div class="hero-stat"><b>${s.wordsSeen} / ${s.wordsTotal}</b>words met</div>
          <div class="hero-stat"><b>${s.conversationsDone} / ${COURSE.conversations.length}</b>dialogues tried</div>
          <div class="hero-stat"><b>${l.script.groups.length}</b>script charts</div>
        </div>
      </div>
      <div class="hero-lang">
        <div class="hero-glyph" aria-hidden="true" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.glyph)}</div>
        <div class="hero-lang-meta"><b lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.native)}</b><span>${esc(l.writing)} · ${esc(l.region)}</span></div>
        ${ringSvg(s.pct, 'path complete')}
      </div>
    </div>
  </div>

  <div class="stats mt24">
    <div class="stat"><div class="stat-label">Words met</div><div class="stat-value">${s.wordsSeen}<small> / ${s.wordsTotal}</small></div><div class="stat-note">${s.statuses.mastered} mastered · ${s.statuses.learning} learning</div></div>
    <div class="stat"><div class="stat-label">Due now</div><div class="stat-value">${due}</div><div class="stat-note">${due ? 'Ready for spaced review' : 'Nothing waiting today'}</div></div>
    <div class="stat"><div class="stat-label">Day streak</div><div class="stat-value">${streakDays()}<small> days</small></div><div class="stat-note">Days with a real answer</div></div>
    <div class="stat"><div class="stat-label">Today’s practice</div><div class="stat-value">${today}<small> / ${goal}</small></div><div class="stat-note">${today >= goal ? 'Goal reached honestly' : `${Math.max(0, goal - today)} answers to your goal`}</div></div>
  </div>

  <div class="dash-grid mt24">
    <div class="stack">
      <div class="card plan-card flat">
        <div class="plan-head">
          <div><h3>Next on your path</h3><p>${plan.length ? 'The next unfinished lessons, in curriculum order.' : 'All core lessons are marked complete.'}</p></div>
          <button class="btn btn-ghost btn-sm" data-action="go" data-route="path">Full path ${icon('arrow')}</button>
        </div>
        <div class="plan-list">
          ${plan.length ? plan.map(x => `<button class="plan-item" type="button" data-action="start-lesson" data-lesson="${x.lesson.id}">
            <span class="plan-check">${icon('check')}</span>
            <span class="plan-copy"><span class="plan-title">${esc(x.lesson.title)}</span><span class="plan-meta">${esc(x.stage.title)} · ${esc(x.unit.title)} · ${lessonTypeLabel(x.lesson)}</span></span>
            <span class="pill line">${esc(lessonTypeLabel(x.lesson))}</span>
            <span class="plan-go">${icon('arrow')}</span>
          </button>`).join('') : `<div class="empty" style="margin:8px"><b>Core path complete</b><p>Use review and mixed quizzes to keep the language active. Nothing is marked mastered unless your answers earned it.</p></div>`}
          ${due ? `<button class="plan-item" type="button" data-action="start-review">
            <span class="plan-check" style="border-color:var(--rose);color:var(--rose)">${icon('refresh')}</span>
            <span class="plan-copy"><span class="plan-title">Spaced review · ${due} ${due === 1 ? 'word' : 'words'}</span><span class="plan-meta">The scheduler says these are ready to revisit.</span></span>
            <span class="pill rose">Due now</span><span class="plan-go">${icon('arrow')}</span>
          </button>` : ''}
        </div>
      </div>

      <div class="grid g2">
        <div class="card word-card">
          <div class="spread mb10"><span class="kicker" style="margin:0">Word for today</span>${statusPill(wordState(l.id, w.id))}</div>
          <div class="target ${l.dir === 'rtl' ? 'rtl' : ''}" dir="${l.dir}" lang="${esc(l.tts)}">${esc(w.t[l.id][0])}</div>
          ${hasRoman() ? `<div class="roman">${esc(w.t[l.id][1])}</div>` : ''}
          <div class="mt8" style="font-size:14px">${esc(glossFor(w, l.id))}</div>
          <div class="row mt12">${audioBtn(w.t[l.id][0], l.id)}<span class="tiny muted">device TTS</span></div>
          ${example ? `<div class="example-box" style="margin-top:14px;padding:12px"><div class="native" dir="${l.dir}" lang="${esc(l.tts)}">${esc(example.t[l.id][0])}</div>${hasRoman() ? `<div class="roman">${esc(example.t[l.id][1])}</div>` : ''}<div class="en">${esc(glossFor(example, l.id))}</div></div>` : ''}
          <button class="btn btn-soft btn-sm mt12" data-action="open-word" data-id="${w.id}" style="align-self:flex-start">Study the word ${icon('arrow')}</button>
        </div>

        <div class="card">
          <div class="kicker teal" style="margin-bottom:8px">How this studio works</div>
          <h3 class="serif" style="font-size:21px;line-height:1.15;margin-bottom:8px">Real practice, honest records.</h3>
          <p class="small muted" style="line-height:1.6">Words move from New to Learning, Needs revision and Mastered only through your answers. The scheduler is a simple spaced-repetition queue stored on this device.</p>
          <div class="divider"></div>
          <div class="stack" style="gap:9px">
            <div class="row" style="gap:8px"><span class="dot learning"></span><span class="small">Answer a flashcard or quiz question.</span></div>
            <div class="row" style="gap:8px"><span class="dot needs"></span><span class="small">Let a due word sit until its review date.</span></div>
            <div class="row" style="gap:8px"><span class="dot mastered"></span><span class="small">Recall it across several spaced reviews.</span></div>
          </div>
          <a class="link-btn mt16" href="#/revision" style="display:inline-block">Open the review queue</a>
        </div>
      </div>
    </div>

    <div class="stack">
      <div class="continue-card">
        <div class="kicker amber">${icon('target')} Review queue</div>
        <h3>${due ? `${due} ${due === 1 ? 'word is' : 'words are'} due` : 'Nothing is due'}</h3>
        <p>${due ? 'Revisit them now. Your grade decides the next interval; nothing is marked mastered automatically.' : 'The scheduler has no words waiting. New words become reviewable after your first honest answer.'}</p>
        <div class="continue-foot">
          ${due ? `<button class="btn btn-primary btn-sm" data-action="start-review">Review now</button>` : `<button class="btn btn-secondary btn-sm" data-action="go" data-route="vocabulary">Browse words</button>`}
          <span class="tiny muted">${s.statuses.needs} needs revision</span>
        </div>
      </div>

      <div class="card tight">
        <div class="spread mb10"><h3 class="serif" style="font-size:19px">This week</h3><span class="tiny muted">${todayActions()} today</span></div>
        ${weeklyBarsHtml(7)}
        <div class="progress-note">Answers, reviews and completed sessions. Opening a page does not count.</div>
      </div>

      <div class="card tight">
        <div class="spread mb10"><h3 class="serif" style="font-size:19px">Recently opened</h3><span class="tiny muted">${state.recent.length ? '' : 'Nothing yet'}</span></div>
        ${state.recent.length ? state.recent.slice(0, 4).map(r => {
          const lang = LANG_MAP.get(r.lang);
          let title = '', sub = lang ? lang.name : '';
          if (r.kind === 'word') { const x = WORD_MAP.get(r.id); title = x ? x.t[r.lang][0] : r.id; sub += x ? ' · ' + glossFor(x, r.lang) : ''; }
          else if (r.kind === 'sentence') { const x = SENT_MAP.get(r.id); title = x ? glossFor(x, r.lang) : r.id; sub += ' · sentence'; }
          else if (r.kind === 'conversation') { const x = CONV_MAP.get(r.id); title = x ? x.title : r.id; sub += ' · dialogue'; }
          else if (r.kind === 'phrase') {
            const x = PHRASE_MAP.get(r.id);
            const v = x ? phraseView(x, r.source || 'english') : null;
            title = v ? v.phrase : r.id;
            sub = `${v ? v.sourceLabel : 'Phrasebook'} phrase · ${v ? v.short : ''}`;
          }
          return `<button class="recent-row" style="border-left:0;border-right:0;border-top:0;background:transparent;width:100%;text-align:left" type="button" data-action="open-recent" data-kind="${r.kind}" data-id="${r.id}" data-lang="${r.lang}" data-source="${r.source || ''}">
            <span class="recent-icon">${icon(r.kind === 'word' ? 'book' : r.kind === 'sentence' ? 'message' : r.kind === 'phrase' ? 'sparkle' : 'chat')}</span>
            <span class="recent-copy"><b>${esc(title)}</b><span>${esc(sub)}</span></span>
            ${icon('chevron')}
          </button>`;
        }).join('') : `<div class="empty-inline">Open a word, sentence or conversation and it will appear here. No placeholder history.</div>`}
      </div>

      <div class="card flat phrase-dash-card">
        <div class="kicker amber">${icon('sparkle')} ${LANG_LIST.length} phrasebooks</div>
        <h3 class="serif" style="font-size:21px;line-height:1.15;margin-bottom:7px">Jolly good, mate.</h3>
        <p class="small muted">${PHRASE_LIST.length} idioms and slang phrases in every course language, each with meaning, register, examples and equivalents in all ${LANG_LIST.length} languages.</p>
        <div class="row mt12">
          <button class="btn btn-soft btn-sm" data-action="go" data-route="phrasebook">Open phrasebook ${icon('arrow')}</button>
          <button class="btn btn-ghost btn-sm" data-action="start-phrase-quiz">Quick quiz</button>
        </div>
      </div>

      <div class="card flat" style="background:linear-gradient(150deg,var(--paper),var(--violet-mist))">
        <div class="kicker" style="margin-bottom:7px">One core, ${LANG_LIST.length} doors</div>
        <p class="small muted">The newest courses are one tap away. Progress is separate for each language; switching keeps everything you have earned.</p>
        <div class="lang-mini-grid mt12">
          ${miniLangs.map(x => `<button class="lang-mini" type="button" data-action="set-lang" data-lang="${x.id}" data-route="dashboard">
            <span class="glyph-tile" aria-hidden="true" lang="${esc(x.tts)}" dir="${esc(x.dir)}">${esc(x.glyph)}</span>
            <span class="lang-mini-copy"><b>${esc(x.name)}</b><span>${langStats(x.id).lessonsDone} lessons${x.id === NEWEST_LANG_ID ? ' · New' : ''}</span></span>
          </button>`).join('')}
        </div>
        <a class="link-btn mt12" href="#/languages" style="display:inline-block">See all ${LANG_LIST.length}</a>
      </div>
    </div>
  </div>`;
}

function pageLanguages(page) {
  const totalLessons = LESSON_TOTAL;
  page.innerHTML = `
  ${pageHead({
    kicker: `Library · ${LANG_LIST.length} language packs`,
    title: 'My languages',
    sub: `One studio, ${LANG_LIST.length} separate records. Every pack uses English for explanation and keeps its own words, lessons, reviews and dialogue history. ${totalLessons} core lessons per language.`,
    actions: `<button class="btn btn-secondary" data-action="go" data-route="path">${icon('path')} Continue ${esc(activeLang().name)}</button>`,
  })}
  <div class="notice info mb16">${icon('info')}<div><strong>How to choose:</strong> pick the language you actually want to use. The studio begins at the script and sounds, assumes no previous knowledge, and never awards a level you have not practised.</div></div>
  <div class="lang-grid">
    ${LANG_LIST.map(l => {
      const s = langStats(l.id);
      const isActive = l.id === state.lang;
      const origin = languageOrigin(l.id);
      return `<div class="language-card ${isActive ? 'active' : ''}" role="button" tabindex="0" data-action="set-lang" data-lang="${l.id}" data-route="path" aria-label="Study ${esc(l.name)}" style="${languageFlagStyle(l.id)}">
        <div class="lang-card-top">
          <span class="glyph-tile" aria-hidden="true" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.glyph)}</span>
          <span class="lang-card-name"><b>${esc(l.name)}</b><span><bdi lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.native)}</bdi> · ${esc(l.family)}</span></span>
        </div>
        <div class="lang-origin-art" role="img" aria-label="${esc(origin.country)} flag" style="--flag-art:${originFlagArt(origin.country)}"></div>
        <div class="lang-origin-line"><span class="lang-origin-flag" role="img" aria-label="${esc(origin.country)} flag">${origin.flag}</span><span><small>LANGUAGE ORIGIN</small><b>${esc(origin.country)}</b></span><span class="origin-arrow" aria-hidden="true">&#8599;</span></div>
        <div class="lang-card-tag">${esc(l.writing)} · ${esc(l.region)}</div>
        ${isActive ? `<div class="lang-card-info"><span class="pill violet lang-card-flag">Active course</span></div>` : l.id === NEWEST_LANG_ID ? `<div class="lang-card-info"><span class="pill violet lang-card-flag">New course</span></div>` : ''}
        <div class="lang-card-tagline">${esc(l.tagline)}</div>
        <div class="lang-progress">
          <div class="lang-progress-top"><span>Lessons complete</span><b>${s.lessonsDone} / ${s.lessonsTotal}</b></div>
          <div class="bar"><span style="width:${s.pct}%"></span></div>
        </div>
        <div class="lang-card-foot">
          <small>${s.wordsSeen} words met · ${s.due} due</small>
          <span class="btn btn-soft btn-sm">${isActive ? 'Continue' : 'Open'} ${icon('arrow')}</span>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function pagePath(page) {
  const l = activeLang();
  const nl = nextLesson(l.id);
  const s = langStats(l.id);
  page.innerHTML = `
  ${studyBanner()}
  ${pageHead({
    kicker: `Learning path · ${esc(l.name)}`,
    title: 'The whole path, in order.',
    sub: `Four stages, twelve units and ${LESSON_TOTAL} lessons. Foundation starts with the writing system and sounds; later stages practise real situations. Completion means you finished the work — not that you were tested for a certificate.`,
    actions: `${nl ? `<button class="btn btn-primary" data-action="start-lesson" data-lesson="${nl.lesson.id}">${icon('play')} Continue</button>` : ''}
      <button class="btn btn-secondary" data-action="go" data-route="alphabet">${icon('alphabet')} Script map</button>`,
  })}
  <div class="notice mb16">${icon('info')}<div><strong>${s.lessonsDone} of ${s.lessonsTotal} lessons complete.</strong> Drill lessons are marked complete when you finish the exercise. Study pages ask you to mark them studied yourself. You can return to any lesson without losing its record.</div></div>
  ${COURSE.curriculum.stages.map((stage, si) => {
    const stageLessons = stage.units.flatMap(u => u.lessons);
    const stageDone = stageLessons.filter(x => lessonDone(l.id, x.id)).length;
    const complete = stageDone === stageLessons.length;
    const current = nl && stage.units.some(u => u.lessons.some(x => x.id === nl.lesson.id));
    return `<div class="path-stage">
      <div class="stage-rail ${complete ? 'complete' : current ? 'current' : ''}">
        <div class="stage-num">${complete ? icon('check') : si + 1}</div>
        <div class="stage-line"></div>
      </div>
      <div class="stage-copy">
        <div class="spread">
          <div><h2>${esc(stage.title)}</h2><p>${esc(stage.blurb)}</p></div>
          <span class="pill ${complete ? 'teal' : current ? 'violet' : 'line'}">${stageDone} / ${stageLessons.length}</span>
        </div>
        <div class="stage-meta"><span class="pill line">${esc(stage.label)}</span><span class="pill line">${stage.units.length} units</span></div>
        ${stage.units.map(unit => {
          const done = unit.lessons.filter(x => lessonDone(l.id, x.id)).length;
          return `<div class="unit-card">
            <div class="unit-head">
              <span class="unit-index">${esc(unit.id.toUpperCase())}</span>
              <div><div class="unit-title">${esc(unit.title)}</div><div class="unit-blurb">${esc(unit.blurb)}</div></div>
              <span class="unit-progress">${done} / ${unit.lessons.length} done</span>
            </div>
            ${unit.lessons.map(les => {
              const done = lessonDone(l.id, les.id);
              return `<button class="lesson-row ${done ? 'done' : ''}" type="button" data-action="start-lesson" data-lesson="${les.id}">
                <span class="lesson-icon">${icon(lessonTypeIcon(les))}</span>
                <span class="lesson-copy"><span class="lesson-title">${esc(les.title)}</span><span class="lesson-blurb">${esc(les.blurb)}</span></span>
                <span class="lesson-state">${done ? `<span class="lesson-check">${icon('check')}</span>` : `<span class="pill line">${esc(lessonTypeLabel(les))}</span><span class="lesson-start">Start ${icon('chevron')}</span>`}</span>
              </button>`;
            }).join('')}
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }).join('')}
  <div class="notice">${icon('info')}<div><strong>No skipping the record:</strong> a study page is complete only when you press “Mark as studied”. A drill is complete when you reach its summary. A due review is never counted until you actually answer.</div></div>`;
}

function pendingStudyHtml() { return studyBanner(); }

function toneContours() {
  const tones = [
    ['mā', 'tone 1', 'high level', 'M4 17 H54'],
    ['má', 'tone 2', 'rising', 'M4 17 Q30 17 54 5'],
    ['mǎ', 'tone 3', 'low, then rising', 'M4 10 Q29 24 54 6'],
    ['mà', 'tone 4', 'falling', 'M4 5 Q30 5 54 18'],
  ];
  return `<div class="tone-grid">${tones.map(([g, r, note, d]) => `
    <button class="tone-card" type="button" data-action="speak" data-text="${esc(g)}" data-lang="chinese" style="border:1px solid var(--line)">
      <div class="tone">${esc(g)}</div>
      <svg class="tone-svg" viewBox="0 0 58 26" aria-hidden="true"><path d="${d}"/></svg>
      <small><b>${esc(r)}</b><br>${esc(note)}</small>
    </button>`).join('')}</div>`;
}

function chineseTonesHtml() {
  return `<div class="card">
    <div class="spread mb10"><h3 class="serif" style="font-size:21px;margin:0">The four tones</h3><span class="pill violet">tone is the word</span></div>
    <p class="small muted mb16">Same syllable, four meanings. Tap each one and listen for the contour rather than the spelling.</p>
    ${toneContours()}
    <div class="notice info mt16">${icon('info')}<div>The neutral tone is light and quick; it has no contour of its own. Pinyin tone marks are part of the lesson, not decoration.</div></div>
  </div>`;
}

function scriptChartsHtml(l, script) {
  const groups = script.groups || [];
  if (!groups.length) {
    return `<div class="empty"><b>No script chart for this pack</b><p>This language uses the Latin alphabet and is introduced inside the vocabulary and grammar pages.</p></div>`;
  }
  return `<div class="glyph-legend" aria-hidden="true"><span>Original script</span><span>Latin reading</span></div>
    ${groups.map(group => `<div class="script-chart">
      <div class="script-chart-head">
        <h3>${esc(group[0])}</h3>
        <span class="tiny muted">${(group[1] || []).length} ${(group[1] || []).length === 1 ? 'item' : 'items'}</span>
      </div>
      <div class="glyph-grid" dir="${script.dir || l.dir}">
        ${(group[1] || []).map(item => `<button class="glyph-card" type="button" data-action="speak" data-text="${esc(item[0])}" data-lang="${l.id}" title="Play ${esc(item[0])} (${esc(item[1] || '')})">
          <span class="glyph-pair">
            <span class="g" lang="${esc(l.tts)}" dir="${esc(script.dir || l.dir)}">${esc(item[0])}</span>
            <span class="r" lang="en">${esc(item[1] || '—')}</span>
          </span>
          ${item[2] ? `<span class="n">${esc(item[2])}</span>` : ''}
        </button>`).join('')}
      </div>
    </div>`).join('')}
    <div class="progress-note">A tap plays the chart cell, not a claim of perfect pronunciation. Some device voices read isolated letters poorly — listen for the sound pattern instead.</div>`;
}

function pageAlphabet(page) {
  const l = activeLang();
  const script = l.script || { groups: [], rules: [], note: '', name: '', dir: l.dir, type: l.writing };
  const groups = script.groups || [];
  const status = voiceStatus(l.id);
  touchScript(l.id);
  page.innerHTML = `
  ${pendingStudyHtml()}
  ${pageHead({
    kicker: `Alphabet & sounds · ${esc(l.name)}`,
    title: script.name || `${esc(l.writing)} and its sounds`,
    sub: `${esc(script.note || l.note)} Every chart cell can be played with the device voice. ${script.dir === 'rtl' ? 'This script runs right to left.' : 'This script runs left to right.'}`,
    actions: `<span class="voice-status">${icon('volume')} ${esc(status.text)}</span>`,
  })}
  <div class="script-layout">
    <div class="script-main stack">
      <div class="card">
        <div class="script-header">
          <span class="glyph-tile" aria-hidden="true" lang="${esc(l.tts)}" dir="${esc(l.dir)}">${esc(l.glyph)}</span>
          <div><h2>${esc(script.type || l.writing)}</h2><p>${groups.length} charts · ${groups.reduce((n, g) => n + (g[1] || []).length, 0)} items · ${esc(l.family)} family</p></div>
        </div>
        ${scriptChartsHtml(l, script)}
      </div>

      ${l.id === 'chinese' ? chineseTonesHtml() : ''}

      ${(script.rules || []).length ? `<div class="card">
        <div class="kicker teal">System rules</div>
        <div class="rule-list">${script.rules.map(r => `<div class="rule"><b>${esc(r.title)}</b><p>${esc(r.text)}</p></div>`).join('')}</div>
      </div>` : ''}

      ${l.variant ? `<div class="card accent">
        <div class="kicker amber">${esc(l.variant.title || 'Variants')}</div>
        <p class="small" style="line-height:1.65">${esc(l.variant.text)}</p>
      </div>` : ''}
    </div>

    <aside class="script-aside">
      <div class="card tight">
        <div class="spread mb10"><h3 class="serif" style="font-size:19px">Focus sounds</h3><span class="tiny muted">${l.focus.length}</span></div>
        <div class="focus-list">
          ${l.focus.map(f => `<div class="focus-card">
            <button class="focus-glyph" type="button" data-action="speak" data-text="${esc(f.ex ? f.ex.w : f.g)}" data-lang="${l.id}" lang="${esc(l.tts)}" dir="${esc(l.dir)}" aria-label="Play example">${esc(f.g)}</button>
            <div class="focus-copy">
              <div class="sound">${esc(f.sound)}</div>
              ${f.ex ? `<div class="focus-example">${targetInline(l.id, f.ex.w, 'target')} <span class="roman">${esc(f.ex.r)}</span> <span class="muted">· ${esc(f.ex.en)}</span>${audioBtn(f.ex.w, l.id)}</div>` : ''}
              ${f.tip ? `<div class="tip">${esc(f.tip)}</div>` : ''}
            </div>
          </div>`).join('')}
        </div>
      </div>

      ${(l.pron || []).length ? `<div class="card tight">
        <div class="kicker teal" style="margin-bottom:6px">Pronunciation notes</div>
        <div class="rule-list">${l.pron.map(p => `<div class="rule"><b>${esc(p.title)}</b><p>${esc(p.text)}</p></div>`).join('')}</div>
      </div>` : ''}

      ${(l.numbers || []).length ? `<div class="card tight">
        <div class="spread mb10"><h3 class="serif" style="font-size:19px">Numbers 1–${Math.min(l.numbers.length, 20)}</h3>${audioBtn(l.numbers.slice(0, 5).map(n => n[0]).join('، '), l.id)}</div>
        <div class="number-strip">
          ${l.numbers.slice(0, 20).map((n, i) => `<button class="number-cell" type="button" data-action="speak" data-text="${esc(n[0])}" data-lang="${l.id}" lang="${esc(l.tts)}" dir="${esc(l.dir)}">
            <b lang="${esc(l.tts)}">${esc(n[0])}</b><span lang="en" dir="ltr">${i + 1} · ${esc(n[1] || '')}</span>
          </button>`).join('')}
        </div>
      </div>` : ''}

      <div class="card tight">
        <div class="kicker">Script at a glance</div>
        <div class="rule"><b>Direction</b><p>${script.dir === 'rtl' ? 'Right to left' : 'Left to right'}</p></div>
        <div class="rule"><b>Writing system</b><p>${esc(l.writing)}</p></div>
        <div class="rule"><b>Family</b><p>${esc(l.family)}</p></div>
        <div class="rule"><b>Region</b><p>${esc(l.region)}</p></div>
        <div class="rule"><b>Charts</b><p>${groups.length} groups, ${groups.reduce((n, g) => n + (g[1] || []).length, 0)} items</p></div>
      </div>
    </aside>
  </div>`;
}
