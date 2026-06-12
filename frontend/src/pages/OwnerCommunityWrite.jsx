import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OwnerCommunityWrite() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    category: '사담',
    title: '',
    content: ''
  });

  const categories = [
    { id: '팁', emoji: '💡', desc: '운영 노하우 공유' },
    { id: '고민', emoji: '🤔', desc: '고민 상담' },
    { id: '사담', emoji: '💬', desc: '자유로운 이야기' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      alert('제목과 내용을 입력해주세요');
      return;
    }

    const newPost = {
      id: Date.now().toString(),
      category: formData.category,
      title: formData.title,
      content: formData.content,
      author: user?.username || '익명 사장님',
      authorId: user?._id,
      likes: 0,
      comments: 0,
      replies: [],
      createdAt: Date.now()
    };

    const existingPosts = JSON.parse(localStorage.getItem('ownerCommunityPosts') || '[]');
    existingPosts.unshift(newPost);
    localStorage.setItem('ownerCommunityPosts', JSON.stringify(existingPosts));

    alert('✅ 글이 등록되었습니다!');
    navigate('/owner-community');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '30px 20px' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '30px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h1 style={{ margin: '0 0 24px 0', fontSize: '24px', color: '#333' }}>
            ✍️ 쫑알쫑알 글쓰기
          </h1>

          <form onSubmit={handleSubmit}>
            {/* 카테고리 선택 */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
                카테고리
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, category: cat.id })}
                    style={{
                      flex: 1,
                      padding: '12px',
                      border: '2px solid',
                      borderColor: formData.category === cat.id ? '#c9a876' : '#ddd',
                      background: formData.category === cat.id ? '#c9a876' : 'white',
                      color: formData.category === cat.id ? 'white' : '#666',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '14px',
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ fontSize: '20px', marginBottom: '4px' }}>{cat.emoji}</div>
                    {cat.id}
                  </button>
                ))}
              </div>
            </div>

            {/* 제목 */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
                제목
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="제목을 입력하세요"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
                required
              />
            </div>

            {/* 내용 */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
                내용
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="사장님들과 나누고 싶은 이야기를 적어주세요"
                rows="10"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  lineHeight: '1.6'
                }}
                required
              />
            </div>

            {/* 버튼 */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => navigate('/owner-community')}
                style={{
                  flex: 1,
                  padding: '14px',
                  background: '#f0f0f0',
                  color: '#666',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: '600'
                }}
              >
                취소
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: '14px',
                  background: '#c9a876',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: '600'
                }}
              >
                등록하기
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
