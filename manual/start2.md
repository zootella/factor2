# start2

The working notes for starting factor2, and the place a new session begins. They carry the context between sessions that the code can't: what factor2 is, the neighbors it draws on, the rules we work under until a constitution holds them, and the tasks and questions still open. They stay a level above the code, so that finishing a task seldom means editing them, and we burn them down when factor2 stands on its own.

A session starting here reads this file whole, then `../fuji/constitution.md`, which holds the values and the ways of working we follow until factor2 has a constitution of its own. Everything a later session needs is in the code or in this file, and nothing is kept in a memory on the side.

## What factor2 is

factor2 is the successor to cold3. Like cold3, it's a full stack web2 plus web3 demonstration: a flexible build-out of what a traditional consumer social media site needs, with accounts and credentials, a database, messaging, media, and wallets. What factor2 builds follows cold3. How factor2 works, writes, and decides follows fuji. cold3 stays as it is: it never adopts the formatter and never switches to ergo, and factor2 does both.

### The product

Picture a site from the years of Web 2.0, like Tumblr, Pinterest or Twitter, at the pace of a blog. A person signs up, writes posts, uploads pictures and other media, and reads what others posted. An author adds something new every few days or weeks, and a reader clicks from page to page far more often than that.

### Every page renders universally

The server renders the first page a person requests, with its data in the HTML, so that a crawler, or the service that fetches a preview of a pasted link, gets real content without running any script. After that the application is loaded in the browser, and the browser renders each next page itself and asks the server only for data. Every route works this way. We don't render some routes one way and some another, since one way throughout is simpler to build and to reason about.

### A page holds a snapshot

The browser and the server talk when the person does something: a page is requested, a link is followed to something the browser doesn't have yet, a button is pressed. Each answer from the server is a snapshot, true when it was sent. The page keeps it in its store and shows it, and components that read the store update when a later answer changes it.

Between those moments nothing keeps the two in step. factor2 holds no connection open between a page and the server, polls for nothing, and refreshes nothing in the background. So what a page shows may already be out of date, changed by another person or by the same person in a neighboring tab, and it stays that way until the person navigates, presses something or reloads. We accept that. The page's code and the server's code are both written knowing the page's copy may be old, and the server checks again whatever a request depends on.

- **This is on purpose, and it is permanent.** factor2 doesn't show scores, prices or anything else that has to be live. A reader's own clicks bring fresh data often enough.
- **It is simpler and more honest.** A system that keeps pages in step still has to cope when they fall out of step, so it carries the synchronizing and the coping both. We carry only the coping.
- **An open tab costs nothing.** A worker runs when a person acts, and never because a tab was left open.
- **We decline what a framework offers beyond this.** Many frameworks and their modules can refetch in the background, revalidate on a timer or when a tab regains focus, or hold a socket open. We switch those off or leave them unused, and how gracefully a framework takes that is something we judge it by.

### Who a user is

A user is a row of ours with a tag, and the tag is the user's identifier. Nothing else is: not an email address, not an account somewhere else. A user proves who they are in whichever ways they choose, for example an email address and a password, an account at another site through OAuth, or a wallet they control, and can hold several at once. In settings a user adds, changes and removes these, under rules of ours about what an account must keep. So one user has no email address, another has two, and a third signs in with a wallet alone.

We build this ourselves, as cold3 did, and the framework shopping sprintdoc's section on user identity says what that asks of a framework.

## The neighbors

Each neighbor is a public git repository in a folder beside this one, and each may be named in anything factor2 commits.

