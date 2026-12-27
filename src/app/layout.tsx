"use client"

import Navbar from "../components/Navbar"
import { ReactNode } from "react"

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="relative min-h-screen">
      <Navbar />
      <main>
        {children}
      </main>
    </div>
  )
}

export default Layout