import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MyPage.css';

export default function MyPageCertifications() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [certifications, setCertifications] = useState([]);

  useEffect(() => {
    const savedCerts = JSON.parse(localStorage.getItem(`userShopVerifications_${user?._id}`) || '[]');
    setCertifications(savedCerts);
  }, [user]);

  const handleDelete = (index) => {
    const updatedCerts = certifications.filter((_, i) => i !== index);
    localStorage.setItem(`userShopVerifications_${user?._id}`, JSON.stringify(updatedCerts));
    setCertifications(updatedCerts);
  };

  return (
    <div className="mypage-container">
      <div className="mypage-header">
        <h1>📋 인증 완료 매장</h1>
        <p>인증한 모든 매장을 확인하세요</p>
      </div>

      <div className="mypage-content" style={{ gridTemplateColumns: '1fr' }}>
        <div className="mypage-section">
          <button onClick={() => navigate('/mypage/worker')} style={{ marginBottom: '20px', padding: '10px 20px', background: '#c9a876', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            ← 돌아가기
          </button>

          {certifications.length > 0 ? (
            <>
              {/* 대기중 */}
              {certifications.filter(c => c.status === 'pending').length > 0 && (
                <div style={{ marginBottom: '30px' }}>
                  <h3 className="cert-group-title">⏳ 승인 대기중</h3>
                  <div className="bookmarks-list" style={{ maxHeight: 'none' }}>
                    {certifications.filter(c => c.status === 'pending').map((cert, index) => (
                      <div key={index} className="bookmark-item" style={{ position: 'relative' }}>
                        <div style={{ flex: 1 }}>
                          <h3>{cert.shopName}</h3>
                          <span className="category cert-pending">대기중</span>
                        </div>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDelete(certifications.indexOf(cert))}
                          style={{ position: 'absolute', top: '10px', right: '10px' }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 승인됨 */}
              {certifications.filter(c => c.status === 'approved').length > 0 && (
                <div>
                  <h3 className="cert-group-title">✅ 승인됨</h3>
                  <div className="bookmarks-list" style={{ maxHeight: 'none' }}>
                    {certifications.filter(c => c.status === 'approved').map((cert, index) => (
                      <div key={index} className="bookmark-item" style={{ position: 'relative' }}>
                        <div style={{ flex: 1 }}>
                          <h3>{cert.shopName}</h3>
                          <span className="category cert-approved">승인됨</span>
                        </div>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDelete(certifications.indexOf(cert))}
                          style={{ position: 'absolute', top: '10px', right: '10px' }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="empty-message">인증한 매장이 없습니다.</p>
          )}
        </div>
      </div>
    </div>
  );
}
