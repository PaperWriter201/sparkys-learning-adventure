import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyArZXK7-2bKO22AB1gHIE9m4u1-6lbZmo8",
  authDomain: "sparky-academy.firebaseapp.com",
  projectId: "sparky-academy",
  storageBucket: "sparky-academy.firebasestorage.app",
  messagingSenderId: "825015220210",
  appId: "1:825015220210:web:bdc7eec031144a008f1d6b",
  measurementId: "G-7ZJLDPTXFS"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const db = getFirestore(app);

export { app, analytics, auth, googleProvider, db };
