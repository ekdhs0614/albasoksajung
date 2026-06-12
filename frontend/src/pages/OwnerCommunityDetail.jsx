import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Community.css';

export default function OwnerCommunityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const posts = JSON.parse(localStorage.getItem('ownerCommunityPosts') || '[]');
    const foundPost = posts.find(p => p.id === id || p.id === parseInt(id));
    
    if (foundPost) {
      setPost(foundPost);
      // 좋아요 상태 확인
      const likedPosts = JSON.parse(localStorage.getItem(`likedOwnerPosts_${user?._id}`) || '[]');
      setIsLiked(likedPosts.includes(foundPost.id));
    }
  }, [id, user?._id]);

  const handleLike = () => {
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }

    const posts = JSON.parse(localStorage.getItem('ownerCommunityPosts') || '[]');
    const likedPosts = JSON.parse(localStorage.getItem(`likedOwnerPosts_${user._id}`) || '[]');
    
    const updatedPosts = posts.map(p => {
      if (p.id === post.id) {
        return {
          ...p,
          likes: isLiked ? (p.likes || 1) - 1 : (p.likes || 0) + 1
        };
      }
      return p;
    });

    if (isLiked) {
      const newLikedPosts = likedPosts.filter(id => id !== post.id);
      localStorage.setItem(`likedOwnerPosts_${user._id}`, JSON.stringify(newLikedPosts));
    } else {
      likedPosts.push(post.id);
      localStorage.setItem(`likedOwnerPosts_${user._id}`, JSON.stringify(likedPosts));
    }

    localStorage.setItem('ownerCommunityPosts', JSON.stringify(updatedPosts));
    setPost(prev => ({
      ...prev,
      likes: isLiked ? (prev.likes || 1) - 1 : (prev.likes || 0) + 1
    }));
    setIsLiked(!isLiked);
  };

  const handleAddComment = () => {
    if (!newComment.trim()) {
      alert('댓글 내용을 입력해주세요.');
      return;
    }
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }

    const posts = JSON.parse(localStorage.getItem('ownerCommunityPosts') || '[]');
    const newReply = {
      id: Date.now(),
      author: user.username || '익명',
      content: newComment.trim(),
      createdAt: Date.now()
    };

    const updatedPosts = posts.map(p => {
      if (p.id === post.id) {
        return {
          ...p,
          replies: [...(p.replies || []), newReply]
        };
      }
      return p;
    });

    localStorage.setItem('ownerCommunityPosts', JSON.stringify(updatedPosts));
    setPost(prev => ({
      ...prev,
      replies: [...(prev.replies || []), newReply]
    }));
    setNewComment('');
  };

  const handleDelete = () => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;

    const posts = JSON.parse(localStorage.getItem('ownerCommunityPosts') || '[]');
    const updatedPosts = posts.filter(p => p.id !== post.id);
    localStorage.setItem('ownerCommunityPosts', JSON.stringify(updatedPosts));
    navigate('/owner-community');
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return '방금 전';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}분 전`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}시간 전`;
    return date.toLocaleDateString('ko-KR');
  };

  if (!post) {
    return (
      <div className="community-container">
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <p style={{ fontSize: '48px', marginBottom: '16px' }}>😢</p>
          <h2>게시글을 찾을 수 없습니다</h2>
          <button 
            onClick={() => navigate('/owner-community')}
            style={{
              marginTop: '20px',
              padding: '12px 24px',
              background: '#c9a876',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  const categoryEmojis = {
    '팁': '💡',
    '고민': '🤔',
    '사담': '💬'
  };

  return (
    <div className="community-container">
      {/* 뒤로가기 */}
      <button 
        onClick={() => navigate('/owner-community')}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontSize: '16px',
          color: '#666',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        ← 목록으로
      </button>

      {/* 게시글 */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        marginBottom: '20px'
      }}>
        {/* 카테고리 & 제목 */}
        <div style={{ marginBottom: '16px' }}>
          <span style={{
            display: 'inline-block',
            padding: '4px 12px',
            background: '#f5f0e8',
            color: '#8b7355',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '600',
            marginBottom: '12px'
          }}>
            {categoryEmojis[post.category] || '📋'} {post.category}
          </span>
          <h1 style={{ fontSize: '22px', fontWeight: '700', color: '#333', margin: 0 }}>
            {post.title}
          </h1>
        </div>

        {/* 작성자 & 날짜 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '16px',
          borderBottom: '1px solid #f0f0f0',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ 
              width: '36px', 
              height: '36px', 
              background: '#e8e0d4', 
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px'
            }}>👤</span>
            <span style={{ fontWeight: '600', color: '#333' }}>{post.author}</span>
          </div>
          <span style={{ fontSize: '13px', color: '#999' }}>{formatDate(post.createdAt)}</span>
        </div>

        {/* 본문 */}
        <div style={{
          fontSize: '15px',
          lineHeight: '1.8',
          color: '#444',
          whiteSpace: 'pre-wrap',
          minHeight: '100px'
        }}>
          {post.content}
        </div>

        {/* 좋아요 & 액션 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '24px',
          paddingTop: '16px',
          borderTop: '1px solid #f0f0f0'
        }}>
          <button
            onClick={handleLike}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              background: isLiked ? '#fff0f0' : '#f8f8f8',
              border: isLiked ? '1px solid #ff6b6b' : '1px solid #e0e0e0',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '14px',
              color: isLiked ? '#ff6b6b' : '#666'
            }}
          >
            {isLiked ? '❤️' : '🤍'} 좋아요 {post.likes || 0}
          </button>

          {user?.username === post.author && (
            <button
              onClick={handleDelete}
              style={{
                padding: '8px 16px',
                background: '#fff',
                border: '1px solid #ff6b6b',
                borderRadius: '8px',
                color: '#ff6b6b',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              삭제
            </button>
          )}
        </div>
      </div>

      {/* 댓글 섹션 */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>
          💬 댓글 {post.replies?.length || 0}
        </h3>

        {/* 댓글 입력 */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="댓글을 입력하세요..."
            style={{
              flex: 1,
              padding: '12px 16px',
              border: '1px solid #e0e0e0',
              borderRadius: '8px',
              fontSize: '14px'
            }}
            onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
          />
          <button
            onClick={handleAddComment}
            style={{
              padding: '12px 20px',
              background: '#c9a876',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              whiteSpace: 'nowrap'
            }}
          >
            등록
          </button>
        </div>

        {/* 댓글 목록 */}
        {post.replies && post.replies.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {post.replies.map((reply) => (
              <div 
                key={reply.id}
                style={{
                  padding: '16px',
                  background: '#f9f9f9',
                  borderRadius: '12px'
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  marginBottom: '8px'
                }}>
                  <span style={{ fontWeight: '600', fontSize: '14px' }}>{reply.author}</span>
                  <span style={{ fontSize: '12px', color: '#999' }}>{formatDate(reply.createdAt)}</span>
                </div>
                <p style={{ margin: 0, fontSize: '14px', color: '#444', lineHeight: '1.6' }}>
                  {reply.content}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
            <p style={{ fontSize: '32px', marginBottom: '8px' }}>💭</p>
            <p>아직 댓글이 없습니다. 첫 댓글을 남겨보세요!</p>
          </div>
        )}
      </div>
    </div>
  );
}
