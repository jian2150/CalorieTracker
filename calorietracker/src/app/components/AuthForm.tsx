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

// function hasErrorCode(error: unknown): error is { code: string } {
//   return (
//     typeof error === "object" &&
//     error !== null &&
//     "code" in error &&
//     typeof (error as Record<string, unknown>).code === "string"
//   );
// }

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
//       if (hasErrorCode(err)) {
//         const code = err.code;
//         if (isSignIn) {
//           if (code === 'auth/user-not-found' || code === 'auth/wrong-password') {
//             setError('Invalid email or password');
//           } else if (code === 'auth/invalid-email') {
//             setError('Invalid email format');
//           } else {
//             setError('Sign in failed. Please try again.');
//           }
//         } else {
//           if (code === 'auth/email-already-in-use') {
//             setError('Email already in use');
//           } else if (code === 'auth/invalid-email') {
//             setError('Invalid email format');
//           } else if (code === 'auth/weak-password') {
//             setError('Password should be at least 6 characters');
//           } else {
//             setError('Sign up failed. Please try again.');
//           }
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
//               {!isSignIn && (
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
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { signIn, signUp, sendOTP, verifyOTP, createRecaptchaVerifier } from "../firebase/authHandle";
import { db } from "../firebase/firebaseConfig";
import { doc, setDoc, getDoc } from "firebase/firestore";
import React from "react";
import { ConfirmationResult, RecaptchaVerifier } from "firebase/auth";

import { useAuth } from "../firebase/authContext";

function hasErrorCode(error: unknown): error is { code: string } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as Record<string, unknown>).code === "string"
  );
}

type Props = { isSignIn: boolean };

