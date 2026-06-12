import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BrandCard from '../components/BrandCard';
import api from '../services/api';
import '../styles/BrandList.css';

export default function BrandList() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const navigate = useNavigate();

  const categories = ['전체', '카페', '편의점', '패스트푸드', '베이커리'];

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const response = await api.get('/brands');
      setBrands(response.data);
    } catch (error) {
      console.error('브랜드 조회 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBrands = selectedCategory === '전체'
    ? brands
    : brands.filter(brand => brand.category === selectedCategory);

  return (
    <div className="brand-list-container">
      <div className="brand-list-header">
        <h1>🏢 브랜드 알바</h1>
        <p>유명 브랜드의 알바 정보를 한눈에 확인하세요</p>
      </div>

      <div className="category-filter">
        {categories.map(category => (
          <button
            key={category}
            className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">로딩 중...</div>
      ) : (
        <div className="brands-grid">
          {filteredBrands.length > 0 ? (
            filteredBrands.map(brand => (
              <BrandCard key={brand._id} brand={brand} />
            ))
          ) : (
            <div className="no-brands">
              해당 카테고리의 브랜드가 없습니다.
            </div>
          )}
        </div>
      )}
    </div>
  );
}