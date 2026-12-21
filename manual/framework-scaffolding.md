# framework-scaffolding

Notes on the scaffolds in `../factor2scratch`, a throwaway folder beside this repository, with a git repository of its own that has no upstream. Each scaffold is one candidate framework as its own tool made it, then built for Cloudflare Workers, then given the same small site to hold. This page says what is there and what we measured. `framework-shopping.md` holds the values, the reasoning and the conclusion, and this page is its record of the evidence.

## How we scaffold

### What we look for

We won't use whichever framework we choose in its most traditional way. The traditional way hangs an application on the framework like ornaments on a Christmas tree, as the style guide puts it, with logic born inside components and tied to the framework's own patterns. In factor2 as much of the application as possible lives in icarus, plain portable JavaScript that every client and server bundle imports, and that this project and the next can both use.

So we look at each scaffold with one question in mind: does this framework make that easier or harder? We want its power, the complex modern behavior people expect of a site, reached through simple and reliable interfaces and held at arm's length. Each answer we give a scaffolder, and each thing we note about what it made, is weighed against that.

### The answers we give

The developer runs each candidate's own scaffolder in a terminal, since the questions it asks and the answers it highlights are evidence. Claude then reads the result, builds it, and records what it finds.

- **The mainstream answer,** at each question about how the framework itself builds or runs, fitted to a whole site with signed-in users and universal rendering.
- **Nothing optional.** We decline every addition a scaffolder offers, like a linter, a test runner, Tailwind or a module. Many of a framework's users accept these, so this is a minority position, and we take it on purpose: adding each one ourselves, in its own step, gives a diff that shows exactly what it is, and leaves no part in the project that we haven't read.
- **Plain JavaScript,** wherever a scaffolder offers it. TypeScript is the default at most scaffolders that ask, so this is a minority position too. factor2 is JavaScript, tests are how we confirm that things work, and an agent pays in tokens for every extra file, check and error message. Where a scaffolder offers no choice, we accept TypeScript.
- **A candidate that hits trouble** is recorded as it stands and not repaired.

pnpm 12 fails an install over an install script nobody has approved. That is pnpm's policy and not a fault of a framework, so we record which packages asked and don't count it as trouble.

### How we measure

- **The workstation** runs Node 26.15.0 and pnpm 12.29.0, since the scratch folder pins neither.
- **The worker.** `measure.js` in the scratch folder runs `wrangler deploy --dry-run`, which packs a worker as a deploy would and reports its size, and then serves the worker once in workerd and fetches the home page. Nothing is deployed and no account is touched.
- **JavaScript sent to the browser.** We compress every `.js` file in the client's build output with gzip and sum them. A page may load fewer files than that, so the figure is an upper bound for one page, taken the same way for every scaffold.
- **What a scaffold installed.** `sem.js` in the scratch folder is a report tool modeled on factor2's. `node sem.js` writes a `sem.yaml` into each scaffold and a comparison table, `sem.md`. It reads three rings of modules: those the scaffold declares, those one step below, and the whole installed tree, which it counts by size, by how each package offers its code, and by deprecation. It also lists each scaffold's principal modules by kind. It calls a package CommonJS only when the package offers no ES module build.

## The scaffolds

Two of these go forward, `nuxt` and `tanstack`, as the shopping document concludes. Each scaffold began as its framework's starter page built for Cloudflare Workers, and has since had the counter built in it, as a later section tells. React has several of the rows because React is where the field disagrees about where shared state belongs, and each position is held by people who tell the others not to do it their way.

| Folder | Framework | Interface library | Store | Where it stands |
|---|---|---|---|---|
| `nuxt` | Nuxt 4.7.1 | Vue 3.5 | Pinia | goes forward |
| `tanstack` | TanStack Start 1.170.1 | React 19.3 | a store of our own | goes forward |
| `tanstackquery` | TanStack Start 1.170.1 | React 19.3 | TanStack Query | the same framework, with a store library we didn't take |
| `reactrouter` | React Router 8.5.4 | React 19.3 | a store of our own | set aside with React Router |
| `zustand` | React Router 8.5.4 | React 19.3 | Zustand | set aside with React Router |
| `tanstacksolid` | TanStack Start 1.170.1 | Solid 1.9 | Solid's own signals | set aside |

