import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/InterviewReviews.css';

export default function InterviewReviews() {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState('latest');

  const interviewReviews = [
    {
      _id: '1',
      shopName: '강남역 스타벅스',
      rating: 5,
      content: '면접관이 정말 친절하고 편안한 분위기에서 진행됐어요. 자유로운 질문과 답변으로 편하게 대화했고, 합격 통보도 빨리 받았습니다!',
      author: '익명',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      likes: 567,
      comments: 89
    },
    {
      _id: '2',
      shopName: '홍대 맥도날드',
      rating: 4,
      content: '면접 시간이 약 15분 정도 걸렸어요. 기본적인 질문들만 하고 경험을 물어봤습니다. 면접관이 웃으면서 진행해서 긴장이 풀렸어요.',
      author: '익명',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      likes: 345,
      comments: 56
    },
    {
      _id: '3',
      shopName: '신촌 메가커피',
      rating: 5,
      content: '사장님이 직접 면접을 봐주셨는데 정말 따뜻하고 친절하셨어요. 알바 경험이 없어도 괜찮다고 하시고 교육을 잘 해주신다고 하셨습니다!',
      author: '익명',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      likes: 892,
      comments: 156
    },
    {
      _id: '4',
      shopName: '강남 GS25',
      rating: 3,
      content: '면접이 간단했어요. 이름, 나이, 근무 가능 시간만 물어보고 바로 합격 통보를 받았습니다. 절차가 빠르네요.',
      author: '익명',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      likes: 234,
      comments: 34
    },
    {
      _id: '5',
      shopName: '종로 파리바게트',
      rating: 4,
      content: '면접관이 베이커리 일에 대해 자세히 설명해주셨어요. 일하면서 배울 수 있다고 하셔서 처음 하는 사람도 괜찮을 것 같습니다.',
      author: '익명',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      likes: 456,
      comments: 67
    },
    {
      _id: '6',
      shopName: '강남역 카페 "더 라운지"',
      rating: 2,
      content: '면접 시간에 늦어서 연락했는데 별로 좋은 반응이 아니었어요. 면접도 딱딱하고 분위기가 좀 차가웠습니다.',
      author: '익명',
      createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      likes: 123,
      comments: 23
    },
    {
      _id: '7',
      shopName: '홍대 피자집 "피자 킹"',
      rating: 4,
      content: '면접이 주방에서 진행됐는데 실제 일하는 모습을 보여주셨어요. 일이 어떤 건지 미리 알 수 있어서 좋았습니다!',
      author: '익명',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      likes: 345,
      comments: 45
    },
    {
      _id: '8',
      shopName: '신촌 편의점 CU',
      rating: 5,
      content: '점장님이 직접 면접을 봐주셨고 정말 자세하게 설명해주셨어요. 급여, 근무 시간, 복지까지 다 설명해주셔서 신뢰가 갔습니다!',
      author: '익명',
      createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      likes: 678,
      comments: 123
    },
    {
      _id: '9',
      shopName: '강남 버거킹',
      rating: 3,
      content: '면접 질문이 좀 까다로웠어요. 왜 우리 가게에서 일하고 싶은지, 언제까지 일할 수 있는지 등을 물어봤습니다.',
      author: '익명',
      createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
      likes: 234,
      comments: 34
    }
  ];

  const sortedReviews = [...interviewReviews].sort((a, b) => {
    if (sortBy === 'latest') {
      return b.createdAt - a.createdAt;
    } else if (sortBy === 'popular') {
      return b.likes - a.likes;
    } else if (sortBy === 'rating') {
      return b.rating - a.rating;
    }
    return 0;
  });

  return (
    <div className="interview-reviews-container">
      <div className="interview-reviews-header">
        <h1>🎤 면접썰</h1>
        <p>면접 경험과 팁을 공유하고 준비하세요</p>
      </div>

      <div className="interview-reviews-controls">
        <div className="sort-buttons">
          <button
            className={`sort-btn ${sortBy === 'latest' ? 'active' : ''}`}
            onClick={() => setSortBy('latest')}
          >
            최신순
          </button>
          <button
            className={`sort-btn ${sortBy === 'popular' ? 'active' : ''}`}
            onClick={() => setSortBy('popular')}
          >
            인기순
          </button>
          <button
            className={`sort-btn ${sortBy === 'rating' ? 'active' : ''}`}
            onClick={() => setSortBy('rating')}
          >
            평점순
          </button>
        </div>
        <button className="write-btn" onClick={() => navigate('/review/new')}>
          ✍️ 면접썰 작성
        </button>
      </div>

      <div className="interview-reviews-list">
        {sortedReviews.map(review => (
          <div key={review._id} className="interview-review-card">
            <div className="review-card-header">
              <div className="review-title-section">
                <h3 className="review-shop-name">{review.shopName}</h3>
                <div className="review-rating">
                  {'⭐'.repeat(review.rating)}
                  <span className="rating-text">{review.rating}/5</span>
                </div>
              </div>
              <div className="review-meta">
                <span className="review-author">{review.author}</span>
                <span className="review-date">
                  {review.createdAt.toLocaleDateString('ko-KR')}
                </span>
              </div>
            </div>

            <p className="review-content">{review.content}</p>

            <div className="review-footer">
              <div className="review-stats">
                <button className="stat-btn">
                  👍 {review.likes}
                </button>
                <button className="stat-btn">
                  💬 {review.comments}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}