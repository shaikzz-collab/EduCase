import {Contributor, Repo, RepoDetail, User, UserDetail} from '../types';

const BASE_URL = 'https://api.github.com';

/**
 * Optional GitHub Personal Access Token.
 * Set GITHUB_TOKEN in a .env file (and configure react-native-config or
 * similar) to raise the rate limit from 60 → 5,000 req/hour.
 * Left undefined so the app works out-of-the-box without any config.
 */
const GITHUB_TOKEN: string | undefined = undefined;

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
  };
  if (GITHUB_TOKEN) {
    headers.Authorization = `token ${GITHUB_TOKEN}`;
  }
  return headers;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: buildHeaders(),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message =
      (errorBody as {message?: string}).message ||
      `HTTP ${response.status}: ${response.statusText}`;
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

// ─────────────────────────────────────────────
//  Public API functions
// ─────────────────────────────────────────────

/**
 * Browse GitHub users using cursor-based pagination.
 * @param since  The integer ID of the last user fetched (0 for first page).
 * @param perPage Number of users per page (max 100).
 */
export async function fetchUsers(
  since: number,
  perPage: number = 30,
): Promise<User[]> {
  return get<User[]>(`/users?since=${since}&per_page=${perPage}`);
}

/**
 * Search GitHub users using page-based pagination.
 * @param query   Search query string.
 * @param page    1-indexed page number.
 * @param perPage Number of results per page (max 100).
 */
export async function searchUsers(
  query: string,
  page: number = 1,
  perPage: number = 30,
): Promise<{total_count: number; items: User[]}> {
  const encodedQuery = encodeURIComponent(query);
  return get(`/search/users?q=${encodedQuery}&page=${page}&per_page=${perPage}`);
}

/**
 * Fetch full profile details for a single GitHub user.
 */
export async function fetchUserDetail(login: string): Promise<UserDetail> {
  return get<UserDetail>(`/users/${encodeURIComponent(login)}`);
}

/**
 * Fetch public repositories for a GitHub user, sorted by stars descending.
 */
export async function fetchUserRepos(
  login: string,
  perPage: number = 20,
): Promise<Repo[]> {
  return get<Repo[]>(
    `/users/${encodeURIComponent(login)}/repos?sort=stars&direction=desc&per_page=${perPage}`,
  );
}

/**
 * Search GitHub repositories.
 */
export async function searchRepos(
  query: string,
  page: number = 1,
  perPage: number = 30,
): Promise<{total_count: number; items: Repo[]}> {
  const encodedQuery = encodeURIComponent(query);
  return get(`/search/repositories?q=${encodedQuery}&page=${page}&per_page=${perPage}&sort=stars`);
}

/**
 * Fetch full details for a single repository.
 */
export async function fetchRepoDetail(
  owner: string,
  repoName: string,
): Promise<RepoDetail> {
  return get<RepoDetail>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}`,
  );
}

/**
 * Fetch the language breakdown for a repository.
 * Returns an object like { TypeScript: 12345, JavaScript: 678 }.
 */
export async function fetchRepoLanguages(
  owner: string,
  repoName: string,
): Promise<Record<string, number>> {
  return get<Record<string, number>>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/languages`,
  );
}

/**
 * Fetch top contributors for a repository.
 */
export async function fetchRepoContributors(
  owner: string,
  repoName: string,
  perPage: number = 10,
): Promise<Contributor[]> {
  return get<Contributor[]>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/contributors?per_page=${perPage}`,
  );
}