The scaffolds set aside earlier, `nextjs`, `astro`, `solid` and `sveltekit`, are described at the end of this page. Every folder stays in the scratch repository.

### nuxt

- **Made by** `pnpm create nuxt@latest`, with the minimal template, which the tool marks as recommended.
- **Brings** three declared modules, `nuxt`, `vue` and `vue-router`, and beneath them Nitro 2.14 and h3 1.15 as the runtime, and Vite 8 with Rolldown as the pipeline, with Rollup 4 and esbuild as well. It is the largest tree of all, at 460 packages, and its versions are current.
- **Forks.** It offers no choice of language, and its one settings file is TypeScript. It offers a long list of modules, official and community, and we took none. Its list of templates offers a nightly build of Nuxt 5 at the front door.
- **Unasked:** nothing.
- **To Workers** in two small changes: one line in `nuxt.config.ts` naming Nitro's `cloudflare_module` preset, and a short `wrangler.jsonc`. The preset belongs to Nitro's own team.
- **Trouble:** none. Every build prints one warning twice, about a deprecated Vite option that Nuxt sets and we don't.

### reactrouter

- **Made by** `pnpm create react-router@latest`, taking each default.
- **Brings** React Router 8.5 in framework mode, React 19, Vite 8 and Babel 7. Its config says `ssr: true`, so a server render followed by client navigation is its delivered default. Routes are listed in a file, `app/routes.ts`, and not taken from the names of files.
- **Forks.** It offers no choice of language, and the template is TypeScript. Its repository of templates has a JavaScript one, which a flag can name. It scaffolds for a Node server, with Express and a `Dockerfile`.
- **Unasked:** Tailwind 4, wired through Vite's plugin, and the first scaffold to add something optional without a question. It offers an agent skill, a folder of markdown that tells an agent to identify which of React Router's modes a project is in before changing it, and we accepted.
- **To Workers** in the most steps of any: remove the Node server packages, add Cloudflare's plugin for Vite and wrangler, rewrite `vite.config.ts`, add a short worker entry and a `wrangler.jsonc`, and delete the `Dockerfile`. React Router's documentation says Cloudflare maintains the template for this. We pin version 1 of Cloudflare's plugin, where version 2 is current, because version 2 no longer reads a wrangler config.
- **Trouble:** none.

### zustand

- **Made by** copying the tracked files of `reactrouter` under a new package name and worker name. It is the same project until Zustand goes in, and it is committed that way so that the change which adds Zustand shows as a diff of its own.
- **Named for its store** because it is the scaffold that has it.

### tanstackquery

- **Made by** `pnpm create @tanstack/start@latest`, which opens by saying the command is deprecated in favor of `tanstack create`, and still runs.
- **Brings** TanStack Start and TanStack Router, both pinned to exact versions, React 19 and Vite 8. Routes come from the names of files in `src/routes`, and the build writes a generated route tree, a TypeScript file, into our source folder.
- **Forks.** It is the only scaffolder to ask which host, and its default answer is Nitro, which it calls agnostic. We took that default to see what most users get, and then left it for Workers. It includes demonstration pages by default, and we declined them. It offers no choice of language. It offers add-ons, TanStack Query among them, and we took none.
- **Unasked:** Tailwind 4, devtools packages with a panel rendered in the root component, and agent skills.
- **As delivered, it rests on an unreleased server engine.** The default pins Nitro to a beta of version 3 from June 2026, with a release candidate of h3 beneath it. That build printed 21 warnings on a Hello World, twenty of them about a `"use client"` directive inside TanStack's own React router.
- **To Workers** by removing Nitro, adding Cloudflare's plugin for Vite, pinned at version 1, and wrangler, changing two lines of `vite.config.ts`, and adding a `wrangler.jsonc`. On this path the beta, the release candidate and every warning are gone, so the scaffold we carry forward is quiet.
- **Trouble** at the door: a setup step for agent guidance failed, and the tool's closing notes describe files it didn't write.

### tanstack

