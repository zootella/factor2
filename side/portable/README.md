# portable

The early warning system for portability. It answers one question before a deploy: will what we're about to ship load and run at each provider?

Code can pass every test on a workstation and still fail to load at a provider, since a development server is Node standing in for the real runtime. This tool loads our code in the real runtimes, on the workstation, and reports what it finds.

It's a tool to reach for when the work calls for it, and not a step in the everyday loop the way the unit tests are: when code touches the browser or Node, when a question turns on what a worker or Lambda can do, when a module comes in or the packages we depend on change, and before a deploy. Nothing else runs it.

```bash
cd side/portable
pnpm portable #the quick checks, in about fifteen seconds: lint, a worker, and the unit tests in workerd and in one browser
pnpm browsers #the unit tests in every browser engine, for when a difference between engines is the question
pnpm lambda #the Lambda check, which builds what a deploy would send and takes about half a minute
```

Each command prints one line for each check. Between them they run:

- **Lint, strictly.** The linter's placement rules refuse source that can't be portable, like a name imported that its source doesn't export.
- **A worker in workerd.** wrangler bundles `worker.js` the way a deploy would and starts it in workerd, the program Cloudflare runs.
- **A Lambda function in Amazon's image.** The Lambda build assembles the files a deploy would send, and Docker runs them in the image Amazon publishes for Lambda.
- **The unit tests in workerd and in a browser.** The same test files that run in Node run inside workerd, and inside Chrome's engine. One browser shows what code does where there is a page, which is this tool's question. `pnpm browsers` runs them in Safari's and Firefox's engines as well, which shows where engines differ from one another.

Each check also has planted failures, in `plant` and in `portable.js`: small things made to fail in one known way, like compiling WebAssembly on a worker. A check has to pass our real code and catch every plant. A plant that gets through means the check has stopped working, so the plants run every time.

Set up once on a workstation:

- Docker Desktop, running, which `pnpm lambda` requires. Docker fetches Amazon's image the first time. When it isn't running, the check fails and says so, and Claude may start it.
- Playwright's browsers, for `pnpm portable` and `pnpm browsers`: `pnpm exec playwright install chromium webkit firefox`, which downloads them to a cache outside this repository.

What's here:

- `portable.js` runs the checks and reports.
- `worker.js` is the worker the check loads, and `workerd.js` starts one worker in workerd and prints its answer.
- `wrangler.jsonc` holds the settings a worker is built and run under. Nothing here deploys.
- `vitest.workerd.js` and `vitest.browser.js` are the settings that put the unit tests inside those runtimes.
- `plant` holds the planted failures that are files.
