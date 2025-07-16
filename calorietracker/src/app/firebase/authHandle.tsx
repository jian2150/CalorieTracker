import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut  } from 'firebase/auth';
import { auth, db } from './firebaseConfig'

export const signUp = (email: string, password: string) => {
  return createUserWithEmailAndPassword(auth, email, password).then(res => res.user);
};

export const signIn = (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password).then(res => res.user);
};

export const logOut = () => {
  return signOut(auth);
};