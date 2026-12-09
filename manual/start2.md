# start2

The working notes for starting factor2, and the place a new session begins. They carry the context between sessions: what factor2 is, the neighbors it draws on, the rules we work under until a constitution holds them, what stands now, and what comes next. We edit them as the tasks land, and burn them down when factor2 stands on its own.

A session starting here reads this file whole, then `../fuji/constitution.md`, which holds the values and the ways of working we follow until factor2 has a constitution of its own. Everything a later session needs is in this file or in the code; nothing is kept in a memory on the side.

## What factor2 is

factor2 is the successor to cold3. Like cold3, it's a full stack web2 plus web3 demonstration: a flexible build-out of what a traditional consumer social media site needs, with accounts and credentials, a database, messaging, media, and wallets. What factor2 builds follows cold3. How factor2 works, writes, and decides follows fuji. cold3 stays as it is: it never adopts the formatter and never switches to ergo, and factor2 does both.

## The neighbors

Each neighbor is a public git repository in a folder beside this one, and each may be named in anything factor2 commits.

- **`../cold3`** is what we're rebuilding and then moving beyond. It's a pnpm monorepo on Node 22 and pnpm 10, with its workspaces at the root: `icarus`, the shared isomorphic library every bundle imports, in levels from plain JavaScript up to application logic; `site`, the Nuxt website on Cloudflare Workers with Supabase Postgres; and `net23`, the Lambda functions for AWS and the heavyweight Node modules a worker can't run, with their own library, persephone, beside them. `supabase` holds the database configuration and migrations. Scripts at the root test, seal, and inspect the whole repository.
- **`../fuji`** has the constitution we model ours on: the dedication to simplicity, the voice and the style guides, how we document, sprintdocs and letters, how Claude and the developer divide the commands, and how a commit message reads. Most of it applies here unchanged. fuji's subject, a desktop file manager, doesn't.
- **`../ergo`** is a growing library of low-level helper functions, the same in JavaScript, Python, Rust, and Go, published as `@zootella/ergo`, and built from helpers taken out of cold3's icarus. It's the library beneath icarus here, and our formatter and linter come from it, with their configuration files. `icarus-migration.md` in the manual lists where ergo's helpers answer differently from cold3's icarus, for the day cold3's site and Lambda functions come to factor2.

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
- Claude edits this file each turn to match what we decided and what landed. What a later session needs goes here or into the code, and Claude saves no memory apart from these documents.
- At the end of a piece of work, Claude writes the changes to `claude.diff` at the root, then reads that file through as a review of its own, a separate step from having made the changes, and corrects what it finds. Only then does Claude suggest a commit message, in the form fuji's constitution describes. The developer makes their own diff, reviews, and commits.
- Claude brings the developer the decisions that are the developer's, and settles the granular ones itself. A guide written by another session is reference for Claude to consult, and its prescriptions are not questions to pass along.

## Style for now

factor2's JavaScript style guide is `style.md` in the manual. It began as cold3's, keeps the values the neighbors' guides share, and agrees with the formatter and the linter. factor2's constitution is a stub in the manual, and until it holds them, the values and ways of working come from fuji's.

## What stands now

factor2 is a pnpm monorepo on cold3's Node and pnpm versions, with a lockfile that began as cold3's, so the packages the two share resolve to the same versions. It has two workspaces. `icarus` is the library that began as cold3's at its handoff commit, the one whose message says handoff to factor2. `manual` is where VitePress shows our notes, sprintdocs and design documents on this machine, and never publishes them; Claude runs it with `pnpm local` in that folder, and its `about.md` says how it works. The root holds two scripts from cold3, `seal.js`, which has not run here, and `test.js`. To work here: `pnpm install` at the root, with ergo cloned in the folder beside this one and installed there too; `pnpm test` to run every test; `pnpm format` to format; and `pnpm lint` to see what the linter finds.

icarus stands on ergo. It takes `@zootella/ergo` through a link to the folder beside it, `link:../../ergo/javascript` in `icarus/package.json`, so an edit saved in ergo is what icarus imports on its next run, and factor2 installs only with ergo cloned beside it. We revisit that when factor2 first deploys or gets CI, when a published version may serve better. `index.js` exports only what icarus itself defines, and code that wants one of ergo's helpers imports it from `@zootella/ergo`. A few functions stay in icarus as thin layers over ergo, each holding a choice that is this application's, like `sayStamp` with its local offset and `passwordCycles` with its unit of a hundred thousand iterations.

Every test runs in Vitest, and `pnpm test` is `vitest run`. Each source file's unit tests sit in a file beside it, like `level0.test.js` beside `level0.js`, and `vitest.config.js` at the root names the folder that holds them. The database tests are `icarus/grid.test.js`: integration tests through the application's own code down to an in-memory Postgres, PGlite, behind a small adapter that stands in for Supabase. They run in the order written and share the one database, so a failure there can show as several, and the first one listed is the one to read. Slow tests and fuzz tests are skipped tests. A switched-off tool, like the ones that make new keys, or a demonstration, which prints something to look at, stays in the source under a comment line beginning `// 🔧 tool:` or `// 🔧 demonstration:`; to run one, change its `noop` to `test` and run `node test.js`. The private helpers the tests call are exported for them, underscore names included, which the move to topic files settles.

