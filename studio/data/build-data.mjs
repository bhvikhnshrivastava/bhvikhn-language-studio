import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEW_SENTENCES, NEW_VOCAB } from './new-languages.mjs';
import { SCRIPT_NEW, FOCUS, PRON, GRAMMAR, VARIANT_NOTES } from './enrichment.mjs';
import {
  PACK_META, PACK_SCRIPT, PACK_FOCUS, PACK_PRON, PACK_GRAMMAR,
  PACK_VARIANT, PACK_NUMBERS, PACK_SENTENCES, PACK_VOCAB,
} from './new-packs.mjs';
import { PHRASEBOOK } from './phrasebook.mjs';
import { PICTUREBOOK } from './picturebook.mjs';
import {
  SANSKRIT_META, SANSKRIT_SCRIPT, SANSKRIT_FOCUS, SANSKRIT_PRON,
  SANSKRIT_GRAMMAR, SANSKRIT_NUMBERS, SANSKRIT_SENTENCES, SANSKRIT_VOCAB,
} from './sanskrit.mjs';
import {
  PUNJABI_META, PUNJABI_SCRIPT, PUNJABI_FOCUS, PUNJABI_PRON,
  PUNJABI_GRAMMAR, PUNJABI_VARIANT, PUNJABI_NUMBERS, PUNJABI_SENTENCES, PUNJABI_VOCAB,
} from './punjabi.mjs';
import {
  CANADIAN_FRENCH_META, CANADIAN_FRENCH_SCRIPT, CANADIAN_FRENCH_FOCUS,
  CANADIAN_FRENCH_PRON, CANADIAN_FRENCH_GRAMMAR, CANADIAN_FRENCH_VARIANT,
  CANADIAN_FRENCH_NUMBERS, CANADIAN_FRENCH_SENTENCES, CANADIAN_FRENCH_VOCAB,
} from './canadian-french.mjs';
import {
  MONGOLIAN_META, MONGOLIAN_SCRIPT, MONGOLIAN_FOCUS, MONGOLIAN_PRON,
  MONGOLIAN_GRAMMAR, MONGOLIAN_VARIANT, MONGOLIAN_NUMBERS,
  MONGOLIAN_SENTENCES, MONGOLIAN_VOCAB,
} from './mongolian.mjs';
import {
  URDU_META, URDU_SCRIPT, URDU_FOCUS, URDU_PRON,
  URDU_GRAMMAR, URDU_VARIANT, URDU_NUMBERS,
  URDU_SENTENCES, URDU_VOCAB,
} from './urdu.mjs';

const dataDir = path.dirname(fileURLToPath(import.meta.url));
const base = JSON.parse(fs.readFileSync(path.join(dataDir, 'base.json'), 'utf8'));

const ORDER = [
  'english', 'english-us', 'hindi', 'marathi', 'bengali', 'telugu', 'odia', 'arabic',
  'chinese', 'portuguese', 'spanish', 'french', 'german', 'russian', 'japanese', 'korean', 'italian', 'gujarati',
  'sanskrit', 'punjabi', 'canadian-french', 'mongolian', 'urdu',
];

const META = {
  english: {
    name: 'English', native: 'English', tts: 'en-GB', glyph: 'A', dir: 'ltr',
    family: 'Germanic', writing: 'Latin alphabet', region: 'Global',
    tagline: 'Sounds, stress and the phrases that carry a conversation',
    note: 'English is also the explanation language of the studio. This course trains the sound system and the everyday phrases that are hardest to hear and produce.',
  },
  hindi: {
    name: 'Hindi', native: 'हिन्दी', tts: 'hi-IN', glyph: 'अ', dir: 'ltr',
    family: 'Indo-Aryan', writing: 'Devanagari', region: 'North & central India',
    tagline: 'Devanagari sounds, everyday Hindi and polite conversation',
    note: 'Hindi is written left to right in Devanagari. Consonants carry an inherent “a” vowel, and aspiration (a puff of air) changes the letter.',
  },
  marathi: {
    name: 'Marathi', native: 'मराठी', tts: 'mr-IN', glyph: 'म', dir: 'ltr',
    family: 'Indo-Aryan', writing: 'Devanagari', region: 'Maharashtra, India',
    tagline: 'Devanagari with Marathi sounds, including ळ and ॲ',
    note: 'Marathi shares Devanagari with Hindi but has its own sounds and grammar. The retroflex ळ and the open vowels ॲ and ऑ are everyday Marathi sounds.',
  },
  bengali: {
    name: 'Bengali', native: 'বাংলা', tts: 'bn-IN', glyph: 'অ', dir: 'ltr',
    family: 'Indo-Aryan', writing: 'Bengali script', region: 'Bangladesh & West Bengal',
    tagline: 'The Bengali script, inherent “o” and practical phrases',
    note: 'Bengali is written left to right. A bare consonant usually carries an “o” sound rather than the “a” of Hindi, so the script sounds different from the way it looks.',
  },
  telugu: {
    name: 'Telugu', native: 'తెలుగు', tts: 'te-IN', glyph: 'అ', dir: 'ltr',
    family: 'Dravidian', writing: 'Telugu script', region: 'Andhra Pradesh & Telangana',
    tagline: 'Telugu script, retroflex sounds and sentence-final verbs',
    note: 'Telugu is written left to right. Vowel length and retroflex consonants are meaningful, and the verb normally comes at the end of the sentence.',
  },
  arabic: {
    name: 'Arabic', native: 'العربية', tts: 'ar-SA', glyph: 'ع', dir: 'rtl',
    family: 'Semitic', writing: 'Arabic script (right to left)', region: 'Middle East & North Africa',
    tagline: 'Modern Standard Arabic, connected letters and everyday courtesy',
    note: 'Arabic is written right to left and letters join differently depending on their position in a word. Short vowels are usually unwritten; this studio adds them for learning. The audio model is Modern Standard Arabic.',
  },
  chinese: {
    name: 'Chinese', native: '中文', tts: 'zh-CN', glyph: '中', dir: 'ltr',
    family: 'Sinitic', writing: 'Simplified characters + Pinyin', region: 'Mainland China & Singapore',
    tagline: 'Mandarin tones, Pinyin and the characters you meet first',
    note: 'Mandarin is not written with an alphabet. Pinyin spells the sound and marks the tone; characters carry meaning. Simplified characters are taught here. Tone is part of the word, not decoration.',
  },
  portuguese: {
    name: 'Portuguese', native: 'Português', tts: 'pt-BR', glyph: 'ã', dir: 'ltr',
    family: 'Romance', writing: 'Latin alphabet', region: 'Brazil, Portugal & beyond',
    tagline: 'Brazilian Portuguese, nasal vowels and real travel phrases',
    note: 'Brazilian Portuguese is the default voice and vocabulary here; European forms are noted where they differ. “Obrigado” agrees with the speaker — use “obrigada” if you identify as female.',
  },
  spanish: {
    name: 'Spanish', native: 'Español', tts: 'es-ES', glyph: 'ñ', dir: 'ltr',
    family: 'Romance', writing: 'Latin alphabet', region: 'Spain & Latin America',
    tagline: 'Clear five-vowel sounds, rhythm and confident basics',
    note: 'Spanish is written left to right with a highly regular spelling system. Five clean vowels and the r/rr contrast do most of the work at the start.',
  },
  french: {
    name: 'French', native: 'Français', tts: 'fr-FR', glyph: 'é', dir: 'ltr',
    family: 'Romance', writing: 'Latin alphabet', region: 'France, Africa & Canada',
    tagline: 'Nasal vowels, liaison and polished everyday French',
    note: 'French spelling preserves many silent final letters. Liaison can sound them again before a vowel, so phrases are learned as rhythm groups rather than word by word.',
  },
  german: {
    name: 'German', native: 'Deutsch', tts: 'de-DE', glyph: 'ü', dir: 'ltr',
    family: 'Germanic', writing: 'Latin alphabet', region: 'Germany, Austria & Switzerland',
    tagline: 'Umlauts, clear consonants and the verb in second place',
    note: 'German nouns are always capitalised and carry three genders. Vowel length and umlauts change meaning, and the conjugated verb sits in second position in a main clause.',
  },
  russian: {
    name: 'Russian', native: 'Русский', tts: 'ru-RU', glyph: 'Ж', dir: 'ltr',
    family: 'Slavic', writing: 'Cyrillic alphabet', region: 'Russia & Central Asia',
    tagline: 'Cyrillic, rolled r and the rhythm of real Russian',
    note: 'Russian is written left to right in Cyrillic. Case endings carry the work that word order does in English, and unstressed vowels are reduced in speech.',
  },
  japanese: {
    name: 'Japanese', native: '日本語', tts: 'ja-JP', glyph: 'あ', dir: 'ltr',
    family: 'Japonic', writing: 'Hiragana, katakana & kanji', region: 'Japan',
    tagline: 'Kana first, then kanji, with polite phrases from day one',
    note: 'Japanese uses two kana syllabaries and kanji. Each kana is one beat, long vowels and small っ count as beats, and politeness is built into the verb forms.',
  },
  korean: {
    name: 'Korean', native: '한국어', tts: 'ko-KR', glyph: '한', dir: 'ltr',
    family: 'Koreanic', writing: 'Hangul', region: 'South & North Korea',
    tagline: 'Hangul blocks, three-way consonants and polite speech',
    note: 'Hangul letters are grouped into syllable blocks. Plain, tense and aspirated consonants are distinct, and the polite -아요/어요 style is the safest beginner register.',
  },
  italian: {
    name: 'Italian', native: 'Italiano', tts: 'it-IT', glyph: 'à', dir: 'ltr',
    family: 'Romance', writing: 'Latin alphabet', region: 'Italy & Switzerland',
    tagline: 'Pure vowels, double consonants and spoken Italian',
    note: 'Italian spelling is highly regular. Double consonants are held longer and change meaning, and most words are stressed on the second-to-last syllable.',
  },
  ...PACK_META,
  sanskrit: SANSKRIT_META,
  punjabi: PUNJABI_META,
  'canadian-french': CANADIAN_FRENCH_META,
  mongolian: MONGOLIAN_META,
  urdu: URDU_META,
};

