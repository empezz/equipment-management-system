import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBQgcuPKQx1GnjKdCqm0-qyZ9dBMVKxCRc",
  authDomain: "equipment-system-2024.firebaseapp.com",
  projectId: "equipment-system-2024",
  storageBucket: "equipment-system-2024.firebasestorage.app",
  messagingSenderId: "567002119327",
  appId: "1:567002119327:web:f82305601fd2706a3df6aa"
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);

// Firestore 인스턴스 생성
export const db = getFirestore(app);

// Auth 인스턴스 생성
export const auth = getAuth(app);

export default app;
