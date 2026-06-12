import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Community.css';

export default function CommunityWrite() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('팁');

  const categories = ['팁', '후기', '사담'];
  const categoryEmojis = {
    '팁': '💡',
    '후기': '⭐',
    '사담': '💬'
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      alert('제목과 내용을 모두 입력해주세요.');
      return;
    }

    // 사용자 닉네임 가져오기
    const nickname = localStorage.getItem(`userNickname_${user?._id}`) || '익명';

    // 새 게시글 생성
    const newPost = {
      id: Date.now(),
      title: title.trim(),
      content: content.trim(),
      author: nickname,
      category: category,
      createdAt: Date.now(),
      views: 0,
      likes: 0,
      comments: 0,
      replies: []
    };

    // localStorage에서 기존 게시글 가져오기
    const existingPosts = JSON.parse(localStorage.getItem('communityPosts') || '[]');
    
    // 새 게시글 추가
    const updatedPosts = [newPost, ...existingPosts];
    
    // localStorage에 저장
    localStorage.setItem('communityPosts', JSON.stringify(updatedPosts));

    alert('게시글이 작성되었습니다! 🎉');
    navigate('/community');
  };

  return (
    <div className="community-container">
      <div className="community-header">
        <h1>✍️ 속닥속닥 글쓰기</h1>
        <p>알바 관련 이야기를 자유롭게 나눠보세요</p>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
        <form onSubmit={handleSubmit}>
          {/* 카테고리 선택 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontSize: '14px', fontWeight: 600, color: '#333' }}>
              카테고리
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  style={{
                    padding: '10px 20px',
                    background: category === cat ? '#c9a876' : '#f5f5f5',
                    color: category === cat ? 'white' : '#666',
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
                  <span>{categoryEmojis[cat]}</span>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* 제목 입력 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontSize: '14px', fontWeight: 600, color: '#333' }}>
              제목
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="제목을 입력하세요"
              maxLength={100}
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
            <p style={{ fontSize: '12px', color: '#999', marginTop: '5px' }}>
              {title.length}/100
            </p>
          </div>

          {/* 내용 입력 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontSize: '14px', fontWeight: 600, color: '#333' }}>
              내용
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="알바 관련 이야기를 자유롭게 나눠보세요&#13;&#10;&#13;&#10;예시:&#13;&#10;- 알바 꿀팁 공유&#13;&#10;- 알바 후기 작성&#13;&#10;- 일상 이야기"
              maxLength={2000}
              rows={15}
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                boxSizing: 'border-box',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
            />
            <p style={{ fontSize: '12px', color: '#999', marginTop: '5px' }}>
              {content.length}/2000
            </p>
          </div>

          {/* 작성자 정보 */}
          <div style={{ marginBottom: '30px', padding: '15px', background: '#f9f9f9', borderRadius: '6px' }}>
            <p style={{ fontSize: '13px', color: '#666', margin: 0 }}>
              작성자: <strong>{localStorage.getItem(`userNickname_${user?._id}`) || '익명'}</strong>
            </p>
            <p style={{ fontSize: '12px', color: '#999', marginTop: '5px', marginBottom: 0 }}>
              💡 마이페이지에서 닉네임을 설정할 수 있습니다
            </p>
          </div>

          {/* 버튼 */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => navigate('/community')}
              style={{
                padding: '12px 30px',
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
              type="submit"
              style={{
                padding: '12px 30px',
                background: '#c9a876',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >
              작성완료
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
