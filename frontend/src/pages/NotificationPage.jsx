import { useNavigate } from 'react-router-dom';
import './NotificationPage.css';

export default function NotificationPage() {
  const navigate = useNavigate();
  
  const notifications = [
    { id: 1, message: '새로운 알바 공고가 올라왔습니다', time: '5분 전', type: '공고', icon: '📢' },
    { id: 2, message: '후기에 좋아요가 달렸습니다', time: '1시간 전', type: '후기', icon: '👍' },
    { id: 3, message: '지원한 가게에서 연락이 왔습니다', time: '3시간 전', type: '지원', icon: '📧' },
    { id: 4, message: '내 후기에 댓글이 달렸습니다', time: '5시간 전', type: '댓글', icon: '💬' },
    { id: 5, message: '북마크한 가게 할인 정보', time: '1일 전', type: '할인', icon: '🏷️' },
    { id: 6, message: '프로필 업데이트를 완료하세요', time: '2일 전', type: '알림', icon: '⚠️' }
  ];

  return (
    <div className="notification-page-container">
      <div className="notification-page-header">
        <h1>🔔 알림</h1>
        <button 
          onClick={() => navigate(-1)}
          style={{
            padding: '10px 20px',
            background: '#c9a876',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 600
          }}
        >
          ← 돌아가기
        </button>
      </div>

      <div className="notification-page-content">
        {notifications.length > 0 ? (
          <div className="notification-page-list">
            {notifications.map((notif) => (
              <div key={notif.id} className="notification-page-item">
                <div className="notification-page-icon">{notif.icon}</div>
                <div className="notification-page-details">
                  <h3 className="notification-page-title">{notif.message}</h3>
                  <div className="notification-page-meta">
                    <span className="notification-page-type">{notif.type}</span>
                    <span className="notification-page-time">{notif.time}</span>
                  </div>
                </div>
                <button className="notification-page-action">
                  보기 →
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999' }}>
            <p style={{ fontSize: '24px', marginBottom: '10px' }}>📭</p>
            <p style={{ fontSize: '16px' }}>알림이 없습니다</p>
          </div>
        )}
      </div>
    </div>
  );
}
