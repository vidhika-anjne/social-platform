import axios from 'axios'

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: string; message?: string; errors?: Record<string, string> }
      | undefined

    if (data?.error) return data.error
    if (data?.message) return data.message
    if (data?.errors && typeof data.errors === 'object') {
      const firstError = Object.values(data.errors)[0]
      if (firstError) return firstError
    }
    if (error.message) return error.message
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}
