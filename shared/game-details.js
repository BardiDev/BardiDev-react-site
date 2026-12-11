import { entryRoute } from './routes.js';

export const gameStatuses = ['development', 'early-access', 'released'];
export const gameStatusKeys = {development:'gameDevelopment', 'early-access':'gameEarlyAccess', released:'gameReleased'};
export const requirementFields = ['os', 'cpu', 'gpu', 'ram', 'storage', 'notes'];
export const gameLimits = {requirements: 8, updates: 24, media: 16};

export const gameMetadataFields = ['developer', 'publisher', 'features', 'languages'];
export const gameMetadataKeys = {developer:'gameDeveloper', publisher:'gamePublisher', features:'gameFeatures', languages:'gameLanguages'};

// A teaser can point to either an existing project or a game listing.
export function gameTargetEntry(site, target) {
  if (!target || !['projects', 'resources'].includes(target.group)) return undefined;
  return site[target.group].find(entry => entry.slug === target.slug && entry.published &&
    (target.group === 'projects' || entry.kind === 'game'));
}

export function gameTargetRoute(site, target) {
  const entry = gameTargetEntry(site, target);
  return entry && entryRoute(target.group, entry);
}

export function isGameEntry(entry, group) {
  return group === 'projects' ? Boolean(entry.gameDetails && entry.gameDetails.enabled !== false) : group === 'resources' && entry.kind === 'game';
}
