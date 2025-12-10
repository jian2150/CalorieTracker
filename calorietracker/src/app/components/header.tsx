import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { LogOut } from "lucide-react"

export function SiteHeader() {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        
        {/* CalorieApp Logo */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center">
            <div className="w-3 h-3 bg-white rounded-sm"></div>
          </div>
          <h1 className="text-xl font-bold text-gray-800">CalorieApp</h1>
        </div>

        {/* Right side - Log out and Avatar */}
        <div className="ml-auto flex items-center gap-3">
          <Button variant="outline" size="sm" className="text-gray-600 border-gray-300">
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-orange-200 text-orange-800">U</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  )
}
