import React, { useEffect, useState } from 'react';
import '../styles/ShopStats.css';

function ShopStats({ shopName }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`/api/reviews/stats/${encodeURIComponent(shopName)}`);
        const data = await response.json();
        if (data.success) {
          setStats(data.data);
        }
      } catch (error) {
        console.error('통계 조회 실패:', error);
      } finally {
        setLoading(false);
      }
    };

    if (shopName) {
      fetchStats();
    }
  }, [shopName]);

  if (loading) {
    return <div className="shop-stats-loading">통계 로드 중...</div>;
  }

  if (!stats || stats.reviewCount === 0) {
    return <div className="shop-stats-empty">아직 통계 데이터가 없습니다</div>;
  }

  // 업무 강도 레벨
  const getIntensityLevel = (value) => {
    if (value <= 1.5) return '쉬움';
    if (value <= 2.5) return '약함';
    if (value <= 3.5) return '보통';
    if (value <= 4.5) return '힘듦';
    return '매우 힘듦';
  };

  // 업무 강도 색상
  const getIntensityColor = (value) => {
    if (value <= 1.5) return '#a8d5a8';
    if (value <= 2.5) return '#c8d48f';
    if (value <= 3.5) return '#ffd700';
    if (value <= 4.5) return '#ffb3b3';
    return '#ff8080';
  };

  return (
    <div className="shop-stats-container">
      <h3 className="stats-title">📊 일자리 통계</h3>

      {/* 업무 강도 */}
      {stats.workIntensity !== null && (
        <div className="stat-item">
          <div className="stat-header">
            <span className="stat-label">💪 업무 강도</span>
            <span className="stat-count">({stats.intensityReviewCount}명 평가)</span>
          </div>
          <div className="intensity-stat">
            <div className="intensity-bars">
              {[1, 2, 3, 4, 5].map((level) => (
                <div
                  key={level}
                  className={`bar ${level <= Math.round(stats.workIntensity) ? 'active' : ''}`}
                  style={{
                    background: getIntensityColor(stats.workIntensity),
                    opacity: level <= Math.round(stats.workIntensity) ? 1 : 0.2
                  }}
                />
              ))}
            </div>
            <div className="intensity-info">
              <span className="intensity-score">{stats.workIntensity}</span>
              <span className="intensity-label">{getIntensityLevel(stats.workIntensity)}</span>
            </div>
          </div>
        </div>
      )}

      {/* 남녀 성비 */}
      {stats.genderRatio && (
        <div className="stat-item">
          <div className="stat-header">
            <span className="stat-label">👥 남녀 성비</span>
            <span className="stat-count">({stats.reviewCount}명)</span>
          </div>
          <div className="gender-stat">
            <div className="gender-bars">
              <div className="gender-bar-group">
                <div
                  className="gender-bar male"
                  style={{ height: `${stats.genderRatio.maleDominant}%` }}
                >
                  {stats.genderRatio.maleDominant > 0 && (
                    <span className="gender-percent">{stats.genderRatio.maleDominant}%</span>
                  )}
                </div>
                <span className="gender-label">남성 위주</span>
              </div>
              <div className="gender-bar-group">
                <div
                  className="gender-bar balanced"
                  style={{ height: `${stats.genderRatio.balanced}%` }}
                >
                  {stats.genderRatio.balanced > 0 && (
                    <span className="gender-percent">{stats.genderRatio.balanced}%</span>
                  )}
                </div>
                <span className="gender-label">비슷함</span>
              </div>
              <div className="gender-bar-group">
                <div
                  className="gender-bar female"
                  style={{ height: `${stats.genderRatio.femaleDominant}%` }}
                >
                  {stats.genderRatio.femaleDominant > 0 && (
                    <span className="gender-percent">{stats.genderRatio.femaleDominant}%</span>
                  )}
                </div>
                <span className="gender-label">여성 위주</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShopStats;
