
```
 ____________________
| |factor2 @Impr25 | |
|.|________________|H|
| |2026dec16_______| |
| |58_files________| |
| |575,717_chars___| |
| |39%_full________| |
| |________________| |
|                    |
|    ____________    |
|   |   |  _     |   |
|   |   | | |    |   |
|   |   | |_|    | V |
|___|___|________|___|
```

factor2, the successor to [cold3](https://github.com/zootella/cold3).

## Tooling

These tools serve the repository as a whole. Each runs from the root unless its entry names another folder, and each script opens with an essay that says how it works.

- **Tests.** `pnpm test` runs every unit test with Vitest, and ends by printing the diskette when they all pass.
- **Format and lint.** `pnpm format` formats the code with dprint, and `pnpm lint` reports what oxlint finds. Their settings are in `dprint.json` and `.oxlintrc.json`.
- **wrap.** `pnpm wrap` runs `wrap.js`, which hashes the project's files into `wrapper.txt`, writes `icarus/wrapper.js` for the running code to import, and draws the diskette at the top of this page. We wrap before each commit, and the commit message opens with the wrapper label, the word and digits on the diskette.
- **diffy.** `./diffy.py > diff.diff` writes a git diff to review. It leaves out files by name, like `-skip md`, and takes a wrapper label where git would want a commit hash.
- **sem.** `pnpm sem` runs `sem.js`, which asks npm about every module the workspaces declare and writes `sem.yaml`, a report of how old each version is and what newer one is waiting.
- **xray.** `pnpm xray` runs `xray.js`, which searches every file under the root, ignored ones included, and confirms that each secret is only where it should be. It needs ripgrep installed.
- **wash.** `pnpm wash` deletes what installing and building made, and `pnpm upgrade-wash` deletes the lockfile as well. ⚠️ Only the developer runs these, by hand, and an agent working here never does. `wash.js` lists exactly what they delete.
- **portable.** In `side/portable`, `pnpm portable`, `pnpm browsers` and `pnpm lambda` check before a deploy that our code will load and run at each provider. The README there says what it needs set up.

The `side` folder holds tools like that last one, each a workspace of its own beside the main ones.
