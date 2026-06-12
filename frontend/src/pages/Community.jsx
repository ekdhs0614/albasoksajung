import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { communityPosts } from '../data/communityData';
import '../styles/Community.css';

export default function Community() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [sortBy, setSortBy] = useState('latest');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const categories = ['전체', '팁', '후기', '사담'];
  
  const sortOptions = [
    { id: 'latest', label: '최신순', emoji: '📅' },
    { id: 'likes', label: '후기많은순', emoji: '👍' },
    { id: 'comments', label: '댓글순', emoji: '💬' }
  ];
  
  const currentSortLabel = sortOptions.find(opt => opt.id === sortBy)?.label || '정렬';

  const categoryEmojis = {
    '전체': '📋',
    '팁': '💡',
    '후기': '⭐',
    '사담': '💬'
  };

  // localStorage에서 게시글 데이터 가져오기
  const storedPosts = JSON.parse(localStorage.getItem('communityPosts') || JSON.stringify(communityPosts));
  
  // 댓글 수 동기화 (replies.length로 계산)
  const postsWithComments = storedPosts.map(post => ({
    ...post,
    comments: post.replies?.length || 0
  }));

  const filteredPosts = selectedCategory === '전체'
    ? postsWithComments
    : postsWithComments.filter(post => post.category === selectedCategory);

  // 정렬 처리
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    switch(sortBy) {
      case 'latest':
        return b.createdAt - a.createdAt; // 최신순
      case 'likes':
        return b.likes - a.likes; // 좋아요 많은순
      case 'comments':
        return b.comments - a.comments; // 댓글 많은순
      default:
        return b.createdAt - a.createdAt;
    }
  });

  const handlePostClick = (postId) => {
    navigate(`/community/${postId}`);
  };

  return (
    <div className="community-container">
      <div className="community-header">
        <h1>💬 속닥속닥</h1>
        <p>알바생들의 이야기를 나누는 공간</p>
      </div>

      {/* 카테고리 필터 */}
      <div className="community-filter">
        <div className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-item ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              <span className="category-emoji">{categoryEmojis[category]}</span>
              <span className="category-name">{category}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 정렬 + 작성하기 버튼 */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '20px', maxWidth: '1200px', margin: '0 auto 20px', gap: '10px' }}>
        <div className="sort-dropdown-wrapper">
          <button 
            className="sort-dropdown-btn"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            {currentSortLabel} ▼
          </button>
          {isDropdownOpen && (
            <div className="sort-dropdown-menu">
              {sortOptions.map((option) => (
                <button
                  key={option.id}
                  className={`sort-dropdown-item ${sortBy === option.id ? 'active' : ''}`}
                  onClick={() => {
                    setSortBy(option.id);
                    setIsDropdownOpen(false);
                  }}
                >
                  <span className="sort-emoji">{option.emoji}</span>
                  <span className="sort-name">{option.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        
        <button
          onClick={() => navigate('/community/write')}
          style={{
            padding: '10px 20px',
            background: '#c9a876',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          ✍️ 작성하기
        </button>
      </div>

      {/* 게시글 목록 */}
      <div className="posts-container">
        {sortedPosts.length > 0 ? (
          <div className="posts-grid">
            {sortedPosts.map((post) => (
              <div
                key={post.id}
                className="post-card"
                onClick={() => handlePostClick(post.id)}
              >
                <div className="post-card-header">
                  <h3 className="post-card-title">{post.title}</h3>
                  <span className="post-card-category">
                    {categoryEmojis[post.category]} {post.category}
                  </span>
                </div>

                <p className="post-card-content">{post.content.substring(0, 100)}...</p>

                <div className="post-card-footer">
                  <div className="post-card-meta">
                    <span className="meta">👁️ {post.views}</span>
                    <span className="meta">👍 {post.likes}</span>
                    <span className="meta">💬 {post.comments}</span>
                  </div>
                  <span className="post-card-date">
                    {new Date(post.createdAt).toLocaleDateString('ko-KR')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-posts">
            <p>게시글이 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}