import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult, type User } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

// Setup recaptcha verifier
export const setupRecaptcha = (containerId: string): RecaptchaVerifier => {
  return new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });
};

// Send OTP to phone number
export const sendOTP = async (phoneNumber: string, appVerifier: RecaptchaVerifier): Promise<ConfirmationResult> => {
  try {
    return await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
  } catch (error) {
    console.error("Error sending OTP: ", error);
    throw error;
  }
};

// Verify OTP
export const verifyOTP = async (confirmationResult: ConfirmationResult, code: string): Promise<User> => {
  try {
    const result = await confirmationResult.confirm(code);
    const user = result.user;
    
    // Check if user exists in Firestore, if not create
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        id: user.uid,
        phone: user.phoneNumber,
        role: 'citizen', // Default role
        createdAt: new Date().toISOString()
      });
    }
    
    return user;
  } catch (error) {
    console.error("Error verifying OTP: ", error);
    throw error;
  }
};

// Fetch user role
export const getUserRole = async (uid: string): Promise<string> => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data().role || 'citizen';
    }
    return 'citizen';
  } catch (error) {
    console.error("Error getting user role: ", error);
    return 'citizen';
  }
};
