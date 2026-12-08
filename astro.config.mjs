import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightImageZoom from 'starlight-image-zoom'

// https://astro.build/config
export default defineConfig({
	site: 'https://docs.buddyworks.wtf',
	redirects: {
		'/posesextension/interface': '/posesextension/parameters/',
	},
	integrations: [
		starlight({
			plugins: [starlightImageZoom({
				showCaptions: true
			})],
			title: 'BUDDYWORKS Docs',
			tableOfContents: { minHeadingLevel: 1, maxHeadingLevel: 5 },
			favicon: '/favicon.ico',
			description: 'All the details you could ever need.',
			// Builds the per-page Discord Components V2 link embed.
			routeMiddleware: './src/routeData.ts',
			// Dark-only: drop the theme picker and the script that applies a light theme.
			components: {
				ThemeProvider: './src/components/ThemeProvider.astro',
				ThemeSelect: './src/components/ThemeSelect.astro',
			},
			head: [
				{ tag: 'meta', attrs: { name: 'theme-color', content: '#FDDA0D' } },
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://docs.buddyworks.wtf/og-image.png' } },
				{ tag: 'meta', attrs: { property: 'og:image:type', content: 'image/png' } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{
					tag: 'meta',
					attrs: {
						name: 'twitter:image',
						content: 'https://docs.buddyworks.wtf/og-image.png',
					}
				}
			],
      		customCss: [
        	// Relative path to your custom CSS file
        	'./src/styles/custom.css',
      		],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/BUDDYWORKS-VR'},
				{ icon: 'blueSky', label: 'Bluesky', href: 'https://bsky.app/profile/buddyworks.wtf'},
				{ icon: 'discord', label: 'Discord', href: 'https://buddyworks.wtf'}
			],
			sidebar: [
				{
					label: 'Welcome!',
					items: [
						// Each item here is one entry in the navigation menu.
						{ label: 'Overview', link: '/welcome/intro/' },
					],
				},
				{
					label: 'Avatar Framework',
					collapsed: true,
					items: [
						// Each item here is one entry in the navigation menu.
						{ label: 'Getting started', link: '/framework/intro/' },
						{ label: 'Installation', link: '/framework/setup/' },
						{ label: 'Menu Structure', link: '/framework/structure-menu/' },
						{ label: 'FX Structure', link: '/framework/structure-fx/' },

					],
				},
				{
					label: 'Avatar Scene',
					collapsed: true,
					items: [
						// Each item here is one entry in the navigation menu.
						{ label: 'Getting started', link: '/scene/intro/' },
						{ label: 'Installation', link: '/scene/setup/' },
						{ label: 'Scene Overview', link: '/scene/overview/' },
					],
				},
				{
					label: 'Poses Extension',
					collapsed: true,
					items: [
						// Each item here is one entry in the navigation menu.
						{ label: 'Getting started', link: '/posesextension/intro/' },
						{ label: 'Components', link: '/posesextension/components'},
						{ label: 'Installation', link: '/posesextension/setup/' },
						{ label: 'Modding', link: '/posesextension/modding/' },
						{ label: 'Parameters & API', link: '/posesextension/parameters/' },
						{ label: 'Action Controller', link: '/posesextension/action/' },
					],
				},
				{
					label: 'Expressions Extension',
					collapsed: true,
					items: [
						// Each item here is one entry in the navigation menu.
						{ label: 'Getting started', link: '/expressionsextension/intro/' },
						{ label: 'Installation', link: '/expressionsextension/setup/' },
						{ label: 'Structure', link: '/expressionsextension/structure/' },
						{ label: 'FX Controller', link: '/expressionsextension/fx/' },
						{ label: 'Interface', link: '/expressionsextension/interface/'},
						{ label: 'Custom Blendshapes', link: '/expressionsextension/customize/'}
					],
				},
				{
					label: 'Toolbox',
					collapsed: true,
					items: [
						// Each item here is one entry in the navigation menu.
						{ label: 'Getting started', link: '/toolbox/intro/' },
						{ label: 'Installation', link: '/toolbox/setup/' },
						{ label: 'Components', link: '/toolbox/overview' },
					],
				},
				{
					label: 'Avatar Dynamics',
					collapsed: true,
					items: [
						// Each item here is one entry in the navigation menu.
						{ label: 'Getting started', link: '/avatardynamics/intro/' },
						{ label: 'Installation', link: '/avatardynamics/setup/' },
						{ label: 'Structure', link: '/avatardynamics/structure' },
						{ label: 'Adding Sounds', link: '/avatardynamics/modding' }
					],
				},
			],
		}),
	],
});
