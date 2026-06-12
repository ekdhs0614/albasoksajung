import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminPage.css';

export default function AdminPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [verificationRequests, setVerificationRequests] = useState([]);
  const [filter, setFilter] = useState('pending'); // pending, approved, rejected, all

  useEffect(() => {
    loadVerificationRequests();
  }, []);

  const loadVerificationRequests = () => {
    // 모든 사용자의 인증 요청 가져오기
    const allRequests = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('userShopVerifications_')) {
        const userId = key.replace('userShopVerifications_', '');
        const userRequests = JSON.parse(localStorage.getItem(key) || '[]');
        
        userRequests.forEach(req => {
          allRequests.push({
            ...req,
            userId,
            requestId: `${userId}_${req.shopId}`
          });
        });
      }
    }

    console.log('📋 전체 인증 요청:', allRequests);
    setVerificationRequests(allRequests);
  };

  const handleApprove = (requestId, userId, shopId) => {
    // userShopVerifications 업데이트
    const userVerifications = JSON.parse(localStorage.getItem(`userShopVerifications_${userId}`) || '[]');
    const updated = userVerifications.map(v => 
      v.shopId === shopId ? { ...v, status: 'approved', approvedAt: new Date().toISOString() } : v
    );
    localStorage.setItem(`userShopVerifications_${userId}`, JSON.stringify(updated));

    // verifiedShops에 추가 또는 갱신 (인증 유효기간 2개월)
    const verifiedShops = JSON.parse(localStorage.getItem(`verifiedShops_${userId}`) || '[]');
    const verification = updated.find(v => v.shopId === shopId);
    
    if (verification) {
      const approvedDate = new Date();
      const expiryDate = new Date(approvedDate);
      expiryDate.setMonth(expiryDate.getMonth() + 2); // 2개월 후
      
      const existingIndex = verifiedShops.findIndex(s => s.id === shopId);
      
      const shopData = {
        id: shopId,
        name: verification.shopName,
        address: verification.shopAddress,
        category: verification.shopCategory || '기타',
        approvedAt: approvedDate.toISOString(),
        expiresAt: expiryDate.toISOString(),
        isReVerification: verification.isReVerification || false
      };
      
      if (existingIndex >= 0) {
        // 재인증: 기존 데이터 업데이트 (유효기간 연장)
        verifiedShops[existingIndex] = shopData;
      } else {
        // 최초 인증: 새로 추가
        verifiedShops.push(shopData);
      }
      
      localStorage.setItem(`verifiedShops_${userId}`, JSON.stringify(verifiedShops));
    }

    console.log('✅ 승인 완료:', shopId);
    loadVerificationRequests();
  };

  const handleReject = (requestId, userId, shopId) => {
    const userVerifications = JSON.parse(localStorage.getItem(`userShopVerifications_${userId}`) || '[]');
    const updated = userVerifications.map(v => 
      v.shopId === shopId ? { ...v, status: 'rejected', rejectedAt: new Date().toISOString() } : v
    );
    localStorage.setItem(`userShopVerifications_${userId}`, JSON.stringify(updated));

    console.log('❌ 거부 완료:', shopId);
    loadVerificationRequests();
  };

  const filteredRequests = verificationRequests.filter(req => {
    if (filter === 'all') return true;
    return req.status === filter;
  });

  const pendingCount = verificationRequests.filter(r => r.status === 'pending').length;
  const approvedCount = verificationRequests.filter(r => r.status === 'approved').length;
  const rejectedCount = verificationRequests.filter(r => r.status === 'rejected').length;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>🔐 관리자 페이지</h1>
        <p>매장 인증 요청을 관리합니다</p>
      </div>

      <div className="admin-stats">
        <div className="stat-card pending">
          <span className="stat-number">{pendingCount}</span>
          <span className="stat-label">대기중</span>
        </div>
        <div className="stat-card approved">
          <span className="stat-number">{approvedCount}</span>
          <span className="stat-label">승인됨</span>
        </div>
        <div className="stat-card rejected">
          <span className="stat-number">{rejectedCount}</span>
          <span className="stat-label">거부됨</span>
        </div>
      </div>

      <div className="filter-tabs">
        <button 
          className={filter === 'pending' ? 'active' : ''} 
          onClick={() => setFilter('pending')}
        >
          대기중 ({pendingCount})
        </button>
        <button 
          className={filter === 'approved' ? 'active' : ''} 
          onClick={() => setFilter('approved')}
        >
          승인됨 ({approvedCount})
        </button>
        <button 
          className={filter === 'rejected' ? 'active' : ''} 
          onClick={() => setFilter('rejected')}
        >
          거부됨 ({rejectedCount})
        </button>
        <button 
          className={filter === 'all' ? 'active' : ''} 
          onClick={() => setFilter('all')}
        >
          전체 ({verificationRequests.length})
        </button>
      </div>

      <div className="verification-list">
        {filteredRequests.length === 0 ? (
          <div className="empty-state">
            <p>📭 {filter === 'pending' ? '대기중인' : filter === 'all' ? '' : filter === 'approved' ? '승인된' : '거부된'} 요청이 없습니다</p>
          </div>
        ) : (
          filteredRequests.map(req => (
            <div key={req.requestId} className={`verification-card ${req.status}`}>
              <div className="card-header">
                <h3>{req.shopName}</h3>
                <span className={`status-badge ${req.status}`}>
                  {req.status === 'pending' ? '⏳ 대기중' : req.status === 'approved' ? '✅ 승인' : '❌ 거부'}
                </span>
              </div>
              
              <div className="card-body">
                <p className="shop-address">📍 {req.shopAddress}</p>
                <p className="request-date">
                  📅 요청일: {new Date(req.verifiedAt).toLocaleString('ko-KR')}
                </p>
                {req.verificationType === 'location' && (
                  <div className="location-verify-info">
                    <p className="verify-type">📍 위치 인증 ({req.locationVerifyCount || 0}/3회)</p>
                    {req.locationVerifyCount >= 3 && (
                      <button 
                        className="btn-view-history"
                        onClick={() => {
                          const myVerifications = JSON.parse(localStorage.getItem(`myVerificationStatus_${req.userId}`) || '[]');
                          const shopData = myVerifications.find(v => v.shopId === req.shopId);
                          if (shopData && shopData.locationVerifyHistory) {
                            alert(`위치 인증 내역:\n\n${shopData.locationVerifyHistory.map((h, i) => 
                              `${i+1}회차:\n- 날짜: ${new Date(h.verifiedAt).toLocaleString('ko-KR')}\n- 거리: ${h.distance}m\n- GPS: ${h.lat.toFixed(6)}, ${h.lon.toFixed(6)}`
                            ).join('\n\n')}`);
                          }
                        }}
                      >
                        📜 인증 내역 보기
                      </button>
                    )}
                  </div>
                )}
                {req.verificationType === 'contract' && (
                  <p className="verify-type">📝 근로계약서 제출</p>
                )}
                {req.approvedAt && (
                  <p className="approved-date">
                    ✅ 승인일: {new Date(req.approvedAt).toLocaleString('ko-KR')}
                  </p>
                )}
                {req.rejectedAt && (
                  <p className="rejected-date">
                    ❌ 거부일: {new Date(req.rejectedAt).toLocaleString('ko-KR')}
                  </p>
                )}
                <p className="user-id">👤 사용자 ID: {req.userId.substring(0, 8)}...</p>
              </div>

              {req.status === 'pending' && (
                <div className="card-actions">
                  <button 
                    className="btn-approve"
                    onClick={() => handleApprove(req.requestId, req.userId, req.shopId)}
                  >
                    ✅ 승인
                  </button>
                  <button 
                    className="btn-reject"
                    onClick={() => handleReject(req.requestId, req.userId, req.shopId)}
                  >
                    ❌ 거부
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
