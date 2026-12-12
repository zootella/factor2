# portable

This is the briefing on portability: JavaScript we write once that has to load and run in every place factor2 runs, at whichever company runs it. A session reads it before it brings in a new module, before it decides whether some code belongs in icarus or in persephone, and before it changes how anything gets imported. It tells how JavaScript came to promise this and break the promise, what the fight has cost us, the patterns in our code that answer it, and the early warning system, a tool we reach for when the work touches these concerns, which tells us before a deploy that something which works here won't work there.

The page runs from background to practice. The history, the vendors and the war stories say why this is hard and what it has cost. The targets through the patterns say how it fails and how our code is laid out against that. The last parts are the ones to act on: *Choosing a module* and *What to watch for* before writing code, and *The early warning system* to check the code once it's written.

## How we got here

Fifteen years of JavaScript grew the concerns on this page, and they make more sense in order. The years here are approximate.

JavaScript began as the language of the browser and ran nowhere else. Around 2009 Ryan Dahl built Node, which ran the same language on a server, and full stack JavaScript began: one language on both sides of the wire, and the hope of one body of code.

The two sides grew apart, because they were different places with different jobs. A server read the disk, held connections open for hours and loaded a deep tree of modules with `require`. A page had the DOM, a person waiting, and every byte to download. Each side grew its own modules, tools and habits, and Node's module system, CommonJS, had no counterpart in a browser at all.

A generation of tools worked to close that gap. Browserify, and then webpack, bundled Node's kind of module for a page and supplied stand-ins for Node's own modules, which bent the browser toward Node. Babel compiled new syntax down to what an old browser could read. In those years the word *isomorphic* took hold. It first named one technique, rendering an application's pages on the server and letting the same code take over in the browser, and it drifted to mean any module that ran in both places. Around 2015 the language got a module system of its own, ES modules. Node kept CommonJS for years after, so a package shipped several builds behind one name and left the choice among them to a bundler.

Then a third place arrived. Cloudflare Workers, and the edge functions that followed, run JavaScript in V8 isolates: the browser's engine with no page, doing a server's job with no Node. An isolate starts in milliseconds, and pays for that with limits. It loads no native binary, compiles no code or WebAssembly while running, and ends when it has sent its response. A package's browser build reached for the DOM and its Node build reached for the disk, and on a worker both were wrong. Here isomorphic became a promise a module could break, since it had only ever promised the two places that existed when it was made.

Since then the runtimes have converged from both directions. Node adopted the web's own APIs, like `fetch`, Web Crypto and streams, so code written against those runs in every place unchanged. That is solid ground, and ergo and the base of icarus stand on it. From the other side, a worker began to supply Node's own modules under a compatibility flag, and supplies more of them each year. That one is fool's gold when taken for the answer. It lets more code load on a worker, it changes nothing about what a worker can't do, and it makes it harder to see what will run where.

So the language is no longer the problem, and neither are the standard APIs. What's left is what each runtime is able to do, how long it lives, and whether the files we ship are the ones that load there.

## The word

*Portable* code is one piece of JavaScript that runs unchanged on every target we name. Older writing here and in cold3 says *isomorphic* for the same thing. We say portable because it makes a claim we can test: it names its targets, and the code runs on each one or it doesn't.

## Free of any one vendor

Portable has a second meaning here, and it is the reason for the first. Code that runs on every runtime can move between the companies that sell runtimes. The promise of full stack JavaScript is that we write a site in JavaScript and then choose where it runs, and choose again later, without rewriting it for one host and then for the next. A provider can raise its prices, change its terms, stop developing, or close an account without warning or recourse. Code that runs only there has no answer to any of those.

So we own our implementation. We do the work of writing it, it runs wherever JavaScript runs, and it depends on no business relationship. We turn down a hosted service that would hold something we can't afford to lose. Signing in is the clearest case: if a provider holds our users' identities and then fails, or prices us out, or drops us, our users can't sign in, and nothing we can do brings them back.