- **Made by** copying `tanstackquery` as it stood before the counter, under a new package name and worker name. It is TanStack Start with React and no query or store library, so that the pair shows exactly what TanStack Query adds and costs on the same framework.
- **Brings** nothing beyond what `tanstackquery` started with.

### tanstacksolid

- **Made by** the same scaffolder with the same answers and one change, Solid in place of React, so the two differ only in the interface library.
- **Brings** the same framework with `solid-js` 1.9 and Solid's plugin for Vite. For the same starter page it sends less than half the script of its React twin.
- **Forks.** It installs Solid 1, the generation that Solid 2.0 replaced in November 2026. TanStack's support for Solid 2 is on npm only as a release candidate, so there is no way today to have TanStack Start's stable line and current Solid together.
- **Unasked:** Tailwind 4 and devtools.
- **To Workers** by the same change as its twin.
- **Trouble:** the same failed setup step.

## Side by side

### What we measured

With the named counters built and cleaned up, on December 21, 2026. `tanstacksolid` holds the counter and not the named counters, and its figures are from December 20.

| | `nuxt` | `tanstack` | `tanstackquery` | `reactrouter` | `zustand` | `tanstacksolid` |
|---|---|---|---|---|---|---|
| JavaScript sent to the browser, gzipped | 81 kB | 115 kB | 125 kB | 117 kB | 117 kB | 54 kB |
| Worker, gzipped | 158 KiB | 217 KiB | 253 KiB | 163 KiB | 163 KiB | 145 KiB |
| Worker, packed | 583 KiB | 981 KiB | 1,133 KiB | 772 KiB | 773 KiB | 596 KiB |
| Build warnings | 2 | 0 | 0 | 0 | 0 | 0 |

- None of these is an outlier, and `size.md` says why we no longer choose by differences of this size.
- TanStack Query accounts for the gap between `tanstackquery` and `tanstack`: about 11 kB of script and 37 KiB of worker.
- Zustand adds nothing measurable to `reactrouter`.
- Nuxt's two warnings are one deprecation notice about a Vite option, printed twice, that comes from inside Nuxt.
- No scaffold's browser files contain the database stand-in's code, which we checked by searching each build for a line only the stand-in prints.
- A worker may be 64 MiB uncompressed on every plan, and its top-level code has to finish starting within one second.

### As their tools made them

Before any change for a host, read on December 16 and 17, 2026. The three candidates we have since set aside are here too, since each is a measure of the others.

| | Nuxt | SvelteKit | React Router | TanStack Start, React | TanStack Start, Solid | Next.js | Astro | Solid 2 |
|---|---|---|---|---|---|---|---|---|
| Packages installed | 460 | 47 | 176 | 158 | 163 | 23 | 189 | 159 |
| Size installed | 167 MB | 43 MB | 107 MB | 147 MB | 136 MB | 329 MB | 141 MB | 150 MB |
| Declared modules | 3 | 5 | 14 | 16 | 11 | 3 | 1 | 18 |
| Packages with no ES module build | 32% | 19% | 51% | 37% | 37% | see below | 17% | 36% |
| Principal modules not yet released | none | none | none | Nitro 3 beta, h3 2 release candidate | the same | none | none | two small ones before 1.0 |
| JavaScript sent to the browser, gzipped | 68 kB | about 35 kB | about 116 kB | 112 kB | 52 kB | about 183 kB | none | about 69 kB, for a small application |
| Build warnings | 2 | 0 | 0 | 21 | 1 | 0 | 0 | 0 |
| Plain JavaScript offered at the door | no | yes | no | no | no | yes | no | yes |
| Added without asking | nothing | nothing | Tailwind, a Dockerfile | Tailwind, devtools, agent skills | Tailwind, devtools | a git repository | an agent file | a linter, tests, an agent file |
| Guidance for agents | none | none | a skill, offered | promised, and its setup failed | promised, and none arrived | a file, offered | a file, unasked | a file, unasked |
| Knows pnpm's install-script rule | no | yes | nothing to approve | yes, and also the old way | the same | yes | nothing to approve | nothing to approve |
| Trouble | none | none | none | a failed setup step and a noisy build | a failed setup step | none | none | none |

- Next.js carries most of what it depends on compiled inside its own package, so its 23 packages say little about what is really in there.
- The JavaScript figures in this table are each build's own report, and the table above sums the files, so the two differ a little.

