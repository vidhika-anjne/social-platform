import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { Bell, MessageCircle, Settings, Trophy, User } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { HomePage } from '@/pages/HomePage'
import { ModulePlaceholderPage } from '@/pages/ModulePlaceholderPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      refetchOnWindowFocus: false,
    },
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/hackathons"
                element={
                  <ModulePlaceholderPage
                    title="Hackathons & Team Formation"
                    phase="Phase 5"
                    description="Browse live hackathons, register solo or with a team (auto-provisioning team chats on completion), and manage organizer shortlists/winners."
                    endpoints={[
                      'GET /api/v1/hackathons',
                      'POST /api/v1/hackathons/{id}/register',
                      'PUT /api/v1/hackathons/{id}/registrations/{regId}/status',
                    ]}
                    icon={Trophy}
                  />
                }
              />
              <Route
                path="/chat"
                element={
                  <ModulePlaceholderPage
                    title="Real-Time Messages"
                    phase="Phase 6"
                    description="Split-pane STOMP WebSocket messenger with 1-on-1, group, and auto-created hackathon team rooms, plus Redis active-room suppression."
                    endpoints={[
                      'GET /api/v1/chats',
                      'WS /ws -> /app/chat/{conversationId}',
                      'WS /ws -> /app/chat/{conversationId}/enter',
                    ]}
                    icon={MessageCircle}
                  />
                }
              />
              <Route
                path="/notifications"
                element={
                  <ModulePlaceholderPage
                    title="Notification Center"
                    phase="Phase 7"
                    description="Unified Novu + REST notification history for likes, follows, chat messages, and hackathon results."
                    endpoints={[
                      'GET /api/v1/notifications',
                      'GET /api/v1/notifications/unread-count',
                      'PATCH /api/v1/notifications/read-all',
                    ]}
                    icon={Bell}
                  />
                }
              />
              <Route
                path="/profile"
                element={
                  <ModulePlaceholderPage
                    title="Developer Profile & GitHub Proof-of-Work"
                    phase="Phase 4"
                    description="Showcase pinned GitHub repositories, verified PR/commit metrics, posts, follower graph, and hackathon badges."
                    endpoints={[
                      'GET /api/v1/users/me',
                      'GET /api/v1/users/me/github/contributions/repositories',
                      'POST /api/v1/users/me/github/contributions/select',
                    ]}
                    icon={User}
                  />
                }
              />
              <Route
                path="/settings"
                element={
                  <ModulePlaceholderPage
                    title="Preferences, DND & Organizer Mode"
                    phase="Phase 2 & Phase 7"
                    description="Configure Do-Not-Disturb quiet hours, message privacy, blocked users, or upgrade your account to Organizer."
                    endpoints={[
                      'PUT /api/v1/notifications/preferences',
                      'POST /api/v1/auth/upgrade-to-organizer',
                      'GET /api/v1/users/blocked',
                    ]}
                    icon={Settings}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MotionConfig>
    </QueryClientProvider>
  )
}

export default App
