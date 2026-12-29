import { afterEach, describe, expect, it, vi } from 'vitest';
import { emptyPreferences, type HarvestedField } from '@/lib/fill/types';

const field: HarvestedField = {
  id: 'f1',
  label: 'Why us?',
  name: 'q1',
  placeholder: '',
  kind: 'text',
  required: false,
  options: [],
  autocomplete: '',
  existingValue: '',
} as HarvestedField;

const ctx = {
  profile: { contact: {}, experience: [], education: [], skills: [] },
  preferences: emptyPreferences(),
} as never;

describe('the batched call, as the content script makes it', () => {
  afterEach(() => vi.unstubAllGlobals());

  // A fetch from a content script carries the job board's origin and its CORS
  // rules, so a local Ollama refuses it. It also puts the key in that tab.
  it('goes through the background worker and never fetches from the page', async () => {
    const fetchSpy = vi.fn();
    const sendMessage = vi.fn(async (_request: unknown) => ({
      ok: true,
      data: { data: { f1: ' Because. ', other: 'x' }, calls: 1 },
    }));
    vi.stubGlobal('fetch', fetchSpy);
    vi.stubGlobal('chrome', { runtime: { sendMessage } });

    const { batchModel } = await import('@/lib/fill/model');
    const answers = await batchModel.answer([field], ctx);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(sendMessage).toHaveBeenCalledOnce();
    expect(sendMessage.mock.calls[0]![0]).toMatchObject({ type: 'llm:ask' });
    expect(answers).toEqual({ f1: 'Because.' });
  });
});
