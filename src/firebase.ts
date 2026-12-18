import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

// Public web configuration. Database access is protected by Firestore Security Rules.
const firebaseConfig = {
  apiKey: "AIzaSyAB5bvnHY2-34BecGbptfXLvEuHN2N07LI",
  authDomain: "dental-app-93092.firebaseapp.com",
  projectId: "dental-app-93092",
  storageBucket: "dental-app-93092.firebasestorage.app",
  messagingSenderId: "1004812278328",
  appId: "1:1004812278328:web:dd207a7d9ecfea594c24cd"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app, "us-central1");
