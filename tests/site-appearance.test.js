import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { siteAppearance } from '../shared/appearance.js';
import { publishedSiteSchema } from '../shared/site-model.js';
import { publishPayload, restoreModel } from '../src/studio/model.js';

const site = JSON.parse(await readFile(new URL('../content/site.json', import.meta.url), 'utf8'));

test('appearance presets validate before publication and old configurations stay valid', () => {
  const draft = structuredClone(site);
  delete draft.appearance;
  assert.equal(publishedSiteSchema.parse(draft).appearance, undefined);
  assert.deepEqual(siteAppearance(undefined), {palette:'copper', sky:true});

  draft.appearance = {palette:'aurora', sky:false};
  const {site: published} = publishPayload({site:draft, assets:{}, revision:'test'});
  assert.deepEqual(published.appearance, draft.appearance);

  draft.appearance.palette = 'url(https://example.com/art)';
  assert.equal(publishedSiteSchema.safeParse(draft).success, false);
  assert.deepEqual(siteAppearance(draft.appearance), {palette:'copper', sky:false});
});

test('a local draft keeps edited appearance fields when the site snapshot changes', () => {
  const baseline = structuredClone(site);
  delete baseline.appearance;
  const edited = structuredClone(baseline);
  edited.appearance = {sky:false};
  const latest = {...baseline, appearance:{palette:'violet', sky:true}};
  const result = restoreModel({site:latest, revision:'local'}, {site:edited, revision:'local', baseline, assets:{}});
  assert.deepEqual(result.site.appearance, {palette:'violet', sky:false});

  const defaultDraft = {...baseline, appearance:{palette:'copper', sky:true}};
  const untouched = restoreModel({site:latest, revision:'local'}, {site:defaultDraft, revision:'local', baseline, assets:{}});
  assert.deepEqual(untouched.site.appearance, latest.appearance);
});
