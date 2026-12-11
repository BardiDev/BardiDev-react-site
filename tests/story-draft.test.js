import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { restoreModel } from '../src/studio/model.js';

test('local story upgrade keeps author edits and deletions while adding untouched game entries', () => {
  const site = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8'));
  const baseline = structuredClone(site);
  delete baseline.story.gamesPlacement;
  baseline.story.games.forEach(game => { game.image = null; });
  const edited = structuredClone(baseline);
  const title = {en:'My title'};
  const photo = {...site.story.games[1].image, src:'/images/demo/environment.jpg'};
  edited.story.games[0].title = title;
  edited.story.games[1].image = photo;
  edited.story.games.splice(2, 1);
  edited.story.chapters[0].text = {en:'My own chapter'};
  const result = restoreModel({site, revision:'local'}, {site:edited, revision:'local', baseline, assets:{}}).site.story;
  assert.deepEqual(result.games[0].title, title);
  assert.deepEqual(result.games[0].image, site.story.games[0].image);
  assert.deepEqual(result.games[1].image, photo);
  assert.equal(result.games.some(g => g.id === site.story.games[2].id), false);
  assert.equal(result.gamesPlacement, site.story.gamesPlacement);
  assert.equal(result.chapters[0].text.en, 'My own chapter');
});
