import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function JobPostingManagement() {
  const NAVIGATE = useNavigate();
  const AUTH = useAuth();
  const USER_ID = AUTH?.user?._id;

  const [ALL_POSTINGS, SET_ALL_POSTINGS] = useState([]);
  const [FILTERED_POSTINGS, SET_FILTERED_POSTINGS] = useState([]);
  const [SELECTED_STATUS, SET_SELECTED_STATUS] = useState('ALL');
  const [SELECTED_SHOP, SET_SELECTED_SHOP] = useState('ALL');
  const [ALL_SHOPS, SET_ALL_SHOPS] = useState([]);

  useEffect(() => {
    if (!USER_ID) return;
    LOAD_DATA();
  }, [USER_ID]);

  useEffect(() => {
    APPLY_FILTERS();
  }, [ALL_POSTINGS, SELECTED_STATUS, SELECTED_SHOP]);

  const LOAD_DATA = () => {
    try {
      const POSTINGS_KEY = `ownerJobPostings_${USER_ID}`;
      const POSTINGS_DATA = JSON.parse(localStorage.getItem(POSTINGS_KEY) || '[]');
      SET_ALL_POSTINGS(POSTINGS_DATA);

      const SHOPS_KEY = `ownerShops_${USER_ID}`;
      const SHOPS_DATA = JSON.parse(localStorage.getItem(SHOPS_KEY) || '[]');
      SET_ALL_SHOPS(SHOPS_DATA);
    } catch (ERROR) {
      console.error('데이터 로드 오류:', ERROR);
    }
  };

  const APPLY_FILTERS = () => {
    let RESULT = [...ALL_POSTINGS];

    if (SELECTED_STATUS !== 'ALL') {
      RESULT = RESULT.filter(P => P.status === SELECTED_STATUS);
    }

    if (SELECTED_SHOP !== 'ALL') {
      RESULT = RESULT.filter(P => P.shopName === SELECTED_SHOP);
    }

    SET_FILTERED_POSTINGS(RESULT);
  };

  const TOGGLE_STATUS = (POSTING_ID) => {
    const UPDATED = ALL_POSTINGS.map(P => {
      if (P._id === POSTING_ID) {
        return { ...P, status: P.status === 'RECRUITING' ? 'CLOSED' : 'RECRUITING' };
      }
      return P;
    });

    const POSTINGS_KEY = `ownerJobPostings_${USER_ID}`;
    localStorage.setItem(POSTINGS_KEY, JSON.stringify(UPDATED));
    SET_ALL_POSTINGS(UPDATED);
  };

  const DELETE_POSTING = (POSTING_ID) => {
    if (!window.confirm('정말 이 공고를 삭제하시겠습니까?')) return;

    const UPDATED = ALL_POSTINGS.filter(P => P._id !== POSTING_ID);
    const POSTINGS_KEY = `ownerJobPostings_${USER_ID}`;
    localStorage.setItem(POSTINGS_KEY, JSON.stringify(UPDATED));
    SET_ALL_POSTINGS(UPDATED);
    alert('✅ 공고가 삭제되었습니다');
  };

  const CALCULATE_DDAY = (END_DATE) => {
    if (!END_DATE) return '상시';
    const TODAY = new Date();
    const END = new Date(END_DATE);
    const DIFF = Math.ceil((END - TODAY) / (1000 * 60 * 60 * 24));
    
    if (DIFF < 0) return '마감됨';
    if (DIFF === 0) return '오늘 마감';
    return `D-${DIFF}`;
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '40px 20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ margin: '0 0 12px 0', fontSize: '32px', fontWeight: '700', color: '#333' }}>
            📋 공고 관리
          </h1>
          <p style={{ margin: '0', fontSize: '16px', color: '#999' }}>
            등록된 공고를 관리하고 모집 상태를 조절하세요
          </p>
        </div>

        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '32px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['ALL', 'RECRUITING', 'CLOSED'].map(STATUS => (
              <button
                key={STATUS}
                onClick={() => SET_SELECTED_STATUS(STATUS)}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  background: SELECTED_STATUS === STATUS ? '#c9a876' : '#f0f0f0',
                  color: SELECTED_STATUS === STATUS ? 'white' : '#666'
                }}
              >
                {STATUS === 'ALL' ? '전체' : STATUS === 'RECRUITING' ? '모집 중' : '모집 마감'}
              </button>
            ))}
          </div>

          <select
            value={SELECTED_SHOP}
            onChange={(E) => SET_SELECTED_SHOP(E.target.value)}
            style={{
              padding: '10px 16px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px',
              cursor: 'pointer',
              background: 'white'
            }}
          >
            <option value="ALL">모든 가게</option>
            {ALL_SHOPS.map(SHOP => (
              <option key={SHOP._id} value={SHOP.name}>{SHOP.name}</option>
            ))}
          </select>

          <button
            onClick={() => NAVIGATE('/job-posting/new')}
            style={{
              marginLeft: 'auto',
              padding: '10px 20px',
              background: '#c9a876',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            + 새 공고 등록
          </button>
        </div>

        <div style={{ display: 'grid', gap: '20px' }}>
          {FILTERED_POSTINGS.length > 0 ? (
            FILTERED_POSTINGS.map((POSTING) => {
              const STATUS_BADGE = POSTING.status === 'RECRUITING' 
                ? { text: '모집 중', bg: '#e8f5e9', color: '#2e7d32' }
                : { text: '모집 마감', bg: '#ffebee', color: '#c62828' };

              const DDAY = CALCULATE_DDAY(POSTING.recruitmentPeriod?.endDate);

              return (
                <div
                  key={POSTING._id}
                  style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                    border: '1px solid #f0f0f0'
                  }}
                >
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    <span style={{
                      padding: '6px 14px',
                      background: STATUS_BADGE.bg,
                      color: STATUS_BADGE.color,
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '700'
                    }}>
                      {STATUS_BADGE.text}
                    </span>
                    <span style={{
                      padding: '6px 14px',
                      background: '#e3f2fd',
                      color: '#1565c0',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '700'
                    }}>
                      {DDAY}
                    </span>
                  </div>

                  <h3 style={{
                    margin: '0 0 16px 0',
                    fontSize: '20px',
                    fontWeight: '700',
                    color: '#333'
                  }}>
                    {POSTING.shopName} - {POSTING.position}
                  </h3>

                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    flexWrap: 'wrap',
                    marginBottom: '16px'
                  }}>
                    <span style={{
                      padding: '8px 14px',
                      background: '#fff3e0',
                      color: '#e65100',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '700'
                    }}>
                      💰 {parseInt(POSTING.wage).toLocaleString()}원/시간
                    </span>
                    <span style={{
                      padding: '8px 14px',
                      background: '#e3f2fd',
                      color: '#1565c0',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '700'
                    }}>
                      📅 {Array.isArray(POSTING.workDays) ? POSTING.workDays.join(', ') : 'N/A'}
                    </span>
                    <span style={{
                      padding: '8px 14px',
                      background: '#f3e5f5',
                      color: '#6a1b9a',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '700'
                    }}>
                      ⏰ {POSTING.workHours?.startTime}~{POSTING.workHours?.endTime}
                    </span>
                  </div>

                  {POSTING.description && (
                    <p style={{
                      margin: '0 0 16px 0',
                      fontSize: '14px',
                      color: '#666',
                      lineHeight: '1.6'
                    }}>
                      {POSTING.description.length > 120
                        ? `${POSTING.description.substring(0, 120)}...`
                        : POSTING.description}
                    </p>
                  )}

                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    flexWrap: 'wrap'
                  }}>
                    <button
                      onClick={() => NAVIGATE('/owner/applications', {
                        state: { jobId: POSTING._id, jobTitle: `${POSTING.shopName} - ${POSTING.position}` }
                      })}
                      style={{
                        padding: '10px 18px',
                        background: '#4facfe',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '600'
                      }}
                    >
                      👥 지원자 확인
                    </button>
                    <button
                      onClick={() => NAVIGATE(`/job-posting/edit/${POSTING._id}`)}
                      style={{
                        padding: '10px 18px',
                        background: '#667eea',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '600'
                      }}
                    >
                      ✏️ 수정
                    </button>
                    <button
                      onClick={() => TOGGLE_STATUS(POSTING._id)}
                      style={{
                        padding: '10px 18px',
                        background: POSTING.status === 'RECRUITING' ? '#ff9800' : '#4caf50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '600'
                      }}
                    >
                      {POSTING.status === 'RECRUITING' ? '🔒 마감하기' : '🔓 재모집'}
                    </button>
                    <button
                      onClick={() => DELETE_POSTING(POSTING._id)}
                      style={{
                        padding: '10px 18px',
                        background: '#ff6b6b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '600'
                      }}
                    >
                      🗑️ 삭제
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '80px 40px',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}>
              <div style={{ fontSize: '64px', marginBottom: '20px' }}>📭</div>
              <p style={{ fontSize: '18px', color: '#999', margin: '0 0 8px 0' }}>
                등록된 공고가 없습니다
              </p>
              <p style={{ fontSize: '14px', color: '#bbb', margin: '0 0 24px 0' }}>
                첫 공고를 등록하고 알바생을 모집해보세요!
              </p>
              <button
                onClick={() => NAVIGATE('/job-posting/new')}
                style={{
                  padding: '12px 28px',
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
    </div>
  );
}

export default JobPostingManagement;
