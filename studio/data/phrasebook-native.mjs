/* ==========================================================================
   Native phrasebook metadata - index
   Each language contributes one entry per shared phrase id. The British
   phrasebook remains the concept source; these modules make every course
   language a phrasebook source of its own.
   ========================================================================== */

import { HINDI_NATIVE } from './phrasebook-native-hindi.mjs';
import { ENGLISH_US_NATIVE } from './phrasebook-native-english-us.mjs';
import { MARATHI_NATIVE } from './phrasebook-native-marathi.mjs';
import { BENGALI_NATIVE } from './phrasebook-native-bengali.mjs';
import { TELUGU_NATIVE } from './phrasebook-native-telugu.mjs';
import { ODIA_NATIVE } from './phrasebook-native-odia.mjs';
import { ARABIC_NATIVE } from './phrasebook-native-arabic.mjs';
import { CHINESE_NATIVE } from './phrasebook-native-chinese.mjs';
import { PORTUGUESE_NATIVE } from './phrasebook-native-portuguese.mjs';
import { SPANISH_NATIVE } from './phrasebook-native-spanish.mjs';
import { FRENCH_NATIVE } from './phrasebook-native-french.mjs';
import { GERMAN_NATIVE } from './phrasebook-native-german.mjs';
import { RUSSIAN_NATIVE } from './phrasebook-native-russian.mjs';
import { JAPANESE_NATIVE } from './phrasebook-native-japanese.mjs';
import { KOREAN_NATIVE } from './phrasebook-native-korean.mjs';
import { ITALIAN_NATIVE } from './phrasebook-native-italian.mjs';
import { GUJARATI_NATIVE } from './phrasebook-native-gujarati.mjs';
import { SANSKRIT_NATIVE } from './phrasebook-sanskrit.mjs';
import { PUNJABI_NATIVE } from './phrasebook-punjabi.mjs';
import { CANADIAN_FRENCH_NATIVE } from './phrasebook-canadian-french.mjs';
import { MONGOLIAN_NATIVE } from './phrasebook-mongolian.mjs';
import { URDU_NATIVE } from './phrasebook-native-urdu.mjs';

export const NATIVE_BY_LANG = {
  'english-us': ENGLISH_US_NATIVE,
  hindi: HINDI_NATIVE,
  marathi: MARATHI_NATIVE,
  bengali: BENGALI_NATIVE,
  telugu: TELUGU_NATIVE,
  odia: ODIA_NATIVE,
  arabic: ARABIC_NATIVE,
  chinese: CHINESE_NATIVE,
  portuguese: PORTUGUESE_NATIVE,
  spanish: SPANISH_NATIVE,
  french: FRENCH_NATIVE,
  german: GERMAN_NATIVE,
  russian: RUSSIAN_NATIVE,
  japanese: JAPANESE_NATIVE,
  korean: KOREAN_NATIVE,
  italian: ITALIAN_NATIVE,
  gujarati: GUJARATI_NATIVE,
  sanskrit: SANSKRIT_NATIVE,
  punjabi: PUNJABI_NATIVE,
  'canadian-french': CANADIAN_FRENCH_NATIVE,
  mongolian: MONGOLIAN_NATIVE,
  urdu: URDU_NATIVE,
};

export const NATIVE_LANGS = Object.keys(NATIVE_BY_LANG);
