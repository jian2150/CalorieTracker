import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';


const FirebaseConfig = {
  apiKey: "AIzaSyDUNKRgEwp_y8x1Iizxf7NlsJUjsQ9XtlU",
  authDomain: "calorietracker-929b7.firebaseapp.com",
  projectId: "calorietracker-929b7",
  storageBucket: "calorietracker-929b7.firebasestorage.app",
  messagingSenderId: "1049615024371",
  appId: "1:1049615024371:web:5d10e612fd616387f6b786",
  measurementId: "G-XRVVRX2XJW"
};

const app = initializeApp(FirebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app); 