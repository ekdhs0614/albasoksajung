import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './JobList.css';

function JobList() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  // 사장님 계정인지 확인
  const isOwner = user?.role === 'owner';
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [allJobs, setAllJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);

  console.log('JobList component mounted');

  const categories = [
    { label: '전체', icon: '📋', color: '#c9a876' },
    { label: '음식점', icon: '🍽️', color: '#c9a876' },
    { label: '카페', icon: '☕', color: '#c9a876' },
    { label: '편의점', icon: '🏪', color: '#c9a876' },
    { label: '베이커리', icon: '🥐', color: '#c9a876' },
    { label: '패스트푸드', icon: '🍔', color: '#c9a876' },
    { label: '소매점', icon: '🛍️', color: '#c9a876' },
    { label: '배달·배송', icon: '🚴', color: '#c9a876' },
    { label: '돌봄', icon: '👶', color: '#c9a876' },
    { label: '기타', icon: '⭐', color: '#c9a876' }
  ];

  // URL 파라미터에서 카테고리 읽기
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryParam = params.get('category');
    const searchParam = params.get('search');

    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
    if (searchParam) {
      setSearchKeyword(searchParam);
    }
  }, [location]);

  // 구인공고 기능은 백엔드 API 통합 후 활성화
  useEffect(() => {
    setAllJobs([]);
  }, []);

  // 필터링
  useEffect(() => {
    let filtered = [...allJobs];

    if (selectedCategory !== '전체') {
      filtered = filtered.filter(job => job.category === selectedCategory);
    }

    if (searchKeyword.trim()) {
      filtered = filtered.filter(job =>
        job.shopName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        job.position.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        job.description.toLowerCase().includes(searchKeyword.toLowerCase())
      );
    }

    if (sortBy === 'latest') {
      filtered = filtered.sort((a, b) => b.postedAt - a.postedAt);
    } else if (sortBy === 'pay') {
      filtered = filtered.sort((a, b) => b.hourlyWage - a.hourlyWage);
    }

    setFilteredJobs(filtered);
  }, [selectedCategory, searchKeyword, sortBy, allJobs]);

  return (
    <div className="job-list-page">
      <div className="job-list-container">
        <div className="job-list-header">
          <h1>💼 알바 공고</h1>
          <p>총 {filteredJobs.length}개의 공고</p>
        </div>

        <div className="search-section">
          <input
            type="text"
            className="search-input"
            placeholder="가게 이름, 직무, 내용으로 검색하세요"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
        </div>

        {/* 업종 카테고리 선택 */}
        <div className="category-filter">
          {categories.map(cat => (
            <button
              key={cat.label}
              className={'category-btn ' + (selectedCategory === cat.label ? 'active' : '')}
              onClick={() => setSelectedCategory(cat.label)}
              style={{ 
                background: selectedCategory === cat.label ? cat.color : 'white',
                color: selectedCategory === cat.label ? 'white' : '#333',
                border: `2px solid ${cat.color}`
              }}
            >
              <span style={{ marginRight: '4px' }}>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        <div className="sort-section">
          <select 
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="latest">최신순</option>
            <option value="pay">시급순</option>
          </select>
        </div>

        <div className="job-grid">
          {filteredJobs.length > 0 ? (
            filteredJobs.map(job => (
              <div 
                key={job.id} 
                className="job-card"
                onClick={() => navigate(`/shop/${encodeURIComponent(job.shopName)}`)}
              >
                <div className="job-header">
                  <div className="job-category-badge">{job.category}</div>
                </div>
                <h3 className="job-title">{job.shopName}</h3>
                <div className="job-info">
                  <div className="job-pay">
                    <span className="label">시급</span>
                    <span className="value">{job.hourlyWage.toLocaleString()}원</span>
                  </div>
                  <div className="job-time">
                    <span className="label">시간</span>
                    <span className="value">{job.workTime}</span>
                  </div>
                </div>
                <div className="job-days">
                  <span className="label">근무일</span>
                  <span className="value">{job.workDays.join(', ')}</span>
                </div>
                <div className="job-footer">
                  <span className="posted-date">
                    {Math.floor((Date.now() - job.postedAt) / (1000 * 60 * 60 * 24))}일 전
                  </span>
                  {!isOwner && (
                    <button className="apply-btn" onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/job/apply/${job.id}`);
                    }}>
                      지원하기
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <p>📋 아직 등록된 공고가 없습니다</p>
              <p style={{ fontSize: '14px', color: '#999', marginTop: '10px' }}>
                공고를 작성해주세요!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default JobList;
