# framework-scaffolding

Working notes from scaffolding each candidate in `../factor2scratch`, a throwaway folder beside this repository with no git. This page is formulaic on purpose: the same facts for each candidate, in the same order, written while the output is on screen. What we learn goes back into `framework-shopping.md`, and this page may be burned down or deleted after.

## What we're looking for as we go

We won't use whichever framework we choose in its most traditional way. The traditional way hangs an application on the framework like ornaments on a Christmas tree, as the style guide puts it, with logic born inside components and tied to the framework's own patterns. In factor2 as much of the application as possible lives in icarus, plain portable JavaScript that every client and server bundle imports, and that this project and the next can both use. That decision is where most of the benefit of portability comes from, and it is already made.

So we look at each scaffold with one question in mind: does this framework make that easier or harder? We want its power, the complex modern behavior people expect of a site, reached through simple and reliable interfaces and held at arm's length. We want to keep our own direct control of as much of the application as we can, and a framework that gets out of the way. Each answer we give a scaffolder, and each thing we note about what it made, is weighed against that.

## How we run each one

The developer runs each candidate's own scaffolder in a terminal, interactively, since the questions it asks and the answers it highlights are evidence, and that is the path most of its users take. Claude then reads the result, installs if needed, builds once, and records what it finds. A candidate that hits trouble is recorded as it stands and not repaired, and we move to the next.

- **Workstation:** Node 26.15.0 and pnpm 12.29.0, since the scratch folder pins neither.
- **Answers:** the mainstream choice at each question, fitted to a whole site with signed-in users and universal rendering, with no host chosen and no ecosystem modules added.
- **Nothing optional:** we decline every optional addition a scaffolder offers, like a linter, a test runner, Tailwind or a module, and we'd decline them in a real scaffold too. Adding each one ourselves, in its own step, gives a diff that shows exactly what it is, and leaves no part in the project that we haven't read. For a setting about how the framework itself builds or runs, we take the default.
- **TypeScript:** where a scaffolder offers a choice, we choose plain JavaScript, and where it offers none, we accept TypeScript. Either way we record which answer was the default and what the choices were. factor2 is JavaScript, tests are how we confirm that things work, and an agent pays in tokens for every extra file, check and error message. This also shows directly how well each candidate takes a project that doesn't use TypeScript.
- **Not done here:** running a dev server, deploying, or anything particular to Cloudflare.

pnpm 12 fails an install over an install script nobody has approved. That is pnpm's policy and not a fault of a framework, so we record which packages asked and don't count it as trouble.

## Nuxt

**Command:** `pnpm create nuxt@latest nuxt`, which ran `create-nuxt` 4.2.0.

**What it asked**

| Question | Options, with the default marked | Our answer |
|---|---|---|
| Which template would you like to use? | content; **minimal (recommended)**; module; ui; v5-nightly | minimal |
| Which package manager would you like to use? | npm, pnpm, yarn, bun, deno; pnpm marked as current | pnpm |
| Initialize git repository? | yes or no | no |
| Would you like to browse and install modules? | yes or no | yes, to see the list, then none |

- It never asked about TypeScript. The template is TypeScript, so for the scaffolder TypeScript is the **only option**.
- It never asked about rendering or a host. The build reports its deploy target as `node-server`.
- The template list offers `v5-nightly`, "Minimal setup for Nuxt 5 Nightly", so the next major version is a nightly build offered at the front door.
- The module list opens with ten official `@nuxt` modules (a11y, content, eslint, fonts, hints, icon, image, scripts, test-utils, ui) and continues alphabetically through a very long community list, which includes hosted sign-in services like `@clerk/nuxt` and `@logto/nuxt`. Pinia and Tailwind are not among the official ten.
- It ends by printing the command that repeats the same scaffold without prompts: `pnpm create nuxt@latest nuxt --template=minimal --packageManager=pnpm --no-gitInit --no-modules`.

**What it made**

- Files of ours to read: `package.json`, `nuxt.config.ts` (4 lines of settings: a compatibility date and devtools on), `tsconfig.json` (references to four generated files), `app/app.vue` (6 lines), a `.gitignore`, a `README.md` and a `public` folder.
- Declared dependencies, all three of them: `nuxt` ^4.7.1, `vue` ^3.5.46, `vue-router` ^5.5.3. No dev dependencies.
- A `postinstall` script, `nuxt prepare`, which generates the `.nuxt` folder of types.
- Principal modules the build names: Nuxt 4.7.1 with Nitro 2.14.0, Vite 8.4.4 and Vue 3.5.47, and it bundles the server with Rollup.

**Install**

- The scaffolder reported "Dependencies installed" in 3 seconds.
- A plain `pnpm install` afterward exits with `ERR_PNPM_IGNORED_BUILDS`, naming `esbuild@0.28.2`. The scaffold writes no `pnpm-workspace.yaml`, so nothing tells pnpm 12 what to do about esbuild's script. The project still builds.
- `node_modules` holds 462 package folders and takes 197 MB. The lockfile is 5,897 lines.

**Build:** `pnpm build` succeeded on the first try, in 2.2 seconds.

- Client built in 326 ms: 187 kB, 68 kB gzipped.
- Server built in 105 ms: 291 kB. Nitro's bundle built in 974 ms: 1.31 MB.
- One warning, printed twice: "The css.devSourcemap option is deprecated. Please use dev.sourcemap.css instead." We set no such option, so it comes from inside Nuxt or one of its parts.

**Trouble:** none.

## SvelteKit

**Command:** `pnpm dlx sv create sveltekit`, which ran `sv` 1.10.0, the Svelte command line tool.

**What it asked**

