/*
The Lambda function that portable.js invokes in Amazon's own image, to find out before a deploy whether what we ship to Lambda loads and runs there.

Importing icarus, persephone, and the real handlers beside this file is the first half of the check. Lambda ships them unbundled, and Node resolves every named import when the module graph links, so a name that moved, a file the build left out, and code that throws as it loads all fail before handler below is ever called.

handler then uses each heavy module persephone holds, far enough to know it works here: the image library, which needs a native binary built for this operating system and chip, and the clients of the providers we send through. It calls no provider, needs no key, and answers with what it found. No function URL leads to it.
*/
import {Data, hashText} from '@zootella/ergo'
import {checkEmail} from 'icarus'
import * as message from './message.js'
import * as upload from './upload.js'
import {
	amazonDynamicImport,
	bucketDynamicImport,
	sharpDynamicImport,
	twilioDynamicImport,
} from '../persephone/persephone.js'

export const handler = async () => {
	try {
		let o = {success: true}
		o.node = process.version // what this is running on, for portable.js to hold against what the deploy asks for
		o.platform = process.platform
		o.chip = process.arch
		o.handlers = typeof message.handler + ' ' + typeof upload.handler // the real handlers, imported above so that their own imports have to link here too

		o.hash = (await hashText('portable')).length // ergo, on crypto.subtle
		o.email = checkEmail('Bob@Example.com').f1 // icarus, and zod beneath it

		let {sharp} = await sharpDynamicImport() // The native binary has to be the one for this platform.
		let png = await sharp({create: {width: 4, height: 4, channels: 4, background: '#ff00ff'}}).png().toBuffer()
		o.png = Data({array: png}).base64().slice(0, 11) // Every PNG begins with the same bytes.

		let {twilio, sendgrid} = await twilioDynamicImport() // written for require, loaded here as modules
		o.twilio = typeof twilio('AC' + '0'.repeat(32), 'secret').messages.create // A made-up account in the right form; this builds a client and calls nothing.
		sendgrid.setApiKey('SG.portable')
		o.sendgrid = sendgrid.client.defaultRequest.baseUrl

		let {ses, sns} = await amazonDynamicImport() // Lambda provides Amazon's own modules, so the build doesn't ship them
		o.ses = typeof new ses.SESClient({region: 'us-east-1'}).config
		o.sns = typeof new sns.SNSClient({region: 'us-east-1'}).config
		let {clientS3, presigner} = await bucketDynamicImport()
		o.s3 = typeof new clientS3.S3Client({region: 'us-east-1'}).config
		o.presigner = typeof presigner.getSignedUrl
		return o
	} catch (e) { // Whatever threw, answer with it, so portable.js can show what went wrong.
		return {success: false, error: String(e && e.stack || e)}
	}
}