Choosing a host carefully isn't enough to get this, because vendors write much of the open source we'd reach for, and a vendor tests its modules on its own platform. Vercel is the one we keep meeting. We have never been its customer and never evaluated it, and its code renders our sharing cards, works out which files we send to Lambda, and since July 2026 stands behind the library that runs our OAuth. Each of those is open source and free. Each was written for Vercel's runtime first, and Vercel has no reason to keep it working on Cloudflare's. So a dependency can tie us to a vendor we never chose. Of every module we ask whether it is JavaScript, or code for one company's platform.

Sometimes we accept code for one vendor, on purpose. Amazon's services are made to be called from inside Amazon, through its own modules and its own way of signing a request, and we don't fight that from a worker. Code that sends an email or stores a file runs in a Lambda function of ours, and a worker calls that function. That code belongs to Amazon's platform, so we keep it as small and plain as we can, in persephone and the handlers, while icarus, which is free to grow, keeps the promise.

## War stories

These are the fights we have had, in cold3, between 2024 and 2026. Each began as an ordinary task.

**Sending a text, autumn 2024.** We brought in the npm modules of Twilio and SendGrid, to send texts and email from a worker. They built, and ran under the local dev server. A commit on October 21, 2024 reads "twilio and sendgrid work on cloudflare local but not deployed". They were written for a Node server, and we fought them until October 24 and stopped. A provider's plain HTTP interface looked like a way around its module, and wasn't: what a provider shows on its landing page is often a demonstration, and doesn't cover what production needs. The modules went to a Lambda function, where they worked by November 2, and that is why factor2 has a Lambda side at all. In December 2026 the same modules load on a worker and construct a client. We haven't tried sending with them there, and they stay on Lambda.

**Signing in with another site, 2025 to 2026.** We wanted a person to prove, once, that they control an account somewhere else. We turned down the hosted identity services first, for the reason above. The most used npm module, Passport, is middleware for Express, a web server that doesn't exist on a worker. Auth.js had modules for each provider, and was tied to Next; its adapter for Nuxt was a pull request nobody merged; and our first try at its core, alone, failed. So in June 2025 we built a whole second site, in SvelteKit, on a subdomain of its own, only to host that one library, and carried sealed messages between the two sites. In September 2026 we went back and got the core running inside Nuxt in about a dozen lines, with no adapter, and the second site went away. This one isn't over. In September 2025 the Auth.js project passed to the team behind another library, Better Auth, which keeps it patched and points new projects elsewhere, and in July 2026 that team joined Vercel. The providers we sign in with keep changing how they work, and the module that keeps up with them is no longer being built forward.

**A card for a shared link, 2025 to now.** A link pasted into a chat shows a small picture, and we render ours on a worker. The renderer, satori, is Vercel's. In February 2026 we moved to a new version of Nuxt, and every card failed, in production only, with "Wasm code generation disallowed by embedder": the renderer compiled WebAssembly as it ran, which Vercel's runtime allows and a worker forbids. The fix existed only in a beta of the module around it, which needed a new major version of Tailwind, so one upgrade became three. We pinned satori below the version where Vercel made that change, and a routine upgrade in June 2026 broke the cards again. Around it we built a cache through Cloudflare's network that has a worker call itself, and a signing secret set at build time. It works today, and we're not satisfied with it.

**Packing a Lambda function, 2024 to 2025.** A Lambda function needs its files assembled. We tried webpack in July 2024, replaced it with Rollup the same month, went back to webpack in October for what the commit calls "another abandoned tangle", and then used no bundler at all and shipped every file. Under all of it ran the split between CommonJS and ES modules, with older modules that load only one way. In December 2025 we settled on a tool that traces which files a function reaches and keeps those. It is Vercel's.

**One renamed export, August 12, 2026.** A function moved out of icarus. A file on the Lambda side still imported it by name. Every test passed, the deploy went out, and the first request killed the function before a line of ours ran.

