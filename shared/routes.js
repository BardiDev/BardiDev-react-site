export const pageRoutes = {
  home: '/', work: '/work/', projects: '/work/projects/', journal: '/journal/', store: '/store/', games: '/store/games/',
  about: '/about/', contact: '/contact/', support: '/support/'
};

export const collectionRoutes = {categories:'/work/category/', projects:'/work/', articles:'/journal/'};
export const storeKinds = ['tool', 'game'];

export function entryRoute(group, item) {
  const prefix = group === 'resources' ? pageRoutes[item.kind === 'game' ? 'games' : 'store'] : collectionRoutes[group];
  return prefix + item.slug + '/';
}