### Principal modules, by kind

| | Front end | Pipeline | Runtime | Host adapter, for Workers |
|---|---|---|---|---|
| `nuxt` | Vue 3.5.47, Vue Router 5.7.1 | Vite 8.4.4 with Rolldown, and Rollup 4 and esbuild as well | Nitro 2.14.0, h3 1.15.11 | a preset inside Nitro |
| `sveltekit` | Svelte 5.61.1, with its own router | Vite 8.4.4 with Rolldown | its own | `@sveltejs/adapter-cloudflare` 10.0.1 |
| `reactrouter` and `zustand` | React 19.3.1, React Router 8.5.4, Tailwind 4.3.5 | Vite 8.4.4 with Rolldown, Babel 7 | its own request handler, in a worker entry of ours | Cloudflare's plugin for Vite 1.72.2 |
| `tanstackquery` and `tanstack` | React 19.3.1, TanStack Router 1.171.0, Tailwind 4.3.5 | Vite 8.4.4 with Rolldown | its own server entry | Cloudflare's plugin for Vite 1.72.2 |
| `tanstacksolid` | Solid 1.9.21, TanStack Router 1.170.44, Tailwind 4.3.5 | Vite 8.4.4 with Rolldown, Babel 7 | its own server entry | Cloudflare's plugin for Vite 1.72.2 |

### What stands out

- **Every scaffold we carry builds on Vite 8.** The pipeline is nearly the same whichever we choose, and since June 2026 its makers work at Cloudflare.
- **SvelteKit is the smallest by every measure,** with no warnings, and plain JavaScript as an answer at the door.
- **Nuxt is the largest tree,** two and a half times the next as scaffolded. It carries two bundlers' worth of pipeline, and in places two versions of the same module.
- **The React scaffolds send the most script,** about twice what Vue and Solid send and three times what Svelte sends. TanStack Start is the controlled case: the same framework and page send 111 kB with React and 51 kB with Solid 1.
- **TanStack Start looks better on Workers than in its default scaffold.** Its trouble was Nitro's, and its Cloudflare path doesn't use Nitro.
- **Guidance for agents arrives with most scaffolders,** and the two without it, Nuxt and SvelteKit, are the two whose scaffolds were plainest.

## Plain JavaScript

A scaffolder giving no choice of language is not the same as a framework needing TypeScript, so we tested it. For each scaffold that came as TypeScript we made a copy under `../factor2scratch/_js`, removed the TypeScript, and built once. Where files held type annotations, a short script there used the project's own TypeScript compiler only to erase them.

| Scaffold | What we changed | Result |
|---|---|---|
| Nuxt | renamed `nuxt.config.ts` to `.js`, deleted `tsconfig.json` | builds, same output to the byte count |
| React Router | converted the source files to `.jsx` and `.js`, deleted `tsconfig.json`, and changed one file name inside the route list | builds, same output |
| TanStack Start, React | converted the source files, deleted `tsconfig.json` and the generated route tree | builds, and writes the route tree back as a TypeScript file |
| Astro | deleted `tsconfig.json` and the `@ts-check` line | builds, same output |

- **None needs TypeScript to build.** SvelteKit, Next.js and Solid 2 offered plain JavaScript at the door and built that way as scaffolded.
- **React Router names its route files as strings,** so a renamed file has to be renamed in the route list too.
- **TanStack Start keeps one TypeScript file in our source folder whatever we do.** The file is generated, so nobody edits it.
- **This tests only that each builds.** It doesn't test what is lost without types, like TanStack Start's typed routes or React Router's generated types for each route.

The scaffolds we carry forward are still as their tools made them, in TypeScript where the tool gave no choice.

## The host

### Cloudflare's tooling is changing

This shaped every conversion for Workers, and none of the frameworks' pages had caught up with it.

