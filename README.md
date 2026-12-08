# BHVIKHN Language Studio

An English-first, offline language studio for **23 languages**, packaged as one
self-contained HTML file. It brings scripts, vocabulary, sentences, grammar,
conversations, listening, speaking, quizzes, revision and honest progress
together — and includes **23 phrasebooks** built on a 32-phrase British idioms
and slang collection, each with meanings, register notes, examples, synonyms and
natural equivalents in every course language, plus a **160-word children's
picture dictionary** localised in all 23 languages. Two learning modes share the
same progress: **Simple learning** opens one readable Coursebook page per
language, while **Advanced learning** keeps the full studio. A **Simple Start**
page turns the same material into a ten-minute daily loop for anyone who does not
know where to begin.

**Live demo:** <https://bhvikhnshrivastava.github.io/bhvikhn-language-studio/>  
**Repository:** <https://github.com/bhvikhnshrivastava/bhvikhn-language-studio>

![The British phrasebook](docs/phrasebook.png)
![The children's picture dictionary](docs/picturebook.png)

## What is inside

| Area | Content |
| --- | --- |
| Languages | 23 courses, including English (UK), American English, Canadian French, Mongolian, Urdu and 18 further languages |
| Learning modes | Simple Coursebook on one page, or the full Advanced studio; progress is shared |
| Simple Start | A ten-minute daily loop: 6 sounds, 5 words, 3 lines and 2 spoken lines |
| Learning path | 4 stages, 12 units, 41 lessons |
| Core language data | 91 sentences, 62 core words, 8 conversations |
| English word bank | 698 A1 entries, organised by topic and source |
| Phrasebooks | 23 phrasebooks, one per language: 32 shared phrases, 6 categories, 96 British examples, 736 equivalents |
| Picture dictionary | 16 learning domains, 20 child topics, 160 words, 3,680 localised entries |
| Practice | Vocabulary, word bank, sentence reading, picture dictionary quizzes, grammar, conversations, listening, speaking, quizzes, revision |
| Progress | Local, answer-based records with spaced review; no invented fluency score |
| Interface | Responsive light/dark/system themes, large-text option, keyboard search |
| Runtime | One HTML file, no server, no account, no telemetry, no network calls |

The phrasebooks and picture dictionary are described in more detail below. The
rest of the studio covers the full course: a dashboard, a four-stage path, script
and sound guides, vocabulary and sentence browsers, grammar notes, role-play
conversations, listening and speaking labs, mixed quizzes, spaced revision and a
progress page.

## Languages

| Course | Native name | Direction | Region |
| --- | --- | --- | --- |
| English | English | LTR | Global (British English) |
| American English | American English | LTR | United States |
| Hindi | हिन्दी | LTR | North & central India |
| Marathi | मराठी | LTR | Maharashtra, India |
| Bengali | বাংলা | LTR | Bangladesh & West Bengal |
| Telugu | తెలుగు | LTR | Andhra Pradesh & Telangana |
| Odia | ଓଡ଼ିଆ | LTR | Odisha, India |
| Arabic | العربية | RTL | Middle East & North Africa |
| Chinese | 中文 | LTR | Mainland China & Singapore |
| Portuguese | Português | LTR | Brazil, Portugal & beyond |
| Spanish | Español | LTR | Spain & Latin America |
| French | Français | LTR | France, Africa & Canada |
| German | Deutsch | LTR | Germany, Austria & Switzerland |
| Russian | Русский | LTR | Russia & Central Asia |
| Japanese | 日本語 | LTR | Japan |
| Korean | 한국어 | LTR | South & North Korea |
| Italian | Italiano | LTR | Italy & Switzerland |
| Gujarati | ગુજરાતી | LTR | Gujarat, India |
| Sanskrit | संस्कृतम् | LTR | India (simple modern Sanskrit) |
| Punjabi | ਪੰਜਾਬੀ | LTR | Punjab, India & Pakistan |
| Canadian French | Français canadien | LTR | Canada (Quebec-centred) |
| Mongolian | Монгол хэл | LTR | Mongolia (Khalkha) |
| Urdu | اردو | RTL | Pakistan & India (Nastaliq) |

Arabic and Urdu are rendered right-to-left. The other target scripts are
left-to-right. Romanisation can be shown or hidden in Settings.

If a device has no Sanskrit or Punjabi voice, the studio uses the Hindi voice as
the closest fallback. Canadian French asks for `fr-CA` and falls back to a French
voice when no Canadian voice is installed. Mongolian asks for `mn-MN`; if no
Mongolian voice is installed, the browser default is used. Urdu asks for `ur-PK`
and falls back to a Hindi voice, then the browser default, when no Urdu voice is
installed. The interface says when a fallback is in use.

## Simple and Advanced learning

The top bar carries a Simple/Advanced switch next to the theme control, and the
same choice appears in Settings. The mode is saved locally and progress is shared
between both views.

- **Simple learning** (the default) opens a **Coursebook** for the active
  language. Every script chart, focus sound, core word, sentence, grammar note,
  dialogue, phrase and picture word is visible on that one page. A sticky
  Contents strip jumps between the eight sections, details stay inline, and there
  are no alphabet tabs or reading overlays. The twelve alphabet groups of
  Japanese, for example, are stacked one after another instead of hidden behind
  tabs.
- **Advanced learning** is the full studio: Dashboard, Learning Path, Alphabet &
  Sounds, Vocabulary, Word Bank, Picture Dictionary, Sentences, Phrasebook,
  Grammar, all practice labs, quizzes, revision and progress.

Practice sessions are deliberately separate in Simple mode. Opening the
Coursebook or scrolling through it does not award progress; answers and finished
sessions do. Switching to Simple opens the Coursebook, and switching to Advanced
opens the Dashboard.

## Simple Start

Simple Start is the answer to "which language should I study first?" Its rule is
to **stay with one language for thirty days**. The page then gives a ten-minute
loop built from real course material, not a separate beginner syllabus:

1. **Six sounds** — a short focus-sound check drawn from the active script.
2. **Five words** — look, listen, say, then reveal the meaning.
3. **Three sentences** — hear each line, read it aloud, check the English.
4. **Two spoken lines** — use the microphone where available, or read aloud and
   mark it honestly.

After the four steps the page says to stop. A seven-day starter menu links to the
real 41-lesson path, with review on the seventh day. Every course, including
Sanskrit, Punjabi, Canadian French, Mongolian and Urdu, uses the same loop and the same
core lessons. Progress stays separate per language, so changing focus later loses
nothing.

## The British phrasebook

The phrasebook is a reference and practice area, not a list of literal
translations. It opens with **“jolly good”** and covers approval, thanks,
feelings, character, everyday slang and idioms.

Each of the 32 phrases includes:

- a plain-English **meaning**;
- a **register** label such as *old-fashioned · playful*, *very common ·
  informal* or *dated · cheerful*;
- a **usage** note explaining tone, setting and when to avoid it;
- three worked **examples** with context;
- **synonyms** and links to related phrases;
- a **natural equivalent in all 23 course languages**, each with target text,
  romanisation and a short note.

The page supports free-text search, category filters, a comparison-language
selector and an **Open** overlay that shows every equivalent at once. Phrases can
be heard with the device's speech voice. There is also a dedicated phrase quiz
with meaning and equivalence questions, and phrase results appear in the global
search.

The equivalents are deliberately natural phrases or the closest cultural
equivalent, not word-for-word glosses. Where a language has no exact idiom, the
note says so.

## Native phrasebooks

The British collection is the concept source, but the phrasebook is not
English-only. The language selector switches the whole page to a phrasebook in
any of the 23 course languages. Each of the 22 non-British phrasebooks keeps the
same 32 concepts and adds, for every phrase:

- the **natural phrase in that language**, with romanisation where the script
  needs it;
- a short **usage note** describing tone and setting;
- a **native example sentence** and its English translation;
- two **native synonyms**;
- a **register override** where the British label would mislead.

That is 704 native phrase entries (22 languages × 32 phrases) on top of the
British source. Switching the comparison language still shows all 23
equivalents side by side, and the phrase quiz follows the selected phrasebook.

## Children's picture dictionary

A separate first-words area introduces younger learners to **160 words** across
**20 child-friendly topics**, organised by **16 learning domains**:

- **Topics** — animals, sea animals, fruits, vegetables, food, body, family,
  feelings, colours, numbers, shapes, clothes, weather, vehicles, home, school,
  jobs, toys, actions and nature.
- **Domains** — language and literacy, numeracy, science, STEM, social studies,
  social-emotional learning, motor skills, health, arts, approaches to learning,
  executive function, life skills, sensory learning, diversity and inclusion,
  digital literacy, and environmental awareness.

Every word has an **emoji picture cue** and a localised headword, romanisation
and audio in **all 23 languages** — 3,680 localised entries in total. Topics link
to more than one curriculum domain, so all 16 domain filters return words without
duplicating content.

The page supports domain and topic filters, free-text search across every
language, a random word, spoken audio and a word overlay that compares the same
word in all 23 languages. Each topic can be practised with an eight-question
quiz; a mixed picture quiz draws from the whole dictionary. Picture results and
recently opened words also appear in the global search.

Emoji are used as friendly visual cues, not as a replacement for a full
illustrated dictionary. Speech is the device's text-to-speech voice.

## Run it

Open either file in a modern browser:

- `language.html`
- `studio/dist/BHVIKHN_Language_Studio_v2.html`

No installation, build step, server or network connection is needed. The app
stores progress in the browser's `localStorage`; clearing site data resets it.
Speech uses the browser's built-in `speechSynthesis` voices. Voice availability
and quality vary by operating system and browser, and some smaller languages may
have no installed voice. Sanskrit and Punjabi fall back to a Hindi voice;
Canadian French falls back to a French voice. The app labels these fallbacks in
the voice status and in the settings voice check.

On first run the studio asks for a language and starts in Simple learning. After
that, the Coursebook is home in Simple mode and the Dashboard is home in Advanced
mode. Clicking the **Language Studio** logo returns to the home page for the
current mode.

## Build from source

Requirements: **Node.js 18 or newer**. There are no npm packages to install.

```sh
node studio/build.mjs
```

The build validates the data and writes both:

- `studio/dist/BHVIKHN_Language_Studio_v2.html`
- `language.html` (a preview copy of the same file)

It fails loudly if the language, sentence, word-bank, phrasebook or picture
dictionary counts regress, if IDs are duplicated, if a phrase links to a missing
phrase, if any phrase is missing one of the 23 equivalents, if a picture word is
missing a translation, or if a curriculum domain has no topic.

To regenerate the course data first:

```sh
node studio/data/build-data.mjs
node studio/build.mjs
```

`build-data.mjs` reads `base.json` and the data modules, then writes
`course.json`, `course.pretty.json` and `report.txt`. Do not hand-edit
`course.json`; edit the source modules and rebuild.

## Project layout

```text
.
├─ index.html                    # GitHub Pages entry point (redirects to language.html)
├─ language.html                 # Built preview, openable directly
├─ docs/                         # README screenshots
├─ studio/
│  ├─ build.mjs                  # Validates data and builds the single-file app
│  ├─ src/
│  │  ├─ app-01-core.js          # Course data, state, scheduling, audio
│  │  ├─ app-02-shell.js         # Shell, navigation, onboarding
│  │  ├─ app-03-pages-*.js       # Dashboard, learning pages, picture dictionary, settings
│  │  ├─ app-04-overlays.js      # Phrase, picture-word, word, sentence and search overlays
│  │  ├─ app-05-sessions-*.js    # Quizzes, listening, speaking, revision
│  │  ├─ app-06-main.js          # Events, keyboard, boot
│  │  ├─ styles.css              # Light/dark responsive styles
│  │  ├─ noto-sans-oriya.woff2   # Embedded Odia font (OFL 1.1)
│  │  └─ noto-nastaliq-urdu.woff2 # Embedded Urdu Nastaliq font (OFL 1.1)
│  ├─ data/
│  │  ├─ base.json               # Base sentence and word data
│  │  ├─ course.json             # Generated course data used by the build
│  │  ├─ wordbank.json           # 698-entry English A1 word bank
│  │  ├─ build-data.mjs          # Data pipeline
│  │  ├─ enrichment.mjs          # Script, pronunciation and grammar enrichment
│  │  ├─ new-languages.mjs       # Additional language data
│  │  ├─ new-packs.mjs           # Additional language packs
│  │  ├─ mongolian.mjs           # Mongolian course data
│  │  ├─ urdu.mjs                # Urdu course data
│  │  ├─ phrasebook*.mjs         # British phrasebook data and native phrasebook metadata
│  │  └─ picturebook*.mjs        # Picture dictionary domains, topics and 160 localised words
│  └─ dist/
│     └─ BHVIKHN_Language_Studio_v2.html
├─ THIRD_PARTY_NOTICES.md
└─ README.md
```

The source vocabulary PDFs, extraction helpers, generated reports and local
backups are deliberately kept out of the repository. The checked-in
`wordbank.json` and `course.json` are the reproducible data the app needs.

## GitHub Pages

The live demo is <https://bhvikhnshrivastava.github.io/bhvikhn-language-studio/>.
The repository root contains `index.html`, a small redirect to `language.html`,
so the studio is published as a static site. Pages is configured to deploy from
the `main` branch and the **/(root)** folder. No build action or server is
needed.

## Accuracy and scope

- British usage notes are descriptive. Some phrases are regional, dated,
  playful or strongly informal; the register label and usage note say so.
- Equivalents are natural phrases or closest cultural equivalents, not literal
  translations. Romanisation is approximate and aimed at English speakers.
- Native phrasebooks keep the British concept and register note, but the native
  phrase, example, synonyms and any register override describe how that language
  actually expresses the idea. Some concepts have no exact idiom; the closest
  natural equivalent and its note are shown instead.
- The picture dictionary gives one common, child-level headword per language.
  Everyday regional words vary, so a household may use a different word from the
  one shown; the localised entry is a sound starting point, not the only correct
  term.
- Sanskrit is taught as simple modern Sanskrit with spaces between words and
  polite भवान् forms; classical sandhi and the dual number are introduced later.
  Punjabi uses standard Majhi Punjabi and polite ਤੁਸੀਂ forms, and its three tones
  are explained rather than reduced to spelling. Canadian French is centred on
  Quebec usage and is a separate course from French, not a relabelled copy.
  Mongolian uses standard Khalkha Mongolian in Cyrillic, with polite та forms;
  vowel harmony and the rounded vowels ө and ү are explained from the start.
  Urdu uses modern standard Urdu in Nastaliq, with polite آپ forms; the
  masculine speaker form is used in some example sentences, and the variant note
  gives the feminine form. Regional accents and vocabulary still vary beyond
  what any single course can show.
- Emoji are visual cues, not technical illustrations. Picture quizzes test word
  recognition, not pronunciation or spelling.
- Speech is device text-to-speech, not recorded audio, and the studio does not
  claim to score pronunciation.
- Progress counts answers and completed sessions. It is not a CEFR placement
  test or a fluency rating.
- The phrasebook and picture dictionary are learning references, not substitutes
  for a teacher or a full dictionary.

## Third-party notices

The bundled third-party assets are the **Noto Sans Oriya** and **Noto Nastaliq
Urdu** fonts, copyright 2022 The Noto Project Authors, licensed under the SIL
Open Font License 1.1. The full notice and license text are in
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

There are no JavaScript or CSS runtime dependencies.

## License

No open-source license has been added yet. The source and content are
© 2026 Bhvikhn Shrivastava. The embedded Noto Sans Oriya and Noto Nastaliq Urdu
fonts remain under the SIL Open Font License 1.1; see `THIRD_PARTY_NOTICES.md`.
