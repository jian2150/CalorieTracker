// 'use client';
// import Image from "next/image";
// import AuthForm from "../components/AuthForm";
// import LogoutButton from "../components/logoutbutton";
// import { Button } from "@/components/ui/button";
// import { auth } from "../firebase/firebaseConfig";
// import { useRouter } from "next/navigation";
// import { useEffect } from "react";

// export default function home() {
//   const router = useRouter();
//   const user = auth.currentUser;

//   useEffect(() => {
//     if (!user) {
//       router.replace('/');
//     }
//   }, [user, router]);



//   return (
//     <div className="relative min-h-screen bg-white">
//       <div className="absolute top-4 right-4 z-10">
//         <Button onClick={() => console.log(user ? user.uid : 'No user signed in')}>
//           UID Checker
//         </Button>
//       </div>
//       <div>
//         <LogoutButton />
//         kljjj
//       </div>
//     </div>


//   );
// }
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/firebaseConfig';
import LogoutButton from '../components/logoutbutton';
import { Button } from '@/components/ui/button';
import { CalorieGauge } from '../components/guage';

export default function Home() {
  const router = useRouter();
  const [uidChecked, setUidChecked] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        console.log('User is signed in:', currentUser.uid);
        setUidChecked(true);
      } else {
        console.log('No user. Redirecting...');
        router.replace('/');
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (!uidChecked) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-500">Checking user session...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-white">
      <div className="absolute top-4 right-4 z-10">
        <Button onClick={() => console.log(user?.uid ?? 'No UID')}>
          UID Checker
        </Button>
      </div>

      <div className="flex flex-col items-center justify-center h-full p-8">
        <LogoutButton />
        <CalorieGauge />
      </div>
      <div className="flex flex-col items-center justify-center h-full p-8">
        <Button onClick={() => router.replace('/add')}>
          add intake        
          </Button>
      </div>
    </div>
  );
}
