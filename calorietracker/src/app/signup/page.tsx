'use client';
import React from 'react';
import Image from "next/image";
import  AuthForm  from "../components/AuthForm";

export default function SignUpScreen() {
  return (
    <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <AuthForm isSignIn={false}/>
    </div>
  );
}
