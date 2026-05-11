// ─────────────────────────────────────────────
//  GitHub API response types
// ─────────────────────────────────────────────

/** Lightweight user object returned by /users and /search/users */
export interface User {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  /** Only present in search results */
  score?: number;
}

/** Full user profile returned by /users/:login */
export interface UserDetail extends User {
  name: string | null;
  bio: string | null;
  location: string | null;
  company: string | null;
  email: string | null;
  blog: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

/** Repository object returned by /users/:login/repos */
export interface Repo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
  fork: boolean;
}

/** Extended repo object from GET /repos/{owner}/{repo} */
export interface RepoDetail extends Repo {
  open_issues_count: number;
  watchers_count: number;
  license: {name: string} | null;
  homepage: string | null;
  default_branch: string;
  owner: User;
  topics: string[];
}

/** Contributor entry from GET /repos/{owner}/{repo}/contributors */
export interface Contributor {
  id: number;
  login: string;
  avatar_url: string;
  contributions: number;
}

// ─────────────────────────────────────────────
//  Redux / async status types
// ─────────────────────────────────────────────

export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

// ─────────────────────────────────────────────
//  Navigation types
// ─────────────────────────────────────────────

export type RootStackParamList = {
  Home: undefined;
  UserDetail: {login: string};
  RepoDetail: {owner: string; repoName: string; fullName: string};
};

export type RootTabParamList = {
  HomeStack: undefined;
  Search: undefined;
  Bookmarks: undefined;
  Settings: undefined;
};
