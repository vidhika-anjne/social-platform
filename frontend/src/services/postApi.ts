import { api } from '@/lib/api'
import type {
  CommentResponse,
  FeedItemResponse,
  HackathonTagType,
  LikeResponse,
  PostResponse,
} from '@/types/pulse'

export interface CreatePostPayload {
  content: string
  files?: File[]
  hackathonId?: string
  hackathonTagType?: HackathonTagType
}

export async function fetchFeed(): Promise<FeedItemResponse[]> {
  const { data } = await api.get<FeedItemResponse[]>('/api/v1/feed')
  return data
}

export async function fetchMyPosts(): Promise<PostResponse[]> {
  const { data } = await api.get<PostResponse[]>('/api/v1/posts/my')
  return data
}

export async function fetchUserPosts(userId: string): Promise<PostResponse[]> {
  const { data } = await api.get<PostResponse[]>(`/api/v1/posts/user/${userId}`)
  return data
}

export async function fetchPostById(postId: string): Promise<PostResponse> {
  const { data } = await api.get<PostResponse>(`/api/v1/posts/${postId}`)
  return data
}

export async function createPost(payload: CreatePostPayload): Promise<PostResponse> {
  if (payload.files && payload.files.length > 0) {
    const formData = new FormData()
    formData.append('content', payload.content)
    if (payload.hackathonId) formData.append('hackathonId', payload.hackathonId)
    if (payload.hackathonTagType) {
      formData.append('hackathonTagType', payload.hackathonTagType)
    }
    for (const file of payload.files) {
      formData.append('files', file)
    }
    const { data } = await api.post<PostResponse>('/api/v1/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  }

  const { data } = await api.post<PostResponse>('/api/v1/posts', {
    content: payload.content,
    hackathonId: payload.hackathonId || undefined,
    hackathonTagType: payload.hackathonTagType || undefined,
  })
  return data
}

export async function updatePost(
  postId: string,
  content: string
): Promise<PostResponse> {
  const { data } = await api.put<PostResponse>(`/api/v1/posts/${postId}`, { content })
  return data
}

export async function deletePost(postId: string): Promise<void> {
  await api.delete(`/api/v1/posts/${postId}`)
}

export async function fetchPostLikes(postId: string): Promise<LikeResponse[]> {
  const { data } = await api.get<LikeResponse[]>(`/api/v1/posts/${postId}/likes`)
  return data
}

export async function likePost(postId: string): Promise<LikeResponse> {
  const { data } = await api.post<LikeResponse>(`/api/v1/posts/${postId}/like`)
  return data
}

export async function unlikePost(postId: string): Promise<void> {
  await api.delete(`/api/v1/posts/${postId}/like`)
}

export async function fetchPostComments(postId: string): Promise<CommentResponse[]> {
  const { data } = await api.get<CommentResponse[]>(`/api/v1/posts/${postId}/comments`)
  return data
}

export async function createComment(
  postId: string,
  content: string
): Promise<CommentResponse> {
  const { data } = await api.post<CommentResponse>(
    `/api/v1/posts/${postId}/comments`,
    { content }
  )
  return data
}

export async function updateComment(
  commentId: string,
  content: string
): Promise<CommentResponse> {
  const { data } = await api.put<CommentResponse>(`/api/v1/comments/${commentId}`, {
    content,
  })
  return data
}

export async function deleteComment(commentId: string): Promise<void> {
  await api.delete(`/api/v1/comments/${commentId}`)
}
