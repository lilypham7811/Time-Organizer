import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "steady-elysium-6wjkk",
  appId: "1:960540574501:web:efef18a24bbbc769d6d0cc",
  apiKey: "AIzaSyC6-nu1sF0ID9J4Su__e9wgXVVwpiCTHxs",
  authDomain: "steady-elysium-6wjkk.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-scheduletracker-66809b3c-7cbc-4c3c-b629-97e548cce66f",
  storageBucket: "steady-elysium-6wjkk.firebasestorage.app",
  messagingSenderId: "960540574501",
  measurementId: ""
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

export { app, auth, db };

