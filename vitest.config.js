import {defineConfig} from 'vitest/config'

export default defineConfig({
	test: {
		include: ['icarus/**/*.test.js'], // name the folders that hold tests, rather than letting vitest search everything under the root
	},
})
