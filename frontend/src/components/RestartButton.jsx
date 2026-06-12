import React, { useState } from 'react';
import './RestartButton.css';

function RestartButton() {
  const [isRestarting, setIsRestarting] = useState(false);
  const [message, setMessage] = useState('');

  const handleRestart = async () => {
    if (!window.confirm('서버를 재시작하시겠습니까?\n잠시 동안 연결이 끊어집니다.')) {
      return;
    }

    setIsRestarting(true);
    setMessage('서버 재시작 중...');

    try {
      const response = await fetch('http://localhost:5000/api/system/restart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('✅ 서버가 재시작됩니다. 5초 후 페이지가 새로고침됩니다.');
        
        // 5초 후 페이지 새로고침
        setTimeout(() => {
          window.location.reload();
        }, 5000);
      } else {
        setMessage('❌ 재시작 실패: ' + data.message);
        setIsRestarting(false);
      }
    } catch (error) {
      setMessage('❌ 서버 연결 실패: ' + error.message);
      setIsRestarting(false);
    }
  };

  return (
    <div className="restart-button-container">
      <button 
        className={`restart-button ${isRestarting ? 'restarting' : ''}`}
        onClick={handleRestart}
        disabled={isRestarting}
      >
        {isRestarting ? '🔄 재시작 중...' : '🔄 서버 재시작'}
      </button>
      {message && (
        <div className={`restart-message ${message.includes('✅') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}
    </div>
  );
}

export default RestartButton;
