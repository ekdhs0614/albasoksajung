import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/MyPage.css';

export default function OwnerApplicationManager() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');

  // ✅ DB API에서 지원자 불러오기
  const loadApplications = useCallback(async () => {
    if (!user?._id) return;
    
    setIsLoading(true);
    try {
      const response = await api.get('/job-postings/applicants');

      // response.data가 직접 배열인 경우와 success 필드가 있는 경우 모두 처리
      let dbApps = [];
      if (Array.isArray(response.data)) {
        dbApps = response.data;
      } else if (response.data.success && Array.isArray(response.data.data)) {
        dbApps = response.data.data;
      } else if (response.data.data && Array.isArray(response.data.data)) {
        dbApps = response.data.data;
      }

      if (dbApps.length > 0) {
        // 로컬스토리지 지원자도 병합
        const localApps = loadLocalApplications();
        const dbIds = new Set(dbApps.map(a => String(a._id)));
        const onlyLocal = localApps.filter(a => !dbIds.has(String(a._id)));
        const merged = [...dbApps, ...onlyLocal].sort(
          (a, b) => new Date(b.appliedAt) - new Date(a.appliedAt)
        );
        
        setApplications(merged);
        setLastUpdated(new Date());
        setIsLoading(false);
        return;
      } else {
        // fallback: 로컬스토리지
        const localApps = loadLocalApplications();
        setApplications(localApps);
        setLastUpdated(new Date());
        setIsLoading(false);
      }
    } catch (err) {
      console.error('❌ 지원자 로드 실패:', err.message);
      const localApps = loadLocalApplications();
      setApplications(localApps);
      setLastUpdated(new Date());
      setIsLoading(false);
    }
  }, [user?._id]);

  // 로컬스토리지에서 지원자 불러오기 (fallback)
  const loadLocalApplications = () => {
    const allApplications = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('jobApplications_')) {
        const apps = JSON.parse(localStorage.getItem(key) || '[]');
        const userJobs = JSON.parse(localStorage.getItem(`ownerJobPostings_${user?._id}`) || '[]');
        const userJobShops = new Set(userJobs.map(j => j.shopName));
        apps.forEach(app => {
          if (userJobShops.has(app.shopName)) {
            allApplications.push({
              ...app,
              applicantUserId: key.replace('jobApplications_', ''),
              _source: 'local'
            });
          }
        });
      }
    }
    allApplications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    return allApplications;
  };

  // 최초 로드 + 30초마다 자동 갱신
  useEffect(() => {
    if (!user?._id) {
      console.warn('⚠️ OwnerApplicationManager: user 없음');
      return;
    }
    
    console.log('🔄 OwnerApplicationManager 초기화, 사장님 ID:', user._id);
    loadApplications();
    
    const interval = setInterval(() => { 
      loadApplications(); 
    }, 30000); // 30초마다 갱신

    return () => {
      clearInterval(interval);
    };
  }, [user?._id]); // user._id 변경 시에만 실행

  // 필터링
  useEffect(() => {
    let filtered = [...applications];
    
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(app => {
        const s = app.status;
        if (selectedStatus === 'reviewing') return s === 'reviewing' || s === 'pending';
        if (selectedStatus === 'approved') return s === 'approved' || s === 'accepted';
        if (selectedStatus === 'rejected') return s === 'rejected';
        return true;
      });
    }
    
    if (searchKeyword.trim()) {
      filtered = filtered.filter(app =>
        (app.name || '').toLowerCase().includes(searchKeyword.toLowerCase()) ||
        (app.shopName || '').toLowerCase().includes(searchKeyword.toLowerCase()) ||
        (app.position || '').toLowerCase().includes(searchKeyword.toLowerCase())
      );
    }
    
    setFilteredApplications(filtered);
  }, [applications, selectedStatus, searchKeyword]);

  // ✅ 상태 변경 (DB API 우선)
  const handleStatusChange = async (app, newStatus) => {
    const dbStatus = newStatus === 'approved' ? 'accepted' : newStatus === 'rejected' ? 'rejected' : 'pending';
    const token = localStorage.getItem('token');
    try {
      if (app.jobId && app._source !== 'local') {
        await api.put(`/job-postings/${app.jobId}/applicants/${app._id}`, { status: dbStatus }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (err) {
      console.log('DB 상태 변경 실패, 로컬 처리:', err.message);
    }

    const updated = applications.map(a =>
      a._id === app._id ? { ...a, status: newStatus, updatedAt: new Date().toISOString() } : a
    );
    setApplications(updated);

    if (app._source === 'local' && app.applicantUserId) {
      const key = `jobApplications_${app.applicantUserId}`;
      const savedApps = JSON.parse(localStorage.getItem(key) || '[]');
      localStorage.setItem(key, JSON.stringify(savedApps.map(a =>
        a._id === app._id ? { ...a, status: newStatus } : a
      )));
      const notificationKey = `applicationStatusNotification_${app.applicantUserId}`;
      const notifications = JSON.parse(localStorage.getItem(notificationKey) || '[]');
      notifications.push({
        _id: Date.now().toString(),
        applicationId: app._id,
        shopName: app.shopName,
        position: app.position,
        status: newStatus,
        message: newStatus === 'approved'
          ? `축하합니다! ${app.shopName}의 ${app.position} 직무에 합격하셨습니다.`
          : `안타깝게도 ${app.shopName}의 ${app.position} 직무에 불합격하셨습니다.`,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem(notificationKey, JSON.stringify(notifications));
    }

    setSelectedApplication(null);
    setShowDetailModal(false);
    alert(`${app.name}님을 ${newStatus === 'approved' ? '합격' : '불합격'} 처리했습니다.`);
  };

  const isPending = (s) => s === 'reviewing' || s === 'pending';

  const getStatusInfo = (status) => {
    const map = {
      'reviewing': { label: '검토중', icon: '⏳', color: '#ff9800', bgColor: '#fff3cd' },
      'pending':   { label: '검토중', icon: '⏳', color: '#ff9800', bgColor: '#fff3cd' },
      'approved':  { label: '합격', icon: '✅', color: '#4caf50', bgColor: '#d4edda' },
      'accepted':  { label: '합격', icon: '✅', color: '#4caf50', bgColor: '#d4edda' },
      'rejected':  { label: '불합격', icon: '❌', color: '#f44336', bgColor: '#f8d7da' }
    };
    return map[status] || map['reviewing'];
  };

  const stats = {
    total: applications.length,
    reviewing: applications.filter(a => isPending(a.status)).length,
    approved: applications.filter(a => a.status === 'approved' || a.status === 'accepted').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  return (
    <div className="mypage-container">
      <div className="mypage-header">
        <h1>👥 지원자 관리</h1>
        <p className="user-role">받은 지원 현황을 실시간으로 확인하고 관리하세요</p>

        <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={() => navigate('/mypage/owner')}
            style={{
              padding: '10px 20px',
              background: '#f0f0f0',
              color: '#666',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            ← 돌아가기
          </button>
          <button
            onClick={loadApplications}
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
            🔄 새로고침
          </button>
          {lastUpdated && (
            <span style={{ fontSize: '12px', color: '#999' }}>
              마지막 업데이트: {lastUpdated.toLocaleTimeString('ko-KR')}
            </span>
          )}
        </div>
      </div>

      {/* 통계 대시보드 */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto 30px',
        background: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)'
      }}>
        <h2 style={{ marginTop: 0, marginBottom: '20px' }}>📊 지원 통계</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '16px'
        }}>
          <div style={{ textAlign: 'center', padding: '16px', background: '#f9f9f9', borderRadius: '8px' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#333', marginBottom: '4px' }}>
              {stats.total}
            </div>
            <div style={{ fontSize: '12px', color: '#999' }}>총 지원자</div>
          </div>
          <div style={{ textAlign: 'center', padding: '16px', background: '#fff3cd', borderRadius: '8px' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#ff9800', marginBottom: '4px' }}>
              {stats.reviewing}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>검토중</div>
          </div>
          <div style={{ textAlign: 'center', padding: '16px', background: '#d4edda', borderRadius: '8px' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#4caf50', marginBottom: '4px' }}>
              {stats.approved}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>합격</div>
          </div>
          <div style={{ textAlign: 'center', padding: '16px', background: '#f8d7da', borderRadius: '8px' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#f44336', marginBottom: '4px' }}>
              {stats.rejected}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>불합격</div>
          </div>
        </div>
      </div>

      {/* 검색 및 필터 */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto 20px',
        background: 'white',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)'
      }}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <input
            type="text"
            placeholder="지원자명, 가게명, 직급으로 검색..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{
              flex: 1,
              padding: '10px 12px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { value: 'all', label: '전체', count: stats.total },
            { value: 'reviewing', label: '검토중', count: stats.reviewing },
            { value: 'approved', label: '합격', count: stats.approved },
            { value: 'rejected', label: '불합격', count: stats.rejected }
          ].map(filter => (
            <button
              key={filter.value}
              onClick={() => setSelectedStatus(filter.value)}
              style={{
                padding: '8px 16px',
                background: selectedStatus === filter.value ? '#c9a876' : '#f0f0f0',
                color: selectedStatus === filter.value ? 'white' : '#666',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '600',
                transition: 'all 0.3s'
              }}
            >
              {filter.label} ({filter.count})
            </button>
          ))}
        </div>
      </div>

      {/* 지원자 목록 */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        overflow: 'hidden'
      }}>
        {/* 디버그: 데이터 상태 확인 */}
        <div style={{ fontSize: '12px', color: '#999', padding: '8px', background: '#f9f9f9', borderBottom: '1px solid #eee' }}>
          상태: isLoading={isLoading ? '로딩중' : '완료'} | applications={applications.length}명 | filtered={filteredApplications.length}명
        </div>

        {isLoading ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: '#999' }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
            <p>지원자 정보를 불러오는 중...</p>
          </div>
        ) : applications && applications.length > 0 && filteredApplications && filteredApplications.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filteredApplications.map((app, index) => {
              const statusInfo = getStatusInfo(app.status);
              // key 값: _id가 있으면 사용, 없으면 shopName + name + timestamp 조합
              const uniqueKey = app._id || `${app.shopName}-${app.name}-${app.appliedAt}`;
              return (
                <div
                  key={uniqueKey}
                  style={{
                    padding: '16px 20px',
                    borderBottom: index < filteredApplications.length - 1 ? '1px solid #f0f0f0' : 'none',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9f9f9'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                  onClick={() => {
                    setSelectedApplication(app);
                    setShowDetailModal(true);
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <h3 style={{ margin: '0', fontSize: '16px', fontWeight: '700', color: '#333' }}>
                        {app.name || '이름 없음'}
                      </h3>
                      <span style={{
                        padding: '4px 12px',
                        background: statusInfo.bgColor,
                        color: statusInfo.color,
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {statusInfo.icon} {statusInfo.label}
                      </span>
                      {app._source !== 'local' && (
                        <span style={{ fontSize: '10px', color: '#aaa', background: '#f0f0f0', padding: '2px 6px', borderRadius: '4px' }}>
                          DB
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#666', flexWrap: 'wrap' }}>
                      <span>🏪 {app.shopName}</span>
                      <span>📍 {app.position}</span>
                      {app.hourlyWage && <span>💰 {app.hourlyWage.toLocaleString()}원</span>}
                      <span>📞 {app.phone || '연락처 없음'}</span>
                      <span>📅 {new Date(app.appliedAt).toLocaleDateString('ko-KR')}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                    {isPending(app.status) && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusChange(app, 'approved');
                          }}
                          style={{
                            padding: '8px 16px',
                            background: '#4caf50',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}
                        >
                          ✅ 합격
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusChange(app, 'rejected');
                          }}
                          style={{
                            padding: '8px 16px',
                            background: '#f44336',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}
                        >
                          ❌ 불합격
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{
            padding: '60px 20px',
            textAlign: 'center',
            color: '#999'
          }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>📋</div>
            <p style={{ fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>
              {searchKeyword 
                ? '🔍 검색 결과가 없습니다' 
                : applications.length === 0
                ? '❌ 아직 지원자가 없습니다'
                : '⚠️ 필터링된 결과가 없습니다'}
            </p>
            <p style={{ fontSize: '12px', color: '#bbb', marginBottom: '16px' }}>
              (전체: {applications.length}명 | 필터: {filteredApplications.length}명)
            </p>
            {(searchKeyword || selectedStatus !== 'all') && (
              <button
                onClick={() => {
                  setSearchKeyword('');
                  setSelectedStatus('all');
                }}
                style={{
                  marginTop: '16px',
                  padding: '8px 16px',
                  background: '#c9a876',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '600'
                }}
              >
                필터 초기화
              </button>
            )}
          </div>
        )}
      </div>

      {/* 상세 정보 모달 */}
      {showDetailModal && selectedApplication && (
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
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0 }}>지원자 상세 정보</h2>
              <button
                onClick={() => setShowDetailModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600', color: '#999' }}>
                기본 정보
              </h3>
              <div style={{
                background: '#f9f9f9',
                padding: '16px',
                borderRadius: '8px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px'
              }}>
                <div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>이름</p>
                  <p style={{ margin: '0', fontSize: '14px', fontWeight: '600' }}>{selectedApplication.name}</p>
                </div>
                <div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>휴대폰</p>
                  <p style={{ margin: '0', fontSize: '14px', fontWeight: '600' }}>{selectedApplication.phone}</p>
                </div>
                <div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>이메일</p>
                  <p style={{ margin: '0', fontSize: '14px', fontWeight: '600' }}>{selectedApplication.email}</p>
                </div>
                <div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>지원일</p>
                  <p style={{ margin: '0', fontSize: '14px', fontWeight: '600' }}>
                    {new Date(selectedApplication.appliedAt).toLocaleDateString('ko-KR')}
                  </p>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600', color: '#999' }}>
                직무 정보
              </h3>
              <div style={{
                background: '#f9f9f9',
                padding: '16px',
                borderRadius: '8px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px'
              }}>
                <div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>가게</p>
                  <p style={{ margin: '0', fontSize: '14px', fontWeight: '600' }}>{selectedApplication.shopName}</p>
                </div>
                <div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>직급</p>
                  <p style={{ margin: '0', fontSize: '14px', fontWeight: '600' }}>{selectedApplication.position}</p>
                </div>
                <div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>시급</p>
                  <p style={{ margin: '0', fontSize: '14px', fontWeight: '600', color: '#c9a876' }}>
                    {(selectedApplication.wage || 0).toLocaleString()}원
                  </p>
                </div>
                <div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>상태</p>
                  <span style={{
                    display: 'inline-block',
                    padding: '4px 12px',
                    background: getStatusInfo(selectedApplication.status).bgColor,
                    color: getStatusInfo(selectedApplication.status).color,
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {getStatusInfo(selectedApplication.status).icon} {getStatusInfo(selectedApplication.status).label}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600', color: '#999' }}>
                경력 및 자기소개
              </h3>
              <div style={{
                background: '#f9f9f9',
                padding: '16px',
                borderRadius: '8px'
              }}>
                <div style={{ marginBottom: '12px' }}>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>경력</p>
                  <p style={{ margin: '0', fontSize: '13px', lineHeight: '1.6', color: '#333' }}>
                    {selectedApplication.experience || '경력 정보 없음'}
                  </p>
                </div>
                <div>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999' }}>한 마디</p>
                  <p style={{ margin: '0', fontSize: '13px', lineHeight: '1.6', color: '#333' }}>
                    {selectedApplication.message || '메시지 없음'}
                  </p>
                </div>
              </div>
            </div>

            {/* 상태 변경 버튼 */}
            {isPending(selectedApplication.status) && (
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => handleStatusChange(selectedApplication, 'approved')}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  ✅ 합격으로 변경
                </button>
                <button
                  onClick={() => handleStatusChange(selectedApplication, 'rejected')}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  ❌ 불합격으로 변경
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
