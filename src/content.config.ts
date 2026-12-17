import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				// Optional hand-written text for the Discord link embed. Markdown allowed.
				// Without it, the embed shows an excerpt from the start of the page.
				// If the page is about something opened from the Unity toolbar menu,
				// the preview must name the menu path, e.g.
				// **BUDDYWORKS > Expression Extension > Assign Custom Blendshapes (Experimental)**.
				preview: z.string().optional(),
			}),
		}),
	}),
};
