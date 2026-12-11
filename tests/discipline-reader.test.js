import test from 'node:test';
import assert from 'node:assert/strict';
import { disciplineMedia, readingIndex } from '../shared/discipline.js';

const pic = (src, extra = {}) => ({type:'image', image:{src}, ...extra});
const project = (slug, cover, blocks = []) => ({slug, cover:{src:cover}, blocks});
test('category art keeps its editable caption, project credit and editorial position', () => {
  const cat = {blocks:[pic('cover', {caption:{en:'Greybox'}}), pic('bonus')]};
  const item = project('a', 'cover', [pic('cover'), pic('other')]);
  const frames = disciplineMedia(cat, [item]);
  assert.deepEqual(frames.map(f => f.block.image.src), ['cover','bonus','other']);
  assert.equal(frames[0].block.caption.en, 'Greybox');
  assert.equal(frames[0].project, item);
});
test('individual projects remain reachable when their artwork is shared', () => {
  const frames = disciplineMedia({blocks:[]}, [project('a','same'), project('b','same')]);
  assert.equal(frames.length, 2);
  assert.notEqual(frames[0].key, frames[1].key);
});
test('reading chooses a crossed heading only while inside the discipline list', () => {
  assert.deepEqual([70,90,189,190,420].map(y => readingIndex([90,190],420,y)), [-1,0,0,1,-1]);
});
test('a project can caption the cover by using it in a gallery block', () => {
  const item = project('a', 'same', [pic('same', {caption:{fa:'اسکیس اولیه'}})]);
  const frames = disciplineMedia({}, [item]);
  assert.equal(frames.length, 1);
  assert.equal(frames[0].block.caption.fa, 'اسکیس اولیه');
});