dprint formats the code and oxlint lints it, at the versions ergo pins, with `dprint.json` and `.oxlintrc.json` at the root, which began as ergo's. Ours differ in three places: `icarus/wrapper.js`, which a script generates, is out of scope for both tools; `icarus/index.js` opens with a comment that protects it from the formatter, so its export lists keep their grouping; and the linter is told the names Nuxt provides that icarus reads without importing. Each command does its one job, and none runs another. The linter reports nothing now, and each deliberate exception in the code carries a disable comment that says why.

## Starting tasks

- **CodeToGuide.** The rest of icarus comes to the guide where it still differs, like constants at the top of a file, which the guide writes in lowercase snake case.

## For later

- **BannerSweep.** The tall headings drawn in comment characters, which open each region of icarus's files and of the root scripts, come out. The developer decides when, soon and not yet, and what marks a region in their place.
- **NameTests.** The tests in the Vitest files have blank names. Each gets a sentence saying what it proves.
- **PruneSweep.** Some functions have no caller left, and go in a pass made together with the move to topic files: `checkSizeStartEnd`, with its private helper and that helper's test, and `checkSame`, both inner workings of the Data icarus once had; the square encoding, `squareEncode`, `squareDecode` and `checkSquare` with their private helpers, which cold3 had marked for dropping; `randomBetweenLight` and `dayToTick`; `curveJwkToKey` and `curveKeyToJwk`, called only by their tests; and others like `exponent`, `correctLength`, `sample1` and `sayNumber4`.
- **TinyTestsHarness.** `test`, `ok`, `bad` and `runTests` in `level0.js` once ran every test, and now run none. They stay until the move to topic files, when we decide what goes. What still leans on them: the tools and demonstrations marked with a wrench, one of which calls `ok`; the browser test page, `icarus.vue`, which calls `runTests`; `runTestsSticker` in `level2.js`, which cold3's site and Lambda functions call to run the unit tests where they're deployed; and `test.js` at the root, with an unused import of `runTests` in `seal.js`.
- **TopicFiles.** icarus's files are levels today, by what each may depend on: `core.js`, then `level0.js` through `level3.js`. A later refactor sorts the code into smaller modules named for their topics. Much waits for it, since it lays every piece out in the open: the prune of what nothing calls; the tiny tests harness and what leans on it; the tall headings, which mark regions of long files and may have no job in short ones; the private helpers exported only for their tests; the import cycle between `core.js` and `level0.js`; and the barrel, `index.js`, which may not survive at all.
- **BrokenTemplates.** Where a template literal runs past the width, the formatter breaks it inside an interpolation. A handful of places have this, like the log line `prepareLog` composes in `level2.js`, and each waits for a hand pass that computes the long part into a variable first, as the style guide says.
- **CheckFormat.** `tools/check-format.js` proved the first reformat, showing that every comment kept its words and its place and that the code was the same beyond layout. It's in the commit that formatted everything, and worth fetching when a dprint upgrade reformats many files at once.

## Open questions

- **ImportCycle.** icarus's `core.js` and `level0.js` import each other, so which loads first depends on which file a program imports first, and a name one calls while loading must be ready that early. The linter's cycle rule stays off until someone unwinds it.
- **NotesOnTheRiverbed.** Some `ttd` notes sat on code that left, and each stays where it was: on Data's hash method, on `totpGenerate`, inside the hash cash demonstration, and the original draft of the outline rules. A heading stays wherever a note or a function is still under it.
- **StaleWords.** Some comments trail the code: the curve essay lists functions that live in ergo, and several headings stand over thin sections. These settle with the banner sweep.
- **WhichWorkspacesFollow.** icarus comes first. Whether and when `site`, `net23`, and `supabase` get successors here is undecided.
- **SealHere.** `icarus/wrapper.js` is the one cold3 sealed at its handoff, so the tests print cold3's name and that seal's hash, which records where factor2 started. `seal.js` has not run in factor2, and the developer decides much further on whether the seal system stays, changes, or is retired. If it stays, `seal.js` needs to learn the test files: it leaves `grid.js` out of its count of code a person reads, by name, and that file is `grid.test.js` now, beside five other test files it knows nothing of.
- **BrowserTestPage.** icarus came with a Vite page that runs the tiny tests in a browser tab and reloads on each save, a fixture the developer built for a tight manual loop. The unit tests now do its job, so it may leave factor2 and live on in cold3. Until we decide, nothing here works to keep it running.
- **LeftInCold3.** cold3's root has more than came over: the scripts `sem.js`, `cors.js`, `og.js` and `xray.js` with their package.json commands, the wash commands, and `set-local.js` and `set-cloud.js`, which serve the deploy. Each comes when something here needs it.
- **License.** The package.json files say GPL-3.0-only, as cold3's do, and the repository has no LICENSE file yet.
