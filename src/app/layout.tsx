import type { Metadata } from 'next'
import { StoreProvider } from '@/store/StoreProvider'
import { AuthProvider } from './context/AuthContext'
import { LoginPromptProvider } from './context/LoginPromptContext'
import { Layout } from './components/Layout'
import { Toaster } from 'sonner'
import { ScrollToTop } from './components/ScrollToTop'
import { DisableNumberInputScroll } from './components/DisableNumberInputScroll'
import NetworkStatus from './components/NetworkStatus'
import '../styles/index.css'

export const metadata: Metadata = {
  title: 'AFRISCIENCE HUB',
  description: 'Afriscience Hub is a platform dedicated to showcasing and promoting scientific research, innovation, and collaboration across Africa. Our mission is to connect researchers, institutions, and industry partners to foster a vibrant scientific community that drives progress and development on the continent.',
  icons: {
    icon: [{ url: "/littleLogo.png", type: "image/png" }],
    shortcut: "/littleLogo.png",
    apple: "/littleLogo.png",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <AuthProvider>
            <LoginPromptProvider>
              <ScrollToTop />
              <DisableNumberInputScroll />
              <NetworkStatus />
              <Toaster position="top-right" richColors closeButton />
              <Layout>{children}</Layout>
            </LoginPromptProvider>
          </AuthProvider>
        </StoreProvider>
      </body>
    </html>
  )
}
