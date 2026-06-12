import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MyPage.css';

export default function MyPageBookmarks() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);

  useEffect(() => {
    const savedBookmarks = JSON.parse(localStorage.getItem(`myBookmarks_${user?._id}`) || '[]');
    setBookmarks(savedBookmarks);
  }, [user]);

  const handleDelete = (shopId) => {
    const updatedBookmarks = bookmarks.filter(b => b._id !== shopId);
    localStorage.setItem(`myBookmarks_${user?._id}`, JSON.stringify(updatedBookmarks));
    setBookmarks(updatedBookmarks);
  };

  return (
    <div className="mypage-container">
      <div className="mypage-header">
        <h1>⭐ 즐겨찾기</h1>
        <p>저장한 모든 가게를 확인하세요</p>
      </div>

      <div className="mypage-content" style={{ gridTemplateColumns: '1fr' }}>
        <div className="mypage-section">
          <button onClick={() => navigate('/mypage/worker')} style={{ marginBottom: '20px', padding: '10px 20px', background: '#c9a876', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            ← 돌아가기
          </button>

          {bookmarks.length > 0 ? (
            <div className="bookmarks-list" style={{ maxHeight: 'none' }}>
              {bookmarks.map(shop => (
                <div key={shop._id} className="bookmark-item" style={{ position: 'relative' }}>
                  <div style={{ cursor: 'pointer', flex: 1 }} onClick={() => navigate(`/shops/${shop._id}`)}>
                    <h3>{shop.shopName}</h3>
                    <span className="category">{shop.category}</span>
                  </div>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(shop._id)}
                    style={{ position: 'absolute', top: '10px', right: '10px' }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">즐겨찾기한 가게가 없습니다.</p>
          )}
        </div>
      </div>
    </div>
  );
}
