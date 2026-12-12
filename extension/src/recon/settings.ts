import { browser } from 'wxt/browser';
import { DEFAULT_SETTINGS, type ReconSettings } from './types';

const KEY = 'reconSettings';

export async function getSettings(): Promise<ReconSettings> {
  const stored = (await browser.storage.local.get(KEY))[KEY] as Partial<ReconSettings> | undefined;
  return { ...DEFAULT_SETTINGS, ...stored };
}

export async function saveSettings(patch: Partial<ReconSettings>): Promise<ReconSettings> {
  const next = { ...(await getSettings()), ...patch };
  await browser.storage.local.set({ [KEY]: next });
  return next;
}
