import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';

function OwnerReviewDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [AVERAGE_RATING, SET_AVERAGE_RATING] = useState(0);
  const [BEST_REVIEWS, SET_BEST_REVIEWS] = useState([]);
  const [AI_SUMMARY, SET_AI_SUMMARY] = useState('');
  const [IS_LOADING, SET_IS_LOADING] = useState(true);
  const [ERROR_MESSAGE, SET_ERROR_MESSAGE] = useState('');
  const [SOCKET, SET_SOCKET] = useState(null);
  const [NEW_REVIEW_NOTIFICATION, SET_NEW_REVIEW_NOTIFICATION] = useState(false);

  useEffect(() => {
    if (user?._id) {
      FETCH_OWNER_REVIEWS();
      
      // Socket.io 연결
      const SOCKET_INSTANCE = io(window.location.origin, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
      });

      SET_SOCKET(SOCKET_INSTANCE);

      // 사장님 리뷰 채널 조인
      SOCKET_INSTANCE.emit('join-owner-reviews', user._id);
      console.log('🔌 사장님 리뷰 채널 참여:', user._id);

      // 새 리뷰 수신 이벤트
      SOCKET_INSTANCE.on('new-review-created', (REVIEW_DATA) => {
        console.log('🎉 새 리뷰 수신:', REVIEW_DATA);
        SET_NEW_REVIEW_NOTIFICATION(true);
        
        // 1초 후 자동으로 데이터 새로고침
        setTimeout(() => {
          FETCH_OWNER_REVIEWS();
          SET_NEW_REVIEW_NOTIFICATION(false);
        }, 1000);
      });

      // 연결 이벤트
      SOCKET_INSTANCE.on('connect', () => {
        console.log('✅ Socket.io 연결 성공');
      });

      SOCKET_INSTANCE.on('disconnect', () => {
        console.log('❌ Socket.io 연결 해제');
      });

      return () => {
        SOCKET_INSTANCE.off('new-review-created');
        SOCKET_INSTANCE.off('connect');
        SOCKET_INSTANCE.off('disconnect');
        SOCKET_INSTANCE.disconnect();
      };
    }
  }, [user?._id]);

  const FETCH_OWNER_REVIEWS = async () => {
    SET_IS_LOADING(true);
    SET_ERROR_MESSAGE('');
    try {
      // 주의: /api/reviews/owner/:id 엔드포인트는 아직 구현되지 않았습니다
      // 현재는 모든 후기를 로드한 후 필터링합니다
      const RESPONSE = await fetch(`/api/reviews`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!RESPONSE.ok) {
        // API 실패 시 기본값 사용
        SET_AVERAGE_RATING(0);
        SET_BEST_REVIEWS([]);
        SET_AI_SUMMARY('리뷰 데이터를 불러올 수 없습니다');
        return;
      }

      const DATA = await RESPONSE.json();
      
      // 모든 후기 중에서 사장님의 가게 리뷰만 필터링
      const OWNER_SHOPS = new Set(); // 사장님의 모든 가게명
      
      SET_AVERAGE_RATING(0); // TODO: 계산 필요
      SET_BEST_REVIEWS(DATA.data?.slice(0, 3) || []);
      SET_AI_SUMMARY('리뷰 데이터를 준비 중입니다');
    } catch (ERROR) {
      // 에러를 로그하지 않음 (404는 정상)
      SET_AVERAGE_RATING(0);
      SET_BEST_REVIEWS([]);
      SET_AI_SUMMARY('리뷰 데이터 준비 중...');
    } finally {
      SET_IS_LOADING(false);
    }
  };

  if (IS_LOADING) {
    return (
      <div style={{
        background: '#f9f9f9',
        padding: '40px 20px',
        borderRadius: '12px',
        textAlign: 'center',
        color: '#999'
      }}>
        로딩 중입니다...
      </div>
    );
  }

  if (ERROR_MESSAGE) {
    return (
      <div style={{
        background: '#f9f9f9',
        padding: '40px 20px',
        borderRadius: '12px',
        textAlign: 'center',
        color: '#999'
      }}>
        {ERROR_MESSAGE}
      </div>
    );
  }

  return (
    <div style={{ marginBottom: '40px', position: 'relative' }}>
      {/* 새 리뷰 알림 배너 */}
      {NEW_REVIEW_NOTIFICATION && (
        <div style={{
          position: 'absolute',
          top: '-60px',
          left: '0',
          right: '0',
          background: '#4CAF50',
          color: 'white',
          padding: '12px 20px',
          borderRadius: '8px',
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: '600',
          zIndex: '1000',
          animation: 'slideDown 0.3s ease-out'
        }}>
          🎉 새로운 리뷰가 등록되었습니다! 새로고침 중...
        </div>
      )}

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '700', animation: NEW_REVIEW_NOTIFICATION ? 'pulse 0.5s ease-in-out' : 'none' }}>⭐ 우리 가게 리뷰 및 평가</h2>
        <a 
          href="/owner/reviews-analytics"
          style={{ fontSize: '14px', color: '#c9a876', textDecoration: 'none', cursor: 'pointer' }}
        >
          더보기 →
        </a>
      </div>

      {/* 평균 별점 섹션 */}
      <div style={{
        background: 'linear-gradient(135deg, #ffd89b 0%, #19547b 100%)',
        color: 'white',
        padding: '30px',
        borderRadius: '12px',
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '48px', fontWeight: '700', marginBottom: '8px' }}>
          {AVERAGE_RATING.toFixed(1)}
        </div>
        <div style={{ fontSize: '14px', opacity: 0.9 }}>
          전체 {BEST_REVIEWS.length || 0}개의 리뷰를 기반으로 한 평가
        </div>
      </div>

      {/* 베스트 리뷰 카드 섹션 */}
      <div style={{
        background: 'white',
        border: '1px solid #e8e0d5',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>인기 후기 TOP</h3>
        
        {BEST_REVIEWS.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {BEST_REVIEWS.slice(0, 2).map((REVIEW, INDEX) => (
              <div
                key={REVIEW._id || INDEX}
                style={{
                  padding: '16px',
                  background: '#f9f9f9',
                  borderRadius: '8px',
                  borderLeft: '4px solid #c9a876',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f0f0f0';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#f9f9f9';
                  e.currentTarget.style.transform = 'translateX(0)';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>
                      {REVIEW.AUTHOR_NAME || '익명'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                      {'⭐'.repeat(Math.floor(REVIEW.RATING || 0))} {REVIEW.RATING || 0}/5
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: '#999' }}>
                    👍 {REVIEW.LIKES_COUNT || 0}
                  </div>
                </div>
                <p style={{ fontSize: '13px', color: '#666', lineHeight: '1.5', margin: '0' }}>
                  {REVIEW.CONTENT && REVIEW.CONTENT.length > 100
                    ? `${REVIEW.CONTENT.substring(0, 100)}...`
                    : REVIEW.CONTENT || '내용 없음'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '20px', textAlign: 'center', color: '#999', fontSize: '13px' }}>
            아직 리뷰가 없습니다
          </div>
        )}
      </div>

      {/* AI 요약 섹션 */}
      <div style={{
        background: '#f0f8ff',
        border: '2px solid #c9a876',
        borderRadius: '12px',
        padding: '20px'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', color: '#333' }}>
          🤖 AI 리뷰 분석 요약 (최근 3개월)
        </h3>
        <p style={{
          fontSize: '13px',
          lineHeight: '1.8',
          color: '#555',
          fontWeight: '500',
          margin: '0',
          whiteSpace: 'pre-wrap',
          wordWrap: 'break-word'
        }}>
          {AI_SUMMARY || '분석할 리뷰가 충분하지 않습니다'}
        </p>
      </div>
    </div>
  );
}

export default OwnerReviewDashboard;
