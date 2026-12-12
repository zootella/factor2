/*
The file in icarus where code may use the browser.

icarus loads on a page, in Node, and on a worker, and a name like window or document exists only on a page. Code that says such a name anywhere else throws a ReferenceError, and it throws only there, so it passes every run on a workstation. The linter refuses the browser's names in the rest of icarus and allows them here, so that in time a search of this one file shows every place icarus reaches for the page. use-node.js beside it is the same for Node, and the linter refuses each file the other's names.

Being allowed to reach for the browser doesn't mean there is one. Each function here asks first, and hands back the thing, or false where this runtime has no page. Code elsewhere calls one and tests the answer, like let w = getWindow(), then if (w), so the case where the thing is missing is written at every use.

This file is new and small. level2.js still names the browser's things itself, for its environment sensing and the brownie's storage, and the linter exempts it until that code comes here.
*/

export function getWindow() { // the page's window, or false where there's no page: Node, a worker, and the server render of a page
	if (typeof window == 'undefined') return false
	return window
}

export function getDocument() { // the page's document, or false where there's no page
	if (typeof document == 'undefined') return false
	return document
}