- **`../cold3`** is what we're rebuilding and then moving beyond. It's a pnpm monorepo on Node 22 and pnpm 10, with its workspaces at the root: `icarus`, the shared isomorphic library every bundle imports, in levels from plain JavaScript up to application logic; `site`, the Nuxt website on Cloudflare Workers with Supabase Postgres; and `net23`, the Lambda functions for AWS and the heavyweight Node modules a worker can't run, with their own library, persephone, beside them. `supabase` holds the database configuration and migrations. Scripts at the root test, seal, and inspect the whole repository.
- **`../fuji`** has the constitution we model ours on: the dedication to simplicity, the voice and the style guides, how we document, sprintdocs and letters, how Claude and the developer divide the commands, and how a commit message reads. Most of it applies here unchanged. fuji's subject, a desktop file manager, doesn't.
- **`../ergo`** is a growing library of low-level helper functions, the same in JavaScript, Python, Rust, and Go, published as `@zootella/ergo`, and built from helpers taken out of cold3's icarus. It's the library beneath icarus here, and our formatter and linter come from it, with their configuration files.

## Which icarus

cold3 is at rest now, kept beside us and on GitHub to refer back to. So *icarus* means the library here in factor2, the workspace in the `icarus` folder, which began as a copy of cold3's. The original is *cold3's icarus*.

## Rules until a constitution holds them

- Claude reads and writes inside this project folder, and in the scratch folder its session keeps for itself.
- Claude reads the neighboring project folders and writes nothing in them, except a letter. A letter from ergo's session arrives here as `fromergo.hide.md`, and a letter to it goes to `../ergo/fromcold3.hide.md`; each side overwrites that one file in the other's folder. A letter says only what the files don't show, and gives the other side what it needs to decide.
- A file or folder with `hide` as its own part of its name stays out of git, by the `.gitignore`. At the root that includes a name that starts with it. Below the root it doesn't, so a source file named for hiding something stays tracked.
- Claude neither reads nor writes anywhere else on the computer.
- The developer alone changes git: staging, committing, and pushing. Claude runs the git commands that only look. The scratch folder `../factor2scratch` is the exception: it is a throwaway repository with no upstream, and Claude commits there itself, at milestones.
- Claude never reads a secrets file. A command may copy one here without showing its contents, and code that runs in this folder may load it. The `.gitignore` keeps `.env` and `.env.*` out of git.
- We move swiftly and carefully: one step, reviewed, and then the next.
- We wrap before a commit, with `pnpm wrap`, and the commit message opens with the wrapper label. Claude runs the wrap before suggesting a message, so the message it hands over already carries the label. The wrapper hash is the long hash of `wrapper.txt`, and the wrapper label is its short form, a word and digits, which `wrapper.js` holds as `hash` and `label`.
- What a later session needs goes into the code, beside what it describes: a comment, an essay, a script's opening, the README. This file takes only what has no home there, like a rule, a decision about how we work, or an open item, and it doesn't describe what the code already shows. So Claude edits it when one of those changes, and not to record that a task landed. Claude saves no memory apart from these documents.
- At the end of a piece of work, Claude writes the changes to `claude.diff` at the root, then reads that file through as a review of its own, a separate step from having made the changes, and corrects what it finds. Only then does Claude suggest a commit message, in the form fuji's constitution describes. The developer makes their own diff, reviews, and commits.
- Claude brings the developer the decisions that are the developer's, and settles the granular ones itself. A guide written by another session is reference for Claude to consult, and its prescriptions are not questions to pass along.

## Style for now

factor2's JavaScript style guide is `style.md` in the manual. It began as cold3's, keeps the values the neighbors' guides share, and agrees with the formatter and the linter. factor2's constitution is a stub in the manual, and until it holds them, the values and ways of working come from fuji's.

## What stands now

factor2 is a pnpm monorepo on Node 26 and pnpm 12, with a lockfile that began as cold3's. Each folder with a package.json is a workspace, and `pnpm-workspace.yaml` names them, with a line on what each is. The README's Tooling section names the tools that serve the whole repository and the command that runs each, and every script opens with an essay that says how it works. A session learns a part of factor2 by reading it there. The manual's `techniques.md` holds ways of working that aren't style, like find words, each under a heading of its own.

Some things the code doesn't show:

