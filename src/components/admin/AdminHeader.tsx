import React from 'react'
import { Menu, Bell, LogOut, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export interface AdminHeaderProps {
  onToggleSidebar: () => void
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate()

  const handleLogout = () => {
    // Basic navigation back to login for now
    navigate('/admin/login')
  }

  return (
    <header className="h-18 bg-white border-b border-rose-100 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-rose-50 hover:text-gray-900"
          aria-label="Toggle sidebar menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-base font-semibold text-gray-800">Store Administration</h2>
          <p className="text-xs text-gray-400 hidden sm:block">Overview & store analytics</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <button
          type="button"
          className="relative p-2 rounded-full text-gray-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        <div className="h-6 w-px bg-rose-100 hidden sm:block" />

        {/* Admin Profile */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-xs">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-semibold text-gray-800">Bloom Manager</span>
            <span className="text-[10px] text-gray-400">babybloom.info.lk@gmail.com</span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg transition-colors ml-1"
          title="Log out of Admin"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