const newIds = ['chinese', 'portuguese', 'italian', 'odia', 'english-us', 'gujarati', 'sanskrit', 'punjabi', 'canadian-french', 'mongolian', 'urdu'];

const SENTENCE_SOURCE = {
  ...NEW_SENTENCES, ...PACK_SENTENCES,
  sanskrit: SANSKRIT_SENTENCES, punjabi: PUNJABI_SENTENCES, 'canadian-french': CANADIAN_FRENCH_SENTENCES,
  mongolian: MONGOLIAN_SENTENCES, urdu: URDU_SENTENCES,
};
const VOCAB_SOURCE = {
  ...NEW_VOCAB, ...PACK_VOCAB,
  sanskrit: SANSKRIT_VOCAB, punjabi: PUNJABI_VOCAB, 'canadian-french': CANADIAN_FRENCH_VOCAB,
  mongolian: MONGOLIAN_VOCAB, urdu: URDU_VOCAB,
};
const SCRIPT_SOURCE = {
  ...SCRIPT_NEW, ...PACK_SCRIPT,
  sanskrit: SANSKRIT_SCRIPT, punjabi: PUNJABI_SCRIPT, 'canadian-french': CANADIAN_FRENCH_SCRIPT,
  mongolian: MONGOLIAN_SCRIPT, urdu: URDU_SCRIPT,
};
const FOCUS_SOURCE = {
  ...FOCUS, ...PACK_FOCUS,
  sanskrit: SANSKRIT_FOCUS, punjabi: PUNJABI_FOCUS, 'canadian-french': CANADIAN_FRENCH_FOCUS,
  mongolian: MONGOLIAN_FOCUS, urdu: URDU_FOCUS,
};
const PRON_SOURCE = {
  ...PRON, ...PACK_PRON,
  sanskrit: SANSKRIT_PRON, punjabi: PUNJABI_PRON, 'canadian-french': CANADIAN_FRENCH_PRON,
  mongolian: MONGOLIAN_PRON, urdu: URDU_PRON,
};
const GRAMMAR_SOURCE = {
  ...GRAMMAR, ...PACK_GRAMMAR,
  sanskrit: SANSKRIT_GRAMMAR, punjabi: PUNJABI_GRAMMAR, 'canadian-french': CANADIAN_FRENCH_GRAMMAR,
  mongolian: MONGOLIAN_GRAMMAR, urdu: URDU_GRAMMAR,
};
const VARIANT_SOURCE = {
  ...VARIANT_NOTES, ...PACK_VARIANT,
  punjabi: PUNJABI_VARIANT, 'canadian-french': CANADIAN_FRENCH_VARIANT,
  mongolian: MONGOLIAN_VARIANT, urdu: URDU_VARIANT,
};

