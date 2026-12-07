# start2

The working notes for starting factor2. Starting takes several sessions over a few days, and this file carries the context between them: what factor2 is, which neighboring projects it draws on and what it takes from each, the rules we work under until a constitution holds them, and the starting tasks in their order. We edit it as the tasks land, and burn it down when factor2 stands on its own.

## What factor2 is

factor2 is the successor to cold3. Like cold3, it's a full stack web2 plus web3 demonstration: a flexible build-out of what a traditional consumer social media site needs, with accounts and credentials, a database, messaging, media, and wallets. What factor2 builds follows cold3. How factor2 works, writes, and decides follows fuji.

factor2 starts empty, cloned from a new public GitHub repository, rather than as a branch of cold3, because its first days bring churn cold3 should never go through: a formatter and a linter reshape thousands of lines at once, the tests move to a new runner, and the low-level helpers give way to calls into ergo. cold3 stays as it is. It never adopts the formatter and never switches to ergo; factor2 does both.

## The neighbors

Each neighbor is a public git repository in a folder beside this one, and each may be named in anything factor2 commits.

- **`../cold3`** is what we're rebuilding and then moving beyond. It's a pnpm monorepo on Node 22 and pnpm 10, with its workspaces at the root: `icarus`, the shared isomorphic library every bundle imports, in levels from plain JavaScript up to application logic; `site`, the Nuxt website on Cloudflare Workers with Supabase Postgres; and `net23`, the Lambda functions for AWS and the heavyweight Node modules a worker can't run, with their own library, persephone, beside them. `supabase` holds the database configuration and migrations. Scripts at the root test, seal, and inspect the whole repository.
- **`../fuji`** has the constitution we model ours on: the dedication to simplicity, the voice and the style guides, how we document, sprintdocs and letters, how Claude and the developer divide the commands, and how a commit message reads. Most of it applies here unchanged. fuji's subject, a desktop file manager, doesn't.
- **`../ergo`** is a growing library of low-level helper functions, the same in JavaScript, Python, Rust, and Go, published as `@zootella/ergo`. It builds itself by taking helpers from cold3's icarus, family by family. factor2 takes from ergo its JavaScript formatter and linter, dprint and oxlint, with their configuration files; its pattern for Vitest; and then ergo itself, as the library beneath icarus. Some of ergo's documents speak to this project. `letter-to-icarus.md` outlines how an application adopts ergo's formatter and linter; ergo wrote it a while ago, so we read it as a guide and check each claim against the code as it stands. `icarus-migration.md` lists each place an ergo helper answers differently from the icarus helper it came from, and cold3's `manifest-for-ergo.md` lists what ergo took. cold3 and ergo finished aligning their helpers before the handoff, which leaves factor2 less code to carry and an icarus ready to call ergo.

## Which icarus

cold3 is at rest now, kept beside us and on GitHub to refer back to. So *icarus* means the library here in factor2, the workspace in the `icarus` folder, which began as a copy of cold3's. The original is *cold3's icarus*.

## Rules until a constitution holds them

- Claude reads and writes inside this project folder, and in the scratch folder its session keeps for itself.
- Claude reads the neighboring project folders and writes nothing in them, except a letter. A letter from ergo's session arrives here as `fromergo.hide.md`, and a letter to it goes to `../ergo/fromcold3.hide.md`; each side overwrites that one file in the other's folder. A letter says only what the files don't show, and gives the other side what it needs to decide.
- A file or folder with `hide` as its own part of its name stays out of git, by the `.gitignore`. At the root that includes a name that starts with it. Below the root it doesn't, so a source file named for hiding something stays tracked.
- Claude neither reads nor writes anywhere else on the computer.
- The developer alone changes git: staging, committing, and pushing. Claude runs the git commands that only look.
- Claude never reads a secrets file. A command may copy one here without showing its contents, and code that runs in this folder may load it. The `.gitignore` keeps `.env` and `.env.*` out of git.
- We move swiftly and carefully: one step, reviewed, and then the next.
- Claude edits this file each turn to match what we decided and what landed.

## Style for now

factor2 has no constitution and no style guide of its own yet. Until it does, Claude writes from the values the neighbors' guides share: fuji's constitution, cold3's `style.md`, and ergo's `quad-style.md`. Those guides differ in some mechanics, like whether a formatter runs, how a comment is spaced and capitalized, and how a constant is cased. Where they differ, the formatter and the linter decide, once they're installed.

## What stands now

factor2 is a pnpm monorepo on cold3's Node and pnpm versions, installed from a copy of cold3's lockfile so every shared package resolves to the version cold3 runs. `icarus` is its workspace: the library's files as cold3 has them at its handoff commit, the one whose message says handoff to factor2, with no import line changed on the way in. The root holds cold3's `seal.js` unchanged and its `test.js`, which no longer runs the import check of the Lambda handlers. `pnpm test` runs the tiny tests and then the database tests on PGlite, and both pass.

## Starting tasks

In the order we expect to take them.

