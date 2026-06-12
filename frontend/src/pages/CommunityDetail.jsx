import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { communityPosts } from '../data/communityData';
import '../styles/CommunityDetail.css';

export default function CommunityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [useNickname, setUseNickname] = useState(false);
  const [userNickname, setUserNickname] = useState('');

  useEffect(() => {
    let hasIncremented = false;
    
    if (id && !hasIncremented) {
      // localStorage에서 게시글 데이터 가져오기
      let storedPosts = JSON.parse(localStorage.getItem('communityPosts') || '[]');
      
      // 초기 로드: localStorage가 비어있으면 communityData에서 가져오기
      if (storedPosts.length === 0) {
        storedPosts = communityPosts;
        localStorage.setItem('communityPosts', JSON.stringify(storedPosts));
      }
      
      let foundPost = storedPosts.find(p => p.id === parseInt(id));
      
      if (!foundPost) {
        foundPost = communityPosts.find(p => p.id === parseInt(id));
      }
      
      // 조회수 증가 (1회만)
      if (foundPost && !hasIncremented) {
        foundPost.views = (foundPost.views || 0) + 1;
        hasIncremented = true;
        
        // 업데이트된 게시글 저장
        const updatedPosts = storedPosts.map(p => p.id === foundPost.id ? foundPost : p);
        localStorage.setItem('communityPosts', JSON.stringify(updatedPosts));
        
        setLikeCount(foundPost.likes || 0);
      }
      
      setPost(foundPost);
      setLoading(false);
    }
    
    // 닉네임 불러오기
    if (user?._id) {
      const savedNickname = localStorage.getItem(`userNickname_${user._id}`) || '';
      setUserNickname(savedNickname);
    }
  }, [id, user]);

  if (loading) {
    return (
      <div className="community-detail-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>로드 중...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="community-detail-container">
        <div className="not-found">
          <h2>게시글을 찾을 수 없습니다</h2>
          <button onClick={() => navigate('/community')} className="back-btn">
            돌아가기
          </button>
        </div>
      </div>
    );
  }

  const handleLike = () => {
    const newLiked = !liked;
    const newLikeCount = newLiked ? likeCount + 1 : likeCount - 1;
    
    setLiked(newLiked);
    setLikeCount(newLikeCount);
    
    // localStorage에 좋아요 업데이트
    const storedPosts = JSON.parse(localStorage.getItem('communityPosts') || '[]');
    const updatedPosts = storedPosts.map(p => {
      if (p.id === parseInt(id)) {
        return { ...p, likes: newLikeCount };
      }
      return p;
    });
    localStorage.setItem('communityPosts', JSON.stringify(updatedPosts));
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (newComment.trim()) {
      const storedPosts = JSON.parse(localStorage.getItem('communityPosts') || JSON.stringify(communityPosts));
      const updatedPosts = storedPosts.map(p => {
        if (p.id === parseInt(id)) {
          const authorName = useNickname && userNickname ? userNickname : '익명';
          const newReply = {
            id: (p.replies?.length || 0) + 1,
            author: authorName,
            content: newComment,
            createdAt: new Date(),
            likes: 0
          };
          return {
            ...p,
            replies: [...(p.replies || []), newReply],
            comments: (p.comments || 0) + 1
          };
        }
        return p;
      });
      
      localStorage.setItem('communityPosts', JSON.stringify(updatedPosts));
      
      // 화면 업데이트
      const updatedPost = updatedPosts.find(p => p.id === parseInt(id));
      setPost(updatedPost);
      setNewComment('');
    }
  };

  const categoryEmojis = {
    '전체': '📋',
    '팁': '💡',
    '후기': '⭐',
    '사담': '💬',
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

  return (
    <div className="community-detail-container">
      <div className="detail-wrapper">
        {/* 헤더 */}
        <div className="detail-header">
          <button onClick={() => navigate('/community')} className="back-button">
            ← 돌아가기
          </button>
        </div>

        {/* 게시글 */}
        <article className="post-article">
          {/* 제목 및 메타 정보 */}
          <div className="post-header">
            <div className="post-title-section">
              <h1 className="post-title">{post.title}</h1>
              <span className="post-category">
                {categoryEmojis[post.category]} {post.category}
              </span>
            </div>

            <div className="post-meta">
              <span className="meta-item">
                <span className="meta-label">작성자</span>
                <span className="meta-value">{post.author}</span>
              </span>
              <span className="meta-item">
                <span className="meta-label">작성일</span>
                <span className="meta-value">
                  {new Date(post.createdAt).toLocaleDateString('ko-KR')}
                </span>
              </span>
              <span className="meta-item">
                <span className="meta-label">조회</span>
                <span className="meta-value">{post.views}</span>
              </span>
              
              {/* 게시글 작성자만 삭제 버튼 표시 */}
              {userNickname && post.author === userNickname && (
                <button
                  onClick={() => {
                    if (window.confirm('이 게시글을 삭제하시겠습니까?')) {
                      const storedPosts = JSON.parse(localStorage.getItem('communityPosts') || '[]');
                      const updatedPosts = storedPosts.filter(p => p.id !== parseInt(id));
                      localStorage.setItem('communityPosts', JSON.stringify(updatedPosts));
                      alert('게시글이 삭제되었습니다.');
                      navigate('/community');
                    }
                  }}
                  style={{
                    marginLeft: 'auto',
                    padding: '6px 12px',
                    background: '#ff6b6b',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600
                  }}
                >
                  🗑️ 삭제
                </button>
              )}
            </div>
          </div>

          {/* 게시글 내용 */}
          <div className="post-content">
            <p>{post.content}</p>
          </div>

          {/* 게시글 액션 */}
          <div className="post-actions">
            <button
              className={`action-btn like-btn ${liked ? 'active' : ''}`}
              onClick={handleLike}
            >
              <span className="action-icon">👍</span>
              <span className="action-text">좋아요</span>
              <span className="action-count">{post.likes + likeCount}</span>
            </button>
            <button className="action-btn comment-btn">
              <span className="action-icon">💬</span>
              <span className="action-text">댓글</span>
              <span className="action-count">{post.replies?.length || 0}</span>
            </button>
            <button className="action-btn share-btn">
              <span className="action-icon">🔗</span>
              <span className="action-text">공유</span>
            </button>
          </div>
        </article>

        {/* 댓글 섹션 */}
        <section className="comments-section">
          <h2 className="comments-title">댓글 ({post.replies?.length || 0})</h2>

          {/* 댓글 작성 폼 */}
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <div className="comment-form-header">
              {userNickname ? (
                <label className="nickname-toggle">
                  <input
                    type="checkbox"
                    checked={useNickname}
                    onChange={(e) => setUseNickname(e.target.checked)}
                  />
                  <span className="toggle-text">
                    {useNickname ? `🎭 ${userNickname}` : '😎 익명'}
                  </span>
                </label>
              ) : (
                <span className="nickname-notice">
                  😎 익명 (마이페이지에서 닉네임 설정 가능)
                </span>
              )}
            </div>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="댓글을 작성해주세요..."
              className="comment-textarea"
              rows="3"
            />
            <button
              type="submit"
              disabled={!newComment.trim()}
              className="comment-submit-btn"
            >
              댓글 작성
            </button>
          </form>

          {/* 댓글 목록 */}
          <div className="comments-list">
            {post.replies && post.replies.length > 0 ? (
              post.replies.map((reply) => (
                <div key={reply.id} className="comment-item">
                  <div className="comment-header">
                    <span className="comment-author">{reply.author}</span>
                    <span className="comment-date">
                      {new Date(reply.createdAt).toLocaleDateString('ko-KR')}
                    </span>
                    
                    {/* 댓글 작성자만 삭제 버튼 표시 */}
                    {userNickname && reply.author === userNickname && (
                      <button
                        onClick={() => {
                          if (window.confirm('이 댓글을 삭제하시겠습니까?')) {
                            const storedPosts = JSON.parse(localStorage.getItem('communityPosts') || '[]');
                            const updatedPosts = storedPosts.map(p => {
                              if (p.id === parseInt(id)) {
                                return {
                                  ...p,
                                  replies: p.replies.filter(r => r.id !== reply.id),
                                  comments: (p.comments || 0) - 1
                                };
                              }
                              return p;
                            });
                            localStorage.setItem('communityPosts', JSON.stringify(updatedPosts));
                            const updatedPost = updatedPosts.find(p => p.id === parseInt(id));
                            setPost(updatedPost);
                            alert('댓글이 삭제되었습니다.');
                          }
                        }}
                        style={{
                          marginLeft: 'auto',
                          padding: '4px 8px',
                          background: '#ff6b6b',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '11px',
                          fontWeight: 600
                        }}
                      >
                        삭제
                      </button>
                    )}
                  </div>
                  <p className="comment-content">{reply.content}</p>
                  <div className="comment-footer">
                    <button className="comment-like-btn">
                      👍 좋아요 ({reply.likes})
                    </button>
                    <button className="comment-reply-btn">
                      💬 답글
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-comments">
                <p>아직 댓글이 없습니다. 첫 번째 댓글을 작성해보세요!</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}