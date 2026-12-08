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
				preview: z.string().optional(),
			}),
		}),
	}),
};
