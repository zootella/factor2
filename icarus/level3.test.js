import {test, assert} from 'vitest'
import {_vhsSign, isEvent} from './level3.js'
import {Time, hash_size, Data} from '@zootella/ergo'
const {ok, throws: bad} = assert // Keep the short names tiny tests used, so test bodies move unchanged.

test('', async () => {
	let secret = Data({base16: '8d64b043e91a4e08e492ae37b8ac96bdb89877865b9dbcbe7789766216854f90'}) // example test secret
	ok(secret.size() == hash_size)
	let path = '/folder1/folder2/'
	let now = 1733858021895
	let expiration = 2 * Time.hour
	let seed = 'LsX2IlDdSRQ5ioFccXBOL'
	ok(
		await _vhsSign(secret, path, now, expiration, seed) ==
			'path=%2Ffolder1%2Ffolder2%2F&tick=1733865221895&seed=LsX2IlDdSRQ5ioFccXBOL&hash=tZt6CmoGaTrPCQeIpAfwmhKUn4rfpCpS9AmMx4GY2Js%3D',
	)
})

test('', () => {
	ok(isEvent('Challenged.') && isEvent('Proven.'))
	ok(!isEvent('Mentioned.') && !isEvent('Validated.') && !isEvent('proven.') && !isEvent('') && !isEvent(4)) // A mention is a ledger row, never a credential row.
})
