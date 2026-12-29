<div align="center">

<img src="./public/icons/icon-128.png" alt="clanker.tracker pixel crest: a gold C on a dark green shield" width="96" height="96">

# clanker.tracker

A Chrome extension that fills job applications from your resume, checks you against the posting, and keeps the tracker. Everything it stores stays in your browser. It is also a small idle RPG.

**[Site and live demo](https://bananatruck.github.io/clanker.tracker/)** | **[Download](https://github.com/bananatruck/clanker.tracker/releases/latest)** | **[Privacy](https://bananatruck.github.io/clanker.tracker/privacy.html)**

[![CI](https://github.com/bananatruck/clanker.tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/bananatruck/clanker.tracker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-a8720c.svg)](./LICENSE)

<img src="./docs/demo/page-tracker.png" alt="The applications table in the full-page dashboard: nine columns across fourteen sample rows, with count, date range and highest salary underneath." width="820">

</div>

The pictures here are the built extension showing sample data. `pnpm shots` retakes them.

## What it does

| | |
|---|---|
| **Profile** | Reads a PDF, DOCX, TXT or Markdown resume on your machine. You correct what it got wrong. |
| **Scan** | Reads the posting off the page and pairs each requirement with a line from your resume, or marks it as a gap. No model call. |
| **Fill** | Fills the form, then shows every field and where its answer came from. Nothing is written until you approve it. |
| **Letter** | Writes a cover letter from the scan. The prompt only allows claims the scan found evidence for. Needs a provider. |
| **Tracker** | Logs an application when you submit the form. Board, table and CSV export. |
| **Crusade** | The game. Applications, assessments and interviews earn points. |

There is also a full-page dashboard for reading your history.

<table>
<tr>
<td width="33%" valign="top"><img src="./docs/demo/overlay.png" alt="The review sheet: fourteen fields, each labelled with where its answer came from, two left empty."></td>
<td width="33%" valign="top"><img src="./docs/demo/running.png" alt="A fill in progress: a battle scene above, and a checklist of the form's questions below."></td>
<td width="33%" valign="top"><img src="./docs/demo/crusade.png" alt="The Crusade tab: the battle scene, the level meter, the five acts and the road to the Citadel."></td>
</tr>
<tr><td align="center">Review before anything is written</td><td align="center">A fill in progress</td><td align="center">The game</td></tr>
</table>

## Install

It is not on the Chrome Web Store yet.

1. [Download the latest release](https://github.com/bananatruck/clanker.tracker/releases/latest) and unzip it, or build it with the commands below.
2. Open `chrome://extensions` and turn on Developer mode.
3. Press Load unpacked and pick the folder. If you built it, that is `.output/chrome-mv3`.

```bash
git clone https://github.com/bananatruck/clanker.tracker
cd clanker.tracker
pnpm install
pnpm build
```

Setup opens on first install. Only the resume is required. The toolbar icon opens the side panel.

## How filling works

Each empty field goes down this list and stops at the first answer.

| Step | How | Model call |
|:---:|---|:---:|
| 1 | The job board's own field names, or the field's `autocomplete` attribute | no |
| 2 | An answer you approved for the same question before | no |
| 3 | A table of common labels, checked against the label, name and placeholder | no |
| 4 | A close spelling of one of those labels | no |
| 5 | One request for everything still unanswered, if you set up a provider | one |

A form that steps 1 to 4 can answer costs nothing. Whether that is most of your forms depends on what they ask, so the tracker records the real number for each application and shows your median. With no provider set up, step 5 is skipped and those fields are left to you.

The step 4 cutoff is 0.74. Real typos in the test set score 0.769 or higher and the closest wrong pair, "last name" and "first name", scores 0.667.

Questions about someone else, such as "Referrer's email address", are never filled with your details by steps 1, 3 or 4.

**Where it runs.** Greenhouse, Lever, Ashby, Workable, Workday and LinkedIn job pages are recognised on load. On any other page, press Fill and it gets access to that tab only. SmartRecruiters, iCIMS and Jobvite are recognised there. It reads open shadow roots and picks the frame with the most fields. The board maps are tested on sample forms written from each vendor's field naming, not on live pages.

**Sign-in walls.** If you save a job-board email and password and turn on account assistance, Fill types them into a sign-up or login form. You press the button.

**Logging.** After a fill, it waits for you to submit the page and then adds the row. Anything sent another way you add by hand.

## Providers

Optional. Gemini, Anthropic, OpenAI, OpenRouter with your own key, or Ollama on your machine. The panel warns at 80% of a daily limit and then stops making calls rather than failing.

Ollama refuses requests from browser extensions by default. Start it with `OLLAMA_ORIGINS=chrome-extension://*`.

The request format for each provider is written from its documentation. The Ollama path is tested in Chrome against a stand-in server. The hosted ones have not been run with live keys in this repo's tests.

## The game

**Clankerdom Deliverance.** You are Sir Khums Alaude, sent by a king who never leaves his tower to destroy a dynasty that turns out to be poor people. The full story is in [`storyboard/`](./storyboard/).

<img src="./docs/demo/acts.png" alt="The five acts: a green meadow, a river valley, ochre dust with ruins, a grey waste, and a lit hall." width="820">

| What you did | In the game | Points |
|---|---|---|
| Filled in a row's salary, next action, website and contact | 1 home razed | 1 |
| Sent an application | 2 homes razed | 2 |
| Finished an online assessment | 1 village taken | 30 |
| Got an interview | 1 river dried | 100 |
| Accepted an offer | The ending | |

Levels 1 to 10 cost 10 points each, and after that `ceil(10 * 1.07 ** (n - 10))`. Points are always the sum of a ledger, each deed pays once per application, and nothing decays. Only an accepted offer reaches the ending.

All art in the release is drawn in code and is original. You can put your own sheets in `public/Sprites/`, which git ignores. See [`docs/ASSETS.md`](./docs/ASSETS.md).

## What it does not do yet

- Attach your resume file or a cover letter to a form.
- Continue across a multi-page form by itself.
- Submit anything. The rules for it exist in code, but nothing calls them.
- Back up or restore its database. The tracker exports to CSV.
- Let you browse or edit remembered answers. Correct one in the review sheet instead.

## Privacy

There is no server, no account and no analytics. Your data lives in IndexedDB in your Chrome profile. A provider key and a saved sign-in live in `chrome.storage.local`. Neither is encrypted on disk.

Requests leave your browser only for the provider you picked, for step 5, cover letters and the key test. They are made by the extension's own worker and pages, so the key is never loaded into a job board's tab. The [privacy page](https://bananatruck.github.io/clanker.tracker/privacy.html) lists every host and permission.

## Development

```bash
pnpm dev           # rebuild on change
pnpm compile       # typecheck
pnpm test          # unit tests
pnpm test:fill     # the fill pipeline on sample forms
pnpm check:bundle  # is the build loadable by Chrome
pnpm shots         # retake docs/demo from the build (needs Chrome)
pnpm site --serve  # build the landing page and demo, on :8732
pnpm check:site    # hold the site to its own privacy page (needs Chrome)
```

```
src/entrypoints/   background worker, content script, side panel, dashboard, setup
src/lib/fill/      read the form, find answers, review, write
src/lib/ats/       posting and requirement reading, evidence table
src/lib/resume/    PDF and DOCX parsing
src/lib/llm/       providers and the daily budget
src/lib/tracker/   funnel, submission watcher, CSV
src/lib/game/      economy, story, sprites
site/              landing page and privacy page
```

The background worker owns the database, because a content script's IndexedDB belongs to the job board's page. Built with WXT, React 19, TypeScript, Tailwind 4 and Dexie.

## License

MIT. The Pixelify Sans font in `site/fonts` is under the SIL Open Font License.
