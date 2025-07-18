import React from 'react';
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation";
import { logOut } from '../firebase/authHandle';
import { auth } from '../firebase/firebaseConfig';

const LogoutButton = () => {
    const router = useRouter();

    const handleLogout = () => {
        logOut()
            .then(() => {
                console.log('User signed out successfully');
                console.log(auth.currentUser)
                router.replace('/');
            })
            .catch((error: { message: string | undefined; }) => {
                console.log("signout failed", error.message);
            });
    };

    return (

    <div className="flex flex-wrap items-center gap-2 md:flex-row">
      <Button onClick={handleLogout}>
        Logout
        </Button>
    </div>
  )
}
            export default LogoutButton