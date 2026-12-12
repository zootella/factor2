// A planted failure: this Lambda handler imports a name icarus doesn't export, as a handler does after a function moves or gets a new name. Lambda ships icarus unbundled, so Node finds out only when it links the modules, on the first request after a deploy.
import {stickerParts, nameThatMovedAway} from 'icarus'

export const handler = async () => {
	return {success: true, where: stickerParts().where, moved: typeof nameThatMovedAway}
}
