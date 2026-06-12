import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

const root = ReactDOM.createRoot(document.getElementById('root'));

const renderApp = () => {
  console.log('🎨 App 렌더링 시작');
  console.log('✅ Kakao SDK 상태:', {
    kakao: !!window.kakao,
    maps: !!window.kakao?.maps,
    services: !!window.kakao?.maps?.services,
    Places: !!window.kakao?.maps?.services?.Places
  });
  
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
};

// 카카오 맵 SDK 로드 완료 후 앱 렌더링
console.log('🔄 카카오 지도 SDK 로딩 중...');

// SDK 스크립트가 로드되었는지 확인
const waitForKakao = setInterval(() => {
  if (window.kakao && window.kakao.maps) {
    clearInterval(waitForKakao);
    console.log('✅ 카카오 SDK 스크립트 로드 완료');
    
    // services 라이브러리 로드 확인 후 앱 실행
    window.kakao.maps.load(() => {
      console.log('✅ 카카오 Maps 초기화 완료');
      renderApp();
    });
  }
}, 100);

// 타임아웃 (10초 후 강제 실행)
setTimeout(() => {
  clearInterval(waitForKakao);
  if (!window.kakao || !window.kakao.maps) {
    console.warn('⚠️ 카카오 SDK 로드 실패, 앱만 실행');
  }
  renderApp();
}, 10000);
