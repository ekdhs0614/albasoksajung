// src/data/globalKakaoData.js 전체 내용을 이걸로 싹 덮어쓰기 하세요!
export let globalShopsData = [];
export let globalReviewsData = [];
export let globalJobPostings = [];

export function initializeGlobalData(shops, reviews, jobPostings) {
  // 아무것도 저장하지 않고 비워둡니다.
  globalShopsData = [];
  globalReviewsData = [];
  globalJobPostings = [];
  console.log(`📊 전역 데이터 강제 초기화 (가짜 데이터 차단 완료)`);
}

export function getShopByName(shopName) { return null; }
export function getReviewsByShopName(shopName) { return []; }
export function getJobPostingByShopName(shopName) { return null; }
export function getLatestReviews(limit = 3) { return []; }
export function getJobPostingsByCategory(category) { return []; }

export default {
  initializeGlobalData,
  getShopByName,
  getReviewsByShopName,
  getJobPostingByShopName,
  getLatestReviews,
  getJobPostingsByCategory
};