The thread through all of them is that we were trying to do the right thing. We chose open modules, wrote plain JavaScript, and kept away from every trap we could see, and we still spent weeks at a time finding out that something written in JavaScript wouldn't run where we needed it, or ran only on a platform we hadn't chosen. Write it in JavaScript and host it anywhere sounds simple and ought to be true. From 2024 to 2026 it was untrue again and again, in ways that mattered. Making it as true as we reasonably can takes real effort and constant vigilance: reading what a module is before it comes in, writing our own code carefully, and being ready, always, for something that won't work somewhere. The rest of this page is how we do that.

## The targets

A target is a runtime, together with what that runtime is able to do and how long it lives.

- **A browser page.** It has the web's APIs and the DOM, lives as long as the tab, and holds no secrets.
- **Node.** Our scripts and tests run in it on a workstation, and so does a Lambda function at Amazon. It has the web's APIs and Node's own modules, can load a native binary, and reads the disk. On Lambda it freezes the moment the handler returns.
- **A Cloudflare worker.** It runs workerd, which is V8 without Node. It has the web's APIs and a growing share of Node's modules, and no DOM. It can't load a native binary, and it refuses to compile code or WebAssembly while running. It ends when it has sent the response.
- **The server render of a page.** This is a worker again, reached through the framework's build, so page code runs there first, with no `window` and no `document`.

Other runtimes exist beside these, like Deno, Bun, and the edge functions several hosts sell. We don't deploy to them or test on them. We keep them in mind, so the way we think about a target, and the way a check is built, would take one more without a redesign.

## What ports and what doesn't

Portability holds or fails at different levels, and each behaves its own way.

- **The language and the web's standard globals.** Code that uses only modern JavaScript and globals like `crypto.subtle`, `fetch`, `TextEncoder` and typed arrays runs on every target. Every runtime adopted these, Node included. ergo keeps to them, and so does the base of icarus.
- **npm modules.** A module written for the browser first usually runs everywhere. A module written for a Node server, expecting `require`, the disk, long-lived connections and a deep tree of similar modules, often fails on a worker, whatever its README says. The SDKs of older service providers are examples, and this level moves: ones that failed on a worker in 2024 load there now.
- **Capability and lifetime.** No API closes these gaps. A native binary runs only where the operating system and the chip match the one it was built for. A worker forbids compiling WebAssembly at runtime. A runtime that ends with the response can't finish work started and left behind.

## Why it works here and fails there

A development server is usually Node standing in for the real runtime. The framework's dev server renders pages in Node, and the tool that runs Lambda functions locally runs them in the workstation's own Node, on the workstation's chip, with every package in the monorepo within reach. So code can pass every local run and every unit test, and still fail to load at the provider. Unit tests check that our logic is right. They don't check that a deployed bundle loads, since they never see the bundle or the runtime. The differences between runtimes show up in getting code loaded, and once a test can start, it computes the same answer everywhere.

The test runner hides one failure outright. Vitest loads our files its own way, and under it a name imported that its source doesn't export is simply undefined, where Node refuses to load the file at all. So the unit tests stay green on a stale import, the failure that has killed a Lambda function of ours.

The real runtimes do run on a workstation. workerd is open source and is the same program Cloudflare runs. Amazon publishes the image its Node functions run in. The early warning system below is built on those.

## How it fails

The stories above, and smaller ones beside them, sort into kinds. Each takes down a deploy that worked locally.

- **A stale import kills a function before its first line.** ES modules resolve every named import when the module graph links, before any code runs. A Lambda function ships icarus unbundled, so a handler that imports a name icarus no longer exports fails on the first request after the deploy. A bundler catches this for a worker, since the build stops on a missing export.
- **A module needs something the runtime doesn't have, at load.** A module that reaches for a canvas or for `window` while it loads fails on a worker, even when nothing calls it. `qrcode` is an example.
- **A module passes in Node and fails on a worker.** The local dev server is Node, so it says nothing about this, as with the modules for sending a text.
- **The runtime forbids what the module does.** The card renderer compiled WebAssembly as it ran, and a deployed worker refused. The local dev server, being Node, compiled it without complaint.
- **A native binary is the wrong one.** An image library carries a binary for one operating system and chip. That isn't JavaScript, and it's portable in its own way, since it runs on any server with the right binary. The trap is in the packing: the one a workstation installs isn't the one Lambda needs, and a change of Node version can ask for a different one again.
- **A bundle carries what it shouldn't.** A test database's files reached the client's download, and whole libraries a function never calls reached its archive.
- **Engines differ in small ways.** One browser's engine wrote an error out as text differently from the others, and an assertion failed only there.
- **Work is left behind.** A promise that nothing awaits may never finish once the response has gone, and nothing reports the loss.