- **A new tool.** Wrangler now opens every command with a banner: "USE `cf`, THE CLOUDFLARE CLI". `cf` has its own config file, `cloudflare.config.ts`, and its own output folder, `.cloudflare/output`.
- **A new plugin.** Version 2 of Cloudflare's plugin for Vite, the current one, no longer reads `wrangler.jsonc`, and wrangler can't deploy what it builds.
- **The adapters are on different sides.** SvelteKit's adapter has moved to the new side. The React Router and TanStack Start documentation still shows the old side, with an install command that, followed today, brings version 2 and a config file it ignores. Cloudflare's own scaffolder pins version 1 of the plugin for that reason, and so do we.
- **So the scaffolds split.** `nuxt`, `reactrouter`, `zustand` and every TanStack Start scaffold use wrangler and `wrangler.jsonc`. `sveltekit` writes the new output, and has a `measure.jsonc` that points wrangler at that output so we can measure it with the same yardstick.

For now the host is the least settled part of the stack. The shopping document says why factor2 stays on wrangler and when we look again.

### SvelteKit and the new tool

SvelteKit's adapter writes Cloudflare's new output format, wrangler says it can't deploy what the new plugin builds, and `cf` refuses to set up a SvelteKit project. So we tested whether `cf` would take SvelteKit's output once it was already built. `cf` is installed on the workstation for this, with telemetry off.

- **`cf workers check --prebuilt`,** run in the scaffold after a build, read the adapter's output and reported the worker's size and its start time.
- **`cf deploy --prebuilt --dry-run`** read the asset files, listed the one binding, for assets, and exited at the dry run, changing nothing.

So the route for SvelteKit today is to build with its own command and deploy the result with `cf deploy --prebuilt`. No real deploy has been made.

`cf` and wrangler measure differently. `cf` reports the adapter's files as they stand, and wrangler's dry run bundles them again and drops what isn't used, so wrangler's figure is smaller. Our tables use wrangler's for every scaffold.

## The counter

The counter is the shopping document's challenge for the store and for universal rendering. A page shows a number and a button, and pressing the button adds one. We built it in every scaffold, in passes, each written by an agent that saw only its own folder and the same brief as the others, so that no scaffold's code shaped another's. cold3's counter was kept out of it too, except where a pass says otherwise.

### The modules the stores bring

Weekly downloads and versions are npm's, read on December 18, 2026.

| Module | Version | Weekly downloads | Where it goes |
|---|---|---|---|
| `pinia` | 4.1.1 | 8.2M | `nuxt` |
| `@pinia/nuxt` | 1.0.4 | 1.5M | `nuxt`, as the wrapper that joins Pinia to Nuxt |
| `zustand` | 5.1.0 | 105M | `zustand` |
| `@tanstack/react-query` | 5.108.9 | 100M | `tanstackquery` |
| `@tanstack/react-router-ssr-query` | 1.167.3 | 6.9M | `tanstackquery`, as the piece that joins Query to the router's server render |

`reactrouter`, `tanstack` and `tanstacksolid` add no module. `@pinia/nuxt` has passed 1.0 since cold3 pinned it at 0.11.3.

### What each framework says about state

- **Nuxt** says it "is not opinionated about state management". Its documentation teaches `useState`, a built-in composable for small shared state, and Pinia is what its users add for a store with actions.
- **React Router** says state management in React is mostly managing a cache of server data, and that "most React Router applications forgo" a library for it. It points to loader data, the address's search parameters and cookies, and names no store for what remains.
- **TanStack Start** names no state library in its overview, and offers TanStack Query as an add-on at the scaffolder. The skills it ships inside its packages teach Query joined to the router, and say to write and then invalidate the router's data after a change.
- **Solid** says to provide state through context under a server render, and never from a global.
- **Zustand** is known for a global store that needs no provider. Under a server render its guidance is to create a store for each request and pass it through React's Context.

### Left out

- **Nuxt's `useState`.** Pinia is the row's mainstream once a store has actions.
- **Pinia Colada.** A fetching and caching layer on top of Pinia, by Pinia's author. It is a later question, and not a rival store.
- **TanStack Store.** Before 1.0, and installed mostly as a dependency of TanStack's router.
- **TanStack DB.** A release candidate.
- **Jotai and Redux Toolkit.** Zustand stands in for that family, since each is a client store outside the component tree.
- **Zustand under TanStack Start.** Its store would be much like the one under React Router.

### How we test it