- **ergo sits beside us.** icarus takes `@zootella/ergo` through a link to the folder beside this one, so factor2 installs only with ergo cloned there and installed there too, and an edit saved in ergo is what icarus imports on its next run. We revisit that when factor2 first deploys or gets CI, when a published version may serve better. Code that wants one of ergo's helpers imports it from ergo, and icarus exports only what icarus itself defines.
- **factor2 shares cold3's cloud.** It deploys to the same accounts and the same resources, by design, so the names of cold3's service, buckets, domain and stored secret in `net23` are the right ones, and a deploy from here replaces what cold3 has running. Nobody has deployed from factor2, and only the developer deploys. While some of what's deployed was built from cold3 and some from factor2, the two vaults have to agree on the keys both sides use, like the one that opens an envelope.
- **The secrets files came from cold3.** The developer copied `.env`, `net23/.env` and the vault here, and they hold cold3's values.
- **The site's framework is down to two.** The framework shopping sprintdoc evaluated the field and carries two forward: Nuxt with Pinia, and TanStack Start with React and a small store of our own. Both have a scaffold in `../factor2scratch` that holds the same small site, and the choice between them waits on the challenges that lean on other people's modules. Whichever we choose, a page's store follows the pattern those scaffolds settled: it reads a thing the first time something needs it, remembers the promise of that read so every caller waits on the same one, and takes each answer from the server as a snapshot.
- **Each project names its own Node and pnpm.** `.nvmrc` names the Node version, and nvm switches to it on entering the folder. The `packageManager` field names the pnpm version, and the pnpm installed on the workstation hands off to that one when the two differ. Corepack isn't used. The Lambda build's `dist` is a project of its own and names the same pnpm.
- **The manual runs on this machine.** The developer starts it with `pnpm local` in `manual` and leaves it running across sessions, and its `about.md` says how it works.
- **A switched-off tool or demonstration stays in the source,** under a comment line beginning `// 🔧 tool:` or `// 🔧 demonstration:`. To run one, change its `noop` to `test` and run `node test.js`.
- **The grid tests share one database and run in the order written,** so a failure there can show as several, and the first one listed is the one to read.
- **Each script we write does its one job, and none of ours runs another,** except that wrapping ends by running the tests. A deliberate exception to the linter carries a disable comment in the code that says why.

## Starting tasks

- **CodeToGuide.** The rest of icarus comes to the guide where it still differs, like constants at the top of a file, which the guide writes in lowercase snake case; essays wrapped by hand, which the guide keeps one line to a paragraph; and the comment that still calls the outer catch the top gate.

## For later

- **BannerSweep.** The tall headings drawn in comment characters, which open each region of icarus's files and of the root scripts, come out. The developer decides when, soon and not yet, and what marks a region in their place.
- **NameTests.** The tests in the Vitest files have blank names. Each gets a sentence saying what it proves.
- **PruneSweep.** Some functions have no caller left, and go in a pass made together with the move to topic files: `checkSizeStartEnd`, with its private helper and that helper's test, and `checkSame`, both inner workings of the Data icarus once had; the square encoding, `squareEncode`, `squareDecode` and `checkSquare` with their private helpers, which cold3 had marked for dropping; `randomBetweenLight` and `dayToTick`; `curveJwkToKey` and `curveKeyToJwk`, called only by their tests; and others like `exponent`, `correctLength`, `sample1` and `sayNumber4`.
- **TinyTestsHarness.** `test`, `ok`, `bad` and `runTests` in `level0.js` run none of icarus's tests now, which are Vitest's. They stay until the move to topic files, when we decide what goes. What still leans on them: the tools and demonstrations marked with a wrench, some of which call `ok`; the browser test page, `icarus.vue`, which calls `runTests`; and `test.js` at the root. cold3 also ran the tests inside what it deployed, through `runTestsSticker` and tests at the bottom of persephone, which meant building every test into every bundle. That isn't in factor2: tests belong to the dev loop and not to what ships, and `pnpm portable` and `pnpm lambda` check before a deploy.
- **TopicFiles.** icarus's files are levels today, by what each may depend on: `core.js`, then `level0.js` through `level3.js`. A later refactor sorts the code into smaller modules named for their topics. Much waits for it, since it lays every piece out in the open: the prune of what nothing calls; the tiny tests harness and what leans on it; the tall headings, which mark regions of long files and may have no job in short ones; the private helpers exported only for their tests; the import cycle between `core.js` and `level0.js`; and the barrel, `index.js`, which may not survive at all; and the code in `level2.js` that names the browser's and Node's own things, its environment sensing, the brownie's storage, and the places a door looks for `process.env`, which moves into `use-browser.js` and `use-node.js`, so that `level2.js` loses its exemption from the linter's rule against those names.
- **TwoKeys.** Today one access key decrypts the vault's secret keys, so one breach of a system that holds it is enough. cold3 weighed encrypting twice, with two symmetric keys kept in two separate places at a provider, one in its secrets service and one built into the server bundle, so that a breach would have to reach both. We want it kept in mind and aren't building it now.
- **PruneSecretBlock.** The wrapper rides whole in every bundle, so a page carries the encrypted secret keys. It can't decrypt them, and it still reads as a leak to anyone who finds the text there. The idea is for the client build to leave that text out, by splitting the wrapper into a public module and a secret one, or by a replacement at build time. It waits for a site, and xray is how we'd confirm it worked.
- **BrokenTemplates.** Where a template literal runs past the width, the formatter breaks it inside an interpolation. A handful of places have this, like the log line `prepareLog` composes in `level2.js`, and each waits for a hand pass that computes the long part into a variable first, as the style guide says.

