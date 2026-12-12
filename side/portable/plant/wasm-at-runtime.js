// A planted failure: this worker compiles WebAssembly while it runs, which a worker forbids; a module that carries its own WebAssembly may do this on first use.
export default {
	async fetch() {
		let bytes = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]) // the smallest WebAssembly module, a header and nothing else
		let m = await WebAssembly.instantiate(bytes)
		return Response.json({success: true, wasm: typeof m})
	},
}
