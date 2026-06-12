import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"; 
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyAxGH4ibkRF7UNoSEk1f3KswHcSKoNhGoI",
  authDomain: "albasoksajung.firebaseapp.com",
  projectId: "albasoksajung",
  storageBucket: "albasoksajung.firebasestorage.app",
  messagingSenderId: "653901581392",
  appId: "1:653901581392:web:d3671a468838135c199555",
  measurementId: "G-SN3K9VF083"
};

const app = initializeApp(firebaseConfig);

// 이제 대시보드로 사용자 수를 실시간 전송하는 센서를 가동합니다!
export const analytics = getAnalytics(app);
export const auth = getAuth(app); 
