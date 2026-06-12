import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './TestReview.css';

function TestReview() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const createDummyReviews = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.post('/reviews/test/create-dummy');
      
      setMessage('✅ 테스트 후기 2개가 생성되었습니다!');
      console.log('생성된 후기:', response.data);

      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      console.error('테스트 후기 생성 실패:', err);
      setError('❌ 테스트 후기 생성 실패: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="test-review-container">
      <div className="test-review-card">
        <h1>테스트 후기 생성</h1>
        <p className="subtitle">다음 2개의 테스트 후기를 생성합니다:</p>

        <div className="test-reviews-list">
          <div className="test-review-item">
            <h3>1️⃣ 을지대학교 성남캠퍼스</h3>
            <p><strong>별점:</strong> ⭐⭐⭐⭐⭐ (5.0점)</p>
            <p><strong>키워드:</strong> 급여 칼입금, 터치 없음, 업무 강도 낮음, 휴게시간 보장</p>
            <p><strong>내용:</strong> "너무 좋아요 여기 와우~~"</p>
          </div>

          <div className="test-review-item">
            <h3>2️⃣ 씨유 종각센트로폴리스점</h3>
            <p><strong>별점:</strong> ⭐⭐⭐☆ (3.5점)</p>
            <p><strong>키워드:</strong> 유동적 스케줄, 텃세 없음, 급여 지연, 연령대 비슷</p>
            <p><strong>내용:</strong> "손님이 많아서 시간이 빨리 가는 거 말고 다 별로예요"</p>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        <button
          onClick={createDummyReviews}
          disabled={loading}
          className="create-btn"
        >
          {loading ? '생성 중...' : '테스트 후기 생성'}
        </button>

        <button
          onClick={() => navigate('/')}
          className="back-btn"
        >
          홈으로 돌아가기
        </button>
      </div>
    </div>
  );
}

export default TestReview;