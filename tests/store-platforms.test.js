import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { platformLogos, storePlatformLogo } from '../shared/store-platforms.js';

test('store links use a logo only when the HTTPS hostname matches a supported platform', async () => {
  assert.equal(storePlatformLogo('https://store.steampowered.com/app/123/'), '/images/platforms/steam.svg');
  assert.equal(storePlatformLogo('https://bardidev.itch.io/a-game'), '/images/platforms/itchdotio.svg');
  assert.equal(storePlatformLogo('https://store.steampowered.com.example.org/app/123/'), '');
  assert.equal(storePlatformLogo('http://store.steampowered.com/app/123/'), '');
  assert.equal(storePlatformLogo('https://store.steampowered.com@example.org/'), '');
  assert.equal(storePlatformLogo(), '');
  for (const logo of platformLogos) {
    assert.match(await readFile(new URL('../public' + logo, import.meta.url), 'utf8'), /^<svg/);
  }
});
