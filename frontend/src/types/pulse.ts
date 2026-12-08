export type UserRole = 'USER' | 'ORGANIZER' | 'ADMIN'

export type Gender = 'MALE' | 'FEMALE' | 'OTHER'

export type MessagePrivacy = 'EVERYONE' | 'FOLLOWERS_ONLY'

export type HackathonMode = 'ONLINE' | 'IN_PERSON' | 'HYBRID'

export type HackathonStatus = 'DRAFT' | 'PUBLISHED' | 'REGISTRATION_OPEN' | 'ONGOING' | 'ENDED'

export type HackathonTagType = 'PARTICIPATING' | 'PROJECT' | 'WINNER' | 'MENTION'

export interface RegisterRequest {
  name: string
  email: string
  password: string
  role?: 'USER' | 'ORGANIZER'
}

export interface LoginRequest {
  email: string
  password: string
}

export interface CreateProfileRequest {
  name: string
  email?: string
  number?: string
  age?: number
  gender?: Gender
  college?: string
  educationDegree?: string
  currentYear?: string
  city?: string
  bio?: string
  pic?: string
  organizationName?: string
  organizationType?: string
  website?: string
  githubUsername?: string
  messagePrivacy?: MessagePrivacy
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  email: string
  name: string
  role: UserRole
}

export interface DecodedJwtClaims {
  sub?: string
  email?: string
  name?: string
  role?: UserRole
  exp?: number
}

export interface ProfileResponse {
  id: string
  email: string
  name: string
  number?: string
  age?: number
  gender?: string
  college?: string
  createdAt: string
  educationDegree?: string
  currentYear?: string
  city?: string
  bio?: string
  pic?: string
  organizationName?: string
  organizationType?: string
  website?: string
  githubUsername?: string
  messagePrivacy: MessagePrivacy
}

export interface PostResponse {
  id: string
  userId: string
  content: string
  mediaUrls?: string[]
  hackathonId?: string
  hackathonTagType?: HackathonTagType
  createdAt: string
  updatedAt?: string
}

export interface FeedItemResponse {
  id: string
  userId: string
  postId: string
  createdAt: string
}

export interface HackathonResponse {
  id: string
  organizerId: string
  title: string
  description: string
  bannerUrl?: string
  logoUrl?: string
  mode: HackathonMode
  venue?: string
  websiteUrl?: string
  startDate: string
  endDate: string
  registrationDeadline: string
  minTeamSize: number
  maxTeamSize: number
  status: HackathonStatus
  registrationCount: number
  createdAt: string
  updatedAt?: string
}

export interface NotificationResponse {
  id: string
  recipientId: string
  type: string
  message: string
  postId?: string
  hackathonId?: string
  conversationId?: string
  messageId?: string
  actorId?: string
  read: boolean
  createdAt: string
}

export interface UnreadCountResponse {
  unreadCount: number
}
