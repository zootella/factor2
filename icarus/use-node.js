/*
The file in icarus where code may use Node.

This is use-browser.js for the other side: a name like process exists in Node, in part on a worker, and not at all on a page, and the linter refuses Node's names in the rest of icarus and allows them here. The essay at the top of use-browser.js says how the pair works.

A function here loads everywhere icarus does, a page included, so it can only ask whether Node's thing is there. That is what sets this file apart from persephone, which only Lambda's handlers import, and which uses Node, and large modules that need it, without asking.

This file is new and small. level2.js still names process itself, for its environment sensing and the places a door looks for process.env, and the linter exempts it until that code comes here.
*/

export function getProcess() { // Node's process, or false on a page; a worker has a partial one, so check for the part you need
	if (typeof process == 'undefined') return false
	return process
}