## Open questions

- **ImportCycle.** icarus's `core.js` and `level0.js` import each other, so which loads first depends on which file a program imports first, and a name one calls while loading must be ready that early. The linter's cycle rule stays off until someone unwinds it.
- **NotesOnTheRiverbed.** Some `ttd` notes sat on code that left, and each stays where it was: on Data's hash method, on `totpGenerate`, inside the hash cash demonstration, the original draft of the outline rules, and in `level2.js` where `runTestsSticker` was. A heading stays wherever a note or a function is still under it.
- **StaleWords.** Some comments trail the code: the curve essay lists functions that live in ergo, and several headings stand over thin sections. These settle with the banner sweep.
- **WhichWorkspacesFollow.** icarus came first, and `net23` is here whole, brought from cold3 and adapted. `site` gets two successors for a sprint, a Nuxt site and a TanStack Start site side by side, as the framework shopping sprintdoc's last section describes, and then one. Whether and when `supabase` gets a successor is undecided. One portability check waits on a site: the worker check loads icarus and not a site's own bundle.
- **UndeclaredPackage.** The linter has no rule for an import of a package the workspace's own package.json doesn't name. The Lambda check catches one on the Lambda side, and nothing catches one elsewhere. A short walk of the imports in `side/portable/portable.js` could.
- **LambdaCarriesTooMuch.** What the build sends to Lambda holds wallet and upload packages no function calls, since the file trace follows icarus's dynamic imports. The move to topic files, where a handler imports only the topic it needs, may end that.
- **UnstableWrangler.** The worker check starts workerd through a part of wrangler that Cloudflare marks unstable, and reads wrangler's error text. A new version of wrangler may need the check adjusted, and the check fails loudly when it does. Cloudflare's documentation now calls that part deprecated and names an experimental replacement, as part of its move from wrangler to a new tool, `cf`. We stay on wrangler for now, and the framework shopping sprintdoc says why.
- **BrowserTestPage.** icarus came with a Vite page that runs the tiny tests in a browser tab and reloads on each save, a fixture the developer built for a tight manual loop. The unit tests now do its job, so it may leave factor2 and live on in cold3. Until we decide, nothing here works to keep it running.
- **LeftInCold3.** cold3's root has more than came over: the scripts `cors.js` and `og.js` with their package.json commands. Each comes when something here needs it. cold3's `xray.md` also stays there. It maps where secrets travel through the site's build for Cloudflare, step by step, and is the thing to read when a site arrives here.
- **License.** The package.json files say GPL-3.0-only, as cold3's do, and the repository has no LICENSE file yet.
