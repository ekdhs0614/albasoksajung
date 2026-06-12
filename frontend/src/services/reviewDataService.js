/**
 * 리뷰 데이터 서비스 - 실제 DB 데이터만 사용
 * 가짜 데이터 생성 완전 제거
 */

// 가짜 후기 생성 함수 - 사용하지 않음
export function generateReviewsFromKakaoShops(kakaoShops) {
  return []; // 항상 빈 배열 반환 - 실제 데이터만 사용
}

export default {
  generateReviewsFromKakaoShops
};
