import React, { useState, useEffect } from 'react';
import '../styles/AdminApproval.css';

export default function AdminApproval() {
  const [verifications, setVerifications] = useState([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 비동기로 로드
    setTimeout(() => {
      loadAllVerifications();
      setLoading(false);
    }, 100);
  }, []);

  const loadAllVerifications = () => {
    try {
      const allVerifications = [];
      
      // 특정 알려진 사용자만 로드 (빠른 속도)
      const knownUserIds = [
        '69cfab4bfc69970c20d805dc' // 테스트 사용자
      ];
      
      knownUserIds.forEach(userId => {
        const key = `userShopVerifications_${userId}`;
        const rawData = localStorage.getItem(key);
        
        if (rawData) {
          try {
            const data = JSON.parse(rawData);
            if (Array.isArray(data)) {
              data.forEach(cert => {
                if (cert && cert.shopName) {
                  allVerifications.push({
                    userId,
                    ...cert,
                    key
                  });
                }
              });
            }
          } catch (e) {
            console.warn(`사용자 ${userId} 파싱 실패:`, e);
          }
        }
      });
      
      // 전체 localStorage 스캔 (백그라운드)
      setTimeout(() => {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('userShopVerifications_') && !knownUserIds.includes(key.replace('userShopVerifications_', ''))) {
            const userId = key.replace('userShopVerifications_', '');
            const rawData = localStorage.getItem(key);
            
            if (rawData) {
              try {
                const data = JSON.parse(rawData);
                if (Array.isArray(data)) {
                  data.forEach(cert => {
                    if (cert && cert.shopName) {
                      allVerifications.push({
                        userId,
                        ...cert,
                        key
                      });
                    }
                  });
                }
              } catch (e) {
                console.warn(`사용자 ${userId} 파싱 실패:`, e);
              }
            }
          }
        }
        
        setVerifications(allVerifications);
        const approved = allVerifications.filter(v => v.status === 'approved').length;
        setApprovedCount(approved);
      }, 0);
      
      setVerifications(allVerifications);
      const approved = allVerifications.filter(v => v.status === 'approved').length;
      setApprovedCount(approved);
      
      console.log('✅ 로드된 인증:', allVerifications.length, '개');
    } catch (error) {
      console.error('❌ 인증 데이터 로드 실패:', error);
    }
  };

  const approveVerification = (userId, shopName) => {
    const key = `userShopVerifications_${userId}`;
    const currentData = JSON.parse(localStorage.getItem(key) || '[]');
    
    const updated = currentData.map(cert => {
      if (cert.shopName === shopName) {
        return { ...cert, status: 'approved' };
      }
      return cert;
    });
    
    localStorage.setItem(key, JSON.stringify(updated));
    
    // UI 업데이트
    const newVerifications = verifications.map(v => {
      if (v.userId === userId && v.shopName === shopName) {
        return { ...v, status: 'approved' };
      }
      return v;
    });
    
    setVerifications(newVerifications);
    const approved = newVerifications.filter(v => v.status === 'approved').length;
    setApprovedCount(approved);
    
    alert(`✅ ${shopName}이(가) 승인되었습니다!`);
  };

  const rejectVerification = (userId, shopName) => {
    const key = `userShopVerifications_${userId}`;
    const currentData = JSON.parse(localStorage.getItem(key) || '[]');
    
    const updated = currentData.filter(cert => cert.shopName !== shopName);
    
    localStorage.setItem(key, JSON.stringify(updated));
    
    const newVerifications = verifications.filter(v => !(v.userId === userId && v.shopName === shopName));
    setVerifications(newVerifications);
    
    alert(`❌ ${shopName} 인증이 거절되었습니다.`);
  };

  const pendingVerifications = verifications.filter(v => v.status === 'pending');
  const approvedVerifications = verifications.filter(v => v.status === 'approved');

  return (
    <div className="admin-approval-container">
      {loading ? (
        <div className="loading-screen">
          <div className="spinner"></div>
          <p>데이터 로드 중...</p>
        </div>
      ) : (
        <>
      <div className="admin-header">
        <h1>🔐 인증 관리</h1>
        <button onClick={loadAllVerifications} className="reload-btn">🔄 새로고침</button>
        <div className="stats">
          <div className="stat">
            <span className="stat-label">승인 대기</span>
            <span className="stat-value pending">{pendingVerifications.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">승인 완료</span>
            <span className="stat-value approved">{approvedCount}</span>
          </div>
        </div>
      </div>

      {/* 승인 대기 목록 */}
      <div className="admin-section">
        <h2>⏳ 승인 대기 ({pendingVerifications.length})</h2>
        {pendingVerifications.length > 0 ? (
          <div className="verifications-list">
            {pendingVerifications.map((cert, idx) => (
              <div key={idx} className="verification-card pending-card">
                <div className="cert-info">
                  <h3>{cert.shopName}</h3>
                  <p className="cert-address">📍 {cert.shopAddress}</p>
                  <p className="cert-date">📅 {new Date(cert.verifiedAt).toLocaleDateString('ko-KR')}</p>
                  <p className="cert-user">👤 사용자 ID: {cert.userId.substring(0, 8)}...</p>
                </div>
                <div className="cert-actions">
                  <button 
                    className="btn-approve"
                    onClick={() => approveVerification(cert.userId, cert.shopName)}
                  >
                    승인
                  </button>
                  <button 
                    className="btn-reject"
                    onClick={() => rejectVerification(cert.userId, cert.shopName)}
                  >
                    거절
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-message">승인 대기 중인 인증이 없습니다.</p>
        )}
      </div>

      {/* 승인 완료 목록 */}
      <div className="admin-section">
        <h2>✅ 승인 완료 ({approvedCount})</h2>
        {approvedVerifications.length > 0 ? (
          <div className="verifications-list">
            {approvedVerifications.map((cert, idx) => (
              <div key={idx} className="verification-card approved-card">
                <div className="cert-info">
                  <h3>{cert.shopName}</h3>
                  <p className="cert-address">📍 {cert.shopAddress}</p>
                  <p className="cert-date">📅 {new Date(cert.verifiedAt).toLocaleDateString('ko-KR')}</p>
                </div>
                <span className="badge-approved">✅ 인증됨</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-message">승인 완료된 인증이 없습니다.</p>
        )}
      </div>
        </>
      )}
    </div>
  );
}
