// Labels and grouping for the /whats-new/ timeline. Release data lives in src/content/releases.
import type { CollectionEntry } from 'astro:content';

export type Release = CollectionEntry<'releases'>['data'];

// Unreleased work stays at the end of the timeline, regardless of its last edit date.
export const releaseOrder = (a: Release, b: Release) =>
  Number(a.status === 'unreleased') - Number(b.status === 'unreleased') || a.date.valueOf() - b.date.valueOf();

export const anchor = (version: string) => version.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const releaseMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
export const shortVersion = (version: string) => version
  .replace(/^(v\d+\.\d+)\.0(?=$|-)/, '$1')
  .replace(/-(\w+)\.(\d+)$/, ' $1 $2');

const chapters = [
  {
    id: 'automation',
    label: 'Built for automation',
    summary: 'Hot reload, YAML, detached mode, JSON output and a skill for coding agents turned Dev Proxy from an interactive tool into something scripts and agents can drive.',
  },
  {
    id: 'extensibility',
    label: 'Open for extension',
    summary: 'A NuGet package for custom plugins, API key auth for CRUD APIs, the QUERY method, system proxy recovery, and a management API protected by a token.',
  },
  {
    id: 'engine',
    label: 'A new engine',
    summary: 'Dev Proxy moved off its third-party proxy library onto its own engine built on Kestrel, gaining WebSockets, child process watching and many correctness fixes.',
  },
  {
    id: 'agents',
    label: 'Agent-ready and OpenAPI-native',
    summary: 'Mock and validate APIs from their OpenAPI specs, bring your own LLM, machine-readable commands everywhere, and half the memory.',
  },
  {
    id: 'next',
    label: 'Evidence, not logs',
    summary: 'Run verdicts distinguish injected faults from app failures, with clearer reports, portable configs, smoother hot reloads, focused plugin capabilities and better workflows for coding agents.',
  },
] as const;

export function releaseChapters(releases: Release[]) {
  return chapters.map((chapter) => {
    const entries = releases.filter((r) => r.chapter === chapter.id);
    const published = entries.filter((r) => r.status !== 'unreleased');
    const first = published[0];
    const last = published.at(-1);
    const range: string[] = [];
    if (first && last) {
      const versions = first === last ? shortVersion(first.version) : `${shortVersion(first.version)} to ${shortVersion(last.version)}`;
      range.push(versions, releaseMonth.formatRange(first.date, last.date));
    }
    if (entries.length > published.length) range.push(statusLabels.unreleased);
    return { ...chapter, range: range.join(' · '), releases: entries.reverse() };
  }).filter((chapter) => chapter.releases.length);
}

export const themes = [
  { id: 'engine', label: 'Engine & performance' },
  { id: 'security', label: 'Security' },
  { id: 'plugins', label: 'Plugins & mocking' },
  { id: 'ai', label: 'AI & LLMs' },
  { id: 'automation', label: 'Automation & agents' },
  { id: 'config', label: 'Configuration' },
  { id: 'certs', label: 'Certificates & system proxy' },
  { id: 'platforms', label: 'Platforms & distribution' },
] as const;

export const statusLabels = {
  stable: '',
  prerelease: 'Pre-release',
  unreleased: 'In development',
} as const;
