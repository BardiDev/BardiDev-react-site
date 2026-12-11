import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { publishedSiteSchema, publicRoutes, toPublishedSite, uploadedPaths } from '../shared/site-model.js';
import { avatarPath, imagePath, localDownload, resumeDocumentPath, videoEmbed, videoPage } from '../shared/urls.js';
import { gameTargetRoute, isGameEntry } from '../shared/game-details.js';
import { portfolioMatches, portfolioTools } from '../shared/portfolio.js';
import { makeEntry, publishPayload, restoreModel } from '../src/studio/model.js';

const site = JSON.parse(await readFile(new URL('../content/site.json', import.meta.url), 'utf8'));

test('published routes include directly addressable categories and projects with both image formats', () => {
  const validated = publishedSiteSchema.parse(site);
  const paths = publicRoutes(validated);
  assert.equal(paths.get('/work/category/environment/').cover.ratio, '16:9');
  assert.equal(paths.get('/work/field-scanner/').cover.ratio, '1:1');
  assert.ok(paths.has('/about/') && paths.has('/support/') && paths.has('/journal/'));
  assert.equal(paths.get('/').cover.src, avatarPath);
  assert.equal(paths.get('/journal/').eyebrow.fa, 'محتوا');
});

test('drafts and unused uploads stay on the editing device', () => {
  const draft = makeEntry(site, 'projects');
  const path = '/uploads/018d1234-1234-4123-8123-123456789abc.webp';
  draft.cover = {...site.projects[0].cover, src:path};
  const model = {
    site: {...site, projects:[...site.projects,draft]}, revision:'revision',
    assets: {[path]:{path,data:'staged-image'}}
  };
  assert.ok(uploadedPaths(model.site).has(path));
  const publication = publishPayload(model);
  assert.equal(publication.site.projects.length, site.projects.length);
  assert.deepEqual(publication.assets, []);
  assert.equal(JSON.parse(publication.payload).assets.length, 0);
});

test('the optional resume and its PDF stay in the draft until the owner publishes them', () => {
  const draft = structuredClone(site);
  const path = '/uploads/018d1234-1234-4123-8123-123456789abc.pdf';
  draft.profile.resume = {
    published:false,
    summary:{en:'Independent game artist'},
    document:path,
    experience:[{id:'studio-role', role:{en:'Environment Artist'}, organization:{en:'Studio'},
      location:{}, period:{en:'2024 – 2026'}, description:{}, url:''}]
  };
  assert.ok(resumeDocumentPath(path));
  assert.equal(imagePath(path), false);
  assert.equal(localDownload(path), false);
  const model = {site:draft, revision:'revision', assets:{[path]:{path, data:'staged-pdf'}}};
  assert.ok(uploadedPaths(draft).has(path));
  assert.equal(publishedSiteSchema.safeParse(draft).success, false);
  const privatePublication = publishPayload(model);
  assert.equal(privatePublication.site.profile.resume.experience.length, 0);
  assert.deepEqual(privatePublication.assets, []);
  draft.profile.resume.published = true;
  const publication = publishPayload(model);
  assert.equal(publication.site.profile.resume.document, path);
  assert.equal(publication.site.profile.resume.experience[0].role.en, 'Environment Artist');
  assert.deepEqual(publication.assets, [{path,data:'staged-pdf'}]);
});

test('a published project requires a published category and a valid route', () => {
  const data = structuredClone(site);
  data.categories[0].published = false;
  assert.throws(() => toPublishedSite(data), /published category/);
  data.categories[0].published = true;
  data.projects[0].slug = 'category';
  assert.throws(() => toPublishedSite(data), /reserved/);
  data.projects[0].slug = 'projects';
  assert.throws(() => toPublishedSite(data), /reserved/);
});

test('older content keeps its portfolio copy when the projects index is added', () => {
  const old = structuredClone(site);
  delete old.story;
  delete old.portfolio;
  delete old.pages.projects;
  const migrated = publishedSiteSchema.parse(old);
  assert.deepEqual(migrated.story, {chapters:[], games:[]});
  assert.equal(migrated.portfolio.game.url, '');
  assert.deepEqual(migrated.pages.projects, migrated.pages.work);
  assert.notEqual(migrated.pages.projects, migrated.pages.work);
  assert.equal(publicRoutes(migrated).get('/work/projects/'), migrated.pages.projects);
});

