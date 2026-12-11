import { test } from 'node:test';
import assert from 'node:assert/strict';
import { skyOffset } from '../shared/sky-motion.js';

test('a nearby pointer repels planets, a distant or absent pointer lets them rest', () => {
  const lane = {left:20,top:120,width:100};
  assert.ok(skyOffset(lane,50,40,{x:65,y:130},800).x > 0);
  assert.ok(skyOffset(lane,50,40,{x:75,y:160},800).y < 0);
  assert.deepEqual(skyOffset(lane,50,40,null,800), {x:0,y:0});
  assert.deepEqual(skyOffset(lane,50,40,{x:990,y:50},800), {x:0,y:0});
});

test('motion stays inside the available gutter and viewport on narrow and wide screens', () => {
  for (const width of [18,48,102,310]) for (const left of [0,800]) for (const top of [12,385,655]) {
    const bodyWidth=width*.91, height=28, lane={left,top,width};
    const center=left+width/2;
    for(let dx=-50; dx<=50; dx+=10) for(let dy=-50; dy<=50; dy+=10) {
      const o=skyOffset(lane,bodyWidth,height,{x:center+dx, y:top+height/2+dy},720);
      assert.ok(center+o.x-bodyWidth/2 >= left && center+o.x+bodyWidth/2 <= left+width);
      assert.ok(top+o.y >= 10 && top+height+o.y <= 710);
    }
  }
});