| Question | Options, with the default marked | Our answer |
|---|---|---|
| Which template would you like? | **SvelteKit minimal**; SvelteKit demo, a word guessing game "that works without JavaScript"; SvelteKit library; sv community add-on | SvelteKit minimal |
| Add type checking with TypeScript? | **Yes, using TypeScript syntax**; Yes, using JavaScript with JSDoc comments; No | No |
| What would you like to add to your project? | prettier, eslint, vitest, playwright, tailwindcss, enhanced images, devtools, and possibly more below | none |
| Which package manager should we use to install dependencies? | those it detected | pnpm |

- TypeScript is the **default** and plain JavaScript is a first-class answer. It is the only scaffolder so far to offer JavaScript with types in comments as a third choice, which we don't want, since it would put a second job on our comments.
- It never asked about rendering or a host.
- The add-ons are a short list of official ones, mostly tools. The same tool can add any of them to an existing project later.
- It ends by printing the command that repeats the scaffold without prompts: `pnpm dlx sv@1.10.0 create --template minimal --no-types --install pnpm sveltekit`.
- It looked for a format script to run on what it wrote, found none, and said so.

**What it made**

- Files of ours to read: `package.json`, `vite.config.js` (20 lines, and the only settings file, with no separate Svelte config), `jsconfig.json` (7 lines, pointing the editor at generated types even though we declined type checking), `src/app.html` (the page shell, 13 lines), `src/routes/+layout.svelte` (11 lines), `src/routes/+page.svelte` (2 lines), `src/lib/index.js`, a favicon, a `.gitignore`, a `README.md` and a `.vscode` folder.
- Declared dependencies, all five as dev dependencies: `@sveltejs/kit` ^3.2.0, `svelte` ^5.57.3, `vite` ^8.3.8, `@sveltejs/vite-plugin-svelte` ^7.3.1 and `@sveltejs/adapter-auto` ^8.0.1.
- A `pnpm-workspace.yaml` of its own, with `engineStrict: true` and `allowBuilds` naming esbuild as true. So the scaffold knows about pnpm's install-script rule and answers it.
- A `prepare` script, `svelte-kit sync`, which generates the `.svelte-kit` folder.
- A comment in `vite.config.js` on a setting that forces the newer way of declaring reactive state, runes, for the project: "Can be removed in svelte 6." That is the previous generation still being switched off by hand.
- Principal modules: SvelteKit 3, Svelte 5, Vite 8.4.4, and `adapter-auto` as the host adapter.

**Install**

- The scaffolder installed with pnpm and reported success. A plain `pnpm install` afterward says "Already up to date", with no complaint.
- `node_modules` holds 49 package folders and takes 45 MB. The lockfile is 735 lines.

**Build:** `pnpm build` succeeded on the first try, in under a second.

- The client's files total about 90 kB before compression, the two largest being 39 kB and 38 kB, about 15 kB and 14 kB gzipped.
- The server output is 1.2 MB, most of it source maps.
- No warnings. The adapter printed one notice at the end: "Could not detect a supported production environment", with a link to the page on adapters. That is `adapter-auto` saying it found no host, which is true here and expected.

**Trouble:** none.

## Next.js

**Command:** `pnpm create next-app@latest nextjs`, which ran `create-next-app` for Next.js 16.5.2.

**What it asked**

| Question | Options, with the default marked | Our answer |
|---|---|---|
| Use the recommended defaults? | **yes**, or customize | customize |
| Would you like to use TypeScript? | **yes** or no | no |
| Which linter would you like to use? | ESLint, Biome, None | None |
| Would you like to use React Compiler? | yes or **no** | no |
| Would you like to use Tailwind CSS? | **yes** or no | no |
| Would you like your code inside a `src/` directory? | yes or **no** | no |
| Would you like to use Cache Components? | **yes** or no | yes |
| Would you like to customize the import alias (`@/*`)? | yes or **no** | no |
| Would you like to include AGENTS.md to guide coding agents to write up-to-date Next.js code? | **yes** or no | yes |
| Would you like to help improve Next.js by letting agents prepare anonymized feedback for your review as you code? | **yes** or no | no |

- TypeScript is the **default** and plain JavaScript is offered and works.
- It never asked which router to use. It makes an App Router project, the one built on server components, without a question. Its options still list `--app`, and the older Pages Router is no longer offered at the door.
- It never asked about git and started a repository in the folder itself.
- The recommended defaults, read from a separate throwaway scaffold made with every default: TypeScript, Tailwind CSS 4, ESLint, the App Router, an `AGENTS.md`, Cache Components and Partial Prefetching on, and the React Compiler off.
- With Tailwind on, the defaults install `tailwindcss` and `@tailwindcss/turbopack` and add a loader rule for `.css` files to the config. Next.js doesn't use Vite, so Tailwind reaches it through a package made for its own bundler.

**What it made**

- Files of ours to read: `package.json`, `next.config.mjs` (2 settings: `cacheComponents` and `partialPrefetching`), `jsconfig.json` (the import alias), `app/layout.js`, `app/page.js`, two stylesheets, `AGENTS.md`, a `.gitignore`, a `README.md`, and a `public` folder of five images.
- Declared dependencies, all three pinned to exact versions: `next` 16.5.2, `react` 19.3.1, `react-dom` 19.3.1. It also wrote `packageManager: pnpm@12.29.0` into `package.json`.
- A `pnpm-workspace.yaml` of its own, with `allowBuilds` naming `sharp` and `unrs-resolver` as false. So this scaffold also knows pnpm's install-script rule.
- `AGENTS.md` opens "This is NOT the Next.js you know", says its interfaces, conventions and file structure may differ from an agent's training, and tells the agent to read the guides inside `node_modules/next/dist/docs/` before writing code. It also says the dev server writes this block and adds it back if it is removed. A second block concerns upgrade reminders the Next.js command prints for agents.
- The starter page links to Vercel's templates and its deploy page, with tracking parameters in the addresses.
- Principal modules: Next.js 16.5.2 with Turbopack, and React 19.3.1.

