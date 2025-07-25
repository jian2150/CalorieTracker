// 'use client';
// import AuthForm from "../components/AuthForm";
// import { Button } from "@/components/ui/button";
// import { auth } from '../firebase/firebaseConfig'; // adjust path if needed
// import React from 'react';

// export default function signInScreen() {
//   const user = auth.currentUser;

//   return (
//     <div className="relative min-h-screen bg-white">
//       <div className="absolute top-4 right-4 z-10">
//         <Button onClick={() => console.log(user ? user.uid : 'No user signed in')}>
//           UID Checker
//         </Button>
//       </div>
//       <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
//         <AuthForm isSignIn={true} />
//       </div>
//     </div>

//   );
// }