const NUMBERS_NEW = {
  chinese: [['一', 'yī'], ['二', 'èr'], ['三', 'sān'], ['四', 'sì'], ['五', 'wǔ'], ['六', 'liù'], ['七', 'qī'], ['八', 'bā'], ['九', 'jiǔ'], ['十', 'shí'], ['十一', 'shíyī'], ['十二', 'shí’èr'], ['十三', 'shísān'], ['十四', 'shísì'], ['十五', 'shíwǔ'], ['十六', 'shíliù'], ['十七', 'shíqī'], ['十八', 'shíbā'], ['十九', 'shíjiǔ'], ['二十', 'èrshí']],
  portuguese: [['um', 'oon'], ['dois', 'doys'], ['três', 'trehs'], ['quatro', 'KWAH-troo'], ['cinco', 'SEEN-koo'], ['seis', 'says'], ['sete', 'SEH-tee'], ['oito', 'OY-too'], ['nove', 'NOH-vee'], ['dez', 'dehs'], ['onze', 'OHN-zee'], ['doze', 'DOH-zee'], ['treze', 'TREH-zee'], ['catorze', 'kah-TOHR-zee'], ['quinze', 'KEEN-zee'], ['dezesseis', 'deh-zeh-SAYS'], ['dezessete', 'deh-zeh-SEH-tee'], ['dezoito', 'deh-ZOY-too'], ['dezenove', 'deh-zeh-NOH-vee'], ['vinte', 'VEEN-tee']],
  italian: [['uno', 'OO-noh'], ['due', 'DOO-eh'], ['tre', 'treh'], ['quattro', 'KWAH-troh'], ['cinque', 'CHEEN-kweh'], ['sei', 'say'], ['sette', 'SET-teh'], ['otto', 'OT-toh'], ['nove', 'NOH-veh'], ['dieci', 'DYEH-chee'], ['undici', 'OON-dee-chee'], ['dodici', 'DOH-dee-chee'], ['tredici', 'TREH-dee-chee'], ['quattordici', 'kwaht-TOR-dee-chee'], ['quindici', 'KWEEN-dee-chee'], ['sedici', 'SEH-dee-chee'], ['diciassette', 'dee-chahs-SET-teh'], ['diciotto', 'dee-CHOT-toh'], ['diciannove', 'dee-chahn-NOH-veh'], ['venti', 'VEN-tee']],
};

const NUMBERS_SOURCE = {
  ...NUMBERS_NEW, ...PACK_NUMBERS,
  sanskrit: SANSKRIT_NUMBERS, punjabi: PUNJABI_NUMBERS, 'canadian-french': CANADIAN_FRENCH_NUMBERS,
  mongolian: MONGOLIAN_NUMBERS, urdu: URDU_NUMBERS,
};

const SENTENCE_FIX = {
  hindi: {
    'What time is it?': ['कितने बजे हैं?', 'kitne baje hain?'],
    'Today is Monday.': ['आज सोमवार है।', 'aaj somvaar hai.'],
    'Where can I buy a ticket?': ['मैं टिकट कहाँ से खरीद सकता हूँ?', 'main tikat kahaan se khareed sakta hun?'],
    'Turn left.': ['बाएँ मुड़िए।', 'baayen mudiye.'],
    'Turn right.': ['दाएँ मुड़िए।', 'daayen mudiye.'],
    'I like this.': ['मुझे यह पसंद है।', 'mujhe yah pasand hai.'],
    'One ticket, please.': ['कृपया एक टिकट।', 'kripya ek tikat.'],
    'Two tickets, please.': ['कृपया दो टिकट।', 'kripya do tikat.'],
    'I would like to eat.': ['मैं खाना चाहता हूँ।', 'main khaana chahta hun.'],
    'I would like to drink.': ['मैं पीना चाहता हूँ।', 'main peena chahta hun.'],
    "Let's go.": ['चलो चलें।', 'chalo chalen.'],
  },
  marathi: {
    'Hello, how are you?': ['नमस्कार, कसे आहात?', 'namaskar, kase aahat?'],
    'What is your name?': ['तुमचे नाव काय आहे?', 'tumche naav kaay aahe?'],
    'Today is Monday.': ['आज सोमवार आहे.', 'aaj somvaar aahe.'],
    "Let's go.": ['चला, जाऊ या.', 'chala, jaoo ya.'],
  },
  bengali: {
    'What is your name?': ['আপনার নাম কী?', 'apnar naam ki?'],
    'I am hungry.': ['আমার খিদে পেয়েছে।', 'amar khide peyeche.'],
    'I am thirsty.': ['আমার তেষ্টা পেয়েছে।', 'amar teshta peyeche.'],
    'This is beautiful.': ['এটা সুন্দর।', 'eta sundor.'],
    'What time does it close?': ['এটা কখন বন্ধ হয়?', 'eta kokhon bondho hoy?'],
    'Have a nice day.': ['আপনার দিনটি ভালো কাটুক।', 'apnar din bhalo katuk.'],
    'What language is this?': ['এটা কোন ভাষা?', 'eta kon bhasha?'],
  },
  telugu: {
    'What is your name?': ['మీ పేరు ఏమిటి?', 'mee peru emiti?'],
    'Have a nice day.': ['మీ రోజు బాగుండాలి.', 'mee roju bagundali.'],
  },
  spanish: {
    'I would like a cup of tea.': ['Me gustaría una taza de té.', 'meh goos-tah-REE-ah OO-nah TAH-sah deh TEH.'],
    'I am hot.': ['Tengo calor.', 'TEN-goh kah-LOR.'],
    'I would like to eat.': ['Me gustaría comer.', 'meh goos-tah-REE-ah koh-MEHR.'],
    'How is your family?': ['¿Cómo está tu familia?', 'KOH-moh es-TAH too fah-MEE-lyah?'],
    'Yes, please.': ['Sí, por favor.', 'see, por fah-VOR.'],
    'No, thank you.': ['No, gracias.', 'noh, GRAH-syahs.'],
  },
  french: {
    'Hello, how are you?': ['Bonjour, comment allez-vous ?', 'bohn-ZHOOR, koh-mahn tah-lay VOO ?'],
    'Please.': ["S'il vous plaît.", 'seel voo pleh.'],
    'What is your name?': ['Quel est votre nom ?', 'kel eh VOH-truh nohn ?'],
    'Do you speak English?': ['Parlez-vous anglais ?', 'par-lay VOO zahn-GLEH ?'],
    "I don't understand.": ['Je ne comprends pas.', 'zhuh nuh kohn-PRAHN pah.'],
    'Is it cheap?': ["C'est bon marché ?", 'say bohn mar-SHAY ?'],
    'Have a nice day.': ['Passez une bonne journée.', 'pah-SAY ewn bohn zhoor-NAY.'],
    'How old are you?': ['Quel âge avez-vous ?', 'kel ahzh ah-vay VOO ?'],
  },
  german: {
    'Hello, how are you?': ['Hallo, wie geht es Ihnen?', 'HAH-loh, vee GAYT es EE-nen?'],
    'What is your name?': ['Wie heißen Sie?', 'vee HY-sen zee?'],
    'Where are you from?': ['Woher kommen Sie?', 'voh-HAIR KOM-men zee?'],
    'How old are you?': ['Wie alt sind Sie?', 'vee alt zint zee?'],
    'How is your family?': ['Wie geht es Ihrer Familie?', 'vee GAYT es EE-rer fah-MEE-lee-eh?'],
    'Where is the bathroom?': ['Wo ist die Toilette?', 'voh ist dee toy-LET-teh?'],
    'Turn left.': ['Biegen Sie links ab.', 'BEE-gen zee links ap.'],
    'Turn right.': ['Biegen Sie rechts ab.', 'BEE-gen zee rechts ap.'],
  },
  russian: {
    'Hello, how are you?': ['Здравствуйте, как дела?', 'Zdravstvuyte, kak dela?'],
    'Where are you from?': ['Откуда вы?', 'Otkuda vy?'],
    'How old are you?': ['Сколько вам лет?', 'Skol’ko vam let?'],
  },
  korean: {
    'What is your name?': ['이름이 뭐예요?', 'ireumi mwoyeyo?'],
    'Please.': ['부탁합니다.', 'butakhamnida.'],
    'I am hungry.': ['배고파요.', 'baegopayo.'],
    'I am thirsty.': ['목말라요.', 'mongmallayo.'],
    'Today is Monday.': ['오늘은 월요일이에요.', 'oneureun woryoirieyo.'],
    'I am happy.': ['행복해요.', 'haengbokhaeyo.'],
    'I am sad.': ['슬퍼요.', 'seulpeoyo.'],
    'I am tired.': ['피곤해요.', 'pigonhaeyo.'],
    'The bill, please.': ['계산서 주세요.', 'gyesanseo juseyo.'],
    'I like this.': ['이것을 좋아해요.', 'igeoseul joahaeyo.'],
    'Is it cheap?': ['싸요?', 'ssayo?'],
    "I don't eat meat.": ['고기를 먹지 않아요.', 'gogireul meokji anayo.'],
    'I would like to eat.': ['먹고 싶어요.', 'meokgo sipeoyo.'],
    'I would like to drink.': ['마시고 싶어요.', 'masigo sipeoyo.'],
  },
  japanese: {
    'Where is the bathroom?': ['トイレはどこですか？', 'toire wa doko desu ka?'],
    "I don't understand.": ['理解できません。', 'rikaidekimasen.'],
    'I am hungry.': ['お腹が空きました。', 'onaka ga sukimashita.'],
    'I am thirsty.': ['のどが渇きました。', 'nodo ga kawakimashita.'],
    'Where is the train station?': ['駅はどこですか？', 'eki wa doko desu ka?'],
    'Today is Monday.': ['今日は月曜日です。', 'kyou wa getsuyoubi desu.'],
    'The bill, please.': ['お会計をお願いします。', 'okaikei o onegai shimasu.'],
    'Turn right.': ['右折してください。', 'usetsu shite kudasai.'],
    'Go straight.': ['まっすぐ進んでください。', 'massugu susunde kudasai.'],
    'I would like to eat.': ['食べたいです。', 'tabetai desu.'],
    'Have a nice day.': ['良い一日を。', 'yoi ichinichi o.'],
  },
  arabic: {
    'Please speak slowly.': ['من فضلك تحدث ببطء.', 'min fadlik, tahaddath bibut’.'],
    'Can you help me?': ['هل يمكنك مساعدتي؟', 'hal yumkinuka musaa‘adati?'],
    'What time is it?': ['كم الساعة؟', 'kam as-saa‘a?'],
    'Today is Monday.': ['اليوم هو الاثنين.', 'al-yawm huwa al-ithnayn.'],
    'Call the police.': ['اتصل بالشرطة.', 'ittasil bish-shurta.'],
    'I need help.': ['أنا بحاجة إلى مساعدة.', 'ana bihaaja ila musaa‘ada.'],
    'Can I pay by card?': ['هل يمكنني الدفع بالبطاقة؟', 'hal yumkinuni ad-daf‘ bil-bitaaqa?'],
    'Is it expensive?': ['هل هي مكلفة؟', 'hal hiya mukallifa?'],
    'Is it cheap?': ['هل هي رخيصة؟', 'hal hiya rakheesa?'],
    'Two tickets, please.': ['تذكرتان من فضلك.', 'tadhkirataan min fadlik.'],
    'Where is the train station?': ['أين تقع محطة القطار؟', 'ayna taqa‘ mahattat al-qitaar?'],
    'How is your family?': ['كيف حال عائلتك؟', 'kayf haal ‘aa’ilatik?'],
    'I am hungry.': ['أنا جائع.', 'ana jaa’i‘.'],
  },
  chinese: {
    'No, thank you.': ['不用了，谢谢。', 'Bú yòng le, xièxie.'],
    'Yes, please.': ['好的，请。', 'Hǎo de, qǐng.'],
    'I like this.': ['我喜欢这个。', 'Wǒ xǐhuan zhège.'],
  },
  portuguese: {
    'I like this.': ['Eu gosto disso.', 'eh-oo GOHS-too DEES-soo.'],
  },
  italian: {},
};