- **Replace icarus's low-level code with calls to ergo.** icarus takes ergo through a link to the folder beside it, `link:../../ergo/javascript` in `icarus/package.json`, so an edit saved in ergo is what icarus imports on its next run, and factor2 installs only with ergo cloned beside it. We revisit that when factor2 first deploys or gets CI, when a published version may serve better. The link is in and the tests pass with it. cold3 marked every function the switch touches, in the code and in its `manifest-for-ergo.md`, which has a copy at the root here. The copy is our guide and not our orders: we check each mark against the code and against ergo before acting on it, and burn the copy down as the swaps land. It now lists only what is left to switch, the functions marked ok and wrap; the ones already switched and the ones ergo never took are out of it. Claude checked the manifest against the code and against ergo's exports: every mark in one has its twin in the other, and ergo exports every name marked use or ok. The marks: use and ok mean the import changes and icarus's copy goes, and wrap means the function stays and calls ergo inside. icarus imports `@zootella/ergo`, sheds each helper ergo already has, and calls ergo's instead. The tiny tests check each swap as it lands. A swapped helper's inline tests stay until its family is proven on ergo, since they catch each place ergo answers differently, and then go, since ergo tests its own helpers. This comes first because cold3 has just shaped icarus for the switch, and because it leaves fewer tests to move and less code to reformat.
- **Move the tests to Vitest.** The tests that remain leave the source files for test files of their own, on the pattern ergo uses.
- **Bring in the formatter and the linter.** dprint and oxlint, with ergo's settings and ergo's configuration files. The first run reshapes the code, which we intend, and lands as one change. A check proves the reformat kept every comment, with its words and its place, and changed the code only in layout; ergo's letter has a script for this, which we read and test before trusting.
- **Regroup.** We look at where things stand and choose what comes next.
- **Start the manual.** A workspace at `./manual`, where we write factor2's constitution and style guide. The style guide keeps the values of the neighbors' guides and changes the mechanical details so that it agrees with the formatter and the linter.
- **VitePress.** Coming soon, and not yet placed in the order.

## For later

- **BannerSweep.** The tall headings drawn in comment characters, which open each region of icarus's files and of the root scripts, come out. The developer decides when, soon and not yet, and what marks a region in their place.
- **LintSweep.** Working oxlint's findings down to none takes many turns, and waits.
- **CommentSweep.** dprint puts a space after a comment's marker and leaves its words alone. Bringing comments into sentence form happens by hand, as code is worked on, and never touches a `ttd` note, which only the developer edits.

## Open questions

- **ImportCycle.** icarus's `core.js` and `level0.js` import each other. ergo's letter leaves the linter's cycle rule off until someone unwinds it.
- **UseSwapDone.** The functions marked use now come from ergo: icarus's copies are gone, each file that used one imports it from `@zootella/ergo`, and `index.js` passes the same names along, so the names icarus exports are unchanged. Before any test went, every test ran against ergo's functions and passed. Then the tests whose only subject was a swapped function went, and a test that also covers a function staying here lost only its lines about the swapped one. The marks for ok and wrap are still in the code, untouched.
- **DataSeam.** Until the ok swap, icarus's own Data and ergo's functions meet. ergo's functions take icarus's Data, and answer with ergo's Data, which has no `view` or `hash` method. So icarus's Data hashes itself with the platform directly rather than through `sha256`, to keep answering with its own kind. That line goes when Data becomes ergo's.
- **StaleWords.** Some comments now trail the code: the wrap marks on `passwordStrength` and `encryptSymmetric` say what their bodies will call "becomes ergo's", the curve essay lists functions that live in ergo, and the size and hmac headings went with their sections while other headings still stand over thinner ones. These settle when the ok and wrap swaps finish and we look at what's left.
- **LetterItems.** ergo's letter of December 7 names differences the marks don't state. A Data made from text reads its text back composed, in Normalization Form C, where icarus's hands back the characters it was given; the bytes agree. ergo's `hash_protocol` is frozen. ergo's `totpValidate` now answers through the end of the year 9999 and refuses past it, so the words of that mark are a little stale. And some trivia: `totpIdentifier` of a secret of no bytes answers in ergo, a clip at a fractional index throws in ergo, and ergo's `randomBetween` refuses a range wider than the safe integers. A read of the code found nothing above `core.js` that leans on any of these, and the tests decide.
- **ErgoDifferences.** Each difference `icarus-migration.md` lists is a place where switching a call from icarus's helper to ergo's can change an answer, like a Data that may be empty, or a `sayTick` that takes a template. The tests are how we find each one.
- **WhichWorkspacesFollow.** icarus comes first. Whether and when `site`, `net23`, and `supabase` get successors here is undecided.
- **SealHere.** `icarus/wrapper.js` is the one cold3 sealed at its handoff, so the tests print cold3's name and that seal's hash, which records where factor2 started. The developer is leaving the seal system alone for now, undecided on what it becomes here.
- **BrowserTestPage.** icarus came with a Vite page that runs the tiny tests in a browser tab and reloads on each save, a fixture the developer built for a tight manual loop. The unit tests now do its job, so it may leave factor2 and live on in cold3. Until we decide, nothing here works to keep it running.
- **LeftInCold3.** cold3's root has more than came over: the scripts `sem.js`, `cors.js`, `og.js` and `xray.js` with their package.json commands, the wash commands, and `set-local.js` and `set-cloud.js`, which serve the deploy. Each comes when something here needs it.
- **License.** The package.json files say GPL-3.0-only, as cold3's do, and the repository has no LICENSE file yet.
