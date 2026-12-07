# start2

The working notes for starting factor2. Starting takes several sessions over a few days, and this file carries the context between them: what factor2 is, which neighboring projects it draws on and what it takes from each, the rules we work under until a constitution holds them, and the starting tasks in their order. We edit it as the tasks land, and burn it down when factor2 stands on its own.

## What factor2 is

factor2 is the successor to cold3. Like cold3, it's a full stack web2 plus web3 demonstration: a flexible build-out of what a traditional consumer social media site needs, with accounts and credentials, a database, messaging, media, and wallets. What factor2 builds follows cold3. How factor2 works, writes, and decides follows fuji.

factor2 starts empty, cloned from a new public GitHub repository, rather than as a branch of cold3, because its first days bring churn cold3 should never go through: a formatter and a linter reshape thousands of lines at once, the tests move to a new runner, and the low-level helpers give way to calls into ergo. cold3 stays as it is. It never adopts the formatter and never switches to ergo; factor2 does both.

## The neighbors

Each neighbor is a public git repository in a folder beside this one, and each may be named in anything factor2 commits.

- **`../cold3`** is what we're rebuilding and then moving beyond. It's a pnpm monorepo on Node 22 and pnpm 10, with its workspaces at the root: `icarus`, the shared isomorphic library every bundle imports, in levels from plain JavaScript up to application logic; `site`, the Nuxt website on Cloudflare Workers with Supabase Postgres; and `net23`, the Lambda functions for AWS and the heavyweight Node modules a worker can't run, with their own library, persephone, beside them. `supabase` holds the database configuration and migrations. Scripts at the root test, seal, and inspect the whole repository.
- **`../fuji`** has the constitution we model ours on: the dedication to simplicity, the voice and the style guides, how we document, sprintdocs and letters, how Claude and the developer divide the commands, and how a commit message reads. Most of it applies here unchanged. fuji's subject, a desktop file manager, doesn't.
- **`../ergo`** is a growing library of low-level helper functions, the same in JavaScript, Python, Rust, and Go, published as `@zootella/ergo`. It builds itself by taking helpers from cold3's icarus, family by family. factor2 takes from ergo its JavaScript formatter and linter, dprint and oxlint, with their configuration files; its pattern for Vitest; and then ergo itself, as the library beneath icarus2. Some of ergo's documents speak to this project. `letter-to-icarus2.md` outlines how an application adopts ergo's formatter and linter; ergo wrote it a while ago, so we read it as a guide and check each claim against the code as it stands. `icarus-migration.md` lists each place an ergo helper answers differently from the icarus helper it came from, and cold3's `manifest-for-ergo.md` lists what ergo takes from icarus. Both are in flight: ergo and cold3 are aligning their helpers now, which leaves factor2 less code to carry and an icarus ready to call ergo.

## Names while we move code

Starting factor2 means moving large pieces between projects, so we give the old and the new different names. *icarus* is the library in cold3. *icarus2* is the workspace here in factor2 that begins as a copy of it. A sentence that says icarus means the old one.

## Rules until a constitution holds them

- Claude reads and writes inside this project folder, and in the scratch folder its session keeps for itself.
- Claude reads the neighboring project folders and writes nothing in them.
- Claude neither reads nor writes anywhere else on the computer.
- The developer alone changes git: staging, committing, and pushing. Claude runs the git commands that only look.
- Claude never reads a secrets file. A command may copy one here without showing its contents, and code that runs in this folder may load it. The `.gitignore` keeps `.env` and `.env.*` out of git.
- We move swiftly and carefully: one step, reviewed, and then the next.
- Claude edits this file each turn to match what we decided and what landed.

## Style for now

factor2 has no constitution and no style guide of its own yet. Until it does, Claude writes from the values the neighbors' guides share: fuji's constitution, cold3's `style.md`, and ergo's `quad-style.md`. Those guides differ in some mechanics, like whether a formatter runs, how a comment is spaced and capitalized, and how a constant is cased. Where they differ, the formatter and the linter decide, once they're installed.

## What stands now

factor2 is a pnpm monorepo on cold3's Node and pnpm versions, installed from a copy of cold3's lockfile so every shared package resolves to the version cold3 runs. `icarus2` is its workspace: icarus's files as cold3 has them at its handoff commit, the one whose message says handoff to factor2, under the package name `icarus`, so no import line changed on the way in. The root holds cold3's `test.js` and `seal.js`, changed only to point at the `icarus2` folder, and `test.js` no longer runs the import check of the Lambda handlers. `pnpm test` runs the tiny tests and then the database tests on PGlite, and both pass.

## Starting tasks

In the order we expect to take them.

- **Move the tests to Vitest.** Over several turns, the tests leave the source files for test files of their own, on the pattern ergo uses. ergo already tests many of the same low-level helpers, and that duplication is fine.
- **Bring in the formatter and the linter.** dprint and oxlint, with ergo's settings and ergo's configuration files. The first run reshapes the code, which we intend.
- **Regroup.** We look at where things stand and choose what comes next, since another large step may belong here.
- **Replace icarus2's low-level code with calls to ergo.** With the tests passing, icarus2 sheds each helper ergo already has and imports ergo's instead.
- **Start the manual.** A workspace at `./manual`, where we write factor2's constitution and style guide. The style guide keeps the values of the neighbors' guides and changes the mechanical details so that it agrees with the formatter and the linter.
- **VitePress.** Coming soon, and not yet placed in the order.

## Open questions

- **ImportCycle.** icarus's `core.js` and `level0.js` import each other. ergo's letter leaves the linter's cycle rule off until someone unwinds it.
- **ErgoDifferences.** Each difference `icarus-migration.md` lists is a place where switching a call from icarus2's helper to ergo's can change an answer, like a Data that may be empty, or a `sayTick` that takes a template. The tests are how we find each one.
- **WhichWorkspacesFollow.** icarus2 comes first. Whether and when `site`, `net23`, and `supabase` get successors here is undecided.
- **SealHere.** `icarus2/wrapper.js` is still the one cold3 sealed, so the tests print cold3's name and hash. `pnpm seal` here would hash factor2's files, write `wrapper.txt`, rewrite `wrapper.js` and put the disk at the top of `README.md`. The developer runs it, as in cold3. The name it prints comes from `wrapper.js`, which seal carries forward.
- **LeftInCold3.** cold3's root has more than came over: the scripts `sem.js`, `cors.js`, `og.js` and `xray.js` with their package.json commands, the wash commands, and `set-local.js` and `set-cloud.js`, which serve the deploy. Each comes when something here needs it.
- **License.** The package.json files say GPL-3.0-only, as cold3's do, and the repository has no LICENSE file yet.
