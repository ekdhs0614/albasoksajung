import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/MyPage.css';

export default function OwnerShopsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [myShops, setMyShops] = useState([]);
  const [showAddShopModal, setShowAddShopModal] = useState(false);
  const [mapSearchResults, setMapSearchResults] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [newShop, setNewShop] = useState({ name: '', category: '카페', address: '' });

  // 데이터 로드
  useEffect(() => {
    loadShops();
  }, [user?._id]);

  const loadShops = () => {
    const userShops = JSON.parse(localStorage.getItem(`ownerShops_${user?._id}`) || '[]');
    setMyShops(userShops);
  };

  // 지도 검색
  const handleMapSearch = async () => {
    if (!searchKeyword.trim()) {
      alert('가게명을 입력해주세요');
      return;
    }

    if (!window.kakao || !window.kakao.maps) {
      alert('지도 API를 로드할 수 없습니다');
      return;
    }

    try {
      const ps = new window.kakao.maps.services.Places();
      ps.keywordSearch(searchKeyword, (data, status) => {
        if (status === window.kakao.maps.services.Status.OK) {
          setMapSearchResults(data.slice(0, 10));
        } else {
          alert('검색 결과가 없습니다');
          setMapSearchResults([]);
        }
      });
    } catch (error) {
      console.error('지도 검색 실패:', error);
    }
  };

  // 검색 결과에서 가게 선택
  const handleSelectShopFromMap = (shop) => {
    setNewShop({
      name: shop.place_name,
      category: newShop.category,
      address: shop.address_name
    });
    setMapSearchResults([]);
    setSearchKeyword('');
  };

  // 카테고리 자동 감지
  const detectCategory = (shopName) => {
    const categoryKeywords = {
      '카페': ['카페', '커피', '스타벅스', '메가', '이디야', '빽다방', '투썸', '커피빈', '할리스', '폴바셋'],
      '음식점': ['음식점', '식당', '맥도날드', '버거', '피자', '한식', '중식', '일식', '양식', '치킨', '떡볶이'],
      '편의점': ['편의점', 'GS25', 'CU', 'CU편의점', 'GS편의점'],
      '베이커리': ['베이커리', '파리바게뜨', '뚜레쥬르', '도넛', '빵', '제빵'],
      '마트': ['마트', '이마트', '코스트코', '롯데마트', '홈플러스'],
      '서비스': ['서비스', '미용실', '헤어', '네일', '스파', '마사지', '짐', '헬스']
    };

    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some(keyword => shopName.includes(keyword))) {
        return category;
      }
    }
    return '기타';
  };

  const handleAddShop = () => {
    if (!newShop.name || !newShop.address) {
      alert('가게를 검색해서 선택해주세요.');
      return;
    }

    const detectedCategory = detectCategory(newShop.name);

    const shop = {
      _id: Date.now().toString(),
      name: newShop.name,
      category: detectedCategory,
      address: newShop.address,
      reviewCount: 0,
      createdAt: new Date().toISOString()
    };

    const updatedShops = [...myShops, shop];
    localStorage.setItem(`ownerShops_${user?._id}`, JSON.stringify(updatedShops));
    setMyShops(updatedShops);
    setNewShop({ name: '', category: '카페', address: '' });
    setSearchKeyword('');
    setMapSearchResults([]);
    setShowAddShopModal(false);
    alert(`🏪 ${shop.name}이(가) ${detectedCategory} 카테고리로 추가되었습니다!`);
  };

  const handleDeleteShop = (shopId) => {
    if (window.confirm('정말 이 가게를 삭제하시겠습니까?')) {
      const updatedShops = myShops.filter(shop => shop._id !== shopId);
      localStorage.setItem(`ownerShops_${user?._id}`, JSON.stringify(updatedShops));
      setMyShops(updatedShops);
      alert('가게가 삭제되었습니다.');
    }
  };

  return (
    <div className="mypage-container">
      <div className="mypage-header">
        <h1>🏪 내 가게</h1>
        <p className="user-role">등록된 가게를 관리하세요</p>

        <button
          onClick={() => navigate('/mypage/owner')}
          style={{
            marginTop: '20px',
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
      </div>

      {/* 가게 목록 */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        overflow: 'hidden'
      }}>
        {/* 헤더 */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, fontSize: '18px' }}>등록된 가게 ({myShops.length})</h2>
          <button
            onClick={() => setShowAddShopModal(true)}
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
            + 가게 추가
          </button>
        </div>

        {/* 가게 목록 */}
        {myShops.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {myShops.map((shop, index) => (
              <div
                key={shop._id}
                style={{
                  padding: '16px 20px',
                  borderBottom: index < myShops.length - 1 ? '1px solid #f0f0f0' : 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9f9f9'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
              >
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '700', color: '#333' }}>
                    {shop.name}
                  </h3>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#666' }}>
                    <span>
                      <span style={{ background: '#c9a876', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>
                        {shop.category}
                      </span>
                    </span>
                    <span>📍 {shop.address}</span>
                    <span>📅 {new Date(shop.createdAt).toLocaleDateString('ko-KR')}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteShop(shop._id)}
                  style={{
                    padding: '8px 16px',
                    background: '#ff6b6b',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '600',
                    marginLeft: '16px'
                  }}
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            padding: '60px 20px',
            textAlign: 'center',
            color: '#999'
          }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>🏪</div>
            <p>등록된 가게가 없습니다</p>
            <button
              onClick={() => setShowAddShopModal(true)}
              style={{
                marginTop: '16px',
                padding: '10px 24px',
                background: '#c9a876',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              + 첫 가게 추가하기
            </button>
          </div>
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
            maxWidth: '500px',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: '20px' }}>🏪 가게 추가</h2>
            
            <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#666' }}>
              🔍 지도에서 가게를 검색해서 추가하세요
            </p>

            {/* 지도 검색 입력 */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>
                가게 검색 *
              </label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="가게명을 입력하세요"
                  onKeyPress={(e) => e.key === 'Enter' && handleMapSearch()}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
                <button
                  type="button"
                  onClick={handleMapSearch}
                  style={{
                    padding: '10px 20px',
                    background: '#c9a876',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    whiteSpace: 'nowrap'
                  }}
                >
                  🔍 검색
                </button>
              </div>

              {/* 검색 결과 */}
              {mapSearchResults.length > 0 && (
                <div style={{
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  padding: '0',
                  backgroundColor: 'white',
                  maxHeight: '280px',
                  overflowY: 'auto'
                }}>
                  {mapSearchResults.map((shop, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleSelectShopFromMap(shop)}
                      style={{
                        padding: '12px',
                        borderBottom: idx < mapSearchResults.length - 1 ? '1px solid #f0f0f0' : 'none',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        backgroundColor: 'white'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f5ede3';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'white';
                      }}
                    >
                      <p style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: '600', color: '#333' }}>
                        {shop.place_name}
                      </p>
                      <p style={{ margin: '0', fontSize: '12px', color: '#666' }}>
                        {shop.address_name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              
              {searchKeyword && mapSearchResults.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '20px',
                  backgroundColor: '#f9f9f9',
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0',
                  color: '#999',
                  fontSize: '13px'
                }}>
                  검색 결과가 없습니다. 다른 가게명으로 검색해주세요.
                </div>
              )}
            </div>

            {/* 선택된 가게 정보 */}
            {newShop.name && (
              <div style={{
                marginBottom: '24px',
                padding: '12px',
                background: '#e8f5e9',
                borderRadius: '6px',
                border: '1px solid #4caf50'
              }}>
                <p style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: '600', color: '#2e7d32' }}>
                  ✅ 선택된 가게
                </p>
                <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#333' }}>
                  {newShop.name}
                </p>
                <p style={{ margin: '0', fontSize: '12px', color: '#666' }}>
                  {newShop.address}
                </p>
              </div>
            )}

            {/* 버튼 */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => {
                  setShowAddShopModal(false);
                  setNewShop({ name: '', category: '카페', address: '' });
                  setSearchKeyword('');
                  setMapSearchResults([]);
                }}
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
                disabled={!newShop.name || !newShop.address}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: newShop.name && newShop.address ? '#c9a876' : '#ccc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: newShop.name && newShop.address ? 'pointer' : 'not-allowed',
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
    </div>
  );
}
