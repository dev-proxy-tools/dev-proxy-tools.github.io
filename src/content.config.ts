import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    author: z.string().default('Dev Proxy Team'),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
  }),
});

const samples = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/samples' }),
  schema: z.object({
    name: z.string(),
    source: z.string().optional(),
    title: z.string(),
    shortDescription: z.string(),
    url: z.string(),
    downloadUrl: z.string(),
    longDescription: z.array(z.string()).default([]),
    creationDateTime: z.coerce.string(),
    updateDateTime: z.coerce.string(),
    products: z.array(z.string()).default([]),
    metadata: z.array(z.object({
      key: z.string(),
      value: z.string(),
    })).default([]),
    thumbnails: z.array(z.object({
      type: z.string(),
      order: z.number(),
      url: z.string(),
      alt: z.string(),
    })).default([]),
    authors: z.array(z.object({
      gitHubAccount: z.string(),
      pictureUrl: z.string(),
      name: z.string(),
    })).default([]),
    references: z.array(z.object({
      name: z.string(),
      description: z.string(),
      url: z.string(),
    })).default([]),
  }),
});

// One YAML file per Dev Proxy release. Drives the /whats-new/ timeline.
const releases = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/releases' }),
  schema: z.object({
    version: z.string(),
    date: z.coerce.date(),
    status: z.enum(['stable', 'prerelease', 'unreleased']).default('stable'),
    chapter: z.enum(['automation', 'extensibility', 'engine', 'agents', 'next']),
    headline: z.string(),
    // Slug of the release announcement in src/content/blog
    post: z.string().optional(),
    changes: z.array(z.object({
      theme: z.enum(['engine', 'security', 'plugins', 'ai', 'automation', 'config', 'certs', 'platforms']),
      title: z.string(),
      summary: z.string(),
      pr: z.number().optional(),
      breaking: z.boolean().default(false),
    })),
  }),
});

export const collections = { blog, samples, releases };
