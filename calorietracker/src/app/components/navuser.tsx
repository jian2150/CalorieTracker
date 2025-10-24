
// "use client"

// import * as React from "react"
// import {
//   IconDotsVertical,
//   IconLogout,
//   IconNotification,
//   IconUserCircle,
//   IconSettings,
// } from "@tabler/icons-react"

// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuGroup,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu"
// import {
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
//   useSidebar,
// } from "@/components/ui/sidebar"

// import LogoutButton from "./logoutbutton"

// import { db } from "../firebase/firebaseConfig"
// import { doc, getDoc } from "firebase/firestore"
// import { useAuth } from "../firebase/authContext"

// export function NavUser({
//   user,
// }: {
//   user: {
//     name: string
//     email: string
//   }
// }) {
//   const { isMobile } = useSidebar()
//   const { user: authUser } = useAuth()
//   const [userType, setUserType] = React.useState<string | null>(null)

//   React.useEffect(() => {
//     const fetchUserType = async () => {
//       if (!authUser?.uid) return

//       try {
//         const userRef = doc(db, "users", authUser.uid)
//         const userSnap = await getDoc(userRef)

//         if (userSnap.exists()) {
//           const data = userSnap.data()
//           setUserType(data.usertype || "member")
//         } else {
//           setUserType("member")
//         }
//       } catch (error) {
//         console.error("Error fetching user type:", error)
//       }
//     }

//     fetchUserType()
//   }, [authUser])

//   return (
//     <SidebarMenu>
//       <SidebarMenuItem>
//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <SidebarMenuButton
//               size="lg"
//               className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
//             >
//               <div className="grid flex-1 text-left text-sm leading-tight">
//                 <span className="truncate font-medium">{user.name}</span>
//                 <span className="text-muted-foreground truncate text-xs">
//                   {user.email}
//                 </span>
//               </div>
//               <IconDotsVertical className="ml-auto size-4" />
//             </SidebarMenuButton>
//           </DropdownMenuTrigger>

//           <DropdownMenuContent
//             className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
//             side={isMobile ? "bottom" : "right"}
//             align="end"
//             sideOffset={4}
//           >
//             <DropdownMenuLabel className="p-0 font-normal">
//               <div className="grid gap-0.5 px-1 py-1.5 text-left text-sm leading-tight">
//                 <span className="truncate font-medium">{user.name}</span>
//                 <span className="text-muted-foreground truncate text-xs">
//                   {user.email}
//                 </span>
//               </div>
//             </DropdownMenuLabel>

//             <DropdownMenuSeparator />

//             <DropdownMenuGroup>
//               <DropdownMenuItem>
//                 <IconUserCircle />
//                 Account
//               </DropdownMenuItem>
//               <DropdownMenuItem>
//                 <IconNotification />
//                 Notifications
//               </DropdownMenuItem>

//               {userType === "Admin" && (
//                 <>
//                   <DropdownMenuSeparator />
//                   <DropdownMenuItem>
//                     <IconSettings />
//                     Admin Panel
//                   </DropdownMenuItem>
//                 </>
//               )}
//             </DropdownMenuGroup>

//             <DropdownMenuSeparator />

//             <DropdownMenuItem>
//               <IconLogout />
//               <LogoutButton />
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       </SidebarMenuItem>
//     </SidebarMenu>
//   )
// }


"use client"

import * as React from "react"
import {
  IconDotsVertical,
  IconLogout,
  IconNotification,
  IconUserCircle,
  IconSettings,
} from "@tabler/icons-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

import LogoutButton from "./logoutbutton"

import { db } from "../firebase/firebaseConfig"
import { doc, getDoc } from "firebase/firestore"
import { useAuth } from "../firebase/authContext"

import { useRouter } from "next/navigation"

export function NavUser({
  user,
}: {
  user: {
    name: string
    email: string
  }
}) {
  const { isMobile } = useSidebar()
  const { user: authUser } = useAuth()
  const [userType, setUserType] = React.useState<string | null>(null)
  const router = useRouter()

  React.useEffect(() => {
    const fetchUserType = async () => {
      if (!authUser?.uid) return

      try {
        const userRef = doc(db, "users", authUser.uid)
        const userSnap = await getDoc(userRef)

        if (userSnap.exists()) {
          const data = userSnap.data()
          setUserType(data.usertype || "member")
        } else {
          setUserType("member")
        }
      } catch (error) {
        console.error("Error fetching user type:", error)
      }
    }

    fetchUserType()
  }, [authUser])

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {user.email}
                </span>
              </div>
              <IconDotsVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="grid gap-0.5 px-1 py-1.5 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {user.email}
                </span>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem>
                <IconUserCircle />
                Account
              </DropdownMenuItem>

              <DropdownMenuItem>
                <IconNotification />
                Notifications
              </DropdownMenuItem>

              {userType === "Admin" && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push("/adminPanel")} 
                    className="cursor-pointer"
                  >
                    <IconSettings />
                    Admin Panel
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem>
              <IconLogout />
              <LogoutButton />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
