// A planted failure: this worker imports a name icarus doesn't export, as a handler does after a function moves or gets a new name.
import {stickerParts, nameThatMovedAway} from 'icarus'

export default {
	async fetch() {
		return Response.json({success: true, where: stickerParts().where, moved: typeof nameThatMovedAway})
	},
}
