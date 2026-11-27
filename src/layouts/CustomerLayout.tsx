import React from 'react'
import { Outlet } from 'react-router-dom'
import { Navbar } from '../components/customer/Navbar'
import { Footer } from '../components/customer/Footer'
import { CartDrawer } from '../components/customer/CartDrawer'
import { CartToastContainer } from '../components/customer/CartToastContainer'

export const CustomerLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#faf7f2] text-gray-800 antialiased selection:bg-rose-200 selection:text-rose-900">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <CartToastContainer />
    </div>
  )
}