const AuthForm = ({ isSignIn }: Props) => {
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("123@gmail.com");
  const [password, setPassword] = useState("12345678");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingOTP, setLoadingOTP] = useState(false);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [loading, user, router]);

  // Initialize reCAPTCHA verifier when switching to phone auth
  useEffect(() => {
    if (authMethod === "phone" && !recaptchaVerifierRef.current) {
      // Wait for DOM to be ready and container to exist
      const timer = setTimeout(() => {
        const container = document.getElementById("recaptcha-container");
        if (!container) {
          console.error("reCAPTCHA container not found");
          return;
        }

        // Clear any existing content
        container.innerHTML = "";

        try {
          recaptchaVerifierRef.current = createRecaptchaVerifier("recaptcha-container");
          // Render the reCAPTCHA widget
          recaptchaVerifierRef.current.render().catch((error) => {
            console.error("Error rendering reCAPTCHA:", error);
            setError("Failed to render reCAPTCHA. Please refresh the page.");
          });
        } catch (error) {
          console.error("Error initializing reCAPTCHA:", error);
          setError("Failed to initialize reCAPTCHA. Please refresh the page.");
        }
      }, 300);

      return () => {
        clearTimeout(timer);
        if (recaptchaVerifierRef.current) {
          try {
            recaptchaVerifierRef.current.clear();
          } catch (error) {
            // Ignore errors during cleanup
          }
          recaptchaVerifierRef.current = null;
        }
      };
    }

    return () => {
      if (recaptchaVerifierRef.current && authMethod !== "phone") {
        try {
          recaptchaVerifierRef.current.clear();
        } catch (error) {
          // Ignore errors during cleanup
        }
        recaptchaVerifierRef.current = null;
      }
    };
  }, [authMethod]);

  const handleSendOTP = async () => {
    setError(null);
    const digitsOnly = phoneNumber.replace(/\D/g, "");
    
    if (!phoneNumber.trim()) {
      setError("Please enter your phone number");
      return;
    }

    // Validate phone number is 10 digits
    if (digitsOnly.length !== 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }

    // Format phone number (automatically add +1)
    const formattedPhone = `+1${digitsOnly}`;

    if (!recaptchaVerifierRef.current) {
      setError("reCAPTCHA not initialized. Please refresh the page.");
      return;
    }

    setLoadingOTP(true);
    try {
      const confirmation = await sendOTP(formattedPhone, recaptchaVerifierRef.current);
      setConfirmationResult(confirmation);
      setOtpSent(true);
      setError(null);
    } catch (err: unknown) {
      if (hasErrorCode(err)) {
        const code = err.code;
        if (code === "auth/invalid-phone-number") {
          setError("Invalid phone number. Please enter a valid 10-digit US/Canada phone number.");
        } else if (code === "auth/too-many-requests") {
          setError("Too many requests. Please try again later.");
        } else {
          setError("Failed to send OTP. Please try again.");
        }
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoadingOTP(false);
    }
  };

  const handleVerifyOTP = async () => {
    setError(null);
    if (!otp.trim() || otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }

    if (!confirmationResult) {
      setError("OTP session expired. Please request a new OTP.");
      return;
    }

    try {
      const user = await verifyOTP(confirmationResult, otp);
      
      // For sign up, save user data
      if (!isSignIn) {
        if (!name.trim()) {
          setError("Please enter your name");
          return;
        }
        await setDoc(doc(db, "users", user.uid), {
          phoneNumber: `+1${phoneNumber.replace(/\D/g, "")}`,
          name: name.trim(),
        });
      } else {
        // For sign in, check if user exists in database, if not create entry
        const userDoc = doc(db, "users", user.uid);
        const userData = await getDoc(userDoc);
        if (!userData.exists()) {
          await setDoc(userDoc, {
            phoneNumber: `+1${phoneNumber.replace(/\D/g, "")}`,
          });
        }
      }

      console.log(user.uid);
      router.push("/dashboard");
    } catch (err: unknown) {
      if (hasErrorCode(err)) {
        const code = err.code;
        if (code === "auth/invalid-verification-code") {
          setError("Invalid OTP. Please try again.");
        } else if (code === "auth/code-expired") {
          setError("OTP expired. Please request a new one.");
        } else {
          setError("Verification failed. Please try again.");
        }
      } else {
        setError("An unexpected error occurred");
      }
    }
  };

  const handleAuth = async () => {
    if (authMethod === "phone") {
      if (!otpSent) {
        await handleSendOTP();
      } else {
        await handleVerifyOTP();
      }
      return;
    }

    // Email authentication
    setError(null);
    try {
      if (isSignIn) {
        const user = await signIn(email, password);
        console.log(user.uid);
        router.push("/dashboard");
      } else {
        if (!name.trim()) {
          setError("Please enter your name");
          return;
        }
        const user = await signUp(email, password);
        await setDoc(doc(db, "users", user.uid), {
          email,
          name: name.trim(),
        });
        console.log(user.uid);
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      if (hasErrorCode(err)) {
        const code = err.code;
        if (isSignIn) {
          if (code === "auth/user-not-found" || code === "auth/wrong-password") {
            setError("Invalid email or password");
          } else if (code === "auth/invalid-email") {
            setError("Invalid email format");
          } else {
            setError("Sign in failed. Please try again.");
          }
        } else {
          if (code === "auth/email-already-in-use") {
            setError("Email already in use");
          } else if (code === "auth/invalid-email") {
            setError("Invalid email format");
          } else if (code === "auth/weak-password") {
            setError("Password should be at least 6 characters");
          } else {
            setError("Sign up failed. Please try again.");
          }
        }
      } else {
        setError("An unexpected error occurred");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p>Checking session...</p>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen flex justify-center pt-[450px]">
      <Card className="w-full max-w-sm">
        <CardHeader>
          {error && (
            <p className="text-sm text-red-600 font-medium pt-2">{error}</p>
          )}
          <CardTitle>
            {isSignIn ? "Login to your account" : "Create your account"}
          </CardTitle>
          <CardDescription>
            {isSignIn
              ? "Enter your credentials below to login to your account"
              : "Enter your details to create your account"}
          </CardDescription>
          <div className="flex gap-2 mt-2">
            <Button
              type="button"
              variant={authMethod === "email" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setAuthMethod("email");
                setOtpSent(false);
                setOtp("");
                setError(null);
              }}
            >
              Email
            </Button>
            <Button
              type="button"
              variant={authMethod === "phone" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setAuthMethod("phone");
                setOtpSent(false);
                setOtp("");
                setError(null);
              }}
            >
              Phone
            </Button>
          </div>
          <Button
            variant="link"
            onClick={() => {
              router.push(isSignIn ? "/signup" : "/");
              setOtpSent(false);
              setOtp("");
            }}
          >
            {isSignIn ? "Sign Up" : "Sign In"}
          </Button>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAuth();
            }}
          >
            <div className="flex flex-col gap-6">
              {authMethod === "email" ? (
                <>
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
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <Button type="submit">
                    {isSignIn ? "Sign In" : "Sign Up"}
                  </Button>
                </>
              ) : (
                <>
                  {!isSignIn && (
                    <div className="grid gap-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        placeholder="Your name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={otpSent}
                      />
                    </div>
                  )}
                  {!otpSent ? (
                    <>
                      <div className="grid gap-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500 font-medium">+1</span>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="234567890"
                            required
                            value={phoneNumber.replace(/^\+1/, "")}
                            onChange={(e) => {
                              const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                              setPhoneNumber(digitsOnly);
                            }}
                            maxLength={10}
                            className="flex-1"
                          />
                        </div>
                        <p className="text-xs text-gray-500">
                          US/Canada (+1) - Enter your 10-digit phone number
                        </p>
                      </div>
                      <div 
                        id="recaptcha-container" 
                        ref={recaptchaContainerRef}
                        className="flex justify-center"
                      ></div>
                      <Button type="submit" disabled={loadingOTP}>
                        {loadingOTP ? "Sending..." : "Send OTP"}
                      </Button>
                    </>
                  ) : (
                    <>
                      <div className="grid gap-2">
                        <Label htmlFor="otp">Enter OTP</Label>
                        <Input
                          id="otp"
                          type="text"
                          placeholder="123456"
                          required
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          maxLength={6}
                        />
                        <p className="text-xs text-gray-500">
                          Enter the 6-digit code sent to +1{phoneNumber}
                        </p>
                      </div>
                      <Button type="submit">
                        {isSignIn ? "Sign In" : "Sign Up"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setOtpSent(false);
                          setOtp("");
                          setPhoneNumber("");
                          setConfirmationResult(null);
                          setError(null);
                        }}
                      >
                        Change Phone Number
                      </Button>
                    </>
                  )}
                </>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthForm;
