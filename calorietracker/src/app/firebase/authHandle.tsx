import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  signInWithPhoneNumber,
  ConfirmationResult,
  RecaptchaVerifier
} from 'firebase/auth';
import { auth, } from './firebaseConfig'

export const signUp = (email: string, password: string) => {
  return createUserWithEmailAndPassword(auth, email, password).then(res => res.user);
};

export const signIn = (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password).then(res => res.user);
};

export const logOut = () => {
  return signOut(auth);
};

// Phone number authentication
export const sendOTP = async (phoneNumber: string, recaptchaVerifier: RecaptchaVerifier): Promise<ConfirmationResult> => {
  return signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
};

export const verifyOTP = async (confirmationResult: ConfirmationResult, code: string) => {
  return confirmationResult.confirm(code).then(res => res.user);
};

export const createRecaptchaVerifier = (elementId: string): RecaptchaVerifier => {
  return new RecaptchaVerifier(auth, elementId, {
    size: 'normal',
    callback: () => {
      // reCAPTCHA solved, allow signInWithPhoneNumber
    },
    'expired-callback': () => {
      // Response expired. Ask user to solve reCAPTCHA again.
      console.log('reCAPTCHA expired');
    },
    'error-callback': () => {
      // Error occurred. Ask user to solve reCAPTCHA again.
      console.log('reCAPTCHA error');
    },
  });
};