**Install**

- The scaffolder installed with pnpm. A plain `pnpm install` afterward says "Already up to date".
- `node_modules` holds 25 package folders and takes 343 MB, the largest of the three so far by size and the smallest by count. Two packages are most of it: `next` itself at 214 MB and its compiler's native binary at 90 MB. The lockfile is 872 lines.

**Build:** `pnpm build` succeeded on the first try, in 1.6 seconds.

- The JavaScript sent to the browser totals 589 kB across its files, about 183 kB gzipped.
- The whole `.next` output is 25 MB, 5.1 MB of it server code.
- No warnings. The build printed "Running TypeScript" and finished that step in a millisecond, in a project with no TypeScript.
- It prerendered the page as static content.

**Trouble:** none.

## React Router

**Command:** `pnpm create react-router@latest reactrouter`, which ran `create-react-router` for React Router 8.5.4.

**What it asked**

| Question | Options, with the default marked | Our answer |
|---|---|---|
| Initialize a new git repository? | yes or no | no |
| Install dependencies with pnpm? | **yes** or no | yes |
| Include the React Router agent skill? | **yes** or no | yes |

- It never asked about TypeScript. The template is TypeScript, so for the scaffolder TypeScript is the **only option**. Its repository of templates has a JavaScript one, which a flag can name.
- It never asked about Tailwind either, and includes it: `tailwindcss` and `@tailwindcss/vite` are in the project, wired through the plugin for Vite. This is the first scaffold to add something optional without a question.
- It never asked about rendering. The config it writes says `ssr: true`, with the comment "Server-side render by default, to enable SPA mode set this to `false`". So server render followed by client navigation is its delivered default.
- It never asked about a host. It scaffolds for a Node server, with `@react-router/node`, `@react-router/serve` and a `Dockerfile` that uses Node 24 and npm.

**What it made**

- Files of ours to read: `package.json`, `react-router.config.ts` (1 setting), `vite.config.ts` (2 plugins), `tsconfig.json` (25 lines), `app/root.tsx`, `app/routes.ts`, `app/routes/home.tsx`, `app/welcome/welcome.tsx` with two logos, `app/app.css`, a `Dockerfile`, a `README.md`, and the agent skill.
- Declared dependencies: six, `react-router`, `@react-router/node` and `@react-router/serve` at ^8.5.4, `react` and `react-dom` at ^19.3.1, and `isbot`. Eight dev dependencies: `@react-router/dev`, `vite` ^8.0.3, `typescript`, three packages of types, and the two for Tailwind.
- Routes are listed in a file, `app/routes.ts`, and not taken from the names of files in a folder.
- The agent skill is a folder, `.agents/skills/react-router`, of five markdown files and 713 lines. Its main file opens "React Router is mode-specific. Before changing an app, identify the mode", lists what to look for to tell framework mode, data mode, declarative mode and the unstable server components modes apart, and then names the documentation shipped inside the package, at `node_modules/react-router/docs/`, as the source of truth for the installed version.
- Principal modules: React Router 8.5.4, React 19.3.1, Vite 8.4.4, with Tailwind 4 through Vite's plugin.

**Install**

- The scaffolder installed with pnpm. A plain `pnpm install` afterward says "Already up to date", with no `pnpm-workspace.yaml` needed, since nothing in the tree has an install script.
- `node_modules` holds 178 package folders and takes 118 MB. The lockfile is 2,003 lines.

**Build:** `pnpm build` succeeded on the first try, in 1.2 seconds.

- The JavaScript sent to the browser totals 364 kB across four files, about 116 kB gzipped. The largest is the client entry at 223 kB, 70 kB gzipped.
- The server build is one 11 kB file, which imports its packages from `node_modules` at run time and bundles none of them.
- No warnings.

**Trouble:** none.

## TanStack Start, with React

**Command:** `pnpm create @tanstack/start@latest tanstackreact`. Its first line of output: "Warning: @tanstack/create-start is deprecated. Use `tanstack create` or `npx @tanstack/cli create` instead." The deprecated command still ran.

We ran it twice. The first time we chose no deployment adapter, then backed out before it created anything, having learned that the default is Nitro. Every other scaffold came with its framework's default way to run on a server, so this one should too.

**What it asked**

| Question | Options, with the default marked | Our answer |
|---|---|---|
| Select framework | React, Solid | React |
| Select build tool | Vite, Rsbuild | Vite |
| Select toolchain | a linter and formatter, or None | None |
| Select deployment adapter | None, Cloudflare, Netlify, Railway, Render, Vercel, **Nitro (agnostic)** | Nitro (agnostic) |
| Would you like to include demo/example pages? | **yes** or no | no |
| What add-ons would you like for your project? | a list we didn't record | none |
| Would you like to initialize a new git repository? | yes or no | no |
| Continue with these settings? | a summary of everything, then **yes** or no | yes |

- It never asked about TypeScript. The project is TypeScript, and the file recording our choices says `"typescript": true`. TypeScript is the **only option**.
- It never asked about Tailwind and includes it, as React Router's did. It also includes three devtools packages without asking, and the root component renders a devtools panel.
- It never asked about agent skills and its summary says "Agent skills: yes".
- It is the only scaffolder to ask which host, and the only one to ask which bundler.
- It is the only one to show a summary and ask for confirmation before writing anything.

**What it made**

