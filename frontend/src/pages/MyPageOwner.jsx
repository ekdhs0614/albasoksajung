import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MyPage.css';

function MyPageOwner() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [myShops, setMyShops] = useState([]);
  const [shopReviews, setShopReviews] = useState([]);
  const [myJobPostings, setMyJobPostings] = useState([]);
  const [showAddShopModal, setShowAddShopModal] = useState(false);
  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [newShop, setNewShop] = useState({ name: '', category: '카페', address: '' });
  const [newJob, setNewJob] = useState({ 
    shopName: '', 
    position: '', 
    wage: '', 
    workDays: '', 
    workHours: '',
    description: '' 
  });

  useEffect(() => {
    fetchMyData();
  }, [user?._id]);

  const fetchMyData = async () => {
    // 로컬스토리지에서 사용자별 가게 데이터 가져오기
    const userShops = JSON.parse(localStorage.getItem(`ownerShops_${user?._id}`) || '[]');
    setMyShops(userShops);

    // 로컬스토리지에서 사용자별 가게 후기 데이터 가져오기
    const userShopReviews = JSON.parse(localStorage.getItem(`ownerShopReviews_${user?._id}`) || '[]');
    setShopReviews(userShopReviews);

    // 로컬스토리지에서 사용자별 알바 공고 데이터 가져오기
    const userJobPostings = JSON.parse(localStorage.getItem(`ownerJobPostings_${user?._id}`) || '[]');
    setMyJobPostings(userJobPostings);
  };

  const handleAddShop = () => {
    if (!newShop.name || !newShop.address) {
      alert('가게 이름과 주소를 입력해주세요.');
      return;
    }

    const shop = {
      _id: Date.now().toString(),
      name: newShop.name,
      category: newShop.category,
      address: newShop.address,
      reviewCount: 0,
      createdAt: new Date().toISOString()
    };

    const updatedShops = [...myShops, shop];
    localStorage.setItem(`ownerShops_${user?._id}`, JSON.stringify(updatedShops));
    setMyShops(updatedShops);
    setNewShop({ name: '', category: '카페', address: '' });
    setShowAddShopModal(false);
    alert('가게가 추가되었습니다! 🏪');
  };

  const handleDeleteShop = (shopId) => {
    if (window.confirm('정말 이 가게를 삭제하시겠습니까?')) {
      const updatedShops = myShops.filter(shop => shop._id !== shopId);
      localStorage.setItem(`ownerShops_${user?._id}`, JSON.stringify(updatedShops));
      setMyShops(updatedShops);
      alert('가게가 삭제되었습니다.');
    }
  };

  const handleAddJob = () => {
    if (!newJob.shopName || !newJob.position || !newJob.wage) {
      alert('필수 정보를 입력해주세요.');
      return;
    }

    const job = {
      _id: Date.now().toString(),
      shopName: newJob.shopName,
      position: newJob.position,
      wage: newJob.wage,
      workDays: newJob.workDays,
      workHours: newJob.workHours,
      description: newJob.description,
      applications: [],
      createdAt: new Date().toISOString(),
      status: '모집중'
    };

    const updatedJobs = [...myJobPostings, job];
    localStorage.setItem(`ownerJobPostings_${user?._id}`, JSON.stringify(updatedJobs));
    setMyJobPostings(updatedJobs);
    setNewJob({ shopName: '', position: '', wage: '', workDays: '', workHours: '', description: '' });
    setShowAddJobModal(false);
    alert('알바 공고가 등록되었습니다! 💼');
  };

  const handleDeleteJob = (jobId) => {
    if (window.confirm('정말 이 공고를 삭제하시겠습니까?')) {
      const updatedJobs = myJobPostings.filter(job => job._id !== jobId);
      localStorage.setItem(`ownerJobPostings_${user?._id}`, JSON.stringify(updatedJobs));
      setMyJobPostings(updatedJobs);
      alert('공고가 삭제되었습니다.');
    }
  };

  return (
    <div className="mypage-container">
      <div className="mypage-header">
        <h1>👔 {user?.username} 사장님, 환영합니다!</h1>
        <p className="user-role">사장님 계정</p>
        
        {/* 내 정보 더보기 섹션 */}
        <div style={{
          marginTop: '30px',
          padding: '20px',
          background: '#f9f9f9',
          borderRadius: '8px',
          border: '1px solid #e0e0e0'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>🔧 내 정보</h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#999' }}>프로필 정보 관리</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => navigate('/mypage/info')}
                style={{
                  padding: '10px 20px',
                  background: '#c9a876',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600,
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#b89968'}
                onMouseOut={(e) => e.target.style.background = '#c9a876'}
              >
                더보기 →
              </button>
              <button 
                onClick={() => {
                  if (window.confirm('로그아웃하시겠습니까?')) {
                    logout();
                    navigate('/');
                  }
                }}
                style={{
                  padding: '10px 20px',
                  background: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600,
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#5a6268'}
                onMouseOut={(e) => e.target.style.background = '#6c757d'}
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mypage-content">
        {/* 내 가게 관리 */}
        <div className="mypage-section">
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ margin: 0 }}>🏪 내 가게 관리</h2>
            <button 
              onClick={() => setShowAddShopModal(true)}
              style={{
                padding: '8px 16px',
                background: '#c9a876',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >
              + 가게 추가
            </button>
          </div>
          {myShops.length > 0 ? (
            <div className="shops-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {myShops.map(shop => (
                <div key={shop._id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  background: '#faf7f3',
                  borderRadius: '8px',
                  border: '1px solid #e0d0c0'
                }}>
                  <div>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', color: '#333' }}>{shop.name}</h3>
                    <span style={{ 
                      display: 'inline-block',
                      padding: '2px 8px',
                      background: '#c9a876',
                      color: 'white',
                      borderRadius: '4px',
                      fontSize: '12px',
                      marginRight: '8px'
                    }}>{shop.category}</span>
                    <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#666' }}>{shop.address}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#999' }}>후기 {shop.reviewCount || 0}개</span>
                    <button 
                      onClick={() => handleDeleteShop(shop._id)}
                      style={{
                        padding: '6px 12px',
                        background: '#ff6b6b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      삭제
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#999', padding: '40px 0' }}>등록된 가게가 없습니다.</p>
          )}
        </div>

        {/* 가게 추가 모달 */}
        {showAddShopModal && (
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
              padding: '30px',
              borderRadius: '12px',
              width: '90%',
              maxWidth: '400px'
            }}>
              <h2 style={{ margin: '0 0 20px 0', fontSize: '20px' }}>🏪 가게 추가</h2>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>가게 이름 *</label>
                <input
                  type="text"
                  value={newShop.name}
                  onChange={(e) => setNewShop({...newShop, name: e.target.value})}
                  placeholder="가게 이름을 입력하세요"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>카테고리</label>
                <select
                  value={newShop.category}
                  onChange={(e) => setNewShop({...newShop, category: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                >
                  <option value="카페">카페</option>
                  <option value="편의점">편의점</option>
                  <option value="음식점">음식점</option>
                  <option value="마트">마트</option>
                  <option value="서비스">서비스</option>
                  <option value="기타">기타</option>
                </select>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>주소 *</label>
                <input
                  type="text"
                  value={newShop.address}
                  onChange={(e) => setNewShop({...newShop, address: e.target.value})}
                  placeholder="가게 주소를 입력하세요"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setShowAddShopModal(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#f0f0f0',
                    color: '#666',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600
                  }}
                >
                  취소
                </button>
                <button
                  onClick={handleAddShop}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#c9a876',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600
                  }}
                >
                  추가하기
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 나의 알바 공고 */}
        <div className="mypage-section">
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ margin: 0 }}>💼 나의 알바 공고</h2>
            <button 
              onClick={() => setShowAddJobModal(true)}
              style={{
                padding: '8px 16px',
                background: '#c9a876',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >
              + 공고 등록
            </button>
          </div>
          {myJobPostings.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {myJobPostings.map(job => (
                <div key={job._id} style={{
                  padding: '20px',
                  background: '#faf7f3',
                  borderRadius: '8px',
                  border: '1px solid #e0d0c0'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#333' }}>{job.position}</h3>
                      <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#666' }}>🏪 {job.shopName}</p>
                      <p style={{ margin: '0', fontSize: '16px', color: '#c9a876', fontWeight: 'bold' }}>💰 {job.wage}</p>
                    </div>
                    <span style={{
                      padding: '4px 12px',
                      background: job.status === '모집중' ? '#4CAF50' : '#999',
                      color: 'white',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 600
                    }}>{job.status}</span>
                  </div>
                  
                  {job.workDays && <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>📅 {job.workDays}</p>}
                  {job.workHours && <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>⏰ {job.workHours}</p>}
                  {job.description && <p style={{ margin: '12px 0 0 0', fontSize: '14px', color: '#555' }}>{job.description}</p>}
                  
                  <div style={{ 
                    marginTop: '16px', 
                    paddingTop: '16px', 
                    borderTop: '1px solid #e0d0c0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ fontSize: '14px', color: '#666' }}>
                      📋 지원자 <strong style={{ color: '#c9a876', fontSize: '16px' }}>{job.applications?.length || 0}</strong>명
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => {
                          setSelectedJob(job);
                          setShowApplicationsModal(true);
                        }}
                        style={{
                          padding: '6px 12px',
                          background: '#4CAF50',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        지원자 보기
                      </button>
                      <button 
                        onClick={() => handleDeleteJob(job._id)}
                        style={{
                          padding: '6px 12px',
                          background: '#ff6b6b',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#999', padding: '40px 0' }}>등록된 알바 공고가 없습니다.</p>
          )}
        </div>

        {/* 알바 공고 등록 모달 */}
        {showAddJobModal && (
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
              padding: '30px',
              borderRadius: '12px',
              width: '90%',
              maxWidth: '500px',
              maxHeight: '80vh',
              overflowY: 'auto'
            }}>
              <h2 style={{ margin: '0 0 20px 0', fontSize: '20px' }}>💼 알바 공고 등록</h2>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>가게 이름 *</label>
                <input
                  type="text"
                  value={newJob.shopName}
                  onChange={(e) => setNewJob({...newJob, shopName: e.target.value})}
                  placeholder="가게 이름을 입력하세요"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>포지션 *</label>
                <input
                  type="text"
                  value={newJob.position}
                  onChange={(e) => setNewJob({...newJob, position: e.target.value})}
                  placeholder="예: 홀서빙, 주방보조, 카운터"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>시급 *</label>
                <input
                  type="text"
                  value={newJob.wage}
                  onChange={(e) => setNewJob({...newJob, wage: e.target.value})}
                  placeholder="예: 시급 10,000원"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>근무 요일</label>
                <input
                  type="text"
                  value={newJob.workDays}
                  onChange={(e) => setNewJob({...newJob, workDays: e.target.value})}
                  placeholder="예: 월~금, 주말"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>근무 시간</label>
                <input
                  type="text"
                  value={newJob.workHours}
                  onChange={(e) => setNewJob({...newJob, workHours: e.target.value})}
                  placeholder="예: 09:00 - 18:00"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>상세 설명</label>
                <textarea
                  value={newJob.description}
                  onChange={(e) => setNewJob({...newJob, description: e.target.value})}
                  placeholder="업무 내용, 우대사항 등을 입력하세요"
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setShowAddJobModal(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#f0f0f0',
                    color: '#666',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600
                  }}
                >
                  취소
                </button>
                <button
                  onClick={handleAddJob}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#c9a876',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600
                  }}
                >
                  등록하기
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 지원자 목록 모달 */}
        {showApplicationsModal && selectedJob && (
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
              padding: '30px',
              borderRadius: '12px',
              width: '90%',
              maxWidth: '600px',
              maxHeight: '80vh',
              overflowY: 'auto'
            }}>
              <h2 style={{ margin: '0 0 8px 0', fontSize: '20px' }}>📋 지원자 목록</h2>
              <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: '#666' }}>
                {selectedJob.position} ({selectedJob.shopName})
              </p>
              
              {selectedJob.applications && selectedJob.applications.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {selectedJob.applications.map((app, index) => (
                    <div key={index} style={{
                      padding: '16px',
                      background: '#f9f9f9',
                      borderRadius: '8px',
                      border: '1px solid #e0e0e0'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{app.name}</h3>
                          <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#666' }}>📧 {app.email}</p>
                          <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#666' }}>📱 {app.phone}</p>
                          <p style={{ margin: '0', fontSize: '12px', color: '#999' }}>
                            지원일: {new Date(app.appliedAt).toLocaleDateString('ko-KR')}
                          </p>
                        </div>
                        <span style={{
                          padding: '4px 12px',
                          background: app.status === 'pending' ? '#FFA726' : app.status === 'accepted' ? '#4CAF50' : '#f44336',
                          color: 'white',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 600
                        }}>
                          {app.status === 'pending' ? '대기중' : app.status === 'accepted' ? '합격' : '불합격'}
                        </span>
                      </div>
                      {app.message && (
                        <div style={{ 
                          marginTop: '12px', 
                          padding: '12px', 
                          background: 'white', 
                          borderRadius: '6px',
                          border: '1px solid #e0e0e0'
                        }}>
                          <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#999', fontWeight: 600 }}>자기소개</p>
                          <p style={{ margin: 0, fontSize: '13px', color: '#555' }}>{app.message}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '60px 20px',
                  color: '#999'
                }}>
                  <p style={{ fontSize: '48px', margin: '0 0 16px 0' }}>📭</p>
                  <p style={{ fontSize: '16px', margin: 0 }}>아직 지원자가 없습니다</p>
                </div>
              )}

              <button
                onClick={() => {
                  setShowApplicationsModal(false);
                  setSelectedJob(null);
                }}
                style={{
                  width: '100%',
                  marginTop: '20px',
                  padding: '12px',
                  background: '#c9a876',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600
                }}
              >
                닫기
              </button>
            </div>
          </div>
        )}

        {/* 내 가게 후기 */}
        <div className="mypage-section">
          <h2>📝 내 가게 후기</h2>
          {shopReviews.length > 0 ? (
            <div className="reviews-list">
              {shopReviews.map(review => (
                <div key={review._id} className="review-item">
                  <div className="review-header">
                    <div>
                      <h3>{review.shopName}</h3>
                      <span className="author">작성자: {review.author}</span>
                    </div>
                    <span className="rating">⭐ {review.rating}/5</span>
                  </div>
                  <p className="review-content">{review.content}</p>
                  <div className="review-date">
                    {new Date(review.createdAt).toLocaleDateString('ko-KR')}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">작성된 후기가 없습니다.</p>
          )}
        </div>

      </div>
    </div>
  );
}

export default MyPageOwner;