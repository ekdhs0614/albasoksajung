import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function OwnerApplicationManager() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    loadApplications();
  }, [user?._id]);

  const loadApplications = () => {
    // 더미 지원자 데이터 생성 (테스트용)
    const dummyApplications = [
      {
        _id: '1',
        applicantName: '김민수',
        phone: '010-1234-5678',
        email: 'minsu@email.com',
        jobTitle: '메가커피 화양사거리점 - 바리스타',
        jobId: '1',
        status: 'pending',
        coverLetter: '안녕하세요! 커피를 좋아하고 서비스직 경험이 있습니다. 성실하게 일하겠습니다.',
        experience: '스타벅스 6개월, 이디야 3개월 근무 경험',
        availableTime: '평일 오전 가능, 주말 종일 가능',
        appliedAt: new Date().toISOString()
      },
      {
        _id: '2',
        applicantName: '이지은',
        phone: '010-9876-5432',
        email: 'jieun@email.com',
        jobTitle: '메가커피 화양사거리점 - 카운터',
        jobId: '2',
        status: 'pending',
        coverLetter: '밝은 성격으로 손님 응대에 자신 있습니다. 주말 근무 가능합니다.',
        experience: '편의점 알바 1년',
        availableTime: '주말 오후~저녁 가능',
        appliedAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        _id: '3',
        applicantName: '박준형',
        phone: '010-5555-1234',
        email: 'junhyung@email.com',
        jobTitle: '메가커피 화양사거리점 - 바리스타',
        jobId: '1',
        status: 'accepted',
        coverLetter: '바리스타 자격증 보유하고 있습니다. 라떼아트도 가능합니다.',
        experience: '카페 근무 2년, 바리스타 자격증 보유',
        availableTime: '평일 오후 가능',
        appliedAt: new Date(Date.now() - 172800000).toISOString()
      }
    ];

    // localStorage에서 실제 데이터 가져오기 시도
    const storedApps = localStorage.getItem(`ownerApplications_${user?._id}`);
    if (storedApps) {
      setApplications(JSON.parse(storedApps));
    } else {
      // 더미 데이터 저장
      localStorage.setItem(`ownerApplications_${user?._id}`, JSON.stringify(dummyApplications));
      setApplications(dummyApplications);
    }
  };

  const handleStatusChange = (appId, newStatus) => {
    const updated = applications.map(app => 
      app._id === appId ? { ...app, status: newStatus } : app
    );
    setApplications(updated);
    localStorage.setItem(`ownerApplications_${user?._id}`, JSON.stringify(updated));
    
    const statusText = newStatus === 'accepted' ? '합격' : '불합격';
    alert(`✅ ${statusText} 처리되었습니다!`);
    setSelectedApp(null);
  };

  const filteredApps = applications.filter(app => {
    if (filter === 'all') return true;
    return app.status === filter;
  });

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: '#fff3e0', color: '#e65100', text: '검토 중' },
      accepted: { bg: '#e8f5e9', color: '#2e7d32', text: '합격' },
      rejected: { bg: '#ffebee', color: '#c62828', text: '불합격' }
    };
    const s = styles[status] || styles.pending;
    return (
      <span style={{
        padding: '4px 12px',
        background: s.bg,
        color: s.color,
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '600'
      }}>
        {s.text}
      </span>
    );
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '30px 20px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* 헤더 */}
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '12px',
          marginBottom: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 style={{ margin: 0, fontSize: '24px' }}>👥 지원자 관리</h1>
            <button
              onClick={() => navigate('/mypage/owner')}
              style={{
                padding: '10px 20px',
                background: '#f0f0f0',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              ← 돌아가기
            </button>
          </div>
        </div>

        {/* 필터 */}
        <div style={{
          background: 'white',
          padding: '16px 24px',
          borderRadius: '12px',
          marginBottom: '20px',
          display: 'flex',
          gap: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          {[
            { key: 'all', label: '전체' },
            { key: 'pending', label: '검토 중' },
            { key: 'accepted', label: '합격' },
            { key: 'rejected', label: '불합격' }
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: '8px 16px',
                background: filter === f.key ? '#c9a876' : '#f0f0f0',
                color: filter === f.key ? 'white' : '#666',
                border: 'none',
                borderRadius: '20px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              {f.label} ({applications.filter(a => f.key === 'all' ? true : a.status === f.key).length})
            </button>
          ))}
        </div>

        {/* 지원자 목록 */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          overflow: 'hidden'
        }}>
          {filteredApps.length > 0 ? (
            filteredApps.map((app, idx) => (
              <div
                key={app._id}
                style={{
                  padding: '20px 24px',
                  borderBottom: idx < filteredApps.length - 1 ? '1px solid #f0f0f0' : 'none'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>{app.applicantName}</h3>
                      {getStatusBadge(app.status)}
                    </div>
                    <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#666' }}>
                      📋 {app.jobTitle}
                    </p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#999' }}>
                      📱 {app.phone} &nbsp;|&nbsp; 📧 {app.email}
                    </p>
                  </div>
                  <span style={{ fontSize: '12px', color: '#999' }}>
                    {new Date(app.appliedAt).toLocaleDateString('ko-KR')}
                  </span>
                </div>

                {/* 지원 동기 미리보기 */}
                {app.coverLetter && (
                  <div style={{
                    padding: '12px',
                    background: '#f9f9f9',
                    borderRadius: '8px',
                    marginBottom: '12px'
                  }}>
                    <p style={{ margin: 0, fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
                      "{app.coverLetter.length > 80 ? app.coverLetter.substring(0, 80) + '...' : app.coverLetter}"
                    </p>
                  </div>
                )}

                {/* 버튼 */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setSelectedApp(app)}
                    style={{
                      padding: '8px 16px',
                      background: '#667eea',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: '600'
                    }}
                  >
                    📄 상세보기
                  </button>
                  
                  {app.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(app._id, 'accepted')}
                        style={{
                          padding: '8px 16px',
                          background: '#4caf50',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: '600'
                        }}
                      >
                        ✅ 합격
                      </button>
                      <button
                        onClick={() => handleStatusChange(app._id, 'rejected')}
                        style={{
                          padding: '8px 16px',
                          background: '#f44336',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: '600'
                        }}
                      >
                        ❌ 불합격
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#999' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
              <p style={{ fontSize: '16px' }}>지원자가 없습니다</p>
            </div>
          )}
        </div>
      </div>

      {/* 상세보기 모달 */}
      {selectedApp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '500px',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <div style={{
              padding: '20px',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ margin: 0, fontSize: '18px' }}>📄 지원서 상세</h2>
              <button
                onClick={() => setSelectedApp(null)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#999' }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '20px' }}>{selectedApp.applicantName}</h3>
                {getStatusBadge(selectedApp.status)}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#666' }}>📋 지원 공고</p>
                <p style={{ margin: 0, fontWeight: '600' }}>{selectedApp.jobTitle}</p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#666' }}>📱 연락처</p>
                <p style={{ margin: 0 }}>{selectedApp.phone}</p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#666' }}>📧 이메일</p>
                <p style={{ margin: 0 }}>{selectedApp.email}</p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#666' }}>📝 지원 동기</p>
                <div style={{ padding: '12px', background: '#f9f9f9', borderRadius: '8px' }}>
                  <p style={{ margin: 0, lineHeight: '1.6' }}>{selectedApp.coverLetter}</p>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#666' }}>💼 경력</p>
                <div style={{ padding: '12px', background: '#f9f9f9', borderRadius: '8px' }}>
                  <p style={{ margin: 0 }}>{selectedApp.experience || '없음'}</p>
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#666' }}>⏰ 가능 시간</p>
                <div style={{ padding: '12px', background: '#f9f9f9', borderRadius: '8px' }}>
                  <p style={{ margin: 0 }}>{selectedApp.availableTime || '협의 가능'}</p>
                </div>
              </div>

              {/* 버튼 */}
              {selectedApp.status === 'pending' && (
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => handleStatusChange(selectedApp._id, 'accepted')}
                    style={{
                      flex: 1,
                      padding: '14px',
                      background: '#4caf50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '15px',
                      fontWeight: '600'
                    }}
                  >
                    ✅ 합격
                  </button>
                  <button
                    onClick={() => handleStatusChange(selectedApp._id, 'rejected')}
                    style={{
                      flex: 1,
                      padding: '14px',
                      background: '#f44336',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '15px',
                      fontWeight: '600'
                    }}
                  >
                    ❌ 불합격
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerApplicationManager;