- Files of ours to read: `package.json`, `vite.config.ts` (5 plugins), `tsconfig.json` (27 lines), `tsr.config.json`, `src/router.tsx`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/styles.css`, a generated `src/routeTree.gen.ts`, a `.cta.json` recording the scaffold's choices, a `README.md` of 5 kB, and `.vscode` and `.tanstack` folders.
- Declared dependencies: nine, with the TanStack packages and Nitro pinned to exact versions. `@tanstack/react-start` 1.170.1, `@tanstack/react-router` 1.171.0, two devtools packages, `nitro` 3.0.260610-beta, `react` and `react-dom` ^19.2.0, `tailwindcss` and `@tailwindcss/vite`. Seven dev dependencies, among them `vite` ^8.0.0, `typescript` ^6.0.2 and `@vitejs/plugin-react`.
- **Nitro is pinned to a beta.** The version is `3.0.260610-beta`, a beta of Nitro 3 from June 2026. Nitro 3's newest build is a release candidate from December. Beneath it the lockfile has h3 at `2.0.1-rc.22`, a release candidate. The scaffolder's closing notes link to `v3.nitro.build`. So the delivered default of a framework declared stable in October rests on a server engine that is not released.
- Leftovers from older tooling: a `pnpm` field in `package.json` with `onlyBuiltDependencies`, which pnpm 12 warns it no longer reads, beside a `pnpm-workspace.yaml` that says the same thing the current way; and an `.npmrc` holding a setting pnpm 12 no longer reads from that file.
- The Vite config passes Nitro an option to treat packages whose names begin `@sentry/` as external, in a project that has no Sentry.
- Routes come from the names of files in `src/routes`, and the build writes the route tree to a generated file in our source folder.
- Principal modules: TanStack Start 1.170.1 and TanStack Router 1.171.0, React 19, Vite 8.4.4 with Rolldown 1.5.0, Nitro 3 beta, h3 2 release candidate, Tailwind 4.

**Install**

- The scaffolder installed with pnpm and then ran a production build itself as part of creating the project.
- A plain `pnpm install` afterward says "Already up to date", after the warning about the `pnpm` field.
- `node_modules` holds 160 package folders and takes 165 MB. The lockfile is 2,498 lines.

**Build:** `pnpm build` succeeded, in 0.6 seconds, and printed 261 lines.

- The JavaScript sent to the browser is one file of 349 kB, 112 kB gzipped.
- The server output is 1.1 MB, the largest part a 709 kB file of TanStack Router.
- **20 warnings of one kind,** each a boxed message several lines long: the bundler says a `"use client"` directive at the top of a file inside `@tanstack/react-router` "may not be preserved when bundling". The directive is the marker React's server components use, placed in the router's own published files, and the bundler under Nitro doesn't know what to do with it.
- One more warning, about a setting named `output.codeSplitting.groups[0].name`, which we didn't set.

**Trouble:** yes, of two kinds, neither of which stopped the build.

- The scaffolder ended with "Errors were encountered during the creation of your app: Command `pnpm dlx @tanstack/intent install` did not run successfully. Please run this manually in your project." That command sets up the agent guidance. Its closing notes say "Your agent config (AGENTS.md / CLAUDE.md) was wired up by TanStack Intent", and neither file exists in the project.
- The build is noisy from the day the project is born: 21 warnings on a Hello World, all from inside the framework's own packages and its server engine.

## Astro

**Command:** `pnpm create astro@latest astro`, which ran `create-astro` 5.3.3 for Astro 7.5.2.

**What it asked**

| Question | Options, with the default marked | Our answer |
|---|---|---|
| How would you like to start your new project? | **A basic, helpful starter project (recommended)**; use blog template; use docs (Starlight) template; use minimal (empty) template | basic |
| Install dependencies? | **yes** or no | yes |
| Initialize a new git repository? | yes or no | no |

- It never asked about TypeScript. The project has a `tsconfig.json` that extends Astro's strict settings, and the config file opens with `// @ts-check`. TypeScript is the **only option**, though the one file of ours that holds settings is `.mjs`.
- It never asked about rendering, a host, or an interface library. Its closing notes say to "add frameworks like react or tailwind using `astro add`".
- Two of its four templates are a blog and a documentation site.
- It writes an `AGENTS.md` without asking.

**What it made**

- Files of ours to read: `package.json`, `astro.config.mjs` (an empty configuration), `tsconfig.json` (3 settings), `src/pages/index.astro`, `src/layouts/Layout.astro`, `src/components/Welcome.astro`, two images, `AGENTS.md`, a `.gitignore`, a `README.md` and a `.vscode` folder.
- Declared dependencies: one, `astro` ^7.5.2. `package.json` also declares the Node it needs, 22.23.4 or later.
- `AGENTS.md` is short, 23 lines. It says to start the dev server in a background mode, names the commands that manage that server, and links to six guides in Astro's documentation to consult before working on routing, components, other libraries' components, content, styles and languages. It carries no warning about outdated knowledge.
- Principal modules: Astro 7.5.2 and Vite. No interface library is installed until we add one.

**Install**

- The scaffolder installed with pnpm. A plain `pnpm install` afterward says "Already up to date", with no `pnpm-workspace.yaml`.
- `node_modules` holds 191 package folders and takes 161 MB. The lockfile is 2,597 lines.

**Build:** `pnpm build` succeeded on the first try. Astro reports 354 ms for the build itself, and the command took 2 seconds in all.

- It reports `output: "static"` and builds one page to a file, `dist/index.html`.
- **It sends no JavaScript to the browser at all.** The whole output is 24 kB: one HTML file, two icons and two images.
- No warnings.

**Trouble:** none.

**What this scaffold is.** The other scaffolds each produce a server that renders a page and a script that takes the page over in the browser. This one produces a file. That is Astro doing what it says it is for, and it is the plainest picture of the difference the shopping document's section on where rendering happens describes. To get a server render on request, a host adapter and a setting are needed, and to get anything that responds in the browser, an interface library is added and a component is marked as an island.

## Solid 2

**Command:** `pnpm create solid@latest solid`, which ran `create-solid` 0.13.0, a scaffolder still before 1.0.

**What it asked**