const VOCAB_FIX = {
  telugu: {
    happy: ['సంతోషం', 'santosham'],
    hungry: ['ఆకలి', 'aakali'],
    thirsty: ['దాహం', 'daham'],
    tired: ['అలసట', 'alasata'],
    eat: ['తిను', 'tinu'],
    drink: ['తాగు', 'tagu'],
    go: ['వెళ్ళు', 'vellu'],
    speak: ['మాట్లాడు', 'matladu'],
    understand: ['అర్థం చేసుకో', 'ardham chesuko'],
  },
  korean: { please: ['부탁합니다', 'butakhamnida'] },
  japanese: { bill: ['お会計', 'okaikei'] },
  spanish: { police: ['policía', 'poh-lee-SEE-ah'] },
  chinese: { no: ['不', 'bù'] },
  arabic: { hungry: ['جائع', "jaa'i'"] },
};

const SCRIPT_ADD = {
  arabic: [
    ['Connected forms of ب', [['بـ', 'b — at the start of a word'], ['ـبـ', 'b — in the middle'], ['ـب', 'b — at the end'], ['ب', 'b — on its own']]],
    ['Whole words', [['سلام', 'salaam — peace'], ['كتاب', 'kitaab — book'], ['مرحبا', 'marhaban — hello'], ['شكرا', 'shukran — thanks']]],
  ],
  japanese: [
    ['Starter kanji', [['日', 'nichi / hi — sun, day'], ['月', 'getsu / tsuki — moon, month'], ['火', 'ka / hi — fire'], ['水', 'sui / mizu — water'], ['木', 'moku / ki — tree'], ['人', 'jin / hito — person'], ['山', 'san / yama — mountain'], ['川', 'sen / kawa — river'], ['口', 'kou / kuchi — mouth'], ['目', 'moku / me — eye'], ['日本語', 'nihongo — Japanese language'], ['日本', 'nihon — Japan']]],
  ],
  korean: [
    ['Syllable blocks', [['가', 'ga'], ['한', 'han'], ['글', 'geul'], ['밥', 'bap — rice'], ['물', 'mul — water'], ['사람', 'saram — person'], ['한국', 'hanguk — Korea'], ['안녕', 'annyeong — hello']]],
  ],
};

