import { z } from 'zod';
import { contentFile, mediaLimit, publishedSiteSchema, uploadedPaths } from '../shared/site-model.js';
import { uploadPathPattern } from '../shared/urls.js';
import { base64 } from './crypto.js';
import { fetchOptions, HttpError } from './http.js';

const gitOid = z.string().regex(/^[a-f0-9]{40}$/);
const jsonLimit = 768 * 1024;
const contentWrite = z.strictObject({
  revision: gitOid,
  site: publishedSiteSchema,
  assets: z.array(z.strictObject({
    path: z.string().regex(uploadPathPattern),
    data: z.string().min(8).max(Math.ceil(mediaLimit / 3) * 4)
  })).max(24)
});

export function validRepo(env) {
  return /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/.test(env.GITHUB_REPOSITORY || '') &&
    env.GITHUB_REPOSITORY.split('/')[1].replaceAll('.', '') &&
    /^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,100}$/.test(env.GITHUB_BRANCH || '') &&
    !env.GITHUB_BRANCH.includes('..');
}

export function githubClient(fetcher) {
  return async (path, token, options = {}) => {
    const {raw = false, body, ...request} = options;
    const response = await fetcher('https://api.github.com/' + path, fetchOptions({
      ...request,
      headers: {
        'Accept': raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
        'User-Agent': 'BardiDev-Studio',
        'X-GitHub-Api-Version': '2026-03-10'
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    }));
    if (!response.ok) {
      if (response.status === 401) throw new HttpError(401, 'signInRequired');
      if (response.status === 403 || response.status === 404) throw new HttpError(403, 'repositoryDenied');
      if (response.status === 429) throw new HttpError(429, 'rateLimited');
      throw new HttpError(502, 'githubUnavailable');
    }
    return raw ? response.text() : response.json();
  };
}

function repoPath(env) {
  if (!validRepo(env)) throw new HttpError(503, 'notConfigured');
  return 'repos/' + env.GITHUB_REPOSITORY;
}

async function branchHead(env, github, token) {
  const response = await github(repoPath(env) + '/branches/' + encodeURIComponent(env.GITHUB_BRANCH), token);
  const revision = response.commit?.sha;
  const tree = response.commit?.commit?.tree?.sha;
  if (!gitOid.safeParse(revision).success || !gitOid.safeParse(tree).success) {
    throw new HttpError(502, 'githubUnavailable');
  }
  return {revision, tree};
}

export async function readSite(env, github, token) {
  const {revision} = await branchHead(env, github, token);
  const raw = await github(repoPath(env) + '/contents/' + contentFile + '?ref=' + revision, token, {raw: true});
  if (typeof raw !== 'string' || new TextEncoder().encode(raw).byteLength > jsonLimit) {
    throw new HttpError(502, 'invalidRemoteContent');
  }
  try {
    return {site: publishedSiteSchema.parse(JSON.parse(raw)), revision, publicBase: env.SITE_URL};
  } catch {
    throw new HttpError(502, 'invalidRemoteContent');
  }
}

function hasExpectedFileType(path, encoded) {
  if (encoded.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return false;
  const padding = encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0;
  if (encoded.length * 3 / 4 - padding > mediaLimit) return false;
  const front = atob(encoded.slice(0, 16));
  if (path.endsWith('.jpg')) return front.startsWith('\xff\xd8\xff');
  if (path.endsWith('.png')) return front.startsWith('\x89PNG\r\n\x1a\n');
  if (path.endsWith('.webp')) return front.startsWith('RIFF') && front.slice(8, 12) === 'WEBP';
  if (path.endsWith('.pdf')) return front.startsWith('%PDF-');
  return /^\x50\x4b(?:\x03\x04|\x05\x06|\x07\x08)/.test(front);
}

const commitMutation = 'mutation PublishSite($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }';

export async function commitSite(env, github, token, body) {
  const parsed = contentWrite.safeParse(body);
  if (!parsed.success) throw new HttpError(400, 'invalidContent', parsed.error.issues.slice(0, 6)
    .map(issue => ({path: issue.path.join('.'), message: issue.message})));
  const {site, assets, revision} = parsed.data;
  const current = await branchHead(env, github, token);
  if (current.revision !== revision) throw new HttpError(409, 'revisionConflict');

  const encoded = new TextEncoder().encode(JSON.stringify(site, null, 2) + '\n');
  if (encoded.byteLength > jsonLimit) throw new HttpError(413, 'tooLarge');
  const references = uploadedPaths(site);
  const additions = [{path: contentFile, contents: base64(encoded)}];
  const staged = new Set();
  const known = references.size
    ? await github(repoPath(env) + '/git/trees/' + current.tree + '?recursive=1', token).then(data =>
      new Set(data.tree?.filter(node => node.type === 'blob').map(node => node.path)))
    : new Set();
  for (const asset of assets) {
    const file = 'public' + asset.path;
    if (staged.has(asset.path) || known.has(file) || !references.has(asset.path) || !hasExpectedFileType(asset.path, asset.data)) {
      throw new HttpError(400, 'invalidMedia');
    }
    staged.add(asset.path);
    additions.push({path: file, contents: asset.data});
  }
  for (const path of references) {
    if (!staged.has(path) && !known.has('public' + path)) throw new HttpError(400, 'missingMedia');
  }
  const result = await github('graphql', token, {
    method: 'POST',
    body: {query: commitMutation, variables: {input: {
      branch: {repositoryNameWithOwner: env.GITHUB_REPOSITORY, branchName: env.GITHUB_BRANCH},
      expectedHeadOid: revision,
      message: {headline: 'Publish BardiDev site content'},
      fileChanges: {additions}
    }}}
  });
  const next = result.data?.createCommitOnBranch?.commit?.oid;
  if (!gitOid.safeParse(next).success) {
    if ((await branchHead(env, github, token)).revision !== revision) throw new HttpError(409, 'revisionConflict');
    throw new HttpError(502, 'publishFailed');
  }
  return {revision: next};
}
