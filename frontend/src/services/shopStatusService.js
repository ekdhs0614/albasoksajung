// src/services/shopStatusService.js 파일의 전체 내용을 이걸로 바꾸세요!
import { additionalReviewsData } from '../data/additionalReviewsData';

export function enrichShopsWithStatus(kakaoShops) {
  if (!kakaoShops || kakaoShops.length === 0) return [];

  // 가짜 데이터를 만들지 않고, 카카오맵에서 가져온 실제 매장 정보만 정직하게 리턴합니다.
  return kakaoShops.map((shop) => {
    return {
      ...shop,
      hasJobPosting: false, // 💡 임의로 가짜 공고를 참(true)으로 만들지 않음
      hasReviews: false,    // 💡 가짜 후기도 붙이지 않음
      jobPosting: null,
      reviewCount: 0
    };
  });
}

export function filterShops(shops, filters = {}) {
  let filtered = [...shops];
  if (filters.category) {
    filtered = filtered.filter(shop => shop.category === filters.category);
  }
  return filtered;
}

export function getShopStats(shops) {
  return {
    total: shops ? shops.length : 0,
    withJobPosting: 0,
    withReviews: 0,
    withBoth: 0,
    withNeither: shops ? shops.length : 0
  };
}

export function getShopBadges(shop) {
  return []; // 가짜 뱃지도 전부 삭제
}

export default {
  enrichShopsWithStatus,
  filterShops,
  getShopStats,
  getShopBadges
};