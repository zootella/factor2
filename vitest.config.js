import {defineConfig} from 'vitest/config'

export default defineConfig({
	test: {
		include: ['icarus/**/*.test.js'], // name the folders that hold tests, rather than letting Vitest search everything under the root
	},
})
