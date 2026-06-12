import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { globalReviewsData } from '../data/globalKakaoData';
import '../styles/WorkReviews.css';

export default function WorkReviews() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('latest');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // URL에서 가게명 또는 키워드 받아서 자동 검색
  useEffect(() => {
    const shopName = searchParams.get('shopName');
    const keyword = searchParams.get('keyword');
    if (shopName) {
      setSearchQuery(shopName);
    } else if (keyword) {
      setSearchQuery(`#${keyword}`);
    }
  }, [searchParams]);

  // 💡 해결 1: 가짜 하드코딩 후기 데이터(baseReviews)를 먼지 한 톨 없이 전부 삭제했습니다.
  const [allReviewsData, setAllReviewsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // 💡 해결 2: 가짜 데이터를 강제 주입하던 타임아웃 루프를 지우고 순수하게 전역 DB 데이터만 바라보게 수정했습니다.
  useEffect(() => {
    if (globalReviewsData && globalReviewsData.length > 0) {
      const mappedReviews = globalReviewsData.map((review) => ({
        ...review,
        qnaCount: review.qnaCount || 0
      }));
      setAllReviewsData(mappedReviews);
    } else {
      setAllReviewsData([]); // 진짜 데이터가 없으면 깨끗하게 비워둡니다.
    }
    setIsLoading(false);
  }, []);

  // 카테고리별 키워드 정의
  const categoryKeywords = {
    '카페': ['스타벅스', '메가커피', '이디야', '할리스', '커피빈', '빽다방', '폴바셋', '탐앤탐스', '엔제리너스', '공차', '카페', '커피'],
    '식당': ['맥도날드', '피자', '한식', '중식', '일식', '돈까스', '버거', '국수', '스테이크', '국밥', '치킨', '라면', '떡볶이', '초밥', '쌀국수', '우동', '만두', '갈비', '순대국', '오리', '파스타', '핫도그', '타코', '김밥', '쌈밥', '샌드위치', '곱창', '우육면', '소곱창', '음식점', '식당', '레스토랑'],
    '편의점': ['GS25', 'CU', '편의점', 'CU편의점', 'GS편의점'],
    '베이커리': ['파리바게뜨', '뚜레쥬르', '성심당', '던킨', '크리스피크림', '배스킨라빈스', '설빙', '베이커리', '도넛', '아이스크림', '빵'],
    '마트': ['이마트', '코스트코', '홈플러스', '롯데마트', '마트', '대형마트', '슈퍼', '마켓'],
    '서빙': ['카페', '식당', '호텔', '레스토랑', '바', '펍', '라운지', '웨이터', '웨이트리스', '서빙'],
    '서비스': ['미용실', '헤어샵', '네일샵', '피부관리', '마사지', '스파', '짐', '헬스장', '서비스'],
    '사무': ['사무실', '회사', '은행', '보험', '증권', '사무', '행정', '데이터'],
    '교육': ['학원', '과외', '교습소', '영어학원', '수학학원', '음악학원', '미술학원', '교육'],
    '배달': ['배달', '음식배달', '쿠팡이츠', '배민', '요기요', '배달앱', '라이더'],
    '의료': ['병원', '의원', '약국', '치과', '안경점', '의료', '헬스케어'],
    '기타': []
  };

  // 카테고리 목록
  const categories = ['전체', '카페', '식당', '편의점', '베이커리', '마트', '서빙', '서비스', '사무', '교육', '배달', '의료', '기타'];

  // 카테고리별 이모지
  const categoryEmojis = {
    '전체': '📋',
    '카페': '☕',
    '식당': '🍽️',
    '편의점': '🏪',
    '베이커리': '🥐',
    '마트': '🛒',
    '서빙': '🍷',
    '서비스': '💅',
    '사무': '💼',
    '교육': '📚',
    '배달': '🚴',
    '의료': '⚕️',
    '기타': '📌'
  };

  // 카테고리 추출 함수
  const getShopCategory = (shopName) => {
    if (!shopName) return '기타';
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      if (category !== '기타' && keywords.some(keyword => shopName.includes(keyword))) {
        return category;
      }
    }
    return '기타';
  };

  // 필터링 및 정렬
  const filteredReviews = allReviewsData.filter(review => {
    if (!review.shopName) return false;

    // 키워드 검색 (#으로 시작하는 경우)
    if (searchQuery.startsWith('#')) {
      const keyword = searchQuery.substring(1).toLowerCase();
      const hasKeyword = review.keywords && review.keywords.some(k => k.toLowerCase().includes(keyword));
      const category = getShopCategory(review.shopName);
      const matchesCategory = selectedCategory === '전체' || category === selectedCategory;
      return hasKeyword && matchesCategory;
    }
    
    // 일반 가게명 검색
    const matchesSearch = review.shopName.toLowerCase().includes(searchQuery.toLowerCase());
    const category = getShopCategory(review.shopName);
    const matchesCategory = selectedCategory === '전체' || category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedReviews = [...filteredReviews].sort((a, b) => {
    if (sortBy === 'latest') {
      return (b.createdAt || 0) - (a.createdAt || 0);
    } else if (sortBy === 'rating') {
      return (b.rating || 0) - (a.rating || 0);
    }
    return 0;
  });

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setShowCategoryDropdown(false);
  };

  const handleReviewClick = (reviewId) => {
    navigate(`/reviews/${reviewId}`);
  };

  // 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.category-dropdown-wrapper')) {
        setShowCategoryDropdown(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="work-reviews-container">
      <div className="work-reviews-header">
        <h1>💼 후기</h1>
        <p>실제 근무 경험과 일하기 좋은 직장 정보를 공유하세요</p>
      </div>

      {/* 검색 및 필터 섹션 */}
      <div className="work-reviews-search-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 가게명으로 검색하세요"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="clear-search-btn"
              title="검색 초기화"
            >
              ✕
            </button>
          )}
        </div>

        {/* 카테고리 드롭다운 */}
        <div className="category-dropdown-section">
          <label className="category-label">카테고리:</label>
          <div className="category-dropdown-wrapper">
            <button
              className="category-dropdown-btn"
              onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
            >
              <span className="dropdown-emoji">{categoryEmojis[selectedCategory]}</span>
              <span className="dropdown-text">{selectedCategory}</span>
              <span className={`dropdown-arrow ${showCategoryDropdown ? 'open' : ''}`}>▼</span>
            </button>

            {showCategoryDropdown && (
              <div className="category-dropdown-menu">
                {categories.map((category) => (
                  <button
                    key={category}
                    className={`category-dropdown-item ${selectedCategory === category ? 'active' : ''}`}
                    onClick={() => handleCategorySelect(category)}
                  >
                    <span className="item-emoji">{categoryEmojis[category]}</span>
                    <span className="item-text">{category}</span>
                    {selectedCategory === category && <span className="checkmark">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 정렬 및 작성 버튼 */}
      <div className="work-reviews-controls">
        <div className="sort-buttons">
          <button
            className={`sort-btn ${sortBy === 'latest' ? 'active' : ''}`}
            onClick={() => setSortBy('latest')}
          >
            최신순
          </button>
          <button
            className={`sort-btn ${sortBy === 'rating' ? 'active' : ''}`}
            onClick={() => setSortBy('rating')}
          >
            평점순
          </button>
        </div>
        <button className="write-btn" onClick={() => navigate('/review/new')}>
          ✍️ 후기 작성
        </button>
      </div>

      {/* 검색 결과 정보 */}
      {searchQuery && (
        <div className="search-info">
          <p>
            "<strong>{searchQuery}</strong>"에 대한 검색 결과: <strong>{sortedReviews.length}</strong>개
          </p>
        </div>
      )}

      {/* 로딩 상태 */}
      {isLoading ? (
        <div className="loading-state" style={{ textAlign: 'center', padding: '50px' }}>
          <p>후기 데이터 로딩 중...</p>
        </div>
      ) : sortedReviews.length > 0 ? (
        <div className="work-reviews-list">
          {sortedReviews.map(review => (
            <div 
              key={review._id} 
              className="work-review-card"
              onClick={() => handleReviewClick(review._id)}
              style={{ cursor: 'pointer' }}
            >
              <div className="review-card-header">
                <div className="review-title-section">
                  <h3 className="review-shop-name">{review.shopName}</h3>
                  <span className="review-category">
                    {categoryEmojis[getShopCategory(review.shopName)]} {getShopCategory(review.shopName)}
                  </span>
                  <div className="review-rating">
                    {'⭐'.repeat(review.rating || 0)}
                    <span className="rating-text">{review.rating}/5</span>
                  </div>
                </div>
                <div className="review-meta">
                  <span className="review-author">{review.author}</span>
                  <span className="review-date">
                    {review.createdAt ? review.createdAt.toLocaleDateString('ko-KR') : ''}
                  </span>
                </div>
              </div>

              <p className="review-content">
                {review.content && review.content.length > 100 ? review.content.substring(0, 100) + '...' : review.content}
              </p>
              
              <div className="review-footer">
                <div className="review-stats">
                  <span className="stat" style={{ color: '#000', background: 'white', padding: '4px 8px', borderRadius: '4px' }}>💬 Q&A {review.qnaCount || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-results-container">
          <div className="no-results-icon">🔍</div>
          <h2>등록된 후기가 없습니다</h2>
          {searchQuery ? (
            <p>"<strong>{searchQuery}</strong>"에 해당하는 후기가 없습니다. 다른 가게명으로 검색해보세요.</p>
          ) : (
            <p>선택한 카테고리에 등록된 후기가 없습니다.</p>
          )}
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('전체');
            }}
            className="reset-search-btn"
          >
            검색 초기화
          </button>
        </div>
      )}
    </div>
  );
}