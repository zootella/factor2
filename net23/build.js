import {deindent} from '@zootella/ergo'
import {log, look, commas} from 'icarus'
import path from 'path'
import {execSync} from 'child_process'
import fs from 'fs-extra'
import {rm} from 'fs/promises'
import {nodeFileTrace} from '@vercel/nft'

async function main() { // build a lean net23/dist/.serverless/net23.zip with the right native binaries for Lambda
	await rm('dist', {recursive: true, force: true, maxRetries: 10, retryDelay: 100}) // With the retries the removal at the end of this function has, and for its reason: something else can still be writing into the tree as we empty it, like Docker, when a container has just run over dist.
	await fs.ensureDir('dist') // empty the dist folder
	// FindWord FileList: paths in net23 the Lambda build includes in dist, what a function ships
	await fs.copy('.env', 'dist/.env') // copy lambda source files, persephone library files, serverless.yml and .env; this copy holds the access key, and stays on this disk, since Serverless Framework leaves .env files out of the zip it uploads
	await fs.copy('src', 'dist/src')
	await fs.copy('persephone', 'dist/persephone') // Other files in the net23 folder are left behind; note net23.zip will gain pnpm-lock.yaml from pnpm install; it's not too big and having the exact dependency versions locked in the deployed artifact could be valuable for debugging.

	let c = await fs.readFile('serverless.yml', 'utf8')
	c = c.split(/\r?\n/).filter(line => !line.includes('BuildRemove')).join('\n') // Strip lines marked BuildRemove; they let serverless-offline emulate API Gateway-style; we deploy to Lambda Function URLs instead.
	/*
	FindWord VaultSystem: the Lambda build, which hands AWS a reference to the access key and never the key

	The line below swaps the access key's place in serverless.yml for a reference to AWS Secrets Manager. Local code gets the key from .env. Deployed, the deploy carries only the reference, and CloudFormation reads the key from Secrets Manager during the stack update and writes it into the function's configuration, where the running code finds it as an ordinary environment variable. The key is not in the zip, and no part of the deploy sends it to Amazon.

	We don't let the framework read the key from .env for the deploy, the way it reads the other values in that file. It resolves a value like that when it packages, and writes the value itself into the compiled template, its state file and the deployment bucket, which its own documentation warns are less protected places.

	The reference only works once someone has stored the key in Secrets Manager, by hand, one time: in the AWS console, in the region of the stack, store a new secret of the type for other secrets, as plaintext rather than key and value, pasting the whole value with its tracer and nothing around it, under the name the reference gives. $ aws secretsmanager describe-secret --secret-id <that name> shows that it's there without fetching it.
	*/
	c = c.replace('${env:ACCESS_K10_SECRET}', "'{{resolve:secretsmanager:cold3/k10}}'")
	await fs.writeFile('dist/serverless.yml', c)

	// make a package.json for dist based on net23's, with icarus's dependencies merged in
	let p1 = JSON.parse(await fs.readFile('package.json'))
	let p2 = JSON.parse(await fs.readFile('../icarus/package.json'))
	let ergo = await fs.realpath('node_modules/@zootella/ergo') // ergo reaches us through a link to a folder on this workstation; follow it to ergo's own folder.
	let p3 = JSON.parse(await fs.readFile(ergo + '/package.json'))
	p1.dependencies = { // set the dist/package.json dependencies to have
		...p3.dependencies, // what ergo depends on
		...p1.dependencies, // all the net23 dependencies
		...p2.dependencies,
	} // and additionally the icarus dependencies
	delete p1.dependencies.icarus // but not the icarus workspace dependency "*"; we have icarus' dependencies and its code is coming
	delete p1.dependencies['@zootella/ergo'] // nor the link to ergo, which means nothing off this workstation; its code is coming too
	p1.pnpm = { // pnpm can't fake platform from the CLI; it reads supportedArchitectures from package.json.
		supportedArchitectures: { // install optional deps for Lambda's platform, not the build machine's
			os: ['linux'], // Amazon Linux 2023
			cpu: ['arm64'], // Graviton
			libc: ['glibc'], // pnpm ignores this and installs musl too; we delete musl after install.
		},
		onlyBuiltDependencies: ['sharp'], // pnpm 10 blocks postinstall scripts by default; sharp needs theirs to set up its native binaries.
	}
	p1.packageManager = JSON.parse(await fs.readFile('../package.json')).packageManager // dist is a project of its own, so name the pnpm the repository pins; without this the pnpm installed on the workstation runs here at its own version, and a newer one no longer reads the settings above
	await fs.writeFile('dist/package.json', JSON.stringify(p1, null, '\t'))

	// also place npmrc and pnpm workspace files alongside package.json in dist
	await fs.writeFile(
		'dist/.npmrc',
		deindent`
		node-linker=hoisted #flat layout so vercel nft doesn't trace into .pnpm symlink farm
	`,
	)
	await fs.writeFile(
		'dist/pnpm-workspace.yaml',
		deindent`
		#we place a blank file here to stop pnpm from looking further upwards to the monorepo above
	`,
	)

	// pnpm installs faster than npm.
	log('📜 pnpm install...')
	execSync('pnpm install --prod', {
		cwd: 'dist',
		stdio: 'inherit',
	})
	await fs.remove('dist/node_modules/@img/sharp-linuxmusl-arm64')
	await fs.remove('dist/node_modules/@img/sharp-libvips-linuxmusl-arm64') // sharp ships two sets of linux-arm64 native binaries: glibc (for Amazon Linux, Ubuntu, Debian) and musl (for Alpine). pnpm ignores the libc filter and installs both (~17 MB each), so as a workaround, we manually delete musl.

	// FindWord FileList: file names in icarus and ergo the Lambda build includes in dist, their code without their tests
	// Now that we have node_modules populated, copy in the icarus .js files.
	await fs.ensureDir('dist/node_modules/icarus') // as though there's a node module named "icarus"
	let files = await fs.readdir('../icarus')
	for (let file of files) {
		if (file.endsWith('.test.js')) continue // Tests run in local Node only; the lambda never imports them, so keep the bytes out of the artifact.
		if (file == 'package.json' || file.endsWith('.js')) {
			await fs.copy('../icarus/' + file, 'dist/node_modules/icarus/' + file)
		}
	}
	await fs.ensureDir('dist/node_modules/@zootella/ergo') // and ergo the same way, which icarus imports
	for (let file of await fs.readdir(ergo)) {
		if (file.endsWith('.test.js')) continue
		if (file == 'package.json' || file.endsWith('.js')) {
			await fs.copy(ergo + '/' + file, 'dist/node_modules/@zootella/ergo/' + file)
		}
	}

	log("🌳 Analyzing with Vercel's Node File Trace...")
	let entryPoints = (await fs.readdir('dist/src')).filter(f => f.endsWith('.js')).map(f => 'dist/src/' + f)
	let {fileList} = await nodeFileTrace(entryPoints, {base: 'dist'}) // from Vercel nft's results, pull out the list of necessary files
	let necessary = [...fileList].filter(f => f.startsWith('node_modules/')) // Lambda, persephone, icarus files above we've already got.

	log(`🗂️ Taking necessary files...`)
	await fs.rename('dist/node_modules', 'dist/node_modules_source')
	for (let file of necessary) {
		await fs.ensureDir(path.dirname('dist/' + file))
		await fs.copy('dist/' + file.replace('node_modules', 'node_modules_source'), 'dist/' + file)
	}
	await rm('dist/node_modules_source', {recursive: true, force: true, maxRetries: 10, retryDelay: 100}) // Node's fs.rm retries on ENOTEMPTY; macOS Spotlight/Finder can write .DS_Store into a directory between the walk's empty step and its rmdir, racing fs-extra's non-retrying remove.

	let p = 'dist/node_modules/icarus/wrapper.js'
	c = await fs.readFile(p, 'utf8')
	c = c.replace('"cloud": false', '"cloud": true') // in dist's icarus/wrapper.js, set cloud true
	await fs.writeFile(p, c)
}
main().catch(e => {
	log('🚧 Error:', look(e))
	process.exit(1)
})
