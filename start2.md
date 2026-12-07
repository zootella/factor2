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

icarus stands on ergo. It takes `@zootella/ergo` through a link to the folder beside it, `link:../../ergo/javascript` in `icarus/package.json`, so an edit saved in ergo is what icarus imports on its next run, and factor2 installs only with ergo cloned beside it. We revisit that when factor2 first deploys or gets CI, when a published version may serve better. Every helper ergo has now comes from ergo: icarus's own copies, their private helpers and their tests are gone, and each file imports what it uses. Data, Bin and Outline are ergo's throughout. icarus stays out of ergo's way: `index.js` exports only what icarus itself defines, and code at any level that wants one of ergo's helpers imports it from `@zootella/ergo`, as `seal.js` at the root does. A helper of ours that had become a single call to ergo is gone too, its callers making that call themselves, like `sayTick` with a template where `sayDate` was. A few functions stay in icarus under their own names as thin layers over ergo, each holding a choice that is this application's, like `sayStamp` with its local offset and `passwordCycles` with its unit of a hundred thousand iterations.

## Starting tasks

In the order we expect to take them.

- **Move the tests to Vitest.** The tests that remain leave the source files for test files of their own, on the pattern ergo uses.
- **Bring in the formatter and the linter.** dprint and oxlint, with ergo's settings and ergo's configuration files. The first run reshapes the code, which we intend, and lands as one change. A check proves the reformat kept every comment, with its words and its place, and changed the code only in layout; ergo's letter has a script for this, which we read and test before trusting.
- **Regroup.** We look at where things stand and choose what comes next.
- **Start the manual.** A workspace at `./manual`, where we write factor2's constitution and style guide. The style guide keeps the values of the neighbors' guides and changes the mechanical details so that it agrees with the formatter and the linter.
- **VitePress.** Coming soon, and not yet placed in the order.

## For later

- **BannerSweep.** The tall headings drawn in comment characters, which open each region of icarus's files and of the root scripts, come out. The developer decides when, soon and not yet, and what marks a region in their place.
- **PruneSweep.** Some functions have no caller left, and go in a later pass, made together with the refactor that moves icarus from levels to files by topic. The ones the switch to ergo left behind: `checkSizeStartEnd`, with its private helper and that helper's test, and `checkSame`, both inner workings of the Data icarus once had; the square encoding, `squareEncode`, `squareDecode` and `checkSquare` with their private helpers, which nothing calls and cold3 had marked for dropping; and `randomBetweenLight`, called only by its own test. `dayToTick` has no caller either, now that the function that wrote its text is a call to ergo. Others with no caller have nothing to do with ergo, like `exponent`, `correctLength`, `sample1` and `sayNumber4`.
- **TopicFiles.** icarus's files are levels today, by what each may depend on. A later refactor sorts the code into files by topic.
- **LintSweep.** Working oxlint's findings down to none takes many turns, and waits.
- **CommentSweep.** dprint puts a space after a comment's marker and leaves its words alone. Bringing comments into sentence form happens by hand, as code is worked on, and never touches a `ttd` note, which only the developer edits.

## Open questions

- **ImportCycle.** icarus's `core.js` and `level0.js` import each other. ergo's letter leaves the linter's cycle rule off until someone unwinds it.
- **SayStampThrows.** `sayStamp` fronts every log line. It answers `(not yet)` for a tick of zero, and throws for a tick the local offset carries back before 1970, which no clock we read gives. The developer chose the throw over a placeholder, since such a tick means a bug.
- **ManifestDone.** `manifest-for-ergo.md` has nothing left to list. The developer deletes it, or keeps it, as they choose.
- **NotesOnTheRiverbed.** Some `ttd` notes sat on code that left. Each stays where it was as a comment: on Data's hash method, on `totpGenerate`, inside the hash cash demonstration, and the original draft of the outline rules. A heading stays wherever a note or a function is still under it.
- **StaleWords.** Some comments now trail the code: the curve essay lists functions that live in ergo, and several headings stand over thin sections. These settle with the banner sweep.
- **WhichWorkspacesFollow.** icarus comes first. Whether and when `site`, `net23`, and `supabase` get successors here is undecided.
- **SealHere.** `icarus/wrapper.js` is the one cold3 sealed at its handoff, so the tests print cold3's name and that seal's hash, which records where factor2 started, and that is fine for now. `seal.js` has not run in factor2. The developer is leaving the seal system alone, and decides much further on whether it stays, changes, or is retired.
- **BrowserTestPage.** icarus came with a Vite page that runs the tiny tests in a browser tab and reloads on each save, a fixture the developer built for a tight manual loop. The unit tests now do its job, so it may leave factor2 and live on in cold3. Until we decide, nothing here works to keep it running.
- **LeftInCold3.** cold3's root has more than came over: the scripts `sem.js`, `cors.js`, `og.js` and `xray.js` with their package.json commands, the wash commands, and `set-local.js` and `set-cloud.js`, which serve the deploy. Each comes when something here needs it.
- **License.** The package.json files say GPL-3.0-only, as cold3's do, and the repository has no LICENSE file yet.
