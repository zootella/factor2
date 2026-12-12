import {test, assert} from 'vitest'
import {getWindow, getDocument} from './use-browser.js'

const {ok} = assert

test('', () => { // These run in Node, in workerd and in browsers, so each line says what holds in all of them.
	let w = getWindow()
	let d = getDocument()
	ok(w === false || typeof w.location == 'object') // false, or a real window
	ok((w === false) == (d === false)) // A page has a window and a document, and everything else has neither.
})
