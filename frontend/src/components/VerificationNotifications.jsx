import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';
import { onNewVerification } from '../services/socketService';
import '../styles/VerificationNotifications.css';

function VerificationNotifications({ ownerId, shopId, shopName }) {
  const [notifications, setNotifications] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedVerification, setSelectedVerification] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('연결 중...');

  // 대기 중인 신청 목록 로드
  useEffect(() => {
    fetchPendingApplications();
    
    // 매 5초마다 새로운 신청 확인 (폴링)
    const pollInterval = setInterval(() => {
      console.log('🔄 신청 목록 새로고침 중...');
      fetchPendingApplications();
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [shopName]);

  // Socket 연결 확인 및 실시간 알림
  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'https://snap--jkkx-oaqat.ap-northeast-2.arkain.site';
    
    console.log('🔌 Socket.io 연결 시도:', socketUrl);
    
    // Socket 연결 직접 테스트
    const testSocket = io(socketUrl, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    testSocket.on('connect', () => {
      console.log('✅ Socket.io 연결됨:', testSocket.id);
      setConnectionStatus('✅ 연결됨');
    });

    testSocket.on('new-verification', (data) => {
      console.log('🔔 새로운 인증 신청 이벤트 수신:', data);
      if (data.shopName === shopName) {
        console.log('📢 내 가게의 신청 감지:', data.shopName);
        fetchPendingApplications();
      }
    });

    testSocket.on('disconnect', () => {
      console.log('❌ Socket.io 연결 해제');
      setConnectionStatus('❌ 연결 끊김');
    });

    testSocket.on('connect_error', (error) => {
      console.error('🚨 Socket.io 연결 에러:', error);
      setConnectionStatus('🚨 연결 실패');
    });

    return () => {
      testSocket.disconnect();
    };
  }, [shopName]);

  const fetchPendingApplications = async () => {
    try {
      console.log('🔍 조회할 가게ID:', shopId, '가게명:', shopName);
      const response = await api.get(`/verifications/pending/${shopId}`);
      if (response.data.success) {
        setNotifications(response.data.data);
        console.log('✅ 신청 목록 로드 완료:', response.data.data.length, '건', response.data.data);
      }
    } catch (error) {
      console.error('❌ 신청 목록 조회 실패:', error.response?.data || error.message);
    }
  };

  const handleViewDetails = async (verification) => {
    setSelectedVerification(verification);
    setRejectionReason('');

    // 이미지 미리보기 로드
    if (verification.verificationFile.fileName) {
      const ext = verification.verificationFile.fileName.split('.').pop().toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
        try {
          const response = await api.get(
            `/verifications/preview/${verification._id}`,
            { responseType: 'blob' }
          );
          const url = URL.createObjectURL(response.data);
          setFilePreview(url);
        } catch (error) {
          console.error('파일 미리보기 실패:', error);
          setFilePreview(null);
        }
      }
    }

    setShowModal(true);
  };

  const handleApprove = async () => {
    if (!selectedVerification) return;

    setProcessing(true);
    try {
      console.log('📤 승인 요청 - ID:', selectedVerification._id);
      const response = await api.post(
        `/verifications/${selectedVerification._id}/approve`
      );

      if (response.data.success) {
        console.log('✅ 승인 완료:', response.data);
        alert('✅ 인증이 승인되었습니다!');
        setShowModal(false);
        setSelectedVerification(null);
        // 즉시 새로고침
        await fetchPendingApplications();
      }
    } catch (error) {
      console.error('❌ 승인 실패:', error.response?.data || error.message);
      alert(error.response?.data?.message || '승인 처리에 실패했습니다');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedVerification) return;

    if (!rejectionReason.trim()) {
      alert('거부 사유를 입력해주세요');
      return;
    }

    setProcessing(true);
    try {
      console.log('📤 거부 요청 - ID:', selectedVerification._id, '사유:', rejectionReason);
      const response = await api.post(
        `/verifications/${selectedVerification._id}/reject`,
        { rejectionReason }
      );

      if (response.data.success) {
        console.log('✅ 거부 처리 완료:', response.data);
        alert('❌ 인증이 거부되었습니다!');
        setShowModal(false);
        setSelectedVerification(null);
        setRejectionReason('');
        // 즉시 새로고침
        await fetchPendingApplications();
      }
    } catch (error) {
      console.error('❌ 거부 처리 실패:', error.response?.data || error.message);
      alert(error.response?.data?.message || '거부 처리에 실패했습니다');
    } finally {
      setProcessing(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedVerification(null);
    setFilePreview(null);
    setRejectionReason('');
  };

  return (
    <div className="verification-notifications">
      {/* 디버그 정보 */}
      <div style={{
        padding: '8px 12px',
        background: '#e3f2fd',
        border: '1px solid #90caf9',
        borderRadius: '6px',
        marginBottom: '12px',
        fontSize: '11px',
        color: '#1976d2'
      }}>
        🔌 {connectionStatus} | 가게: {shopName} | 신청: {notifications.length}건
      </div>

      {/* 알림 배지 */}
      {notifications.length > 0 && (
        <div className="notification-badge">
          <span className="badge-number">{notifications.length}</span>
          <span className="badge-text">신청 대기</span>
        </div>
      )}

      {/* 알림 목록 */}
      {notifications.length > 0 ? (
        <div className="notifications-list">
          <h3 className="notifications-title">📋 직원 인증 신청</h3>
          {notifications.map((notif) => (
            <div key={notif._id} className="notification-item">
              <div className="notification-content">
                <p className="notification-user">
                  <strong>{notif.userName}</strong> 님이 신청했습니다
                </p>
                <p className="notification-type">
                  직원 유형: {notif.employeeType === 'part-time' ? '알바' : notif.employeeType === 'full-time' ? '정규직' : '인턴'}
                  {notif.position && ` / ${notif.position}`}
                </p>
                <p className="notification-date">
                  {new Date(notif.createdAt).toLocaleDateString('ko-KR')}
                </p>
              </div>
              <button
                className="view-btn"
                onClick={() => handleViewDetails(notif)}
              >
                확인
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-notifications">
          <p>신청 대기 중인 직원이 없습니다</p>
        </div>
      )}

      {/* 모달 */}
      {showModal && selectedVerification && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>직원 인증 신청 확인</h2>
              <button className="close-btn" onClick={handleCloseModal}>×</button>
            </div>

            <div className="modal-body">
              {/* 신청자 정보 */}
              <div className="info-section">
                <h3>신청자 정보</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>이름</label>
                    <p>{selectedVerification.userName}</p>
                  </div>
                  <div className="info-item">
                    <label>이메일</label>
                    <p>{selectedVerification.userEmail}</p>
                  </div>
                  <div className="info-item">
                    <label>직원 유형</label>
                    <p>
                      {selectedVerification.employeeType === 'part-time' ? '알바' : 
                       selectedVerification.employeeType === 'full-time' ? '정규직' : '인턴'}
                    </p>
                  </div>
                  {selectedVerification.position && (
                    <div className="info-item">
                      <label>직책</label>
                      <p>{selectedVerification.position}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* 인증 파일 */}
              <div className="file-section">
                <h3>인증 파일</h3>
                <p className="file-name">📄 {selectedVerification.verificationFile.originalName}</p>
                <p className="file-size">({(selectedVerification.verificationFile.fileSize / 1024 / 1024).toFixed(2)}MB)</p>

                {filePreview && (
                  <div className="file-preview">
                    <img src={filePreview} alt="인증 파일" />
                  </div>
                )}

                {/* 🛠️ 주소 터지지 않게 안전한 버튼 방식으로 우회 변경 */}
                <button 
                  onClick={async () => {
                    try {
                      const response = await api.get(`/verifications/file/${selectedVerification._id}`, { responseType: 'blob' });
                      const url = URL.createObjectURL(response.data);
                      const link = document.createElement('a');
                      link.href = url;
                      link.setAttribute('download', selectedVerification.verificationFile.originalName);
                      document.body.appendChild(link);
                      link.click();
                      link.remove();
                    } catch (err) {
                      alert('파일 다운로드 실패: ' + err.message);
                    }
                  }}
                  className="download-link"
                  style={{ border: 'none', cursor: 'pointer', background: 'none', color: '#1976d2', textDecoration: 'underline' }}
                >
                  ⬇️ 파일 다운로드
                </button>
              </div>

              {/* 거부 사유 입력 */}
              <div className="rejection-section">
                <h3>거부 사유 (선택사항)</h3>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="거부 사유를 입력해주세요"
                  rows="3"
                  className="rejection-input"
                />
              </div>
            </div>

            {/* 모달 버튼 */}
            <div className="modal-actions">
              <button
                className="btn btn-reject"
                onClick={handleReject}
                disabled={processing}
              >
                {processing ? '처리 중...' : '❌ 거부'}
              </button>
              <button
                className="btn btn-approve"
                onClick={handleApprove}
                disabled={processing}
              >
                {processing ? '처리 중...' : '✅ 승인'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VerificationNotifications;