| Question | Options, with the default marked | Our answer |
|---|---|---|
| What type of project would you like to create? | **Solid 2.0**; SolidStart (Solid 1.x); SolidJS + Vite (Solid 1.x); Library | Solid 2.0 |
| Use TypeScript? | yes or no | no |
| Which template would you like to use? | **basic**, bare, fullstack, fullstack-tanstack, with-bootstrap, with-reactivescript, with-sass, with-tailwindcss, with-tanstack-router, with-tsrx, with-unocss, with-vitest-browser-mode | fullstack |
| Add `@solidjs/start` devtools, the development toolbar? | yes or no | no |

- TypeScript is a question, and plain JavaScript is a first-class answer. The project we got is `.js` and `.jsx` throughout.
- The default template, basic, renders in the browser only. We chose fullstack, the template with a server render, so this is the one scaffold where we chose away from the default to get the kind of site we're building.
- Two of the four project types are the previous generation, labeled Solid 1.x.
- A `fullstack-tanstack` template pairs Solid 2 with TanStack's router and server pieces, from Solid's own scaffolder.
- It never asked about a host or about git, and it did not install dependencies.

**What it made**

- This template is a small application, not a Hello World: routes for a list of users and one user, an API route, a 404 page, a counter component, a session module, a stand-in database, middleware, and tests for the counter and the sessions. So its numbers below aren't like for like with the others.
- Files of ours to read: `package.json`, `vite.config.js` (79 lines, heavily commented, holding the build settings and the test settings), `jsconfig.json`, `oxlint.config.js`, `env.js`, `.env.example`, two small Vitest files, `AGENTS.md` (107 lines), a `README.md` of 236 lines, and 19 files under `src`.
- Declared dependencies: six, `solid-js`, `@solidjs/web`, `@solidjs/router` and `@solidjs/meta` at ^2.0.0, `@remix-run/cookie` and `valibot`. Twelve dev dependencies, among them `@solidjs/vite-plugin` ^3.0.0, `vite` ^8.3.8, `vitest`, `oxlint`, `eslint-plugin-solid`, `filesystem-routing`, `jsdom`, and `typescript` ^7.0.2 even though we declined TypeScript.
- It sets up the same linter and test runner factor2 uses, oxlint and Vitest.
- A `pnpm-workspace.yaml` that exempts Solid's packages from pnpm's one-day wait on new versions. Its comment calls this "a temporary measure for the Solid 2.0 prerelease cycle" that "should be removed once Solid 2.0 is stable". Solid 2.0 has been stable for a month, and the measure is still there.
- `AGENTS.md` opens "Solid is not React, and 2.0 is not 1.x. Pattern-matching from either is the dominant bug source." It gives three rules with a wrong and a right example each, a table of some two dozen corrections from 1.x to 2.0 headed "Nothing in the left column exists in 2.0", a table of the primitives to reach for, and pointers to skills shipped inside the packages and to a diagnostics endpoint the dev server exposes for agents.
- Principal modules: Solid 2 with its own router, Vite 8.3.8 with Rolldown, and its own Vite plugin doing the job a server engine does elsewhere. There is no Nitro.

**Install**

- The scaffolder did not install. A plain `pnpm install` succeeded in one second, and ended by listing three packages "awaiting approval" for the agent skills they ship: `solid-js`, `@solidjs/web` and `@solidjs/diagnostics`. pnpm 12 asks before a package's skills are used, as it asks before an install script runs.
- `node_modules` holds 161 package folders and takes 157 MB. The lockfile is 2,403 lines.

**Build:** `pnpm build` succeeded on the first try, in about 1.5 seconds.

- The JavaScript sent to the browser totals 180 kB across its files, about 69 kB gzipped, for the whole small application. The largest file, Solid's own runtime for the page, is 76 kB, 30 kB gzipped.
- The server output is 168 kB: a 120 kB handler and a 9 kB Node server.
- No warnings.

**Trouble:** none.

## TanStack Start, with Solid

**Command:** `pnpm create @tanstack/start@latest tanstacksolid`, the same scaffolder as the React one, giving the same answers with one change, so that the two differ only in the interface library.

**What it asked**

| Question | Options, with the default marked | Our answer |
|---|---|---|
| Select framework | React, Solid | Solid |
| Select build tool | Vite, Rsbuild | Vite |
| Select toolchain | None, Biome, ESLint | None |
| Select deployment adapter | None, Cloudflare, Netlify, Vercel, Railway, Render, **Nitro (agnostic)** | Nitro (agnostic) |
| Would you like to include demo/example pages? | **yes** or no | no |
| What add-ons would you like for your project? | Sentry, Better Auth, Convex, Form, Solid UI, TanStack Query, and perhaps others | none |
| Would you like to initialize a new git repository? | yes or no | no |

- The add-ons explain a stray line in the React scaffold's Vite config, which tells Nitro to leave `@sentry/` packages alone: it is there for the Sentry add-on, in every project, chosen or not. This scaffold's config doesn't have it.
- Two of the add-ons are outside companies' hosted services, Convex and Sentry, and Better Auth is the sign-in library whose team Vercel acquired.
- TanStack Query, the data library the framework's documentation recommends, is an add-on and not part of the base.

**What it made**

- The same shape of project as the React one: `vite.config.ts` with 5 plugins, `src/router.tsx`, two route files, a stylesheet and a generated route tree.
- Declared dependencies: seven, with `@tanstack/solid-start` 1.170.1, `@tanstack/solid-router` 1.170.44 and one devtools package pinned exactly, `nitro` at the same June beta, `solid-js` ^1.9.12, and Tailwind's two packages. Four dev dependencies: `vite`, `typescript` ^6.0.2, `vite-plugin-solid` and a devtools plugin.
- **It installs Solid 1.** `solid-js` ^1.9.12 is the previous generation, a month after Solid 2.0 became stable. TanStack's Solid package has a 2.0 line on npm that is still at a release candidate, which we take to be its support for Solid 2. If so, there is no way today to have TanStack Start's stable line and current Solid together.
- The same leftover `pnpm` field in `package.json` that pnpm 12 warns about.
- No agent guidance files, as in the React scaffold.

