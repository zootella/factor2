import {test, assert} from 'vitest'
import {getWindow} from './use-browser.js'
import {getProcess} from './use-node.js'

const {ok} = assert

test('', () => { // These run in Node, in workerd and in browsers, so each line says what holds in all of them.
	let p = getProcess()
	ok(p === false || typeof p == 'object') // false, or some kind of process
	ok(getWindow() || p) // Every runtime we run on has a page or a process.
})