## The patterns in our code

- **Stand on the common base.** Reach for the language and the web's standard globals first. A function written that way needs no defense anywhere.
- **Placement.** Code that can only run on one target lives in a file that only that target imports. persephone is this pattern: it holds the modules that need Node and Lambda, only Lambda's handlers import it, and nothing in it needs a guard. icarus can't import persephone, and persephone imports icarus freely.
- **Guards.** icarus is imported everywhere, so a heavy or particular module inside it gets defended where it's imported. The top of `icarus/level1.js` keeps these together, in groups: modules small and portable enough to import statically; modules imported dynamically, so they load only when called and the bundler can leave them out of a bundle that never calls them; and modules imported dynamically and hidden from the bundler, which only a runtime that has them ever resolves.
- **A file for using the browser, and a file for using Node.** A name like `window` exists only on a page, and a name like `process` only where Node's things are, and each throws everywhere else. `icarus/use-browser.js` is where icarus may say the browser's names, and `icarus/use-node.js` is where it may say Node's. Each function in them asks before it touches. Code elsewhere calls one, like `getWindow()`, which hands back the window or false, and tests the answer. This is placement inside icarus, and the linter holds it: it refuses those names in the rest of icarus, and refuses each of the two files the other's names. The files are new and small. `level2.js` still names these things itself and is exempt, until its code comes over with the move to topic files. `use-node.js` isn't persephone: it loads everywhere icarus does and can only ask whether Node is there, where persephone loads only on Lambda and uses Node without asking.
- **Await the work.** Server code awaits every write and every call out, since a request that has returned may not get to finish anything.

Placement is the stronger pattern, since it needs nothing to keep working. A guard is a line someone has to write correctly each time, and a static import added in the wrong file undoes it.

## Choosing a module

Before a module comes in, a session answers these, by reading the module's source and its `package.json` and by trying it on the target, and not from its README. Once it's in, the early warning system below is how we try it.

- Could we write what we need in a screenful, on the common base? Then we write it.
- Was it written for the browser first, or for a Node server? What does it import, and what does it touch as it loads?
- Does it carry a native binary, or compile code or WebAssembly at runtime?
- Which of its builds will each of our bundles get? Its `exports` name the conditions.
- How much does it add to each bundle that would include it?
- Who wrote it, and for whose platform? A module from a company that sells hosting is tested on that company's runtime first.
- Is it still being built forward, and by whom? A module that has to keep up with outside services, like sign-in providers, goes stale when its maintainers move on.
- Does it want to be a service we sign up for, or hold something we can't afford to lose? Then it isn't a module, and we look for one we can run ourselves.
- Which targets need it? If only Lambda does, it goes in persephone. If a worker needs it, we prove it on a worker before we rely on it. A service provider's own module is a module like any other, and when it expects a Node server, persephone is where it goes.

## What to watch for

A session that knows the checks below writes code that doesn't trip them, and that is most of their value. These are the habits they stand guard over, and after a change that touches any of them, `pnpm portable` in `side/portable` is how to find out.

