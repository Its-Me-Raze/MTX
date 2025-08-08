"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

// IMPORTANT: Replace this with your actual Firebase config
// It's recommended to use environment variables for this
const firebaseConfig = {
  apiKey: "AIzaSyCd8R1dVNkk_RJi8EICUAcfmypc7-qLwU8",
  authDomain: "elite-mindset-academy-4a0a4.firebaseapp.com",
  projectId: "elite-mindset-academy-4a0a4",
  storageBucket: "elite-mindset-academy-4a0a4.appspot.com",
  messagingSenderId: "135827443607",
  appId: "1:135827443607:web:39d37e26259ebb56e13ed2",
  measurementId: "G-0B3N0ZHE8S"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const storage = getStorage(app);
const db = getFirestore(app);

export { app, auth, storage, db };
