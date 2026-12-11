import { httpsUrl } from './urls.js';

const platforms = [
  ['steampowered.com', 'steam'],
  ['steamcommunity.com', 'steam'],
  ['itch.io', 'itchdotio'],
  ['epicgames.com', 'epicgames'],
  ['gog.com', 'gogdotcom'],
  ['play.google.com', 'googleplay'],
  ['apps.apple.com', 'appstore']
];

export function storePlatformLogo(value) {
  const host = httpsUrl(value)?.hostname.replace(/\.$/, '');
  const match = platforms.find(([domain]) => host === domain || host?.endsWith('.' + domain));
  return match ? '/images/platforms/' + match[1] + '.svg' : '';
}

export const platformLogos = [...new Set(platforms.map(([, icon]) => '/images/platforms/' + icon + '.svg'))];
