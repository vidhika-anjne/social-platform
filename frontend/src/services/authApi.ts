import { api, API_BASE_URL } from '@/lib/api'
import type {
  AuthResponse,
  CreateProfileRequest,
  LoginRequest,
  ProfileResponse,
  RegisterRequest,
} from '@/types/pulse'

export async function registerUser(payload: RegisterRequest): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/api/v1/auth/register', payload)
  return data
}

export async function loginUser(payload: LoginRequest): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/api/v1/auth/login', payload)
  return data
}

export async function loginWithGithubCode(code: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/api/v1/auth/github', { code })
  return data
}

export function getGithubOAuthLoginUrl(): string {
  return `${API_BASE_URL}/api/v1/auth/github/login`
}

export async function logoutUser(): Promise<void> {
  await api.post('/api/v1/auth/logout')
}

export async function upgradeToOrganizer(): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/api/v1/auth/upgrade-to-organizer')
  return data
}

export async function deleteAccount(): Promise<void> {
  await api.delete('/api/v1/auth/delete-account')
}

export async function fetchMyProfile(): Promise<ProfileResponse> {
  const { data } = await api.get<ProfileResponse>('/api/v1/users/me')
  return data
}

export async function createOrUpdateProfile(
  payload: CreateProfileRequest
): Promise<ProfileResponse> {
  const { data } = await api.post<ProfileResponse>(
    '/api/v1/users/create-profile',
    payload
  )
  return data
}
