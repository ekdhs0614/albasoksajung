import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import './ShopList.css';

export default function ShopList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [shops, setShops] = useState([]);
  const [filteredShops, setFilteredShops] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedGender, setSelectedGender] = useState('전체');
  const [selectedTime, setSelectedTime] = useState('전체');
  const [loading, setLoading] = useState(true);

  const categories = ['전체', '음식점', '카페·디저트', '편의점', 'PC방', '주점·호프', '마트·유통', '영화·문화', '교육·학원', '사무·회계', '서비스·기타'];
  const genders = ['전체', '남성', '여성'];
  const timeSlots = ['전체', '아침', '오전', '오후', '저녁', '야간'];

  useEffect(() => {
    fetchShops();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [shops, selectedCategory, selectedGender, selectedTime, searchKeyword]);

  const fetchShops = async () => {
    try {
      const response = await api.get('/shops');
      const shopsData = response.data.shops || response.data.data || [];
      
      const shopsWithData = shopsData.map(shop => ({
        ...shop,
        timeSlots: ['아침', '오전', '오후', '저녁', '야간'],
        genderRatio: { male: Math.random() * 100, female: Math.random() * 100 }
      }));

      setShops(shopsWithData);
    } catch (error) {
      console.error('가게 조회 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = shops;

    if (selectedCategory !== '전체') {
      result = result.filter(shop => shop.category === selectedCategory);
    }

    if (selectedGender !== '전체') {
      result = result.filter(shop => {
        if (selectedGender === '남성') return shop.genderRatio.male > 50;
        if (selectedGender === '여성') return shop.genderRatio.female > 50;
        return true;
      });
    }

    if (selectedTime !== '전체') {
      result = result.filter(shop => shop.timeSlots?.includes(selectedTime));
    }

    if (searchKeyword) {
      result = result.filter(shop =>
        shop.name?.toLowerCase().includes(searchKeyword.toLowerCase())
      );
    }

    setFilteredShops(result);
  };

  const handleReset = () => {
    setSearchKeyword('');
    setSelectedCategory('전체');
    setSelectedGender('전체');
    setSelectedTime('전체');
  };

  return (
    <div className="shoplist-container">
      {/* 필터 섹션 - 항상 보임 */}
      <div className="filter-section">
        <h1>🔍 알바 찾기</h1>
        
        <div className="filter-row">
          {/* 검색 */}
          <div className="filter-item">
            <label>검색</label>
            <input
              type="text"
              placeholder="가게명 검색..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="filter-input"
            />
          </div>

          {/* 카테고리 */}
          <div className="filter-item">
            <label>업종</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* 남녀성비 */}
          <div className="filter-item">
            <label>남녀성비</label>
            <select
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              className="filter-select"
            >
              {genders.map(gender => (
                <option key={gender} value={gender}>{gender}</option>
              ))}
            </select>
          </div>

          {/* 시간대 */}
          <div className="filter-item">
            <label>시간대</label>
            <select
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="filter-select"
            >
              {timeSlots.map(time => (
                <option key={time} value={time}>{time}</option>
              ))}
            </select>
          </div>

          {/* 초기화 버튼 */}
          <button className="reset-btn" onClick={handleReset}>
            초기화
          </button>
        </div>
      </div>

      {/* 결과 섹션 */}
      <div className="results-section">
        <h3>검색 결과: {filteredShops.length}개</h3>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>로딩 중...</p>
          </div>
        ) : filteredShops.length > 0 ? (
          <div className="shops-grid">
            {filteredShops.map(shop => (
              <div
                key={shop._id}
                className="shop-card"
                onClick={() => navigate(`/shops/${shop._id}`)}
              >
                <div className="shop-header">
                  <h3>{shop.name}</h3>
                  <span className="shop-rating">
                    ⭐ {shop.averageRating?.toFixed(1) || '0.0'}
                  </span>
                </div>

                <p className="shop-category">{shop.category}</p>

                <div className="shop-gender-ratio">
                  <span>👨 {shop.genderRatio?.male?.toFixed(0) || 50}%</span>
                  <span>👩 {shop.genderRatio?.female?.toFixed(0) || 50}%</span>
                </div>

                <div className="shop-stats">
                  <span>후기 {shop.reviewCount || 0}개</span>
                </div>

                <button className="view-btn">상세보기 →</button>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-results">
            <p>검색 결과가 없습니다</p>
            <button className="reset-btn" onClick={handleReset}>
              필터 초기화
            </button>
          </div>
        )}
      </div>
    </div>
  );
}