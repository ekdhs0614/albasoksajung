import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MyPage.css';

function MyPageOwner() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [myJobPostings, setMyJobPostings] = useState([]);

  useEffect(() => {
    if (user?._id) {
      fetchMyData();
    }
  }, [user?._id]);

  const fetchMyData = () => {
    try {
      const userId = user._id;
      const jobsData = localStorage.getItem(`ownerJobPostings_${userId}`);
      const userJobPostings = jobsData ? JSON.parse(jobsData) : [];
      setMyJobPostings(userJobPostings);
    } catch (error) {
      console.error('데이터 로드 실패:', error);
    }
  };

  const handleDeleteJob = (jobId) => {
    if (window.confirm('정말 이 공고를 삭제하시겠습니까?')) {
      const updatedJobs = myJobPostings.filter(job => job._id !== jobId);
      localStorage.setItem(`ownerJobPostings_${user._id}`, JSON.stringify(updatedJobs));
      setMyJobPostings(updatedJobs);
      alert('공고가 삭제되었습니다.');
    }
  };

  if (!user) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>로딩 중...</div>;
  }

  return (
    <div className="mypage-container">
      {/* 헤더 */}
      <div className="mypage-header">
        <h1>👔 사장님 마이페이지</h1>
        <p className="user-role">환영합니다, {user.username || '사장님'}님!</p>
        
        {/* 내 정보 바로가기 */}
        <button
          onClick={() => navigate('/mypage/info')}
          style={{
            marginTop: '16px',
            padding: '10px 20px',
            background: '#c9a876',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          👤 내 정보 보기
        </button>
      </div>

      {/* 내 공고 목록 */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>💼 내가 등록한 공고</h2>
          <button
            onClick={() => navigate('/job-posting/new')}
            style={{
              padding: '10px 20px',
              background: '#c9a876',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            + 공고 등록
          </button>
        </div>

        {myJobPostings.length > 0 ? (
          <div>
            {myJobPostings.map((job, index) => (
              <div
                key={job._id}
                style={{
                  padding: '20px',
                  borderBottom: index < myJobPostings.length - 1 ? '1px solid #f0f0f0' : 'none'
                }}
              >
                <div style={{ marginBottom: '12px' }}>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '700', color: '#333' }}>
                    {job.shopName} - {job.position}
                  </h3>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <span style={{
                      padding: '4px 12px',
                      background: '#e8f5e9',
                      color: '#2e7d32',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      💰 시급 {parseInt(job.wage).toLocaleString()}원
                    </span>
                    <span style={{
                      padding: '4px 12px',
                      background: '#e3f2fd',
                      color: '#1565c0',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      📅 {Array.isArray(job.workDays) ? job.workDays.join(', ') : job.workDays}
                    </span>
                    <span style={{
                      padding: '4px 12px',
                      background: '#fff3e0',
                      color: '#e65100',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      ⏰ {job.workHours?.startTime && job.workHours?.endTime 
                        ? `${job.workHours.startTime} ~ ${job.workHours.endTime}` 
                        : job.workTime || '시간 협의'}
                    </span>
                    <span style={{
                      padding: '4px 12px',
                      background: '#f3e5f5',
                      color: '#6a1b9a',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      {job.workType || '시간제'}
                    </span>
                  </div>
                  {job.description && (
                    <p style={{ 
                      margin: '8px 0 0 0', 
                      fontSize: '14px', 
                      color: '#666',
                      lineHeight: '1.6'
                    }}>
                      {job.description.length > 150 
                        ? `${job.description.substring(0, 150)}...` 
                        : job.description}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => navigate('/owner/applications', { 
                      state: { 
                        jobId: job._id, 
                        jobTitle: `${job.shopName} - ${job.position}` 
                      } 
                    })}
                    style={{
                      padding: '8px 16px',
                      background: '#4facfe',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: '600'
                    }}
                  >
                    👥 지원자 현황
                  </button>
                  <button
                    onClick={() => navigate(`/job-posting/edit/${job._id}`)}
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
                    ✏️ 수정
                  </button>
                  <button
                    onClick={() => handleDeleteJob(job._id)}
                    style={{
                      padding: '8px 16px',
                      background: '#ff6b6b',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: '600'
                    }}
                  >
                    🗑️ 삭제
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            padding: '60px 20px',
            textAlign: 'center',
            color: '#999'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
            <p style={{ fontSize: '16px', marginBottom: '8px' }}>등록된 공고가 없습니다</p>
            <p style={{ fontSize: '14px', color: '#bbb', marginBottom: '20px' }}>
              첫 공고를 등록하고 알바생을 모집해보세요!
            </p>
            <button
              onClick={() => navigate('/job-posting/new')}
              style={{
                padding: '12px 24px',
                background: '#c9a876',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: '600'
              }}
            >
              + 첫 공고 등록하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyPageOwner;
