import { api } from '@/lib/api'
import type {
  BlockResponse,
  CountResponse,
  FollowResponse,
  GithubContributionResponse,
  GithubRepoContributionDetailResponse,
  GithubRepoItem,
  ProfileResponse,
} from '@/types/pulse'

export async function fetchUserProfile(userId: string): Promise<ProfileResponse> {
  const { data } = await api.get<ProfileResponse>(`/api/v1/users/${userId}`)
  return data
}

export async function fetchUserSuggestions(): Promise<ProfileResponse[]> {
  const { data } = await api.get<ProfileResponse[]>('/api/v1/users/suggestions')
  return data
}

export async function followUser(targetUserId: string): Promise<FollowResponse> {
  const { data } = await api.post<FollowResponse>(`/api/v1/users/${targetUserId}/follow`)
  return data
}

export async function unfollowUser(targetUserId: string): Promise<void> {
  await api.delete(`/api/v1/users/${targetUserId}/follow`)
}

export async function checkIsFollowing(
  userId: string,
  targetUserId: string
): Promise<boolean> {
  const { data } = await api.get<{ following: boolean }>(
    `/api/v1/users/${userId}/is-following/${targetUserId}`
  )
  return data.following
}

export async function fetchFollowersCount(userId: string): Promise<number> {
  const { data } = await api.get<CountResponse>(
    `/api/v1/users/${userId}/followers/count`
  )
  return data.count
}

export async function fetchFollowingCount(userId: string): Promise<number> {
  const { data } = await api.get<CountResponse>(
    `/api/v1/users/${userId}/following/count`
  )
  return data.count
}

export async function fetchFollowers(userId: string): Promise<FollowResponse[]> {
  const { data } = await api.get<FollowResponse[]>(`/api/v1/users/${userId}/followers`)
  return data
}

export async function fetchFollowing(userId: string): Promise<FollowResponse[]> {
  const { data } = await api.get<FollowResponse[]>(`/api/v1/users/${userId}/following`)
  return data
}

export async function blockUser(targetUserId: string): Promise<BlockResponse> {
  const { data } = await api.post<BlockResponse>(`/api/v1/users/${targetUserId}/block`)
  return data
}

export async function unblockUser(targetUserId: string): Promise<void> {
  await api.delete(`/api/v1/users/${targetUserId}/block`)
}

export async function checkIsBlocked(
  userId: string,
  targetUserId: string
): Promise<boolean> {
  const { data } = await api.get<{ blocked: boolean }>(
    `/api/v1/users/${userId}/is-blocked/${targetUserId}`
  )
  return data.blocked
}

export async function connectGithubAccount(payload: {
  githubUsername: string
  githubAccessToken?: string
}): Promise<void> {
  await api.post('/api/v1/users/me/github/connect', payload)
}

export async function discoverGithubRepos(
  first = 10,
  after?: string
): Promise<GithubRepoItem[]> {
  const { data } = await api.get<GithubRepoItem[]>(
    '/api/v1/users/me/github/contributions/repositories',
    { params: { first, after: after || undefined } }
  )
  return data
}

export async function fetchGithubRepoDetails(
  owner: string,
  repo: string
): Promise<GithubRepoContributionDetailResponse> {
  const { data } = await api.get<GithubRepoContributionDetailResponse>(
    `/api/v1/users/me/github/contributions/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  )
  return data
}

export async function selectGithubRepo(
  owner: string,
  repo: string
): Promise<GithubContributionResponse> {
  const { data } = await api.post<GithubContributionResponse>(
    '/api/v1/users/me/github/contributions/select',
    { owner, repo }
  )
  return data
}

export async function fetchMySelectedGithubContributions(): Promise<
  GithubContributionResponse[]
> {
  const { data } = await api.get<GithubContributionResponse[]>(
    '/api/v1/users/me/github/contributions/selected'
  )
  return data
}

export async function fetchUserSelectedGithubContributions(
  userId: string
): Promise<GithubContributionResponse[]> {
  const { data } = await api.get<GithubContributionResponse[]>(
    `/api/v1/users/${userId}/github/contributions`
  )
  return data
}

export async function unselectGithubRepo(owner: string, repo: string): Promise<void> {
  await api.delete(
    `/api/v1/users/me/github/contributions/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  )
}
