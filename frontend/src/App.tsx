import axios from 'axios'
import { useEffect, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute, PublicOnlyRoute } from '@/components/auth'
import { ToastContainer } from '@/components/common'
import { AppLayout } from '@/components/layout'
import { useAuth, useContacts } from '@/hooks'
import {
  ChatsPage,
  ContactsPage,
  LoginPage,
  NotFoundPage,
  SettingsPage,
  VerifyPage,
} from '@/pages'
import {
  connectSocket,
  disconnectSocket,
  fetchCurrentUser,
} from '@/services'

export function App() {
  const {
    token,
    user,
    isAuthenticated,
    isHydrating,
    setUser,
    setHydrating,
    logout,
  } = useAuth()
  const { fetchContacts, resetContactsState } = useContacts()
  const attemptedContactsUserIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!token) {
      setHydrating(false)
      return
    }

    if (user) {
      setHydrating(false)
      return
    }

    let isMounted = true
    setHydrating(true)

    fetchCurrentUser()
      .then((currentUser) => {
        if (isMounted) {
          setUser(currentUser)
          setHydrating(false)
        }
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          logout()
          return
        }
        setHydrating(false)
      })

    return () => {
      isMounted = false
    }
  }, [token, user, setUser, setHydrating, logout])

  useEffect(() => {
    if (!isAuthenticated || !token) {
      attemptedContactsUserIdRef.current = null
      resetContactsState()
      return
    }

    if (isHydrating || !user?._id) {
      return
    }

    if (attemptedContactsUserIdRef.current === user._id) {
      return
    }

    attemptedContactsUserIdRef.current = user._id
    void fetchContacts({ currentUser: user })
  }, [
    fetchContacts,
    isAuthenticated,
    isHydrating,
    resetContactsState,
    token,
    user,
  ])

  useEffect(() => {
    if (token && user?._id) {
      connectSocket(token, user._id)
      return
    }
    disconnectSocket()
  }, [token, user?._id])

  useEffect(() => {
    return () => {
      disconnectSocket()
    }
  }, [])

  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="verify" element={<VerifyPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/chats" replace />} />
            <Route path="chats" element={<ChatsPage />} />
            <Route path="contacts" element={<ContactsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
