# about

This manual holds factor2's writing that isn't code: sprintdocs for the tasks in front of us, design documents that outlast them, and a whiteboard to look up at between turns and across sessions. Each page is a markdown file in this folder. VitePress shows them on this machine and never publishes them.

The developer runs the manual's server, with `pnpm local` in this folder, and leaves it running across sessions; open the address it prints.

The sidebar lists every page in this folder. Pinned pages come first, in the order `.vitepress/config.js` gives them, and the rest follow alphabetically. The server reads the folder when it starts and again whenever that file changes, so after adding, renaming or removing a page, Claude touches the file to refresh the sidebar. An edit to a page shows on its own.

A page named with `hide` as its own part, like `scratch.hide.md`, shows in the manual and stays out of git.

Pages here can use tables and checkboxes where they help.