const CONVERSATION_DEFS = [
  {
    id: 'c1', title: 'Meeting someone new', place: 'A community class', level: 'A1',
    blurb: 'A first conversation: greeting, names, a polite question about family, and a clean goodbye.',
    goal: 'Greet someone, give your name and close the conversation politely.',
    lines: [
      ['A', 'Hello, how are you?'],
      ['B', 'I am fine.'],
      ['A', 'What is your name?'],
      ['B', 'My name is Ravi.'],
      ['A', 'Nice to meet you.'],
      ['B', 'How is your family?'],
      ['A', 'Goodbye.'],
    ],
  },
  {
    id: 'c2', title: 'At the café', place: 'A small café', level: 'A1',
    blurb: 'Order tea, ask for the menu, compliment the food and pay by card.',
    goal: 'Order politely, ask for the bill and choose how to pay.',
    lines: [
      ['A', 'The menu, please.'],
      ['B', 'I would like a cup of tea.'],
      ['A', 'The food is delicious.'],
      ['B', 'The bill, please.'],
      ['A', 'Can I pay by card?'],
      ['B', "It's okay."],
    ],
  },
  {
    id: 'c3', title: 'Finding your way', place: 'A city street', level: 'A1',
    blurb: 'Ask for the bathroom and follow left, right and straight-ahead directions.',
    goal: 'Ask where something is and understand a short set of directions.',
    lines: [
      ['A', 'Excuse me.'],
      ['B', 'Where is the bathroom?'],
      ['A', 'Turn left.'],
      ['B', 'Go straight.'],
      ['A', 'Turn right.'],
      ['B', 'How far is it?'],
      ['A', 'Please wait a moment.'],
    ],
  },
  {
    id: 'c4', title: 'At the airport', place: 'An airport counter', level: 'A1',
    blurb: 'Buy tickets, ask the time and find out where the airport train goes.',
    goal: 'Buy one or two tickets and ask a simple travel question.',
    lines: [
      ['A', 'Where is the train station?'],
      ['B', 'I want to go to the airport.'],
      ['A', 'One ticket, please.'],
      ['B', 'Two tickets, please.'],
      ['A', 'What time is it?'],
      ['B', 'Thank you very much.'],
    ],
  },
  {
    id: 'c5', title: 'Hotel check-in', place: 'A hotel reception', level: 'A1',
    blurb: 'Confirm a reservation, ask about Wi-Fi and check the opening hours.',
    goal: 'Check in, confirm a booking and ask practical questions.',
    lines: [
      ['A', 'Where is the hotel?'],
      ['B', 'I have a reservation.'],
      ['A', 'Do you have Wi-Fi?'],
      ['B', 'Is it open?'],
      ['A', 'What time does it close?'],
      ['B', 'Thank you very much.'],
    ],
  },
  {
    id: 'c6', title: 'Shopping & paying', place: 'A market stall', level: 'A1',
    blurb: 'Ask the price, compare expensive and cheap, and pay by card.',
    goal: 'Ask what something costs and talk about payment.',
    lines: [
      ['A', 'How much does this cost?'],
      ['B', 'Is it expensive?'],
      ['A', 'Is it cheap?'],
      ['B', 'I like this.'],
      ['A', 'Can I pay by card?'],
      ['B', 'Thank you very much.'],
    ],
  },
  {
    id: 'c7', title: 'When you need help', place: 'Anywhere', level: 'A1',
    blurb: 'Slow the conversation down, ask for help and keep it polite.',
    goal: 'Repair a conversation when you do not understand.',
    lines: [
      ['A', 'Excuse me.'],
      ['B', "I don't understand."],
      ['A', 'Please speak slowly.'],
      ['B', 'Can you help me?'],
      ['A', 'I need help.'],
      ['B', "It's okay."],
    ],
  },
  {
    id: 'c8', title: 'A friendly goodbye', place: 'Outside the class', level: 'A1',
    blurb: 'End the day warmly: a compliment, a plan for tomorrow and a kind goodbye.',
    goal: 'Close a conversation with a wish and a future plan.',
    lines: [
      ['A', 'This is beautiful.'],
      ['B', 'Have a nice day.'],
      ['A', 'See you tomorrow.'],
      ['B', 'How is your family?'],
      ['A', 'I am fine.'],
      ['B', 'Goodbye.'],
    ],
  },
];

const wordsByEnglish = new Map(base.words.map(w => [w.en, w]));
const wordIds = {};
base.words.forEach((w, i) => { wordIds[w.en] = 'w' + String(i + 1).padStart(2, '0'); });

const sentenceByEnglish = new Map(base.sentences.map(s => [s.en, s]));
const sid = en => {
  const s = sentenceByEnglish.get(en);
  if (!s) throw new Error('Unknown sentence: ' + en);
  return s.id;
};
const sidList = list => list.map(sid);
const wordId = en => {
  if (!wordIds[en]) throw new Error('Unknown word: ' + en);
  return wordIds[en];
};
const wordsIdList = list => list.map(wordId);

// ---------- scripts ----------
function normalizeScript(id) {
  const meta = META[id];
  let script;
  if (newIds.includes(id)) {
    const s = SCRIPT_SOURCE[id];
    script = {
      name: s.name,
      note: s.intro || s.note || '',
      dir: meta.dir,
      type: s.type,
      rules: s.rules || [],
      groups: s.charts.map(c => [c.name, c.items.map(i => [i.g, i.r, i.n].filter(Boolean))]),
    };
  } else {
    const s = base.languages[id].script;
    script = {
      name: s.name,
      note: s.note || '',
      dir: meta.dir,
      type: meta.writing,
      rules: [],
      groups: (s.groups || []).map(g => [g[0], g[1].map(x => x.slice(0, 3))]),
    };
  }
  if (SCRIPT_ADD[id]) {
    for (const extra of SCRIPT_ADD[id]) script.groups.push(extra);
  }
  if (id === 'chinese') {
    // Add a compact tone contour section after the charts.
    script.rules = [
      { title: 'The four tones', text: 'mā (high level), má (rising), mǎ (low then rising), mà (falling). The neutral tone is light and quick. Tone marks sit over the main vowel.' },
      ...(script.rules || []),
    ];
  }
  return script;
}

// ---------- sentences ----------
const missing = [];
const sentences = base.sentences.map(s => {
  const t = {};
  for (const id of ORDER) {
    let entry;
    if (id === 'english') {
      entry = [s.en, s.en];
    } else if (newIds.includes(id)) {
      entry = SENTENCE_SOURCE[id] && SENTENCE_SOURCE[id][s.en];
      if (!entry && s.t[id] && s.t[id][0]) entry = s.t[id];
    } else {
      const old = s.t[id];
      entry = old && old[0] ? old : null;
    }
    if (!entry || !entry[0] || !entry[1]) {
      missing.push(id + ' | ' + s.en);
      entry = entry || ['', ''];
    }
    t[id] = entry.slice(0, 2);
  }
  return { id: s.id, en: s.en, situation: s.situation, level: s.level, t };
});
for (const s of sentences) {
  for (const id of ORDER) {
    const fix = SENTENCE_FIX[id]?.[s.en];
    if (fix) s.t[id] = fix;
  }
  // The American English course uses the shared English line as its concept
  // gloss, so show the US form when it differs from the British course line.
  const us = s.t['english-us'] && s.t['english-us'][0];
  const uk = s.t['english'] && s.t['english'][0];
  if (us && uk && us !== uk) s.usEn = us;
}

