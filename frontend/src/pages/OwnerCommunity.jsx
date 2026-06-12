import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Community.css';

export default function OwnerCommunity() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [sortBy, setSortBy] = useState('latest');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const categories = ['전체', '팁', '고민', '사담'];
  
  const sortOptions = [
    { id: 'latest', label: '최신순', emoji: '📅' },
    { id: 'likes', label: '좋아요순', emoji: '👍' },
    { id: 'comments', label: '댓글순', emoji: '💬' }
  ];
  
  const currentSortLabel = sortOptions.find(opt => opt.id === sortBy)?.label || '정렬';

  const categoryEmojis = {
    '전체': '📋',
    '팁': '💡',
    '고민': '🤔',
    '사담': '💬'
  };

  // localStorage에서 사장님 커뮤니티 게시글 데이터 가져오기
  const storedPosts = JSON.parse(localStorage.getItem('ownerCommunityPosts') || '[]');
  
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
        return b.createdAt - a.createdAt;
      case 'likes':
        return b.likes - a.likes;
      case 'comments':
        return b.comments - a.comments;
      default:
        return 0;
    }
  });

  const handlePostClick = (postId) => {
    navigate(`/owner-community/${postId}`);
  };

  const handleWritePost = () => {
    navigate('/owner-community/write');
  };

  return (
    <div className="community-container">
      <div className="community-header">
        <h1>👔 쫑알쫑알 (사장님 커뮤니티)</h1>
        <p>사장님들만의 이야기를 나눠보세요</p>
      </div>

      {/* 카테고리 필터 */}
      <div className="category-filter">
        {categories.map(category => (
          <button
            key={category}
            className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            <span className="category-emoji">{categoryEmojis[category]}</span>
            {category}
          </button>
        ))}
      </div>

      {/* 정렬 + 글쓰기 버튼 */}
      <div className="community-toolbar">
        <div className="sort-dropdown-wrapper">
          <button 
            className="sort-dropdown-btn"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            {currentSortLabel} ▼
          </button>
          {isDropdownOpen && (
            <div className="sort-dropdown-menu">
              {sortOptions.map(option => (
                <button
                  key={option.id}
                  className={`sort-option ${sortBy === option.id ? 'active' : ''}`}
                  onClick={() => {
                    setSortBy(option.id);
                    setIsDropdownOpen(false);
                  }}
                >
                  <span className="sort-emoji">{option.emoji}</span>
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="write-btn" onClick={handleWritePost}>
          ✍️ 글쓰기
        </button>
      </div>

      {/* 게시글 목록 */}
      <div className="posts-container">
        {sortedPosts.length > 0 ? (
          sortedPosts.map(post => (
            <div key={post.id} className="post-card" onClick={() => handlePostClick(post.id)}>
              <div className="post-header">
                <div className="post-category-badge">
                  <span className="category-emoji">{categoryEmojis[post.category]}</span>
                  {post.category}
                </div>
                <span className="post-time">
                  {Math.floor((Date.now() - post.createdAt) / (1000 * 60 * 60))}시간 전
                </span>
              </div>
              <h3 className="post-title">{post.title}</h3>
              <p className="post-preview">{post.content}</p>
              <div className="post-footer">
                <span className="post-author">🏢 {post.author}</span>
                <div className="post-stats">
                  <span className="stat">
                    👍 {post.likes}
                  </span>
                  <span className="stat">
                    💬 {post.comments}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <p className="empty-icon">📭</p>
            <p className="empty-text">아직 게시글이 없습니다</p>
            <p className="empty-subtext">첫 번째 글을 작성해보세요!</p>
          </div>
        )}
      </div>
    </div>
  );
}