Two scripts in the scratch folder judge every scaffold the same way, by a contract each keeps about its routes, the names of its links and its button, and where on the page a number sits. `click.js` opens with the contract in full. Both scripts changed with the example, and the scratch repository's tag `counter` marks the last commit where they test the single counter.

- **`database.js`** is the stand-in for the database, the same file in every scaffold. It holds counts on the server, takes about as long as a real query, and prints a line for each read, each add and each list.
- **`_browser/click.js`** starts a scaffold's dev server and walks the site in a browser without a window, with Playwright. At each step it checks the numbers on the page, counts the stand-in's lines to see how often the server went to its database, records what the page asked the server for, times how long a click took to show the next page, and collects every warning and error the page logged.

### First pass: a count in the tab

The count lives in the browser only. All counters share it, it survives a move from route to route, and the server chooses its starting value from `?start=5` in the address. The brief asked for a simple solution that follows the stack's conventions.

- **Every scaffold passed** by script. The developer also clicked through each one then built, and `tanstack`, added later, passed by script alone.
- **Only Nuxt carried the state from server to browser by itself,** in Pinia's part of the page's payload. Every other scaffold read the starting value in a loader and seeded its store from it once.
- **Per-request state means context.** Outside Nuxt, a store has to be created for each request and passed through the component tree, so only a component can reach it. A plain function that changes the store has to be handed the store.
- **React without a store library grows one.** Both `reactrouter` and `tanstack` were told to use no library, and each agent wrote a small store by hand, with a get, a set and a subscribe.
- **TanStack Query was forced at this stage,** since nothing on a server held the count. Its agent switched off Query's staleness and garbage collection and gave it a fetch function that fetches nothing.

### Second pass: the count on the server

The count moves to the stand-in database. A cold request gets the number in the HTML, the home page never reads the database, two counters share one read, and a press posts to the server. The brief again asked for the stack's conventions, and said to follow them wherever our wishes would mean fighting the stack.

- **Every scaffold passed.**
- **Every stack's default is to hold a navigation until its data arrives.** Each agent opted out, and each hit the same need: wait on the server so the cold HTML holds the number, and don't wait in the browser. Each solved it with one branch between server and browser.
- **TanStack Query did what it is for.** Sharing one read between two counters came free, and the first pass's workarounds went away.
- **TanStack's router, used as the store, reads again after a write.** Both `tanstack` and `tanstacksolid` posted and then fetched on each press, as the shipped skill says to, since the router has no documented way to put a returned value into its cache.
- **React Router kept no data for a page the person had left,** so `reactrouter` wrote a cache by hand, and `zustand` moved the count between loader data and the store in three places.

### Third pass: the simplest sound version

We settled what we want, as `start2.md` now describes: the store loads the count once for a tab and keeps it, nothing refetches or preloads, and a press takes the number the server sends back. The brief for this pass steered the other way from the first two. It said to decline every feature the target doesn't need, that wiring isn't free, and that a few lines of our own plain JavaScript are welcome where they replace machinery. `click.js` fails a scaffold for reading the database when the tab already has the count.

- **Every scaffold passed, and the agents converged.** Working alone, each wrote the same store: a load that fetches once and remembers that it asked, and an add that takes the server's answer. The server waits and the browser doesn't, by one small branch. That is the shape of cold3's stores, reached independently in every stack.
- **What differs is what surrounds the store.**

| | `nuxt` | `tanstacksolid` | `tanstack` | `tanstackquery` | `zustand` | `reactrouter` |
|---|---|---|---|---|---|---|
| Store and component, in lines | 14 and 12 | 25 and 14 | 27 and 16 | 22 and 16 | 27 and 21 | 29 and 12 |
| The count reaches the browser by | Pinia, unasked | two lines in the router's setup | two lines in the router's setup | Query's integration | loader data, read once in the root | loader data, read once in the root |
| The store reaches a component through | nothing we write | the router's context | the router's context | Query's provider | React's Context | React's Context |
| Written only to hold the framework back | nothing | nothing | nothing | two settings | a loader that returns nothing | a loader that returns nothing |
| The store is a plain `.js` file | yes | yes | yes | yes | yes | yes, with React's hooks in it |

