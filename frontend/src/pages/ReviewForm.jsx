import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { shopsData } from '../data/shopsData';
import api from '../services/api';
import './ReviewForm.css';

export default function ReviewForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const ratingContainerRef = useRef(null);
  const mapRef = useRef(null);
  const searchInputRef = useRef(null);

  const [formData, setFormData] = useState({
    shopName: '',
    shopId: null,
    shopAddress: '',
    rating: 5,
    content: '',
    keywords: [],
    images: [],
    isVerified: false
  });

  const [imagePreview, setImagePreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showMoreKeywords, setShowMoreKeywords] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [map, setMap] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);

  // 가게 검색 관련 상태
  const [showShopSearch, setShowShopSearch] = useState(false);
  const [shopSearchQuery, setShopSearchQuery] = useState('');
  const [shopSearchResults, setShopSearchResults] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [noResultsMessage, setNoResultsMessage] = useState('');

  const categories = ['전체', '카페', '음식점', '편의점', '베이커리'];

  const allKeywords = [
    '급여 칼입금',
    '법정수당 준수',
    '급여 지연',
    '최저미달',
    '사장님이 친절함',
    '사장님 잔소리',
    '갑질/무시',
    '터치 없음',
    '밥이 맛있음',
    '업무 강도 낮음',
    '업무 강도 높음',
    '유동적 스케줄',
    '배울 점이 많음',
    '텃세 없음',
    '텃세 심함',
    '휴게시간 보장',
    '추가근무 강요',
    '손님 빌런',
    '멀티태스킹 요구',
    '공고와 다름',
    '역세권/교통편리',
    '냉난방 빵빵',
    '화장실 깨끗함',
    '유니폼 제공',
    '매장 청결',
    '정직원 전환 가능',
    '반려동물 동반',
    '단기 알바 최적',
    '연령대 비슷',
    'CCTV 감시'
  ];

  const keywordOptions = showMoreKeywords ? allKeywords : allKeywords.slice(0, 18);

  // 승인된 매장만 가져오기 (유효기간 체크)
  const getVerifiedShops = () => {
    if (!user) return [];
    
    const verifiedShops = JSON.parse(localStorage.getItem(`verifiedShops_${user._id}`) || '[]');
    const now = new Date();
    
    // 유효기간 내 매장만 필터링
    const validShops = verifiedShops.filter(shop => {
      if (!shop.expiresAt) return true; // 이전 데이터는 그대로 유지
      const expiryDate = new Date(shop.expiresAt);
      return expiryDate > now;
    });
    
    // 만료된 매장 체크
    const expiredShops = verifiedShops.filter(shop => {
      if (!shop.expiresAt) return false;
      const expiryDate = new Date(shop.expiresAt);
      return expiryDate <= now;
    });
    
    if (expiredShops.length > 0) {
      console.log('⏰ 만료된 인증:', expiredShops.map(s => s.name));
    }
    
    console.log('📋 유효한 인증 매장:', validShops);
    return validShops;
  };

  const verifiedShops = getVerifiedShops();
  const [expiredShops] = useState(() => {
    if (!user) return [];
    const allShops = JSON.parse(localStorage.getItem(`verifiedShops_${user._id}`) || '[]');
    const now = new Date();
    return allShops.filter(shop => {
      if (!shop.expiresAt) return false;
      return new Date(shop.expiresAt) <= now;
    });
  });

  // 가게 검색 함수 (인증한 매장만)
  const handleShopSearch = (query) => {
    setShopSearchQuery(query);
    setNoResultsMessage('');

    if (!query.trim()) {
      setShopSearchResults([]);
      return;
    }

    let filtered = verifiedShops.filter(shop => 
      shop.name.toLowerCase().includes(query.toLowerCase())
    );

    // 카테고리 필터 적용
    if (selectedCategory !== '전체') {
      filtered = filtered.filter(shop => shop.category === selectedCategory);
    }

    if (filtered.length === 0) {
      setNoResultsMessage(`인증한 매장 중 검색 결과가 없습니다.`);
      setShopSearchResults([]);
    } else {
      setShopSearchResults(filtered);
    }
  };

  // 카테고리 변경 시 검색 결과 업데이트
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (shopSearchQuery.trim()) {
      handleShopSearch(shopSearchQuery);
    }
  };

  // 검색 결과에서 가게 선택
  const handleSelectShop = (shop) => {
    setFormData(prev => ({
      ...prev,
      shopName: shop.name
    }));
    setSelectedPlace(shop);
    setShowShopSearch(false);
    setShopSearchQuery('');
    setShopSearchResults([]);
    setSelectedCategory('전체');
  };

  // 직접 입력 버튼 클릭
  const handleDirectInput = () => {
    setFormData(prev => ({
      ...prev,
      shopName: shopSearchQuery
    }));
    setShowShopSearch(false);
    setShopSearchQuery('');
    setShopSearchResults([]);
    setSelectedCategory('전체');
  };

  // 네이버 지도 초기화
  useEffect(() => {
    if (showMapModal && mapRef.current && !map) {
      if (!window.naver || !window.naver.maps) {
        console.error('❌ 네이버 지도 API가 로드되지 않았습니다');
        setError('네이버 지도 API를 로드할 수 없습니다. 페이지를 새로고침해주세요.');
        return;
      }

      try {
        const newMap = new window.naver.maps.Map(mapRef.current, {
          center: new window.naver.maps.LatLng(37.5665, 126.9780),
          zoom: 15
        });
        setMap(newMap);
        console.log('✅ 네이버 지도 초기화 성공');
      } catch (err) {
        console.error('❌ 지도 초기화 실패:', err);
        setError('지도를 초기화할 수 없습니다.');
      }
    }
  }, [showMapModal, map]);

  // 지도에서 장소 검색
  const handleMapSearch = (e) => {
    e.preventDefault();
    const query = searchInputRef.current.value;

    if (!query.trim()) {
      setError('검색어를 입력해주세요');
      return;
    }

    setError('');
    const service = new window.naver.maps.Service();
    service.search(query, (status, response) => {
      if (status === window.naver.maps.Service.Status.OK) {
        const items = response.result.items || [];
        setSearchResults(items);

        if (items.length > 0) {
          const firstItem = items[0];
          const lat = parseFloat(firstItem.mapy) / 1e7;
          const lng = parseFloat(firstItem.mapx) / 1e7;

          map.setCenter(new window.naver.maps.LatLng(lat, lng));
          map.setZoom(15);

          const markers = document.querySelectorAll('.naver-marker');
          markers.forEach(marker => marker.remove());

          items.forEach((item) => {
            const itemLat = parseFloat(item.mapy) / 1e7;
            const itemLng = parseFloat(item.mapx) / 1e7;

            new window.naver.maps.Marker({
              position: new window.naver.maps.LatLng(itemLat, itemLng),
              map: map,
              title: item.title
            });
          });
        }
      } else {
        setError('검색 결과가 없습니다');
        setSearchResults([]);
      }
    });
  };

  // 검색 결과에서 장소 선택
  const handleSelectPlace = (place) => {
    const cleanName = place.title.replace(/<[^>]*>/g, '');
    setFormData(prev => ({
      ...prev,
      shopName: cleanName
    }));
    setSelectedPlace(place);
    setShowMapModal(false);
    setSearchResults([]);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRatingDrag = (e) => {
    if (!ratingContainerRef.current) return;

    const rect = ratingContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    
    const rating = Math.round((percentage / 100) * 10) / 2;
    
    setFormData(prev => ({
      ...prev,
      rating: Math.max(0.5, Math.min(5, rating))
    }));
  };

  const handleRatingClick = (e) => {
    handleRatingDrag(e);
  };

  const handleKeywordToggle = (keyword) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.includes(keyword)
        ? prev.keywords.filter(k => k !== keyword)
        : [...prev.keywords, keyword]
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + formData.images.length > 5) {
      setError('최대 5개의 이미지만 업로드할 수 있습니다');
      return;
    }

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(prev => [...prev, reader.result]);
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, file]
        }));
      };
      reader.readAsDataURL(file);
    });

    setError('');
  };

  const handleRemoveImage = (index) => {
    setImagePreview(prev => prev.filter((_, i) => i !== index));
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.shopName.trim()) {
      setError('가게를 선택해주세요');
      return;
    }

    if (!formData.content.trim()) {
      setError('후기 내용을 입력해주세요');
      return;
    }

    if (formData.content.trim().length < 10) {
      setError('후기는 최소 10자 이상이어야 합니다');
      return;
    }

    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append('shopName', formData.shopName);
      submitData.append('rating', formData.rating);
      submitData.append('content', formData.content);
      submitData.append('keywords', JSON.stringify(formData.keywords));

      formData.images.forEach((image) => {
        submitData.append('images', image);
      });

      console.log('후기 등록 시작:', {
        shopName: formData.shopName,
        rating: formData.rating,
        content: formData.content,
        keywords: formData.keywords,
        imageCount: formData.images.length
      });

      const response = await api.post('/reviews', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      console.log('후기 등록 성공:', response.data);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('후기 등록 실패:', err);
      const errorMessage = err.response?.data?.message || err.message || '후기 등록에 실패했습니다';
      setError(`등록 실패: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessConfirm = () => {
    setShowSuccessModal(false);
    navigate('/');
  };

  const handleChangeShop = () => {
    setShowShopSearch(true);
  };

  if (!user) {
    return (
      <div className="review-form-container">
        <div className="form-wrapper">
          <p>로그인이 필요합니다</p>
        </div>
      </div>
    );
  }

  return (
    <div className="review-form-container">
      <div className="form-wrapper">
        <h1>후기 작성</h1>
        <p className="form-subtitle">당신의 경험을 공유해주세요</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="review-form">
          {/* 가게 선택 섹션 */}
          <div className="form-group">
            <label>가게 선택 *</label>
            {formData.shopName ? (
              <div className="selected-shop-display">
                <div className="shop-info">
                  <h3>{formData.shopName}</h3>
                  {selectedPlace && (
                    <>
                      <p className="shop-address">{selectedPlace.address}</p>
                      <p className="shop-category">카테고리: {selectedPlace.category}</p>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleChangeShop}
                  className="change-shop-btn"
                >
                  변경
                </button>
              </div>
            ) : verifiedShops.length > 0 ? (
              <div className="no-shop-selected">
                <p>인증한 매장을 선택해주세요</p>
                <button
                  type="button"
                  onClick={() => setShowShopSearch(true)}
                  className="select-shop-btn"
                >
                  🔍 인증 매장 선택
                </button>
              </div>
            ) : (
              <div className="no-shop-selected">
                {expiredShops.length > 0 ? (
                  <>
                    <p className="expired-notice">⏰ 인증 기간이 만료된 매장이 있습니다</p>
                    <div className="expired-shops-list">
                      {expiredShops.map(shop => (
                        <div key={shop.id} className="expired-shop-item">
                          <span>{shop.name}</span>
                          <span className="expiry-date">
                            만료: {new Date(shop.expiresAt).toLocaleDateString('ko-KR')}
                          </span>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/verify')}
                      className="verify-shop-btn"
                    >
                      🔄 재인증하기
                    </button>
                  </>
                ) : (
                  <>
                    <p>인증한 매장이 없습니다</p>
                    <button
                      type="button"
                      onClick={() => navigate('/verify')}
                      className="verify-shop-btn"
                    >
                      🏪 매장 인증하기
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* 별점 드래그 */}
          <div className="form-group">
            <label>별점 (드래그로 선택) *</label>
            <div className="rating-drag-container">
              <div 
                ref={ratingContainerRef}
                className="rating-drag-bar"
                onMouseMove={handleRatingDrag}
                onMouseDown={handleRatingClick}
                onTouchMove={handleRatingDrag}
                onTouchStart={handleRatingClick}
              >
                <div 
                  className="rating-drag-fill"
                  style={{ width: `${(formData.rating / 5) * 100}%` }}
                />
                <div className="rating-stars-display">
                  {[...Array(10)].map((_, i) => {
                    const starValue = (i + 1) * 0.5;
                    return (
                      <span
                        key={i}
                        className={`star-display ${starValue <= formData.rating ? 'active' : ''}`}
                      >
                        ⭐
                      </span>
                    );
                  })}
                </div>
              </div>
              <div className="rating-value">
                <span className="rating-number">{formData.rating}</span>
                <span className="rating-label">/5.0</span>
              </div>
            </div>
          </div>

          {/* 키워드 선택 */}
          <div className="form-group">
            <label>키워드 선택 (선택사항)</label>
            <p className="keyword-subtitle">해당하는 키워드를 선택해주세요</p>
            <div className="keywords-grid">
              {keywordOptions.map((keyword) => (
                <button
                  key={keyword}
                  type="button"
                  className={`keyword-btn ${formData.keywords.includes(keyword) ? 'active' : ''}`}
                  onClick={() => handleKeywordToggle(keyword)}
                >
                  {keyword}
                </button>
              ))}
            </div>

            {allKeywords.length > 18 && (
              <button
                type="button"
                className="more-keywords-btn"
                onClick={() => setShowMoreKeywords(!showMoreKeywords)}
              >
                {showMoreKeywords ? '접기 ▲' : '더보기 ▼'}
              </button>
            )}

            {formData.keywords.length > 0 && (
              <div className="selected-keywords">
                <p className="selected-label">선택된 키워드:</p>
                <div className="selected-keywords-list">
                  {formData.keywords.map((keyword) => (
                    <span key={keyword} className="selected-keyword-tag">
                      {keyword}
                      <button
                        type="button"
                        onClick={() => handleKeywordToggle(keyword)}
                        className="remove-keyword"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 후기 내용 */}
          <div className="form-group">
            <label htmlFor="content">후기 내용 *</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              placeholder="당신의 경험을 자세히 작성해주세요. (최소 10자)"
              className="form-textarea"
              rows="8"
            />
            <div className="char-count">
              {formData.content.length}/500자
            </div>
          </div>

          {/* 이미지 업로드 */}
          <div className="form-group">
            <label htmlFor="images">사진 업로드 (선택사항)</label>
            <p className="image-subtitle">최대 5개까지 업로드 가능합니다</p>
            
            <div className="image-upload-area">
              <input
                type="file"
                id="images"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="file-input"
                disabled={formData.images.length >= 5}
              />
              <label htmlFor="images" className="upload-label">
                <div className="upload-icon">📸</div>
                <p>클릭하여 이미지 선택</p>
                <span>또는 드래그하여 업로드</span>
              </label>
            </div>

            {imagePreview.length > 0 && (
              <div className="image-preview-grid">
                {imagePreview.map((preview, index) => (
                  <div key={index} className="image-preview-item">
                    <img src={preview} alt={`Preview ${index + 1}`} />
                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={() => handleRemoveImage(index)}
                      title="이미지 제거"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="image-count">
              {formData.images.length}/5개 업로드됨
            </p>
          </div>

          {/* 제출 버튼 */}
          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-secondary"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={loading || !formData.shopName}
              className="btn btn-primary"
            >
              {loading ? '등록 중...' : '후기 등록'}
            </button>
          </div>
        </form>
      </div>

      {/* 가게 검색 모달 */}
      {showShopSearch && (
        <div className="modal-overlay">
          <div className="shop-search-modal-content">
            <div className="shop-search-modal-header">
              <h2>가게 검색</h2>
              <button
                type="button"
                onClick={() => {
                  setShowShopSearch(false);
                  setShopSearchQuery('');
                  setShopSearchResults([]);
                  setSelectedCategory('전체');
                  setNoResultsMessage('');
                }}
                className="close-btn"
              >
                ✕
              </button>
            </div>

            {/* 검색창 */}
            <div className="shop-search-form">
              <input
                type="text"
                placeholder="가게명을 입력하세요"
                value={shopSearchQuery}
                onChange={(e) => handleShopSearch(e.target.value)}
                className="shop-search-input"
                autoFocus
              />
              <button
                type="button"
                onClick={() => handleShopSearch(shopSearchQuery)}
                className="shop-search-submit"
              >
                검색
              </button>
            </div>

            {/* 카테고리 필터 */}
            <div className="category-filter">
              <p className="filter-label">카테고리별 보기:</p>
              <div className="category-buttons">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                    onClick={() => handleCategoryChange(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* 검색 결과 */}
            {shopSearchResults.length > 0 ? (
              <div className="shop-search-results">
                <h3>검색 결과 ({shopSearchResults.length}개)</h3>
                <div className="results-list">
                  {shopSearchResults.map((shop) => (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => handleSelectShop(shop)}
                      className="result-item"
                    >
                      <div className="result-header">
                        <div className="result-title">{shop.name}</div>
                        <span className="result-category">{shop.category}</span>
                      </div>
                      <div className="result-address">{shop.address}</div>
                      <div className="result-rating">⭐ {shop.rating}/5</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : noResultsMessage ? (
              <div className="no-results-section">
                <div className="no-results-message">
                  <p className="message-text">{noResultsMessage}</p>
                  <button
                    type="button"
                    onClick={handleDirectInput}
                    className="direct-input-btn"
                  >
                    "{shopSearchQuery}" 직접 입력하기
                  </button>
                </div>
              </div>
            ) : shopSearchQuery ? (
              <div className="no-results-section">
                <p className="empty-message">검색어를 입력하면 결과가 표시됩니다</p>
              </div>
            ) : (
              <div className="no-results-section">
                <p className="empty-message">가게명을 입력하여 검색해주세요</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 성공 모달 */}
      {showSuccessModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-icon">✅</div>
            <h2>후기 등록 완료!</h2>
            <p>당신의 후기가 성공적으로 등록되었습니다.</p>
            <button 
              onClick={handleSuccessConfirm}
              className="modal-btn"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
}