- **Import what's there.** When a function moves or takes a new name, every file that imports it changes in the same turn, the handlers in `net23` included, which keep their own lists.
- **Keep Node out of icarus.** icarus loads on a page. A Node module, or a name like `process`, belongs in `use-node.js` behind a question, or in persephone.
- **Keep the page out of everything that loads on a server.** A name like `window` or `document` belongs in `use-browser.js` behind a question, and never at the top level of a file, where it runs as the file loads.
- **Don't trust that code loads because it loaded here.** A workstation has every package in the repository within reach and the workstation's own binaries. A provider has only what a build shipped.
- **Declare what you import.** A workspace's code imports only packages that workspace's own `package.json` names.
- **Treat a new module as unproven on each target.** A module that loads in Node may reach for a page as it loads, compile code as it runs, carry a binary, or use a Node module inside, which a worker may now supply and a page never will.
- **Don't take a worker's Node compatibility as the answer.** It lets more code load there, changes nothing about what a worker can't do, and means a worker no longer shows whether code is safe for a page.
- **Keep code for one vendor small and in its place.** What only Amazon can run lives in persephone and the handlers. Nothing in icarus is written for one company's platform.
- **Say so before working around a wall.** When a module won't run somewhere, the choices are another module, our own code, or a different place to run it, and each has cost us weeks. That decision is one to bring to the developer, with what was found.

## The early warning system

The `side/portable` workspace holds `portable.js`, which runs checks on the workstation that answer one question: will what we have load and run on each target? Each command there reports one line for each check and fails if any check does.

This is a tool in the drawer, and not a step in the everyday loop. The unit tests run every time we change code. These checks run when the work calls for them, and then as often as it does:

- when code touches the browser or Node, like anything headed for `use-browser.js` or `use-node.js`
- when a question turns on what a worker can do, or what Lambda's platform has
- when a module comes in, or the packages we depend on change or update
- when imports move, or a name icarus exports changes
- before a deploy

Nothing else runs these commands, and no pipeline waits on them. We keep our scripts loosely joined on purpose, since a chain where every step gates the next turns brittle.

The commands, run in `side/portable`:

- `pnpm portable` runs the quick checks, in about fifteen seconds. It's the one to reach for first.
- `pnpm browsers` runs the unit tests in every browser engine, for the times a difference between engines is the question.
- `pnpm lambda` runs the Lambda check, which takes about half a minute, for work that touches persephone, the handlers, or the packages they use.

| Check | Command | Where our code runs | What it catches |
|---|---|---|---|
| Lint, strictly | `pnpm portable` | Nowhere: the linter reads source | A stale import name, a Node module in icarus, icarus importing persephone, a browser or Node name outside the `use` files |
| A worker | `pnpm portable` | workerd, as a deployed worker gets it | Code that reaches for a page as it loads, what a worker forbids, a module the bundler can't resolve for a worker |
| The unit tests in workerd | `pnpm portable` | workerd, loosened for the test runner | Logic that computes differently on a worker |
| The unit tests in a browser | `pnpm portable` | Chrome's engine | Code that needs Node, on a page, a module that uses Node inside included |
| The unit tests in every browser | `pnpm browsers` | The engines of Chrome, Safari and Firefox | The same, and engines that disagree |
| A Lambda function | `pnpm lambda` | Amazon's image, in Docker | A package only the workstation has, a native binary for the wrong platform, a file the build left out, a stale import in a handler |

No check depends on another's result. A failure in one changes nothing in the others, and each prints its own lines.

### Planted failures

Each check has planted failures. Each is a small file in `side/portable/plant`, or one change to what a runtime is given, that fails in one known way. A check has to pass our real code and catch every plant.

The plants do no detecting. A check's run against our real code does that, and would without them. The plants prove the check can still see. A detector that goes blind keeps printing a pass, like a run of the unit tests that has fallen back to Node from workerd, and a plant that passes where it has to fail is how we find out. When our real code is broken, a plant that runs our real code may fail for the wrong reason, so read the first failing line.

### What each check does, and what it can't

