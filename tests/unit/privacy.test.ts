import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** The privacy page lists permissions and hosts. The manifest is the fact. */
const config = readFileSync('wxt.config.ts', 'utf8');
const page = readFileSync('site/privacy.html', 'utf8');

const entries = (key: string) => {
  const block = new RegExp(`\\b${key}: \\[([\\s\\S]*?)\\n    \\]`).exec(config)?.[1] ?? '';
  return [...block.matchAll(/^\s*'([^']+)'/gm)].map((m) => m[1]!);
};

describe('the privacy page against the manifest', () => {
  it('explains every permission', () => {
    const permissions = entries('permissions');
    expect(permissions).toHaveLength(5);
    for (const permission of permissions) expect(page).toContain(`<code>${permission}</code>`);
  });

  it('names every host the extension may reach', () => {
    const hosts = entries('host_permissions').map((h) => h.replace(/^https?:\/\/|\/\*$/g, ''));
    expect(hosts).toHaveLength(11);
    for (const host of hosts) expect(page).toContain(`<code>${host}</code>`);
  });
});
