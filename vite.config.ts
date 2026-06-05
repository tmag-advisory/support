import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		port: 3003,
		host: '0.0.0.0'
	},
	build: {
		rollupOptions: {
			output: {
				manualChunks(id) {
					if (!id.includes('node_modules')) return;
					if (id.includes('@tanstack') || id.includes('axios')) return 'vendor-data';
					if (id.includes('lucide-svelte')) return 'vendor-icons';
				}
			}
		}
	}
});