- **Lint, strictly.** The placement rules in `.oxlintrc.json` refuse a name imported that its source doesn't export, a Node module in icarus, icarus importing persephone, and a name like `window` or `process` outside the two files in icarus made for them. `pnpm lint` prints a warning, and `pnpm portable` fails on one. This is the cheapest check and the one that sees code nothing else happens to run. It can't tell a guarded use of a name from a bare one, which is why the `use` files exist. It reads our source and not a package's, so it can't see what a module does when it loads or what a runtime forbids, and it has no rule for a package a workspace imports without declaring.
- **A worker in workerd.** wrangler bundles `side/portable/worker.js`, which imports icarus and calls a few functions, the way a deploy would bundle it, and starts it in workerd, the program Cloudflare runs. Importing icarus is most of the check: the bundler has to resolve everything icarus imports, and workerd has to run every file's top level, before anything is called. Here workerd has refused what a deployed worker refuses, in the same words. It checks icarus on a worker, and not a site's own bundle, which a site workspace will bring. It leans on a part of wrangler that Cloudflare marks unstable, so a new version may change it.
- **The unit tests inside workerd.** Cloudflare's Vitest plugin runs the same test files `pnpm test` runs in Node, inside workerd, leaving out the database tests, which only a workstation runs. Each assertion then checks our logic on a worker's engine and APIs. A surprise: this isn't the workerd a deployed worker gets. The plugin loosens it so the test runner can load tests there, and it has passed what a real worker refuses, like building a function from text. So a pass here says our logic is right on a worker, and says nothing about whether a worker can load our code. The worker check answers that.
- **The unit tests inside a browser.** Vitest serves the same test files to a browser that Playwright starts without a window. A page is a target too, and this checks our logic where there is one. It is the check that sees code that needs Node breaking on a page, like a module that uses a Node module inside: the linter doesn't read inside a package, and a worker may supply the module, so everything else passes. `pnpm portable` uses Chrome's engine alone, since one browser answers whether code works on a page, and the failures we've had turn on whether a runtime has a page at all. `pnpm browsers` adds the engines of Safari and Firefox, which answers a different question, whether engines agree with one another. Playwright's build of Safari's engine runs on the Mac, so it isn't Safari on a phone. Playwright is also the tool we'd expect to use to test a site's pages when there is a site, so this choice fits that one.
- **A Lambda function in Amazon's image.** `net23/build.js` assembles `net23/dist`, the files a deploy would send, with packages installed for Lambda's operating system and chip. Docker then runs the image Amazon publishes for our functions' runtime, with dist inside it, and invokes `net23/src/portable.js`, a handler that uses each heavy module persephone holds and calls no provider. It also makes sure the function finds itself on the Node version, system and chip a deploy asks for. This is the check that sees a package only the workstation has, which Node here, the unit tests and the linter all pass. That handler imports the real handlers beside it, so their imports have to link in the image too. It doesn't run them: each opens a door that needs a secret, and this check gives the container none. The build is the one a deploy uses, so the check sees what a deploy would send.

The Lambda check takes about half a minute because it builds from nothing each time, as a deploy does: it installs packages, traces the files the handlers reach, and copies them. That is why it has a command of its own. We leave it that way on purpose: it's an occasional tool, and a run that starts from nothing owes nothing to the run before it.

### What the checks need

Some of this needs setting up once on a workstation. The Lambda check requires Docker Desktop, running, and Docker fetches Amazon's image the first time. When Docker Desktop isn't running, the check fails and says so, and Claude may start it, with `open -g -a Docker`, which starts it without bringing a window forward, and then wait for it to answer before running the check again. The browsers check needs Playwright's browsers, which `pnpm exec playwright install chromium webkit firefox` downloads to a cache outside the project.

No check uses an account of ours at a provider. The worker check runs with no connection to the internet and with no saved login for wrangler to find. The Lambda check takes Amazon's image from a public registry, gives the container no credentials, and calls no provider. Its build does need the npm registry, to install packages.

The packages these checks use are development dependencies of `side/portable`, a workspace that deploys nowhere, so they reach no bundle and nothing Lambda is sent.

### What no check here reaches

- a site's own bundle, until a site workspace exists to build one
- a provider's own settings, secrets and permissions
- a call that really sends through a provider
- limits a provider enforces on its own machines, like time, memory and the size of a bundle
- work left behind when a response goes, which is a matter of how code is written and not of whether it loads

A small check after a deploy is still worth having, and the Lambda handler the check invokes can serve as one.