- **Nuxt took the simple version most gracefully.** It declined Nuxt's composables for fetching and sharing data with no switch and no warning.
- **TanStack Start without Query holds the pattern in React.** `tanstack` creates its store with the router, so there is one for each request on the server and one for a tab, and the router's own `dehydrate` and `hydrate` options carry the count across. The same two lines did it in `tanstacksolid`. What React adds is a subscription written by hand, a few lines, where Solid has a signal.
- **TanStack Query works with most of itself switched off.** Its agent expected an experienced team to ask why Query is there.
- **Both React Router scaffolds need a loader whose only job is to return nothing,** so that the router doesn't ask the server on navigation. The Zustand agent's own account of what Zustand added was "Little".

### Fourth pass: counters with names

The counter repeats one pattern, and a site repeats it for dozens of kinds of data, so we took the example one step further to see what one number can't show. This pass went into the five scaffolds that use Vue or React: `nuxt`, `tanstack`, `tanstackquery`, `reactrouter` and `zustand`.

- **The example.** The server holds a count for each name. `/count/apples` shows that name's counter twice, `/both` shows two names, and `/all` shows every counter from one list. Every answer from the server is a snapshot that carries the total across all counters beside what was asked for, and every page with a counter shows the total. The home page shows how many times this tab has pressed a button, a number the server never hears.
- **What it adds:** many things of one kind fetched by name, one answer that updates several values, a list that fills the store, and state the browser owns beside the server's.
- **Every scaffold passed.** `click.js` counts the database's reads by name, and fails a scaffold that reads a name twice in a tab, reads a name the list already brought, or spends more than one request on a press.
- **Keeping counts by name took a handful of lines of ours** in every scaffold but `tanstackquery`, where TanStack Query does it.
- **A snapshot showed the other side of TanStack Query.** It has no idea of one answer feeding several entries, so its agent wrote each part into the cache by hand, in every fetch and every press.
- **The store with no library came apart cleanly in `tanstack`** into a general part that knows nothing about counters and a part for counters on top.
- **Both React Router scaffolds made each page say what it needs twice,** once in a loader for the server and once in the components for the browser, with nothing to check that the two agree, and each page carries a second loader that exists to cancel the first.

### Fifth pass: cleaned up together

The agents had worked apart so that no scaffold's code would shape another's. For the last pass we did the opposite, since what we are testing is whether we can find each stack's best form, and not whether an agent finds it alone. With all five in view we gave them the same names for the same things and let each take what another had done better.

- **The same vocabulary in all five:** a store with `load`, `list` and `add`, a `take` function that applies an answer, and `Counter`, `Total` and `Tally` components.
- **`reactrouter` took the general store that `tanstack` wrote.** The two share that file byte for byte, so they differ only in their framework, and `reactrouter` and `zustand` differ only in what holds the store.
- **`tanstackquery` took the single `take`,** which replaced the cache writes spread through its fetches and its press.
- **`nuxt` and the TanStack Start scaffolds got a `serverWaits` helper,** so a page says what the server should wait for in one line.
- **Every scaffold still passes.** The shopping document sets the five stores side by side, with their code, and says what separates them.

### What every agent said is still open

Each agent, unasked, named the same weaknesses in the pattern, and none belongs to one stack.

- **A read that fails is never tried again.** The store remembers the promise of each read, and a rejected one stays remembered.
- **Answers are applied in the order they arrive.** A slow read that lands after a later press's answer overwrites the newer number.
- **Nothing checks that the server waited for what the page shows.** A page that forgets a name renders dots in its HTML and fetches in the browser, with no error.

### What the counter taught us about cold3

The agent in `nuxt` was allowed to read cold3's stores in the third pass, and found a fault in their pattern, which we then confirmed. cold3 guards a fetch with a flag that says the data has loaded. With two counters on a page fetched cold, the second sees the flag already set and renders before the data arrives. We put that pattern into the scaffold and fetched the page: the HTML held the number in the first counter and dots in the second. The server does not render sibling components one after another, as cold3's essay supposes. The repair every agent reached is to remember the promise of the one read, so that every caller waits on the same one, and then the flag isn't needed at all.

