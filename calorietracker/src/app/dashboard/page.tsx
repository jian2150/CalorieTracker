// 'use client';

// import { useEffect, useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { onAuthStateChanged } from 'firebase/auth';
// import { auth } from '../firebase/firebaseConfig';
// import LogoutButton from '../components/logoutbutton';
// import { Button } from '@/components/ui/button';
// import { CalorieGauge } from '../components/guage';

// export default function Home() {
//   const router = useRouter();
//   const [uidChecked, setUidChecked] = useState(false);
//   const user = auth.currentUser;

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
//       if (currentUser) {
//         console.log('User is signed in:', currentUser.uid);
//         setUidChecked(true);
//       } else {
//         console.log('No user. Redirecting...');
//         router.replace('/');
//       }
//     });

//     return () => unsubscribe();
//   }, [router]);

//   if (!uidChecked) {
//     return (
//       <div className="flex justify-center items-center min-h-screen">
//         <p className="text-gray-500">Checking user session...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="relative min-h-screen bg-white">
//       <div className="absolute top-4 right-4 z-10">
//         <Button onClick={() => console.log(user?.uid ?? 'No UID')}>
//           UID Checker
//         </Button>
//       </div>

//       <div className="flex flex-col items-center justify-center h-full p-8">
//         <LogoutButton />
//         <CalorieGauge />
//       </div>
//       <div className="flex flex-col items-center justify-center h-full p-8">
//         <Button onClick={() => router.replace('/add')}>
//           add intake        
//           </Button>
//       </div>
//     </div>
//   );
// }

"use client"
import { AppSidebar } from "../components/appsidebar"
// import { ChartAreaInteractive } from "../components/chartarea"
// import { DataTable } from "../components/datatable"
// import { SectionCards } from "../components/sectioncards"
import { SiteHeader } from "../components/header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

// import data from "./data.json"
// import { Button } from "@/components/ui/button"
// import { auth } from "../firebase/firebaseConfig"
import { CalorieGauge } from "../components/guage"

export default function Page() {

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
     <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
               <CalorieGauge />
              {/* <SectionCards /> */}
              </div>
              {/* <DataTable data={data} /> */}
            </div>
          </div>
        </div>

      </SidebarInset>
     </SidebarProvider>
  )
}
