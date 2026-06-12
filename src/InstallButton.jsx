import React, { useState, useEffect } from 'react';
// 우리의 아이콘 이미지를 불러옵니다 (public 폴더에 있는 logo192.png 활용)
import albaIcon from './logo192.png'; 

// 이 스타일은 예시입니다. 팀의 CSS 스타일에 맞춰 수정해서 쓰세요!
const InstallButtonBlock = `
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  padding: 16px;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
`;

const ContentWrapper = `
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 600px;
`;

const IconImage = `
  width: 48px;
  height: 48px;
  border-radius: 12px;
  margin-right: 12px;
  object-fit: cover;
`;

const TextBlock = `
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const AppName = `
  font-size: 16px;
  font-weight: bold;
  color: #000;
`;

const AppDesc = `
  font-size: 12px;
  color: #666;
`;

const Button = `
  background-color: #ffcc00; // '알바들의 속사정' 테마 컬러 (가정)
  color: #000;
  border: none;
  border-radius: 20px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
`;

const CloseButton = `
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
  margin-left: 12px;
`;

const InstallButton = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    // 스마트폰 브라우저가 설치 신호를 보내면 이를 저장하고 버튼을 보여줍니다.
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowButton(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // 사용자가 이미 설치를 완료했거나 취소했을 때 버튼을 숨기는 처리가 필요할 수 있습니다.
    const handleAppInstalled = () => {
      console.log('앱이 성공적으로 설치되었습니다.');
      setShowButton(false);
      // 아까 만든 Firebase 다운로드 수 카운트 코드는 index.js에 있으니 여기선 생략합니다.
    };
    window.addEventListener('appinstalled', handleAppInstalled);


    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('사용자가 설치를 승인했습니다.');
    } else {
      console.log('사용자가 설치를 거부했습니다.');
    }
    setDeferredPrompt(null);
    setShowButton(false);
  };

  const handleClose = () => {
    setShowButton(false);
  };

  if (!showButton) return null;

  return (
    // 이 컴포넌트를 사용 중인 CSS 방식에 맞게 렌더링하세요.
    // 예시는 styled-components 스타일을 가정하고 백틱(``)으로 스타일을 정의한 경우입니다.
    <div style={InstallButtonBlock}>
      <div style={ContentWrapper}>
        <img style={IconImage} src={albaIcon} alt="알바속사정 아이콘" />
        <div style={TextBlock}>
          <span style={AppName}>알바들의 속사정</span>
          <span style={AppDesc}>당신의 폰에 다운로드하고 바로 확인하세요!</span>
        </div>
        <button style={Button} onClick={handleInstallClick}>앱 다운로드</button>
        <button style={CloseButton} onClick={handleClose}>X</button>
      </div>
    </div>
  );
};

export default InstallButton;