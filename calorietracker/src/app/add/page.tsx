'use client';
import { Button } from "@/components/ui/button";
import { auth } from '../firebase/firebaseConfig'; 
import React from 'react';
import AddForm from "../components/addForm";

export default function addScreen() {
  // const user = auth.currentUser;

  return (
    <div className="relative min-h-screen bg-white">
      <div className="absolute top-4 right-4 z-10">
        {/* <Button onClick={() => console.log(user ? user.uid : 'No user signed in')}>
          UID Checker
        </Button> */}
      </div>
      <div>
        <AddForm/>
      </div>
    </div>

  );
}
