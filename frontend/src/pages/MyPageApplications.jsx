import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MyPage.css';

export default function MyPageApplications() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const savedApps = JSON.parse(localStorage.getItem(`myApplications_${user?._id}`) || '[]');
    setApplications(savedApps);
  }, [user]);

  const handleDelete = (index) => {
    const updatedApps = applications.filter((_, i) => i !== index);
    localStorage.setItem(`myApplications_${user?._id}`, JSON.stringify(updatedApps));
    setApplications(updatedApps);
  };

  return (
    <div className="mypage-container">
      <div className="mypage-header">
        <h1>📝 지원 현황</h1>
        <p>지원한 모든 알바를 확인하세요</p>
      </div>

      <div className="mypage-content" style={{ gridTemplateColumns: '1fr' }}>
        <div className="mypage-section">
          <button onClick={() => navigate('/mypage/worker')} style={{ marginBottom: '20px', padding: '10px 20px', background: '#c9a876', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            ← 돌아가기
          </button>

          {applications.length > 0 ? (
            <div className="applications-list" style={{ maxHeight: 'none' }}>
              {applications.map((app, index) => (
                <div key={index} className="application-item" style={{ position: 'relative' }}>
                  <div style={{ flex: 1 }}>
                    <div className="application-header">
                      <h3>{app.name}</h3>
                      <span className="application-status">대기중</span>
                    </div>
                    <div className="application-details">
                      <p className="application-date">
                        지원일: {new Date(app.appliedAt).toLocaleDateString('ko-KR')}
                      </p>
                      <p className="application-message">
                        {app.message}
                      </p>
                    </div>
                  </div>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(index)}
                    style={{ position: 'absolute', top: '10px', right: '10px' }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">지원한 알바가 없습니다.</p>
          )}
        </div>
      </div>
    </div>
  );
}