**Install:** `node_modules` holds 165 package folders and takes 155 MB. The lockfile is 2,468 lines.

**Build:** `pnpm build` succeeded, in 0.8 seconds, and printed 55 lines.

- The JavaScript sent to the browser is one file of 148 kB, 52 kB gzipped, less than half of the React scaffold's 349 kB and 112 kB from the same framework and the same starter page.
- **One warning, where the React scaffold had 21.** The twenty about a `"use client"` directive are gone, so they belong to TanStack's React router and not to Nitro or to TanStack Start itself. The one that remains, about `output.codeSplitting.groups[0].name`, appears in both, so it comes from the Nitro side.

**Trouble:** less than its React twin. The build is quiet.

## Do the TypeScript-only scaffolds build as JavaScript?

Four scaffolders gave no choice of language: Nuxt, React Router, TanStack Start and Astro. A scaffolder giving no choice is not the same as a framework needing TypeScript, so we tested it. For each we made a copy under `../factor2scratch/_js`, removed the TypeScript, and built once. Where files held type annotations, a short script, `_js/strip.mjs`, used the project's own TypeScript compiler only to erase them.

| Scaffold | What we changed | Result |
|---|---|---|
| Nuxt | renamed `nuxt.config.ts` to `.js`, deleted `tsconfig.json` | builds, same output to the byte count |
| Astro | deleted `tsconfig.json` and the `@ts-check` line | builds, same output |
| React Router | converted 6 files to `.jsx` and `.js`, deleted `tsconfig.json`, and changed one file name inside the route list | builds, same output |
| TanStack Start, React | converted 4 files, deleted `tsconfig.json` and the generated route tree | builds, and writes the route tree back as `src/routeTree.gen.ts`, a TypeScript file, into a project that has no other |

- All four take plain JavaScript. None needs TypeScript to build.
- In React Router the route list names its files as strings, so a renamed file has to be renamed there too. Our first build failed on that, which was our own conversion and not the framework.
- TanStack Start is the one that keeps a TypeScript file in our source folder whatever we do. It builds and runs, and the file is generated, so nobody edits it.
- This tests only that each builds. It doesn't test what is lost without types, like TanStack Start's typed routes or React Router's generated types for each route.

## The scratch sem

`../factor2scratch/sem.js` is a report tool written for this pass, modeled on factor2's `sem.js`. It imports nothing but what Node has built in, so the scratch folder needs no install of its own. `node sem.js` there writes a `sem.yaml` into each scaffold and a comparison table, `sem.md`, beside them. It reads `node_modules` as pnpm lays it out, and looks at three rings of modules.

- **Declared:** what the scaffold's own `package.json` names. For each, the installed version with its date and age, the newest version, weekly downloads, license, and flags for a prerelease, a version before 1.0, an exact pin, a version over a year old, a newer major, or a deprecation.
- **One step below:** what the declared modules themselves depend on, with the same facts, and which declared module brought each.
- **The whole tree:** every package installed. Here it counts: how many, how large, how each offers its code, and how many are deprecated.

It also lists each scaffold's principal modules by kind, from a list of names in the script, wherever in the tree they sit. npm limits how fast it answers questions about downloads, so the first run took about a quarter of an hour, and the answers are kept in `.semcache` so a second run takes a second.

A caution on one of its measures. It calls a package CommonJS only when the package offers no ES module build. That is a fair reading of how current a tree is, except for Next.js, which carries most of what it depends on compiled inside its own package, so its 23 packages say little about what is really in there.

## Side by side

All of this was read on December 16 and 17, 2026.

| | Nuxt | SvelteKit | Next.js | React Router | TanStack Start, React | TanStack Start, Solid | Astro | Solid 2 |
|---|---|---|---|---|---|---|---|---|
| Packages installed | 460 | 47 | 23 | 176 | 158 | 163 | 189 | 159 |
| Size installed | 167 MB | 43 MB | 329 MB | 107 MB | 147 MB | 136 MB | 141 MB | 150 MB |
| Declared modules | 3 | 5 | 3 | 14 | 16 | 11 | 1 | 18 |
| Packages with no ES module build | 32% | 19% | see the caution above | 51% | 37% | 37% | 17% | 36% |
| Deprecated packages | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| Principal modules not yet released | none | none | none | none | Nitro 3 beta, h3 2 release candidate, and two alphas under them | the same | none | two small ones before 1.0 |
| Build time | 2.2 s | under 1 s | 1.6 s | 1.2 s | 0.6 s | 0.8 s | 0.4 s | 1.5 s |
| JavaScript sent to the browser, gzipped | 68 kB | about 35 kB | about 183 kB | about 116 kB | 112 kB | 52 kB | none | about 69 kB, for a small application |
| Build warnings | 2 | 0 | 0 | 0 | 21 | 1 | 0 | 0 |
| Questions the scaffolder asked | 4 | 4 | 10 | 3 | 8 | 7 | 3 | 4 |
| Plain JavaScript offered at the door | no | yes | yes | no | no | no | no | yes |
| Builds as plain JavaScript | yes | yes | yes | yes | yes | not tested | yes | yes |
| Added without asking | nothing | nothing | a git repository | Tailwind, a Dockerfile | Tailwind, devtools, agent skills | Tailwind, devtools | an agent file | a linter, tests, an agent file |
| Guidance for agents | none | none | a file, offered | a skill, offered | promised, and its setup failed | promised, and none arrived | a file, unasked | a file, unasked |
| Knows pnpm's install-script rule | no | yes | yes | nothing to approve | yes, and also the old way | the same | nothing to approve | nothing to approve |
| Trouble | none | none | none | none | a failed setup step and a noisy build | a failed setup step | none | none |

