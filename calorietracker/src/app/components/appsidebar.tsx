// "use client"

// import * as React from "react"
// import {
//   IconCamera,
//   IconDashboard,
//   IconDatabase,
//   IconFileAi,
//   IconFileDescription,

//   IconHistory,
//   IconInnerShadowTop,
//   IconListDetails,
//   IconMeat,
//   IconReport,
  
//   IconSettings,
// } from "@tabler/icons-react"
// import { NavDocuments } from "./navdocuments"
// import { NavMain } from "./navmain"
// import { NavSecondary } from "./navsecond"
// import { NavUser } from "./navuser"
// import {
//   Sidebar,
//   SidebarContent,
//   SidebarFooter,
//   SidebarHeader,
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
// } from "@/components/ui/sidebar"
// import { useEffect, useState } from "react"
// import { doc, getDoc } from "firebase/firestore"
// import { onAuthStateChanged } from "firebase/auth"
// import { auth, db } from "@/app/firebase/firebaseConfig"

// const data = {
//   navMain: [
//     { title: "Dashboard", url: "/dashboard", icon: IconDashboard },
//     { title: "Goals ", url: "#", icon: IconListDetails },
//     { title: "History", url: "/history", icon: IconHistory },
//     { title: "Meals", url: "/meals", icon: IconMeat },

//   ],
//   navClouds: [
//     {
//       title: "Capture",
//       icon: IconCamera,
//       isActive: true,
//       url: "#",
//       items: [
//         { title: "Active Proposals", url: "#" },
//         { title: "Archived", url: "#" },
//       ],
//     },
//     {
//       title: "Proposal",
//       icon: IconFileDescription,
//       url: "#",
//       items: [
//         { title: "Active Proposals", url: "#" },
//         { title: "Archived", url: "#" },
//       ],
//     },
//     {
//       title: "Prompts",
//       icon: IconFileAi,
//       url: "#",
//       items: [
//         { title: "Active Proposals", url: "#" },
//         { title: "Archived", url: "#" },
//       ],
//     },
//   ],
//   navSecondary: [
//     { title: "Settings", url: "#", icon: IconSettings },
//   ],
//   documents: [
//     { name: "Data Library", url: "#", icon: IconDatabase },
//     { name: "Reports", url: "#", icon: IconReport },

//   ],
// }

// export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
//   const [user, setUser] = useState<{ name: string; email: string } | null>(null)

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
//       if (firebaseUser) {
//         const userRef = doc(db, "users", firebaseUser.uid)
//         const userSnap = await getDoc(userRef)
//         if (userSnap.exists()) {
//           const userData = userSnap.data()
//           setUser({
//             name: userData.name || "Unnamed",
//             email: firebaseUser.email || "No email",
//           })
//         }
//       }
//     })
//     return () => unsubscribe()
//   }, [user])

//   return (
//     <Sidebar collapsible="offcanvas" {...props}>
//       <SidebarHeader>
//         <SidebarMenu>
//           <SidebarMenuItem>
//             <SidebarMenuButton
//               asChild
//               className="data-[slot=sidebar-menu-button]:!p-1.5"
//             >
//               <a href="#">
//                 <IconInnerShadowTop className="!size-5" />
//                 <span className="text-base font-semibold">CalorieTracker</span>
//               </a>
//             </SidebarMenuButton>
//           </SidebarMenuItem>
//         </SidebarMenu>
//       </SidebarHeader>
//       <SidebarContent>
//         <NavMain items={data.navMain} />
//         <NavDocuments items={data.documents} />
//         <NavSecondary items={data.navSecondary} className="mt-auto" />
//       </SidebarContent>
//       <SidebarFooter>
//         {user && <NavUser user={user} />}
//       </SidebarFooter>
//     </Sidebar>
//   )
// }


"use client";

import * as React from "react";
import {
  IconCamera,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconHistory,
  IconInnerShadowTop,
  IconListDetails,
  IconMeat,
  IconReport,
  IconSettings,
} from "@tabler/icons-react";
import { NavDocuments } from "./navdocuments";
import { NavMain } from "./navmain";
import { NavSecondary } from "./navsecond";
import { NavUser } from "./navuser";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { useAuth } from "../firebase/authContext";

import { db } from "@/app/firebase/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

const data = {
  navMain: [
    { title: "Dashboard", url: "/dashboard", icon: IconDashboard },
    { title: "Goals ", url: "#", icon: IconListDetails },
    { title: "History", url: "/history", icon: IconHistory },
    { title: "Meals", url: "/meals", icon: IconMeat },
  ],
  navClouds: [
    {
      title: "Capture",
      icon: IconCamera,
      isActive: true,
      url: "#",
      items: [
        { title: "Active Proposals", url: "#" },
        { title: "Archived", url: "#" },
      ],
    },
    {
      title: "Proposal",
      icon: IconFileDescription,
      url: "#",
      items: [
        { title: "Active Proposals", url: "#" },
        { title: "Archived", url: "#" },
      ],
    },
    {
      title: "Prompts",
      icon: IconFileAi,
      url: "#",
      items: [
        { title: "Active Proposals", url: "#" },
        { title: "Archived", url: "#" },
      ],
    },
  ],
  navSecondary: [{ title: "Settings", url: "#", icon: IconSettings }],
  documents: [
    // { name: "Data Library", url: "#", icon: IconDatabase },
    // { name: "Reports", url: "#", icon: IconReport },
  ],
};

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { user, loading } = useAuth(); 
  const [profile, setProfile] = React.useState<{ name: string; email: string } | null>(null);

  React.useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      if (!user) {
        setProfile(null);
        return;
      }
      try {
        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);

        const nameFromDoc = snap.exists() ? (snap.data() as any)?.name : undefined;
        const finalName = nameFromDoc ?? user.displayName ?? "Unnamed";
        const finalEmail = user.email ?? "No email";

        if (!cancelled) {
          setProfile({ name: finalName, email: finalEmail });
        }
      } catch {
        if (!cancelled) {
          setProfile({
            name: user.displayName ?? "Unnamed",
            email: user.email ?? "No email",
          });
        }
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:!p-1.5">
              <a href="#">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">CalorieTracker</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>

      <SidebarFooter>
        {/* show NavUser only when we know there is a signed-in user */}
        {!loading && profile && <NavUser user={profile} />}
      </SidebarFooter>
    </Sidebar>
  );
}
