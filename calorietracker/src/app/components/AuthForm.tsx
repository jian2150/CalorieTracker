// 'use client';
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { useRouter } from "next/navigation";
// import { useState } from "react";
// import { signIn, signUp } from '../firebase/authHandle';
// import { db } from "../firebase/firebaseConfig";                  
// import { doc, setDoc } from "firebase/firestore";               
// import React from 'react';

// type Props = { isSignIn: boolean }

// const AuthForm = ({ isSignIn }: Props) => {
//   const [name, setName] = useState('');                        
//   const [email, setEmail] = useState('123@gmail.com');
//   const [password, setPassword] = useState('12345678');
//   const router = useRouter();
//   const [error, setError] = useState<string | null>(null);

//   const handleSignIn = async () => {
//     setError(null);
//     try {
//       if (isSignIn) {
//         const user = await signIn(email, password);
//         console.log(user.uid);
//         router.push('/dashboard');
//       } else {
//         if (!name.trim()) {
//           setError('Please enter your name');
//           return;
//         }
//         const user = await signUp(email, password);
//         await setDoc(doc(db, "users", user.uid), {
//           email,
//           name: name.trim(),
//         });
//         console.log(user.uid);
//         router.push('/dashboard');
//       }
//     } catch (err: unknown) {
//       if (typeof err === 'object' && err && 'code' in err && typeof (err as any).code === 'string') {
//         const code = (err as any).code as string;
//         if (isSignIn) {
//           if (code === 'auth/user-not-found' || code === 'auth/wrong-password') setError('Invalid email or password');
//           else if (code === 'auth/invalid-email') setError('Invalid email format');
//           else setError('Sign in failed. Please try again.');
//         } else {
//           if (code === 'auth/email-already-in-use') setError('Email already in use');
//           else if (code === 'auth/invalid-email') setError('Invalid email format');
//           else if (code === 'auth/weak-password') setError('Password should be at least 6 characters');
//           else setError('Sign up failed. Please try again.');
//         }
//       } else {
//         setError('An unexpected error occurred');
//       }
//     }
//   };

//   return (
//     <div className="bg-white min-h-screen flex justify-center pt-[450px]">
//       <Card className="w-full max-w-sm">
//         <CardHeader>
//           {error && <p className="text-sm text-red-600 font-medium pt-2">{error}</p>}
//           <CardTitle>{isSignIn ? 'Login to your account' : 'Create your account'}</CardTitle>
//           <CardDescription>
//             {isSignIn ? ' Enter your email below to login to your account' : 'Enter your details to create your account'}
//           </CardDescription>
//           <Button variant="link" onClick={() => router.push(isSignIn ? '/signup' : '/')}>
//             {isSignIn ? 'Sign Up' : 'Sign In'}
//           </Button>
//         </CardHeader>

//         <CardContent>
//           <form
//             onSubmit={(e) => {
//               e.preventDefault();
//               handleSignIn();
//             }}
//           >
//             <div className="flex flex-col gap-6">
//               {!isSignIn && (                                          /* Name only for Sign Up */
//                 <div className="grid gap-2">
//                   <Label htmlFor="name">Name</Label>
//                   <Input
//                     id="name"
//                     placeholder="Your name"
//                     required
//                     value={name}
//                     onChange={(e) => setName(e.target.value)}
//                   />
//                 </div>
//               )}
//               <div className="grid gap-2">
//                 <Label htmlFor="email">Email</Label>
//                 <Input
//                   id="email"
//                   type="email"
//                   placeholder="m@example.com"
//                   required
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                 />
//               </div>
//               <div className="grid gap-2">
//                 <div className="flex items-center">
//                   <Label htmlFor="password">Password</Label>
//                 </div>
//                 <Input
//                   id="password"
//                   type="password"
//                   required
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                 />
//               </div>
//               <Button type="submit">{isSignIn ? "Sign In" : "Sign Up"}</Button>
//             </div>
//           </form>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }
// export default AuthForm;


'use client';
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn, signUp } from '../firebase/authHandle';
import { db } from "../firebase/firebaseConfig";                  
import { doc, setDoc } from "firebase/firestore";               
import React from 'react';

// Type guard to check if error has a string 'code' property
function hasErrorCode(error: unknown): error is { code: string } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as Record<string, unknown>).code === "string"
  );
}

type Props = { isSignIn: boolean }

const AuthForm = ({ isSignIn }: Props) => {
  const [name, setName] = useState('');                        
  const [email, setEmail] = useState('123@gmail.com');
  const [password, setPassword] = useState('12345678');
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setError(null);
    try {
      if (isSignIn) {
        const user = await signIn(email, password);
        console.log(user.uid);
        router.push('/dashboard');
      } else {
        if (!name.trim()) {
          setError('Please enter your name');
          return;
        }
        const user = await signUp(email, password);
        await setDoc(doc(db, "users", user.uid), {
          email,
          name: name.trim(),
        });
        console.log(user.uid);
        router.push('/dashboard');
      }
    } catch (err: unknown) {
      if (hasErrorCode(err)) {
        const code = err.code;
        if (isSignIn) {
          if (code === 'auth/user-not-found' || code === 'auth/wrong-password') {
            setError('Invalid email or password');
          } else if (code === 'auth/invalid-email') {
            setError('Invalid email format');
          } else {
            setError('Sign in failed. Please try again.');
          }
        } else {
          if (code === 'auth/email-already-in-use') {
            setError('Email already in use');
          } else if (code === 'auth/invalid-email') {
            setError('Invalid email format');
          } else if (code === 'auth/weak-password') {
            setError('Password should be at least 6 characters');
          } else {
            setError('Sign up failed. Please try again.');
          }
        }
      } else {
        setError('An unexpected error occurred');
      }
    }
  };

  return (
    <div className="bg-white min-h-screen flex justify-center pt-[450px]">
      <Card className="w-full max-w-sm">
        <CardHeader>
          {error && <p className="text-sm text-red-600 font-medium pt-2">{error}</p>}
          <CardTitle>{isSignIn ? 'Login to your account' : 'Create your account'}</CardTitle>
          <CardDescription>
            {isSignIn ? ' Enter your email below to login to your account' : 'Enter your details to create your account'}
          </CardDescription>
          <Button variant="link" onClick={() => router.push(isSignIn ? '/signup' : '/')}>
            {isSignIn ? 'Sign Up' : 'Sign In'}
          </Button>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSignIn();
            }}
          >
            <div className="flex flex-col gap-6">
              {!isSignIn && (
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="Your name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit">{isSignIn ? "Sign In" : "Sign Up"}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
export default AuthForm;