**Principal modules, by kind**

| | Front end | Pipeline | Runtime | Host adapter |
|---|---|---|---|---|
| Nuxt | Vue 3.5.47, Vue Router 5.7.1 | Vite 8.4.4 with Rolldown, and Rollup 4 and esbuild as well | Nitro 2.14.0, h3 1.15.11 | a preset inside Nitro |
| SvelteKit | Svelte 5.61.1, with its own router | Vite 8.4.4 with Rolldown | its own | `adapter-auto` 8.0.1 |
| Next.js | React 19.3.1, with its own router | Turbopack, through its own compiler binary | its own | none of its own for Workers |
| React Router | React 19.3.1, React Router 8.5.4, Tailwind 4.3.5 | Vite 8.4.4 with Rolldown, Babel 7 | Express 5, through its own serve package | a Node server by default |
| TanStack Start, React | React 19.3.1, TanStack Router 1.171.0, Tailwind 4.3.5 | Vite 8.4.4 with Rolldown | Nitro 3.0.260610-beta, h3 2.0.1-rc.22 | chosen at the scaffolder |
| TanStack Start, Solid | Solid 1.9.21, TanStack Router 1.170.44, Tailwind 4.3.5 | Vite 8.4.4 with Rolldown, Babel 7 | the same | chosen at the scaffolder |
| Astro | none until one is added | Vite 8.4.4 with Rolldown | its own | none until one is added |
| Solid 2 | Solid 2.0.0, Solid Router 2.0.0 | Vite 8.3.8 with Rolldown, through Solid's own plugin | Solid's own plugin | a Node server by default |

**What stands out**

- **Seven of the eight build on Vite 8.** Next.js is the one that doesn't. So the pipeline is nearly the same whichever of the others we choose, and since June 2026 its makers work at Cloudflare.
- **SvelteKit is the smallest by a wide margin,** under a third the packages of the next smallest real tree and under half its size, with the smallest client that still does universal rendering, no warnings, and plain JavaScript as an answer at the door.
- **Nuxt is the largest tree, at 460 packages,** two and a half times the next. It carries two bundlers' worth of pipeline, Rolldown and Rollup with esbuild beside them, and in several places two versions of the same module. Its versions are current: the holds that cold3's notes recorded on Vite and Vue Router have lifted.
- **TanStack Start's delivered default rests on an unreleased server engine.** Nitro is pinned to a beta from June, with a release candidate and two alphas beneath it, one of those alphas over a year old. That is the same Nitro 3 that Nuxt 5 is waiting for. The Cloudflare route doesn't use Nitro, and we haven't scaffolded it.
- **TanStack Start is also the only one with trouble at the door:** a deprecated command, a setup step that failed, files its closing notes say it wrote and didn't, and, with React, twenty warnings from inside its own router.
- **The React scaffolds send the most script.** For one starter page, about 112 to 183 kB gzipped, against 35 to 69 kB for Svelte, Vue and Solid. TanStack Start is the controlled case: the same framework and page send 112 kB with React and 52 kB with Solid 1.
- **Next.js is the only one where universal rendering as we mean it isn't offered at the door,** and its default setting, Cache Components, is one its Workers path doesn't yet support.
- **Solid 2 is quiet, current and small on the wire, and a month old.** Its scaffold still carries a setting its own comment says to remove once 2.0 is stable.
- **Guidance for agents arrives with six of the eight,** and the two without it, Nuxt and SvelteKit, are the two whose scaffolds were plainest.

## Built for Cloudflare Workers

The scratch folder became a git repository at this point, with the scaffolds as delivered in its first commit, so the diff of the second commit is exactly what each framework needed to target this host.

Each scaffold was changed by its framework's own documented path. Then, for every one, the same two steps: `wrangler deploy --dry-run`, which packs the worker as a deploy would and reports its size without deploying, and a run in workerd on this machine with one fetch of the home page. `measure.sh` in the scratch folder does both. Nothing was deployed, and no account was touched.

| | Worker, packed | Gzipped | Runs in workerd | Page came back rendered | Files changed or added, lockfile aside |
|---|---|---|---|---|---|
| SvelteKit | 288 KiB | 70 KiB | yes | yes | 3 |
| Astro | 472 KiB | 118 KiB | yes | yes | 3 |
| Nuxt | 525 KiB | 142 KiB | yes | yes | 2 |
| TanStack Start, Solid | 581 KiB | 140 KiB | yes | yes | 4 |
| Solid 2 | 662 KiB, for its small application | 178 KiB | yes, once given a session secret | yes | 4 |
| React Router | 767 KiB | 163 KiB | yes | yes | 5, and 2 deleted |
| TanStack Start, React | 961 KiB | 212 KiB | yes | yes | 4 |
| Next.js, through OpenNext | 4,224 KiB | 890 KiB | only with its caching defaults turned off | yes, then | 6 |

Workers now limit a worker to 64 MiB uncompressed on every plan, with no limit on the compressed size, so none of these is near a limit. A worker's top-level code also has to finish starting within one second.

**Cloudflare's tooling is changing under all of this.** This shaped every conversion, and none of the frameworks' pages had caught up with it.

