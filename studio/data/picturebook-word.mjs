/* ==========================================================================
   Picture dictionary word helper
   English and American English share a headword unless a US spelling is
   supplied. Non-Latin scripts carry a romanisation for the app's reading aid.
   ========================================================================== */

export const word = (en, emoji, translations, usEn) => ({
  en,
  emoji,
  t: {
    english: [en, ''],
    'english-us': [usEn || en, ''],
    ...translations,
  },
});
