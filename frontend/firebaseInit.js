import { initializeApp } from "firebase/app";
// 필요한 서비스(예: Firestore, Auth 등) 가져오기

const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "albasoksajung.firebaseapp.com",
  projectId: "albasoksajung",
  storageBucket: "albasoksajung.appspot.com",
  messagingSenderId: "12345678",
  appId: "1:123456:web:abc123"
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);
export default app;