- Wrangler now opens every command with a banner: "USE `cf`, THE CLOUDFLARE CLI". `cf` is a new command line tool with its own config file, `cloudflare.config.ts`, and its own output folder, `.cloudflare/output`.
- Version 2 of Cloudflare's plugin for Vite, the current one, no longer reads `wrangler.jsonc`, and wrangler can't deploy what it builds.
- The SvelteKit and Astro adapters have already moved to the new side. The React Router, TanStack Start and Solid documentation still show the old side, with an install command that, followed today, brings version 2 and a config file it ignores. Cloudflare's own scaffolder pins version 1 of the plugin for that reason, and so did we.
- So the scaffolds split: Nuxt, Next.js, React Router, both TanStack Start scaffolds and Solid 2 use wrangler and `wrangler.jsonc`, and SvelteKit and Astro use the new output. To measure those two with the same yardstick, each has a `measure.jsonc` that points wrangler at the adapter's output.
- Wrangler's banner says installing or running `cf` "requires explicit user approval", so we have not used it.

**Each one**

- **Nuxt.** One line in `nuxt.config.ts`, `nitro: { preset: 'cloudflare_module' }`, and a five-line `wrangler.jsonc`. The preset belongs to Nitro's own team. The first build warned that Node compatibility wasn't enabled, and the flag in `wrangler.jsonc` answered it. The same Vite warning as before, twice.
- **SvelteKit.** Swap one package for another, `@sveltejs/adapter-cloudflare` 10.0.1 for `adapter-auto`, and change one import. No config file is needed at all. pnpm 12 first refused the install over workerd's install script, which a line in `pnpm-workspace.yaml` settled. A `wrangler.jsonc` we wrote at the root, out of habit, stopped the build with an error naming the new config file, and removing it fixed that. The adapter is the Svelte team's.
- **Astro.** Add `@astrojs/cloudflare` 15.0.0 and two lines to `astro.config.mjs`, the adapter and `output: 'server'`. The adapter announced as it built that it was enabling sessions with a KV binding and image processing with an Images binding. Both are services of the host that a deploy would create on the account, switched on by default, and both can be switched off.
- **React Router.** The most steps. Remove its two Node server packages, add Cloudflare's plugin and wrangler, rewrite `vite.config.ts`, add a twelve-line worker entry at `workers/app.ts` and a `wrangler.jsonc`, and delete the `Dockerfile`. React Router's own template for Cloudflare is gone from its repository, and its documentation says Cloudflare maintains one. Built and ran first try.
- **TanStack Start, with React.** Remove Nitro, add Cloudflare's plugin and wrangler, change two lines of `vite.config.ts`, add a `wrangler.jsonc`. **All 21 build warnings are gone,** and so are the beta, the release candidate and the alphas, since they all came with Nitro. On the path we would actually take, this scaffold is quiet.
- **TanStack Start, with Solid.** The same change. The first attempt to remove Nitro failed with a pnpm message that the lockfile held entries its policies reject, and a second attempt went through.
- **Solid 2.** Add Cloudflare's plugin and wrangler, one line in `vite.config.js`, and a `wrangler.jsonc` whose entry is `virtual:solid-ssr-handler`, as Solid's documentation gives it. Cloudflare's own page for Solid still describes the older SolidStart. The worker built, and then refused to start in workerd, with a clear message: the demo application validates its environment at boot and wanted a `SESSION_SECRET`. A local variables file with a placeholder value let it run.
- **Next.js, through OpenNext.** Add `@opennextjs/cloudflare` 1.21.1 and wrangler, an `open-next.config.ts`, which has to be TypeScript even in a JavaScript project, a `wrangler.jsonc` with a binding by which the worker calls itself, a headers file and a local variables file. The build warned "Cache Components are not fully supported on Cloudflare yet". The worker packed to 4.2 MB, five to fifteen times the others. **Served in workerd, the home page returned a 500:** the runtime reported that the worker's code "had hung and would never generate a response". Giving OpenNext a read-only cache for prerendered pages didn't change that. Turning off Cache Components did, and Partial Prefetching had to go with it, since it requires the other. With both off, the page renders, and the log shows the read-only cache refusing writes. So Next.js as its scaffolder delivers it does not run on Workers by this route, and the setting that stops it is one its scaffolder turns on by default.

**What this adds to the picture**

- **Every candidate reaches Workers,** and seven of the eight did it without a fight.
- **The worker sizes order the candidates much as the client sizes did,** with SvelteKit smallest and the React frameworks largest, and Next.js far out on its own.
- **TanStack Start looks better here than in its default scaffold.** Its trouble was Nitro's, and its Cloudflare route doesn't use Nitro.
- **Next.js looks worse.** Its default configuration doesn't run.
- **The host is the least settled part of the stack right now.** A framework's adapter being on one side or the other of Cloudflare's change decided what each conversion looked like, and the documentation for five of the eight describes steps that no longer work as written.
- **Installed size grew a great deal for all of them,** by 300 to 500 MB, since each now carries wrangler and workerd for local runs. That is the host's tooling and not the framework's.

## SvelteKit and the new Cloudflare tool

SvelteKit's adapter writes Cloudflare's new output format, wrangler says it can't deploy what the new plugin builds, and `cf` 1.1.0 refuses to set up a SvelteKit project. So we tested whether `cf` would take SvelteKit's output once it was already built. `cf` was installed globally for this, with telemetry turned off and no login.

- `cf workers check --prebuilt`, run in the scaffold after `pnpm build`, read the adapter's output and reported the worker at 413,702 bytes, 103,305 gzipped, starting in about 26 ms on this machine. It writes one profile file into the project, which we deleted.
- `cf deploy --prebuilt --dry-run` read 19 asset files, reported "Total Upload: 404.01 KiB / gzip: 100.95 KiB", listed the one binding, for assets, and exited at the dry run, changing nothing.

So the route for SvelteKit today is to build with its own command and deploy the result with `cf deploy --prebuilt`. No real deploy has been made.

`cf` and wrangler measure differently. `cf` reports the adapter's files as they stand, about 404 KiB here. Wrangler's dry run bundles them again and drops what isn't used, and reports 288 KiB for the same worker. The comparison tables use wrangler's figure for every candidate, so that all are measured one way.
