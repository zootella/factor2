// A planted failure: this worker reaches for the page while it loads, as a module written for the browser may do at its top level.
let canvas = document.createElement('canvas')

export default {
	async fetch() {
		return Response.json({success: true, canvas: typeof canvas})
	},
}