// ---------- vocabulary ----------
const words = base.words.map((w, i) => {
  const t = {};
  for (const id of ORDER) {
    let entry;
    if (newIds.includes(id)) {
      entry = VOCAB_SOURCE[id] && VOCAB_SOURCE[id][w.en];
      if (!entry && base.vocab[id] && base.vocab[id][w.en]) entry = base.vocab[id][w.en];
    } else entry = base.vocab[id][w.en];
    if (VOCAB_FIX[id]?.[w.en]) entry = VOCAB_FIX[id][w.en];
    if (!entry || !entry[0]) {
      missing.push('vocab ' + id + ' | ' + w.en);
      entry = entry || ['', ''];
    }
    t[id] = entry.slice(0, 2);
  }
  return {
    id: 'w' + String(i + 1).padStart(2, '0'),
    en: w.en,
    category: w.category,
    level: w.level,
    example: w.example,
    t,
  };
});
for (const w of words) {
  const us = w.t['english-us'] && w.t['english-us'][0];
  const uk = w.t['english'] && w.t['english'][0];
  if (us && uk && us !== uk) w.usEn = us;
}

// ---------- tokenisation for sentence builder ----------
const segmenters = {
  chinese: new Intl.Segmenter('zh', { granularity: 'word' }),
  japanese: new Intl.Segmenter('ja', { granularity: 'word' }),
  korean: new Intl.Segmenter('ko', { granularity: 'word' }),
};
function tokenise(text, lang) {
  const cleaned = String(text)
    .replace(/[。、？！।॥،؛؟!?.,:;…“”"'’«»]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (lang === 'chinese' || lang === 'japanese' || lang === 'korean') {
    return [...segmenters[lang].segment(cleaned)]
      .map(x => x.segment.trim())
      .filter(x => x && /[\p{L}\p{N}]/u.test(x));
  }
  return cleaned.split(' ').map(x => x.trim()).filter(x => x && /[\p{L}\p{N}]/u.test(x));
}
for (const s of sentences) {
  s.tokens = {};
  for (const id of ORDER) s.tokens[id] = tokenise(s.t[id][0], id);
}

// ---------- languages ----------
const languages = ORDER.map(id => {
  const meta = META[id];
  const legacy = base.languages[id] || {};
  return {
    id,
    ...meta,
    script: normalizeScript(id),
    focus: (FOCUS_SOURCE[id] || []).slice(0, 8),
    pron: PRON_SOURCE[id] || [],
    grammar: GRAMMAR_SOURCE[id] || {},
    variant: VARIANT_SOURCE[id] || null,
    numbers: (newIds.includes(id) ? NUMBERS_SOURCE[id] : legacy.numbers || []).slice(0, 20),
  };
});

// ---------- conversations ----------
const conversations = CONVERSATION_DEFS.map(c => ({
  ...c,
  lines: c.lines.map(([who, en]) => ({ who, sid: sid(en) })),
}));

// ---------- curriculum ----------
const W = wordsIdList;
const S = sidList;

const stages = [
  {
    id: 'stage1', title: 'Foundation', label: 'A1 · Orientation',
    blurb: 'The writing system, the sounds that matter, and your first real words.',
    units: [
      {
        id: 'u1', title: 'Script & sounds',
        blurb: 'Learn how the writing works before you memorise phrases.',
        lessons: [
          { id: 'u1l1', title: 'The writing system', type: 'study', route: 'alphabet', blurb: 'Read the script map, direction and key joins.', icon: 'alphabet' },
          { id: 'u1l2', title: 'Key sounds', type: 'drill', drill: 'sound', count: 8, blurb: 'Hear and choose the sounds that are new to English ears.', icon: 'listening' },
          { id: 'u1l3', title: 'Sound check', type: 'drill', drill: 'sound', count: 8, blurb: 'A short check on the same sounds, in a different order.', icon: 'quiz' },
        ],
      },
      {
        id: 'u2', title: 'Your first words',
        blurb: 'Twenty core words, with audio and example sentences.',
        lessons: [
          { id: 'u2l1', title: 'Courtesy words', type: 'drill', drill: 'vocab', words: W(['hello', 'thank you', 'please', 'sorry', 'yes', 'no', 'name', 'friend']), blurb: 'The eight words that open almost every door.', icon: 'vocab' },
          { id: 'u2l2', title: 'Food basics', type: 'drill', drill: 'vocab', words: W(['water', 'tea', 'coffee', 'food', 'menu', 'bill', 'one', 'two']), blurb: 'Order and pay for the essentials.', icon: 'vocab' },
          { id: 'u2l3', title: 'First phrases', type: 'drill', drill: 'reader', sentences: S(['Hello, how are you?', 'Thank you very much.', 'Please.', 'I am sorry.', 'Yes, please.', 'No, thank you.', 'What is your name?']), blurb: 'Read seven complete phrases with sound.', icon: 'sentences' },
        ],
      },
      {
        id: 'u3', title: 'Meet & greet',
        blurb: 'Introduce yourself, ask a question and close politely.',
        lessons: [
          { id: 'u3l1', title: 'Greetings reader', type: 'drill', drill: 'reader', sentences: S(['Hello, how are you?', 'Good morning.', 'Good evening.', 'Good night.', 'Thank you very much.', "You're welcome.", 'Excuse me.', 'I am sorry.', 'What is your name?', 'My name is Ravi.', 'Nice to meet you.', 'Where are you from?', 'I am from India.', 'Do you speak English?']), blurb: 'A guided read of the first real conversation.', icon: 'sentences' },
          { id: 'u3l2', title: 'Build a greeting', type: 'drill', drill: 'builder', sentences: S(['Hello, how are you?', 'What is your name?', 'My name is Ravi.', 'Nice to meet you.']), blurb: 'Rebuild four greetings word by word.', icon: 'grammar' },
          { id: 'u3l3', title: 'Greetings check', type: 'drill', drill: 'sentenceQuiz', sentences: S(['Hello, how are you?', 'Good morning.', 'Thank you very much.', 'What is your name?', 'My name is Ravi.', 'Nice to meet you.', 'Where are you from?', 'I am from India.']), count: 6, blurb: 'Six quick choices to make the greetings stick.', icon: 'quiz' },
        ],
      },
    ],
  },
  {
    id: 'stage2', title: 'Everyday', label: 'A1 · Practical',
    blurb: 'Food, travel and directions — the situations you meet first.',
    units: [
      {
        id: 'u4', title: 'Food & drink',
        blurb: 'From the menu to the bill, with a real café conversation.',
        lessons: [
          { id: 'u4l1', title: 'Food words', type: 'drill', drill: 'vocab', words: W(['water', 'tea', 'coffee', 'food', 'menu', 'bill', 'restaurant', 'hungry', 'thirsty', 'eat']), blurb: 'Ten words for ordering with confidence.', icon: 'vocab' },
          { id: 'u4l2', title: 'At the table', type: 'drill', drill: 'reader', sentences: S(['I would like a cup of tea.', 'The food is delicious.', 'I am hungry.', 'I am thirsty.', 'The bill, please.', 'Where is the restaurant?', 'I would like water.', 'I would like a cup of coffee.', "I don't eat meat.", 'The menu, please.', 'I would like to eat.', 'I would like to drink.']), blurb: 'Twelve useful lines for a meal out.', icon: 'sentences' },
          { id: 'u4l3', title: 'Café conversation', type: 'study', route: 'conversations', conversationId: 'c2', blurb: 'Play the café dialogue, then try the role-play.', icon: 'conversations' },
        ],
      },
      {
        id: 'u5', title: 'Getting around',
        blurb: 'Tickets, stations, hotels and the questions that save a trip.',
        lessons: [
          { id: 'u5l1', title: 'Travel words', type: 'drill', drill: 'vocab', words: W(['train', 'airport', 'hotel', 'ticket', 'bus', 'card', 'where', 'today', 'tomorrow', 'time']), blurb: 'Ten words that appear on every journey.', icon: 'vocab' },
          { id: 'u5l2', title: 'Travel reader', type: 'drill', drill: 'reader', sentences: S(['Where is the train station?', 'I want to go to the airport.', 'Where can I buy a ticket?', 'Where is the hotel?', 'One ticket, please.', 'Two tickets, please.', 'Do you have Wi-Fi?', 'What time is it?']), blurb: 'Eight travel lines, read at your pace.', icon: 'sentences' },
          { id: 'u5l3', title: 'Travel builder', type: 'drill', drill: 'builder', sentences: S(['Where is the train station?', 'I want to go to the airport.', 'Where can I buy a ticket?', 'Where is the hotel?']), blurb: 'Put four travel questions back together.', icon: 'grammar' },
          { id: 'u5l4', title: 'Airport listening', type: 'drill', drill: 'listening', sentences: S(['Where is the train station?', 'One ticket, please.', 'Where is the hotel?', 'Do you have Wi-Fi?', 'What time is it?', 'Thank you very much.']), count: 5, blurb: 'Hear the line, choose the meaning.', icon: 'listening' },
        ],
      },
      {
        id: 'u6', title: 'Directions & places',
        blurb: 'Left, right, straight — and asking how far.',
        lessons: [
          { id: 'u6l1', title: 'Direction words', type: 'drill', drill: 'vocab', words: W(['left', 'right', 'straight', 'where', 'bathroom', 'bus', 'hotel', 'restaurant', 'doctor', 'help']), blurb: 'The ten words you need when you are lost.', icon: 'vocab' },
          { id: 'u6l2', title: 'Asking the way', type: 'drill', drill: 'reader', sentences: S(['Where is the bathroom?', 'Turn left.', 'Turn right.', 'Go straight.', 'How far is it?', 'Please wait a moment.', 'Where is the bus stop?', 'What time is it?']), blurb: 'Eight short lines to move through a city.', icon: 'sentences' },
          { id: 'u6l3', title: 'Street conversation', type: 'study', route: 'conversations', conversationId: 'c3', blurb: 'Hear the directions dialogue and take a role.', icon: 'conversations' },
          { id: 'u6l4', title: 'Direction builder', type: 'drill', drill: 'builder', sentences: S(['Where is the bathroom?', 'Turn left.', 'Turn right.', 'Go straight.']), blurb: 'Rebuild the four lines that get you unstuck.', icon: 'grammar' },
        ],
      },
    ],
  },
  {
    id: 'stage3', title: 'Interaction', label: 'A1–A2 · Confidence',
    blurb: 'Repair a conversation, pay for things and handle a hotel or a market.',
    units: [
      {
        id: 'u7', title: 'Help & health',
        blurb: 'Slow things down, ask for help, and talk about how you feel.',
        lessons: [
          { id: 'u7l1', title: 'Help words', type: 'drill', drill: 'vocab', words: W(['help', 'doctor', 'police', 'sad', 'tired', 'happy', 'beautiful', 'understand']), blurb: 'Eight words for asking and describing.', icon: 'vocab' },
          { id: 'u7l2', title: 'Repair phrases', type: 'drill', drill: 'reader', sentences: S(["I don't understand.", 'Please speak slowly.', 'Can you help me?', 'I need help.', "It's okay.", 'No problem.', 'I need a doctor.', 'Call the police.']), blurb: 'The lines that keep a conversation going.', icon: 'sentences' },
          { id: 'u7l3', title: 'Help conversation', type: 'study', route: 'conversations', conversationId: 'c7', blurb: 'Practise asking someone to slow down and help.', icon: 'conversations' },
          { id: 'u7l4', title: 'Help check', type: 'drill', drill: 'sentenceQuiz', sentences: S(["I don't understand.", 'Please speak slowly.', 'Can you help me?', 'I need help.', 'I need a doctor.', 'Call the police.', "It's okay.", 'No problem.']), count: 5, blurb: 'Five quick meaning checks.', icon: 'quiz' },
        ],
      },
      {
        id: 'u8', title: 'Money & shopping',
        blurb: 'Ask the price, choose, and pay the way you want.',
        lessons: [
          { id: 'u8l1', title: 'Shopping words', type: 'drill', drill: 'vocab', words: W(['cheap', 'expensive', 'card', 'ticket', 'menu', 'bill', 'one', 'two', 'time', 'where']), blurb: 'Prices, payment and the words around them.', icon: 'vocab' },
          { id: 'u8l2', title: 'Price phrases', type: 'drill', drill: 'reader', sentences: S(['How much does this cost?', 'Is it expensive?', 'Is it cheap?', 'I like this.', 'Can I pay by card?', 'Where can I buy a ticket?', 'I have a question.', 'Thank you very much.']), blurb: 'Eight lines for a market or a shop.', icon: 'sentences' },
          { id: 'u8l3', title: 'Market conversation', type: 'study', route: 'conversations', conversationId: 'c6', blurb: 'Role-play the market dialogue.', icon: 'conversations' },
          { id: 'u8l4', title: 'Price listening', type: 'drill', drill: 'listening', sentences: S(['How much does this cost?', 'Is it expensive?', 'Is it cheap?', 'Can I pay by card?', 'I like this.', 'Thank you very much.']), count: 5, blurb: 'Hear the price talk and choose what it means.', icon: 'listening' },
        ],
      },
      {
        id: 'u9', title: 'Real conversations',
        blurb: 'Hotel, airport, meeting someone new — with the grammar that holds them together.',
        lessons: [
          { id: 'u9l1', title: 'Grammar map', type: 'study', route: 'grammar', blurb: 'See word order, pronouns, questions and negation in one place.', icon: 'grammar' },
          { id: 'u9l2', title: 'Hotel role-play', type: 'study', route: 'conversations', conversationId: 'c5', blurb: 'Check in, ask about Wi-Fi and opening hours.', icon: 'conversations' },
          { id: 'u9l3', title: 'Airport role-play', type: 'study', route: 'conversations', conversationId: 'c4', blurb: 'Buy tickets and ask about the airport.', icon: 'conversations' },
          { id: 'u9l4', title: 'Meeting someone new', type: 'study', route: 'conversations', conversationId: 'c1', blurb: 'A full first meeting from hello to goodbye.', icon: 'conversations' },
        ],
      },
    ],
  },
  {
    id: 'stage4', title: 'Fluency lab', label: 'Practice · No new CEFR claim',
    blurb: 'Listening, speaking and mixed recall using the same honest A1–A2 core.',
    units: [
      {
        id: 'u10', title: 'Listening lab',
        blurb: 'Audio first, meaning second.',
        lessons: [
          { id: 'u10l1', title: 'Greeting listening', type: 'drill', drill: 'listening', sentences: S(['Hello, how are you?', 'Good morning.', 'Thank you very much.', 'What is your name?', 'My name is Ravi.', 'Nice to meet you.']), count: 5, blurb: 'Five greetings with the text hidden until you answer.', icon: 'listening' },
          { id: 'u10l2', title: 'Everyday listening', type: 'drill', drill: 'listening', sentences: S(['I would like a cup of tea.', 'Where is the bathroom?', 'One ticket, please.', 'How much does this cost?', 'I am tired.', 'See you tomorrow.']), count: 5, blurb: 'A second set from daily life.', icon: 'listening' },
          { id: 'u10l3', title: 'Mixed quiz', type: 'drill', drill: 'quiz', count: 10, blurb: 'Ten questions across words, sentences and listening.', icon: 'quiz' },
        ],
      },
      {
        id: 'u11', title: 'Speaking lab',
        blurb: 'Say it aloud. Compare the transcript, not a pronunciation score.',
        lessons: [
          { id: 'u11l1', title: 'Say hello', type: 'drill', drill: 'speaking', sentences: S(['Hello, how are you?', 'Good morning.', 'Thank you very much.', 'What is your name?', 'Nice to meet you.']), blurb: 'Five short lines to read aloud.', icon: 'speaking' },
          { id: 'u11l2', title: 'Say what you need', type: 'drill', drill: 'speaking', sentences: S(['I would like water.', 'Where is the bathroom?', 'One ticket, please.', 'How much does this cost?', 'Can you help me?']), blurb: 'Five practical lines for the street.', icon: 'speaking' },
          { id: 'u11l3', title: 'Build a request', type: 'drill', drill: 'builder', sentences: S(['I would like a cup of tea.', 'Can you help me?', 'Where is the train station?', 'Please speak slowly.']), blurb: 'Rebuild four requests and questions.', icon: 'grammar' },
        ],
      },
      {
        id: 'u12', title: 'Put it together',
        blurb: 'Recall under light pressure, then review what needs attention.',
        lessons: [
          { id: 'u12l1', title: 'Big builder', type: 'drill', drill: 'builder', sentences: S(['Hello, how are you?', 'What is your name?', 'How much does this cost?', 'Where is the train station?', 'Turn left.', 'I need help.']), blurb: 'Six sentences from across the course.', icon: 'grammar' },
          { id: 'u12l2', title: 'Final mixed quiz', type: 'drill', drill: 'quiz', count: 10, blurb: 'A ten-question check across the whole core.', icon: 'quiz' },
          { id: 'u12l3', title: 'Review what is due', type: 'drill', drill: 'review', count: 12, blurb: 'Spaced review of the words your memory is ready to revisit.', icon: 'revision' },
        ],
      },
    ],
  },
];

// Fix the accidental expression in u8l1 words list.
stages[2].units[1].lessons[0].words = W(['cheap', 'expensive', 'card', 'ticket', 'menu', 'bill', 'one', 'two', 'time', 'where']);

const lessonCount = stages.reduce((n, s) => n + s.units.reduce((m, u) => m + u.lessons.length, 0), 0);

const course = {
  version: 3,
  built: new Date().toISOString(),
  title: 'BHVIKHN Language Studio',
  subtitle: 'An English-first studio for twenty-three languages',
  languageOrder: ORDER,
  languages,
  sentences,
  words,
  conversations,
  phrasebook: PHRASEBOOK,
  picturebook: PICTUREBOOK,
  curriculum: {
    stages,
    lessonCount,
    totalWords: words.length,
    totalSentences: sentences.length,
    totalConversations: conversations.length,
  },
};

fs.writeFileSync(path.join(dataDir, 'course.json'), JSON.stringify(course), 'utf8');
fs.writeFileSync(path.join(dataDir, 'course.pretty.json'), JSON.stringify(course, null, 2), 'utf8');

// Validation report
const report = [];
report.push(`Languages: ${languages.length}`);
report.push(`Sentences: ${sentences.length}`);
report.push(`Words: ${words.length}`);
report.push(`Conversations: ${conversations.length}`);
report.push(`Lessons: ${lessonCount}`);
report.push(`Phrasebooks: ${PHRASEBOOK.stats.phrasebooks} · ${PHRASEBOOK.stats.phrases} phrases each · ${PHRASEBOOK.stats.categories} categories · ${PHRASEBOOK.stats.equivalents} equivalents · ${PHRASEBOOK.stats.nativeLanguages} native sources (${PHRASEBOOK.stats.nativePhrases} native entries)`);
report.push(`Picture dictionary: ${PICTUREBOOK.stats.domains} domains · ${PICTUREBOOK.stats.topics} topics · ${PICTUREBOOK.stats.words} words · ${PICTUREBOOK.stats.translations} localised entries across ${PICTUREBOOK.stats.languages} languages`);
report.push(`Missing values: ${missing.length}`);
if (missing.length) report.push(missing.slice(0, 30).join('\n'));
for (const lang of languages) {
  const sent = sentences.filter(s => s.t[lang.id]?.[0] && s.t[lang.id]?.[1]).length;
  const voc = words.filter(w => w.t[lang.id]?.[0] && w.t[lang.id]?.[1]).length;
  const tokenIssues = sentences.filter(s => !s.tokens[lang.id] || s.tokens[lang.id].length < 2).length;
  report.push(`${lang.id.padEnd(11)} sentences ${sent}/${sentences.length} · words ${voc}/${words.length} · builder gaps ${tokenIssues} · focus ${lang.focus.length} · script groups ${lang.script.groups.length}`);
}
const phraseGaps = PHRASEBOOK.phrases.filter(p => !p.equivalents || !PHRASEBOOK.languages.every(id => p.equivalents[id] && String(p.equivalents[id].text || '').trim()));
report.push(`Phrasebook gaps: ${phraseGaps.length}`);
const pictureGaps = PICTUREBOOK.words.filter(w => !PICTUREBOOK.languages.every(id => w.t[id] && String(w.t[id][0] || '').trim()));
report.push(`Picture dictionary gaps: ${pictureGaps.length}`);
fs.writeFileSync(path.join(dataDir, 'report.txt'), report.join('\n'), 'utf8');
console.log(report.join('\n'));