The named counters showed the same cause from another side, in `nuxt`. A component that starts its own read and asks the server to wait for it works while it is the only thing that shows that read's answer. Once a second component shows a number from the same answer, as the total does, that component renders at the same moment as the first, before the answer is in. So the wait belongs above both, in the page, and the components only display. TanStack Start never met this, since a route's loader finishes before anything renders.

## Set aside

These scaffolds are still in the scratch folder, as `nextjs`, `astro`, `solid` and `sveltekit`. The shopping document holds the reasons we set each candidate aside, and this is what its scaffold showed.

### nextjs

- **Made by** `pnpm create next-app@latest`, for Next.js 16.5. We chose to customize where the tool's first question offers its recommended defaults, and answered plain JavaScript, no Tailwind and no linter, each against the default.
- **Brings** Next.js with Turbopack and React 19, all pinned to exact versions. It never asks which router, and makes an App Router project, the one built on server components.
- **Unasked:** a git repository. It offers an `AGENTS.md` that opens "This is NOT the Next.js you know", which its dev server writes back if removed.
- **To Workers** through OpenNext, a community adapter, with a config file that has to be TypeScript even in a JavaScript project. The worker packed to 4,224 KiB, 890 KiB gzipped.
- **Trouble on Workers.** Served in workerd, the home page returned a 500, and the runtime reported that the worker's code "had hung and would never generate a response". The cause is Cache Components, which the scaffolder turns on by default and OpenNext's build warns it doesn't fully support. With that setting off, and Partial Prefetching off with it, the page renders.

### astro

- **Made by** `pnpm create astro@latest`, for Astro 7.5, with the basic template, which is the default.
- **Brings** one declared module, `astro`, and no interface library until we add one.
- **Unasked:** an `AGENTS.md`.
- **What it builds** is a file. As scaffolded it produces one HTML page and sends no JavaScript to the browser at all, which is Astro doing what it says it is for.
- **To Workers** with `@astrojs/cloudflare` and two lines of config. The adapter announced as it built that it was enabling sessions with a key-value binding and image processing with an images binding, both services of the host that a deploy would create on the account, and both possible to switch off. The worker packed to 472 KiB, 118 KiB gzipped, and ran.

### solid

- **Made by** `pnpm create solid@latest`, a scaffolder still before 1.0. We chose the `fullstack` template where `basic` is the default, since the default renders in the browser only, and we chose plain JavaScript.
- **Brings** Solid 2 with its own router, and its own plugin for Vite doing the job a server engine does elsewhere. The template is a small application and not a Hello World, with users, sessions and a stand-in database, so its numbers aren't like for like with the others.
- **Unasked:** oxlint and Vitest, the same linter and test runner factor2 uses, and an `AGENTS.md` that opens "Solid is not React, and 2.0 is not 1.x."
- **To Workers** with Cloudflare's plugin for Vite and a `wrangler.jsonc`, as Solid's documentation gives it. The worker packed to 662 KiB, 178 KiB gzipped, and refused to start until given a session secret, which the demonstration application checks for at boot.

### sveltekit

- **Made by** `pnpm dlx sv create`, with the minimal template, which is the default.
- **Brings** five declared modules, all for development: SvelteKit, Svelte 5, Vite 8, Svelte's plugin for Vite, and a host adapter. It has its own router and its own server runtime. It is the smallest tree by a wide margin.
- **Forks.** Its default is TypeScript, and we answered no types at all. It also offers JavaScript with types in comments, which we don't want, since it would put a second job on our comments. It offers a short list of official add-ons, mostly tools, and we took none.
- **Unasked:** nothing. A comment in its `vite.config.js` marks a setting that forces runes, the current way to declare reactive state, and says it "can be removed in svelte 6". That is the previous generation still being switched off by hand.
- **To Workers** by swapping `adapter-auto` for `@sveltejs/adapter-cloudflare` 10, the Svelte team's, and changing one import. It needs no config file for the host. The adapter writes Cloudflare's new output format, which a later section takes up.
- **Trouble:** none. It answered pnpm's rule on install scripts by itself, with a `pnpm-workspace.yaml` of its own.
- **The counter.** It went through the first three passes, and its folder holds them. The shopping document says what they showed and why we set it aside after them.
