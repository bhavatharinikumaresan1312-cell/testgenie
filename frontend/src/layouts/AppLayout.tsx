import { Toaster } from 'sonner'
import Sidebar, { SidebarProvider } from '../components/sidebar/Sidebar'
import SearchModal from '../components/SearchModal'

interface Props {
  children: React.ReactNode
}

export default function AppLayout({ children }: Props) {
  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden mobile-safe-bottom" style={{ background: '#F4F4F6' }}>
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden min-w-0">
          {children}
        </main>
      </div>
      <SearchModal />
      <Toaster
        position="bottom-right"
        gap={8}
        toastOptions={{
          style: {
            background: '#FFFFFF',
            border: '1px solid #EBEBEB',
            color: '#231F20',
            fontSize: '13px',
            borderRadius: '14px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            fontFamily: "'Montserrat', sans-serif",
          },
        }}
      />
    </SidebarProvider>
  )
}
