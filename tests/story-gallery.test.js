import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { publishedSiteSchema } from '../shared/site-model.js';
import { builtInImages } from '../shared/urls.js';

const site = JSON.parse(await readFile(new URL('../content/site.json', import.meta.url), 'utf8'));

test('story games without redistributable cover art use the text fallback', () => {
  assert.ok(site.story.games.length > 0);
  assert.ok(site.story.games.every(game => game.image === null));
  assert.equal(builtInImages.some(src => src.startsWith('/images/story/games/')), false);
});

test('portrait covers and optional gallery positions survive publication', () => {
  const draft = structuredClone(site);
  draft.story = {
    chapters:[{id:'early-days', period:{en:'2000'}, title:{en:'Early days'}, text:{}, image:null}],
    games:[{id:'example', title:{en:'Sample title'}, image:{
      src:'/images/story/pebble.jpg', alt:{}, ratio:'2:3', fit:'contain', focus:'center'
    }}]
  };
  for (const placement of ['start', 'end', 'after:early-days', undefined]) {
    draft.story.gamesPlacement = placement;
    const {story} = publishedSiteSchema.parse(draft);
    assert.equal(story.gamesPlacement, placement);
    assert.equal(story.games[0].image.ratio, '2:3');
  }
  draft.story.gamesPlacement = 'outside-the-page';
  assert.equal(publishedSiteSchema.safeParse(draft).success, false);
});

test('portfolio media and gallery settings survive publication and accept old drafts', () => {
  const draft = structuredClone(site);
  draft.portfolio.hero = {type:'video', layout:'screen', youtube:'https://youtu.be/jNQXAC9IVRw'};
  draft.categories[0].galleryLayout = 'grid';
  const result = publishedSiteSchema.parse(draft);
  assert.deepEqual(result.portfolio.hero, draft.portfolio.hero);
  assert.equal(result.categories[0].galleryLayout, 'grid');
  draft.portfolio.hero.youtube = '';
  assert.equal(publishedSiteSchema.safeParse(draft).success, false);
  delete draft.portfolio.hero;
  delete draft.categories[0].galleryLayout;
  assert.ok(publishedSiteSchema.safeParse(draft).success);
});

test('story closing card settings round-trip without changing old stories', () => {
  const draft = structuredClone(site);
  delete draft.story.contact;
  assert.equal(publishedSiteSchema.parse(draft).story.contact, undefined);
  const contact = {
    visible: true, title: {fa:'در تماس بمونیم'},
    description: {en:'Say hello.'}, layout: 'stacked',
    showDescription: false, showEmail: true, showSupport: false, showSocial: false
  };
  draft.story.contact = contact;
  assert.deepEqual(publishedSiteSchema.parse(draft).story.contact, contact);
  draft.story.contact.layout = 'unknown-layout';
  assert.equal(publishedSiteSchema.safeParse(draft).success, false);
});
