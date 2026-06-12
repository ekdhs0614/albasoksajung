import * as serviceWorkerRegistration from './serviceWorkerRegistration';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

serviceWorkerRegistration.register();

window.addEventListener('appinstalled', () => {
  console.log('알바들의 속사정 앱이 홈 화면에 설치되었습니다!');
  if (window.gtag) {
    window.gtag('event', 'app_download', {
      'event_category': 'PWA',
      'event_label': 'Alba_Secret'
    });
  }
});

reportWebVitals();