test('publishing keeps narrative images and rejects duplicate chapter IDs', () => {
  const draft = publishedSiteSchema.parse(site);
  const paths = [
    '/uploads/018d1234-1234-4123-8123-123456789abc.webp',
    '/uploads/018d1234-1234-4123-8123-123456789abd.webp',
    '/uploads/018d1234-1234-4123-8123-123456789abe.webp'
  ];
  const [chapter, game, portfolio] = paths.map(src => ({...draft.projects[0].cover, src}));
  const first = {id:'first', period:{en:'2014'}, title:{en:'First chapter'}, text:{}, image:chapter};
  draft.story = {chapters:[first], games:[{id:'game', title:{en:'Game'}, image:game}]};
  draft.portfolio.game.cover = portfolio;
  const assets = Object.fromEntries(paths.map(path => [path, {path, data:'test-data'}]));
  assert.deepEqual(publishPayload({site:draft, revision:'revision', assets}).assets.map(item => item.path), paths);
  draft.story.chapters.push(first);
  assert.equal(publishedSiteSchema.safeParse(draft).success, false);
});

test('video embeds accept YouTube and preserve canonical links for direct playback', () => {
  assert.equal(videoEmbed('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0');
  assert.equal(videoPage('https://www.youtube.com/shorts/dQw4w9WgXcQ'),
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(videoEmbed('https://www.aparat.com/v/k2F1e'), '');
  assert.equal(videoEmbed('https://youtube.com.example.org/video/dQw4w9WgXcQ'), '');
});

test('older mixed-provider content retains playable YouTube videos and its other content', () => {
  const draft = structuredClone(site);
  const oldLink = 'https://www.aparat.com/v/k2F1e';
  const base = {type:'video', align:'start', width:'full', title:{en:'Demo'}, aparat:oldLink};
  const youtube = 'https://youtu.be/dQw4w9WgXcQ';
  draft.projects[0].blocks.push({...base, id:'mixed-fixture', youtube}, {...base, id:'old-fixture', youtube:''});
  draft.portfolio.hero = {type:'video', layout:'screen', youtube:'', aparat:oldLink};
  const saved = publishedSiteSchema.parse(draft);
  assert.deepEqual(saved.projects[0].blocks.at(-1), {
    type:'video', align:'start', width:'full', title:{en:'Demo'}, id:'mixed-fixture', youtube
  });
  assert.equal(saved.projects[0].blocks.length, draft.projects[0].blocks.length - 1);
  assert.deepEqual(saved.portfolio.hero, {type:'image', layout:'screen', youtube:''});
  draft.projects[0].blocks.push({type:'video', align:'start', width:'full', title:{}, id:'new-fixture', youtube:''});
  assert.equal(publishedSiteSchema.safeParse(draft).success, false);
});

test('portfolio search matches translated tools, exact tags and Persian keyboard variants', () => {
  const item = site.projects.find(project => project.slug === 'field-scanner');
  assert.deepEqual(portfolioTools(item, site.toolCatalog).map(tool => tool.id), ['maya', 'blender', 'substance-3d-painter']);
  assert.ok(portfolioMatches(item, site.toolCatalog, {query:'Blender Assets'}));
  assert.ok(portfolioMatches(item, site.toolCatalog, {query:'مايا مدل‌سازي'}));
  assert.ok(portfolioMatches(item, site.toolCatalog, {tag:'3d modeling', tool:'maya'}));
  assert.equal(portfolioMatches(item, site.toolCatalog, {tag:'3d', tool:'maya'}), false);
  assert.equal(portfolioMatches(item, site.toolCatalog, {query:'not present'}), false);
});

test('existing tool names remain readable and uploaded catalog logos are included on publish', () => {
  const item = {tools:['Maya', 'maya', 'Custom Renderer']};
  assert.deepEqual(portfolioTools(item, site.toolCatalog).map(tool => tool.id), ['maya', 'Custom Renderer']);
  const draft = structuredClone(site);
  const path = '/uploads/018d1234-1234-4123-8123-123456789abc.png';
  draft.toolCatalog[0].icon = path;
  draft.categories[0].tools = ['maya'];
  const model = {site:draft, revision:'revision', assets:{[path]:{path,data:'image-data'}}};
  const publication = publishPayload(model);
  assert.deepEqual(publication.site.categories[0].tools, ['maya']);
  assert.equal(publication.site.toolCatalog[0].icon, path);
  assert.deepEqual(publication.assets, [{path, data:'image-data'}]);
});

test('support publishes network labels with placeholders or public receiving addresses', () => {
  const draft = structuredClone(site);
  assert.equal(draft.pages.support.title.fa, 'از این سنگ حمایت بکن.');
  assert.deepEqual(draft.support.wallets.map(wallet => wallet.network), ['Ethereum Mainnet', 'BNB Smart Chain']);
  assert.ok(draft.support.wallets.every(wallet => wallet.address.startsWith('demo:')));
  draft.support.wallets[1].address = '0x' + '1a'.repeat(20);
  const {site: published} = publishPayload({site:draft, revision:'revision', assets:{}});
  assert.deepEqual(published.support.wallets, draft.support.wallets);
});

test('the resource library finds localized topics and serves its sample ZIPs', async () => {
  const checked = publishedSiteSchema.parse(site);
  const routes = publicRoutes(checked);
  const planner = routes.get('/store/trim-sheet-planner/');
  assert.ok(portfolioMatches(planner, checked.toolCatalog, {topic:'متریال', query:'UV'}));
  assert.ok(portfolioMatches(planner, checked.toolCatalog, {topic:'materials', tool:'substance-3d-designer'}));
  assert.equal(portfolioMatches(planner, checked.toolCatalog, {topic:'Production'}), false);
  const sampleZips = checked.resources.filter(item => item.sample && item.download);
  assert.equal(sampleZips.length, 3);
  for (const item of sampleZips) {
    assert.ok(localDownload(item.download));
    const file = await readFile(new URL('../public' + item.download, import.meta.url));
    assert.equal(file.readUInt32LE(0), 0x04034b50);
  }
});

test('new publication filters distinguish C# and C++ and old entries still validate', () => {
  const draft = makeEntry(site, 'articles');
  draft.title = {en:'Engine notes'};
  draft.topic = {en:'Scripting', fa:'اسکریپت‌نویسی'};
  draft.tools = ['cpp'];
  assert.equal(portfolioMatches(draft, site.toolCatalog, {query:'C#'}), false);
  assert.ok(portfolioMatches(draft, site.toolCatalog, {query:'C++', topic:'Scripting'}));
  const old = structuredClone(site);
  old.articles = [{...draft, published:true}];
  delete old.articles[0].topic;
  delete old.articles[0].tools;
  delete old.articles[0].featured;
  delete old.profile.links[0].iconId;
  const checked = publishedSiteSchema.parse(old);
  assert.equal(checked.profile.links[0].iconId, '');
  assert.deepEqual(checked.articles[0].topic, {});
  assert.deepEqual(checked.articles[0].tools, []);
  assert.equal(checked.articles[0].featured, false);
});

test('a refreshed local editor adds new samples and icons alongside existing edits and deletions', () => {
  const baseline = structuredClone(site);
  baseline.resources = [];
  baseline.toolCatalog = baseline.toolCatalog.filter(tool => tool.id !== 'godot');
  baseline.pages.journal.eyebrow.fa = 'ژورنال';
  const edited = structuredClone(baseline);
  edited.pages.home.title.en = 'My unreleased heading';
  edited.projects.splice(0, 1);
  const draftArticle = makeEntry(edited, 'articles');
  edited.articles.push(draftArticle);
  const restored = restoreModel({site, revision:'local'}, {site:edited, baseline, revision:'local', assets:{}});
  assert.equal(restored.site.pages.home.title.en, 'My unreleased heading');
  assert.equal(restored.site.pages.journal.eyebrow.fa, 'محتوا');
  assert.ok(restored.site.articles.includes(draftArticle));
  assert.equal(restored.site.projects.length, edited.projects.length);
  assert.equal(restored.site.resources.length, site.resources.length);
  assert.ok(restored.site.toolCatalog.some(tool => tool.id === 'godot'));
});

test('games use nested paths and older store items retain their tool URLs', () => {
  const old = structuredClone(site);
  delete old.pages.games;
  delete old.resources[0].kind;
  delete old.resources[0].links;
  delete old.resources[0].featured;
  const normalized = publishedSiteSchema.parse(old);
  assert.ok(normalized.pages.games.title.en);
  assert.equal(normalized.resources[0].kind, 'tool');
  assert.equal(normalized.resources[0].featured, false);
  const game = {...makeEntry(normalized, 'resources'), kind:'game', published:true, featured:true,
    title:{en:'Game test'}, links:[{label:{en:'Steam'}, url:'https://store.steampowered.com/', action:'store'}]};
  normalized.resources.push(game);
  const routes = publicRoutes(toPublishedSite(normalized));
  assert.ok(routes.has('/store/games/'));
  assert.equal(routes.get('/store/games/' + game.slug + '/').featured, true);
  assert.ok(!routes.has('/store/' + game.slug + '/'));
  assert.equal(routes.get('/store/godot-demo-projects/').links[0].url, 'https://github.com/godotengine/godot-demo-projects');
  game.links[0].url = 'javascript:alert(1)';
  assert.equal(publishedSiteSchema.safeParse(normalized).success, false);
});

test('the seeded portfolio links, homepage order and playable demo addresses are consistent', () => {
  const checked = publishedSiteSchema.parse(site);
  assert.equal(checked.defaultLanguage, 'en');
  assert.equal(checked.pages.home.blocks[0].section, 'categories');
  assert.equal(checked.pages.home.blocks[1].section, 'featured');
  assert.equal(checked.contact.publicEmail, 'Bardi.Dev0@gmail.com');
  assert.ok(checked.profile.links.some(link => link.iconId === 'x' && link.url === 'https://x.com/BardiDev'));
  assert.ok(!checked.profile.links.some(link => link.iconId === 'linkedin'));
  const videos = [...checked.articles,...checked.projects].flatMap(entry => entry.blocks.filter(block => block.type === 'video'));
  assert.ok(videos.length >= 2 && videos.every(block => videoPage(block.youtube)));
  assert.equal(checked.resources.filter(item => item.kind === 'game' && !item.sample).length, 0);
});

test('game layouts round-trip system requirements, release dates and update notes', () => {
  const draft = structuredClone(site);
  const project = draft.projects[0];
  project.gameDetails = {
    status:'early-access',
    platforms:{en:'Windows', fa:'ویندوز'},
    genres:{en:'Adventure'},
    releaseDate:'2026-09-10',
    version:'0.3.2',
    requirements:[{
      id:'windows',
      platform:{en:'Windows'},
      minimum:{os:{en:'Windows 11'}, storage:{en:'10 GB'}},
      recommended:{ram:{en:'16 GB'}}
    }],
    updates:[{
      id:'patch-1',
      date:'2026-10-12',
      title:{en:'Camera patch'},
      notes:{en:'Improved camera controls.'},
      version:'0.3.2'
    }]
  };
  const expected = structuredClone(project.gameDetails);
  const published = publishPayload({site:draft, assets:{}, revision:'test'}).site;
  const entry = publicRoutes(published).get('/work/' + project.slug + '/');
  assert.deepEqual(entry.gameDetails, expected);
  assert.equal(isGameEntry(entry, 'projects'), true);
  project.gameDetails.enabled = false;
  assert.equal(isGameEntry(toPublishedSite(draft).projects[0], 'projects'), false);
  assert.equal(toPublishedSite(draft).projects[0].gameDetails.version, '0.3.2');
  project.gameDetails.releaseDate = '2026-02-31';
  assert.equal(publishedSiteSchema.safeParse(draft).success, false);
});

test('game gallery keeps its order and tracks new image and poster uploads', () => {
  const draft = structuredClone(site);
  const game = draft.resources.find(item => item.kind === 'game');
  const screenshot = '/uploads/e5a60ec0-b216-4e31-8bd2-1c9445407c2d.webp';
  const poster = '/uploads/9f2ba1e1-9af0-42dd-8c76-5eb16ee4906b.jpg';
  game.gameDetails.engine = 'godot';
  game.gameDetails.metadata = {developer:{en:'BardiDev'}, features:{en:'Test feature'}};
  game.gameDetails.media = [
    {id:'trailer', type:'video', title:{en:'Test trailer'}, youtube:'https://youtu.be/M7lc1UVf-VE', poster:{...game.cover, src:poster}},
    {id:'screenshot', type:'image', image:{...game.cover, src:screenshot}, caption:{en:'Test screenshot'}}
  ];
  const output = toPublishedSite(draft);
  const checked = output.resources.find(item => item.slug === game.slug).gameDetails;
  assert.equal(checked.engine, 'godot');
  assert.deepEqual(checked.metadata, game.gameDetails.metadata);
  assert.deepEqual(checked.media, game.gameDetails.media);
  const files = uploadedPaths(output);
  assert.ok(files.has(screenshot));
  assert.ok(files.has(poster));
  game.gameDetails.media[0].youtube = 'https://example.com/invalid-trailer';
  assert.equal(publishedSiteSchema.safeParse(draft).success, false);
});

test('the game card can target a published game or project', () => {
  const draft = structuredClone(site);
  const game = draft.resources.find(entry => entry.slug === draft.portfolio.game.target.slug && entry.kind === 'game');
  assert.ok(game?.published && game.sample);
  assert.equal(gameTargetRoute(draft, draft.portfolio.game.target), '/store/games/' + game.slug + '/');
  game.published = false;
  assert.equal(gameTargetRoute(draft, draft.portfolio.game.target), undefined);
  assert.equal(toPublishedSite(draft).portfolio.game.target, undefined);
  const project = draft.projects[0];
  draft.portfolio.game.target = {group:'projects', slug:project.slug};
  const published = toPublishedSite(draft);
  assert.equal(gameTargetRoute(published, published.portfolio.game.target), '/work/' + project.slug + '/');
});

test('an unrelated Git update preserves edits only while the published content matches', () => {
  const original = {site, revision:'old', baseline:site, assets:{}};
  assert.equal(restoreModel({site:structuredClone(site),revision:'new'},original).revision, 'new');
  const changed = structuredClone(site);
  changed.profile.name = 'Updated';
  assert.equal(restoreModel({site:changed,revision:'new'},original).revision, 'old');
});
