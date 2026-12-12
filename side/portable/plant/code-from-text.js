// A planted failure: this worker builds a function from text while it runs, which a worker forbids; some older modules do this to find the global object or to compile templates.
export default {
	async fetch() {
		let f = new Function('return 7')
		return Response.json({success: true, seven: f()})
	},
}
