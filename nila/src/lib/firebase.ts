import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDCt6OTRSMGf3EEXFfOo6ksCjve1VBRvoQ",
  authDomain: "nilaapp-a0b77.firebaseapp.com",
  projectId: "nilaapp-a0b77",
  storageBucket: "nilaapp-a0b77.firebasestorage.app",
  messagingSenderId: "290540133569",
  appId: "1:290540133569:web:2c9b37c27732d2905fc840"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
