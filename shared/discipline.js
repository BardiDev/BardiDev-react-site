/** Put an artist's category sequence first, followed by selected project media.
 * Identical covers may identify different projects, so only deduplicate within a project.
 * A matching category image acquires its project's credit without moving in the sequence. */
export function disciplineMedia(category, projects) {
  const media = [];
  const own = new Map();
  function source(block) {
    if (block.type === 'image') return block.image?.src;
    if (block.type === 'video') return block.youtube;
    return '';
  }
  for (const block of category.blocks || []) {
    const src = source(block);
    if (!src || own.has(src)) continue;
    const frame = {key:'category:' + src, block, project:null};
    own.set(src, frame);
    media.push(frame);
  }
  for (const project of projects) {
    const seen = new Map();
    const cover = {type:'image', image:project.cover};
    for (const block of [cover, ...(project.blocks || [])]) {
      const src = source(block);
      if (!src) continue;
      if (seen.has(src)) {
        const previous = seen.get(src);
        if (!own.has(src) && previous.block === cover && block.type === 'image') previous.block = block;
        continue;
      }
      const matching = own.get(src);
      if (matching && !matching.project) {
        matching.project = project;
        seen.set(src, matching);
      } else {
        const frame = {key:project.slug + ':' + src, block, project};
        media.push(frame);
        seen.set(src, frame);
      }
    }
  }
  if (!media.length && category.cover?.src)
    media.push({key:'cover:' + category.cover.src, block:{type:'image',image:category.cover}, project:null});
  return media;
}

export function readingIndex(headerTops, listBottom, line) {
  if (!headerTops.length || line < headerTops[0] || line >= listBottom) return -1;
  let index = headerTops.length - 1;
  while (index > 0 && headerTops[index] > line) index--;
  return index;
}
