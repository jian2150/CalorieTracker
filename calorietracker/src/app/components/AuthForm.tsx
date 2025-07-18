'use client';
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn, signUp } from '../firebase/authHandle';
import React from 'react';



type Props = {
  isSignIn: boolean
}

const AuthForm = ({ isSignIn }: Props) => {
  const [email, setEmail] = useState('123@gmail.com');
  const [password, setPassword] = useState('12345678');
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);


  // const handleSignIn = () => {
  //   console.log(email, password)
  //   if (isSignIn) {
  //     signIn(email, password)
  //       .then(user => {
  //         console.log(user.uid);
  //         router.push('/home');
  //       })
  //   } else {
  //     signUp(email, password)
  //       .then(user => {
  //         console.log(user);
  //         router.push('/home');
  //       })
  //   }
  // };
  const handleSignIn = async () => {
    setError(null);

    try {
      if (isSignIn) {
        const user = await signIn(email, password);
        console.log(user.uid);
        router.push('/home');
      } else {
        const user = await signUp(email, password);
        console.log(user.uid);
        router.push('/home');
      }
  } catch (err: unknown) {
    // ✅ Safe type guard without using `any`
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      typeof (err as Record<string, unknown>).code === 'string'
    ) {
      const code = (err as { code: string }).code;
        //   } catch (err: unknown) {
        //       if (
        //   err &&
        //   typeof err === 'object' &&
        //   'code' in err &&
        //   typeof (err as any).code === 'string'
        // ) {
        //   const code = (err as { code: string }).code;
        // } catch (err: unknown) {
        // if (err && typeof err === 'object' && 'code' in err) {
        //   const code = (err as { code: string }).code;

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
    //     <form onSubmit={handleSignIn}>
    //   <div className="flex flex-col gap-6">
    //     <div className="grid gap-2">
    //       <Label htmlFor="email">Email</Label>
    //       <Input
    //         id="email"
    //         type="email"
    //         placeholder="m@example.com"
    //         required
    //         value={email}
    //         onChange={(e) => setEmail(e.target.value)}
    //       />
    //     </div>
    //     <div className="grid gap-2">
    //       <div className="flex items-center">
    //         <Label htmlFor="password">Password</Label>
    //         <a
    //           href="#"
    //           className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
    //         >
    //           Forgot your password?
    //         </a>
    //       </div>
    //       <Input
    //         id="password"
    //         type="password"
    //         required
    //         value={password}
    //         onChange={(e) => setPassword(e.target.value)}
    //       />
    //     </div>
    //   </div>
    // </form>

    <div className="bg-white min-h-screen flex justify-center pt-[450px]">
      <Card className="w-full max-w-sm">
        <CardHeader>
          {error && (
            <p className="text-sm text-red-600 font-medium pt-2">
              {error}
            </p>
          )}
          <CardTitle>
            {isSignIn ? 'Login to your account' : 'Create your account'}
          </CardTitle>
          <CardDescription>
            {isSignIn ? ' Enter your email below to login to your account' : 'Enter your email below to create your account'}
          </CardDescription>
          {/* <CardAction> */}
          <Button
            variant="link"
            onClick={() => router.push(isSignIn ? '/signup' : '/')}
          >
            {isSignIn ? 'Sign Up' : 'Sign In'}
          </Button>

          {/* </CardAction> */}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignIn}>
            <div className="flex flex-col gap-6">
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
                  {/* <a
                    href="#"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </a> */}
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          {/* <Button type="submit" className="w-full">
            Login
          </Button> */}
          <Button
            onClick={handleSignIn}
          >
            {isSignIn ? "Sign In" : "Sign Up"}
          </Button>
          {/* <Button variant="outline" className="w-full">
            Login with Google
          </Button> */}
        </CardFooter>
      </Card>
    </div>

  )
}
export default AuthForm
