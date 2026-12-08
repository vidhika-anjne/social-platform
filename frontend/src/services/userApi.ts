import { api } from '@/lib/api'
import type { FollowResponse, ProfileResponse } from '@/types/pulse'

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
