import { Header } from "@/components/Header"
import Sidebar from "@/components/Sidebar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { type ReactNode } from "react"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <ScrollArea className="flex-1">
           <main className="flex-1 space-y-4 p-8 pt-6">
                {children}
           </main>
        </ScrollArea>
      </div>
    </div>
  )
}
