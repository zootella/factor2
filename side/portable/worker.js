/*
The worker that portable.js loads in workerd, to find out before a deploy whether icarus loads and runs on a Cloudflare worker.

Importing icarus here is most of the check. The bundler has to resolve everything icarus imports for a worker, and workerd has to run every module's top level, so a missing export, a module the worker can't resolve, and code that reaches for a page while it loads all fail before fetch below is ever called.

fetch then calls a few functions, each standing for a kind of thing a worker has to be able to do: the web's own cryptography, a module that validates input, a large module loaded only when called, and the Node module workerd provides for a door. It answers with what it found, and portable.js reads the answer.
*/
import {hashText} from '@zootella/ergo'
import {checkEmail, getWindow, viemDynamicImport} from 'icarus'
import {doorAsyncLocalStorageRun, getDoor} from '../../icarus/level2.js'

export default {
	async fetch() {
		try {
			let o = {success: true}
			o.hash = (await hashText('portable')).length // crypto.subtle, which every target has
			o.email = checkEmail('Bob@Example.com').f1 // zod, a small module imported statically
			let {viem} = await viemDynamicImport() // viem, a large module imported when called
			o.address = viem.getAddress('0x52908400098527886e0f7030069857d2e4169ee7')
			o.door = await doorAsyncLocalStorageRun({tag: 'door'}, async () => { // node:async_hooks, native in workerd
				await Promise.resolve() // an await in between, so the door has to follow the continuation
				return getDoor().tag
			})
			o.page = getWindow() !== false // false, since a worker has no page
			return Response.json(o)
		} catch (e) { // Whatever threw, answer with it, so portable.js can show what went wrong.
			return Response.json({success: false, error: String(e && e.stack || e)})
		}
	},
}
