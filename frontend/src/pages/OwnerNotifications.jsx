import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function OwnerNotifications() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await api.get('/job-postings/notifications/list');
        if (response.data.success) {
          setNotifications(response.data.data || []);
        }
      } catch (error) {
        console.error('알림 로드 실패:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/job-postings/notifications/read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('읽음 처리 실패:', error);
    }
  };

  const handleNotificationClick = async (notif) => {
    // 읽음 처리
    if (!notif.isRead) {
      try {
        await api.put('/job-postings/notifications/read', { notificationId: notif._id });
        setNotifications(prev => 
          prev.map(n => n._id === notif._id ? { ...n, isRead: true } : n)
        );
      } catch (error) {
        console.error('읽음 처리 실패:', error);
      }
    }
    // 지원자 관리 페이지로 이동
    navigate('/owner/applications');
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: '#f8f9fa', 
        padding: '20px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <p>로딩 중...</p>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#f8f9fa', 
      padding: '20px'
    }}>
      <div style={{ 
        maxWidth: '600px', 
        margin: '0 auto'
      }}>
        {/* 헤더 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button 
              onClick={() => navigate(-1)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer'
              }}
            >
              ←
            </button>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: '700' }}>
              🔔 알림
            </h1>
          </div>
          {notifications.some(n => !n.isRead) && (
            <button
              onClick={handleMarkAllRead}
              style={{
                padding: '8px 16px',
                background: '#c9a876',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              모두 읽음
            </button>
          )}
        </div>

        {/* 알림 목록 */}
        {notifications.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notifications.map((notif) => (
              <div
                key={notif._id}
                onClick={() => handleNotificationClick(notif)}
                style={{
                  background: notif.isRead ? 'white' : '#fff8e1',
                  borderRadius: '12px',
                  padding: '16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  cursor: 'pointer',
                  border: notif.isRead ? '1px solid #eee' : '1px solid #ffcc80',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
                }}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  {/* 아이콘 */}
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: notif.type === 'application' ? '#e3f2fd' : '#f3e5f5',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    flexShrink: 0
                  }}>
                    {notif.type === 'application' ? '👤' : '📋'}
                  </div>

                  {/* 내용 */}
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'flex-start',
                      marginBottom: '4px'
                    }}>
                      <h3 style={{ 
                        margin: 0, 
                        fontSize: '15px', 
                        fontWeight: '700',
                        color: '#333'
                      }}>
                        {notif.title}
                      </h3>
                      {!notif.isRead && (
                        <span style={{
                          width: '10px',
                          height: '10px',
                          background: '#ff9800',
                          borderRadius: '50%',
                          flexShrink: 0
                        }}></span>
                      )}
                    </div>
                    
                    <p style={{ 
                      margin: '0 0 8px 0', 
                      fontSize: '14px', 
                      color: '#555',
                      lineHeight: '1.4'
                    }}>
                      {notif.message}
                    </p>

                    {/* 추가 정보 */}
                    {notif.data && (
                      <div style={{
                        display: 'flex',
                        gap: '12px',
                        flexWrap: 'wrap',
                        marginBottom: '8px'
                      }}>
                        {notif.data.shopName && (
                          <span style={{ 
                            fontSize: '12px', 
                            color: '#666',
                            background: '#f5f5f5',
                            padding: '4px 8px',
                            borderRadius: '4px'
                          }}>
                            🏪 {notif.data.shopName}
                          </span>
                        )}
                        {notif.data.position && (
                          <span style={{ 
                            fontSize: '12px', 
                            color: '#666',
                            background: '#f5f5f5',
                            padding: '4px 8px',
                            borderRadius: '4px'
                          }}>
                            💼 {notif.data.position}
                          </span>
                        )}
                        {notif.data.phone && (
                          <span style={{ 
                            fontSize: '12px', 
                            color: '#666',
                            background: '#f5f5f5',
                            padding: '4px 8px',
                            borderRadius: '4px'
                          }}>
                            📞 {notif.data.phone}
                          </span>
                        )}
                      </div>
                    )}

                    <p style={{ 
                      margin: 0, 
                      fontSize: '12px', 
                      color: '#999' 
                    }}>
                      {new Date(notif.createdAt).toLocaleString('ko-KR')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '60px 20px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
          }}>
            <p style={{ fontSize: '48px', marginBottom: '16px' }}>🔕</p>
            <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>알림이 없습니다</h3>
            <p style={{ margin: 0, color: '#999', fontSize: '14px' }}>
              새로운 지원자가 있으면 여기에 표시됩니다
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
