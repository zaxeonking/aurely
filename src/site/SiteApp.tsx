import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import LandingPage from './LandingPage'
import SiteLayout from './SiteLayout'
import SiteLegalPage from './SiteLegalPage'

const AdminPage = lazy(() => import('../admin/AdminPage'))

const router = createBrowserRouter([
  { path: '/admin', element: <Suspense fallback={null}><AdminPage /></Suspense> },
  {
    element: <SiteLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/privacy', element: <SiteLegalPage kind="privacy" /> },
      { path: '/terms', element: <SiteLegalPage kind="terms" /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function SiteApp() {
  return <RouterProvider router={router} />
}
