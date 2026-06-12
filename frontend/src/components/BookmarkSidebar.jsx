import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Bookmark.css';

function BookmarkSidebar() {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);

  // 북마크 로드
  useEffect(() => {
    loadBookmarks();
  }, [user]);

  const loadBookmarks = () => {
    if (user?._id) {
      const savedBookmarks = JSON.parse(localStorage.getItem(`mapBookmarks_${user._id}`) || '[]');
      setBookmarks(savedBookmarks);
    }
  };

  const removeBookmark = (bookmarkId) => {
    if (window.confirm('이 북마크를 삭제하시겠습니까?')) {
      const updated = bookmarks.filter(b => b.id !== bookmarkId);
      localStorage.setItem(`mapBookmarks_${user._id}`, JSON.stringify(updated));
      setBookmarks(updated);
    }
  };

  return (
    <div className="bookmark-sidebar active-tab">
      <div className="sidebar-header">
        <h2>⭐ 내 북마크</h2>
        <p>저장한 장소 {bookmarks.length}개</p>
      </div>

      <div className="sidebar-bookmarks">
        {bookmarks.length > 0 ? (
          bookmarks.map((bookmark) => (
            <div key={bookmark.id} className="bookmark-item">
              <div className="bookmark-info">
                <p className="bookmark-name">{bookmark.name}</p>
                <p className="bookmark-address">{bookmark.address}</p>
                {bookmark.category && (
                  <span className="bookmark-category">🏷️ {bookmark.category}</span>
                )}
              </div>
              <button
                onClick={() => removeBookmark(bookmark.id)}
                className="bookmark-delete-btn"
                title="삭제"
              >
                🗑️
              </button>
            </div>
          ))
        ) : (
          <div className="empty-bookmarks">
            <p>⭐ 아직 저장한 장소가 없습니다</p>
            <p>지도에서 마커를 클릭하고 북마크를 저장해보세요!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookmarkSidebar;
