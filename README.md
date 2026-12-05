# BHVIKHN Language Studio

An English-first, offline language studio for **18 languages**, packaged as one
self-contained HTML file. It brings scripts, vocabulary, sentences, grammar,
conversations, listening, speaking, quizzes, revision and honest progress
together — and includes a **32-phrase British idioms and slang phrasebook** with
meanings, register notes, examples, synonyms and natural equivalents in every
course language.

**Live demo:** <https://bhvikhnshrivastava.github.io/bhvikhn-language-studio/>  
**Repository:** <https://github.com/bhvikhnshrivastava/bhvikhn-language-studio>

![The British phrasebook](docs/phrasebook.png)

## What is inside

| Area | Content |
| --- | --- |
| Languages | 18 courses, including English (UK), American English and 16 further languages |
| Learning path | 4 stages, 12 units, 41 lessons |
| Core language data | 91 sentences, 62 core words, 8 conversations |
| English word bank | 698 A1 entries, organised by topic and source |
| British phrasebook | 32 phrases, 6 categories, 96 examples, 576 equivalents |
| Practice | Vocabulary, word bank, sentence reading, grammar, conversations, listening, speaking, quizzes, revision |
| Progress | Local, answer-based records with spaced review; no invented fluency score |
| Interface | Responsive light/dark/system themes, large-text option, keyboard search |
| Runtime | One HTML file, no server, no account, no telemetry, no network calls |

The phrasebook is described in more detail below. The rest of the studio covers
the full course: a dashboard, a four-stage path, script and sound guides,
vocabulary and sentence browsers, grammar notes, role-play conversations,
listening and speaking labs, mixed quizzes, spaced revision and a progress page.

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

Arabic is rendered right-to-left. The other target scripts are left-to-right.
Romanisation can be shown or hidden in Settings.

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
- a **natural equivalent in all 18 course languages**, each with target text,
  romanisation and a short note.

The page supports free-text search, category filters, a comparison-language
selector and an **Open** overlay that shows every equivalent at once. Phrases can
be heard with the device's speech voice. There is also a dedicated phrase quiz
with meaning and equivalence questions, and phrase results appear in the global
search.

The equivalents are deliberately natural phrases or the closest cultural
equivalent, not word-for-word glosses. Where a language has no exact idiom, the
note says so.

## Run it

Open either file in a modern browser:

- `language.html`
- `studio/dist/BHVIKHN_Language_Studio_v2.html`

No installation, build step, server or network connection is needed. The app
stores progress in the browser's `localStorage`; clearing site data resets it.
Speech uses the browser's built-in `speechSynthesis` voices. Voice availability
and quality vary by operating system and browser, and some smaller languages may
have no installed voice.

On first run the studio asks for a language and a daily goal. After that, the
dashboard is home. Clicking the **Language Studio** logo always returns to the
dashboard.

## Build from source

Requirements: **Node.js 18 or newer**. There are no npm packages to install.

```sh
node studio/build.mjs
```

The build validates the data and writes both:

- `studio/dist/BHVIKHN_Language_Studio_v2.html`
- `language.html` (a preview copy of the same file)

It fails loudly if the language, sentence, word-bank or phrasebook counts
regress, if IDs are duplicated, if a phrase links to a missing phrase, or if any
phrase is missing one of the 18 equivalents.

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
│  │  ├─ app-03-pages-*.js       # Dashboard, learning pages, progress, settings
│  │  ├─ app-04-overlays.js      # Phrase, word, sentence and search overlays
│  │  ├─ app-05-sessions-*.js    # Quizzes, listening, speaking, revision
│  │  ├─ app-06-main.js          # Events, keyboard, boot
│  │  ├─ styles.css              # Light/dark responsive styles
│  │  └─ noto-sans-oriya.woff2   # Embedded Odia font (OFL 1.1)
│  ├─ data/
│  │  ├─ base.json               # Base sentence and word data
│  │  ├─ course.json             # Generated course data used by the build
│  │  ├─ wordbank.json           # 698-entry English A1 word bank
│  │  ├─ build-data.mjs          # Data pipeline
│  │  ├─ enrichment.mjs          # Script, pronunciation and grammar enrichment
│  │  ├─ new-languages.mjs       # Additional language data
│  │  ├─ new-packs.mjs           # Additional language packs
│  │  └─ phrasebook*.mjs         # Phrasebook data, split into three parts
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
- Speech is device text-to-speech, not recorded audio, and the studio does not
  claim to score pronunciation.
- Progress counts answers and completed sessions. It is not a CEFR placement
  test or a fluency rating.
- The phrasebook is a learning reference, not a substitute for a teacher or a
  dictionary.

## Third-party notices

The only bundled third-party asset is the **Noto Sans Oriya** font, copyright
2022 The Noto Project Authors, licensed under the SIL Open Font License 1.1.
The full notice and license text are in
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

There are no JavaScript or CSS runtime dependencies.

## License

No open-source license has been added yet. The source and content are
© 2026 Bhvikhn Shrivastava. The embedded Noto Sans Oriya font remains under the
SIL Open Font License 1.1; see `THIRD_PARTY_NOTICES.md`.
