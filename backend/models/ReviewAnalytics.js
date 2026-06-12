const MONGOOSE = require('mongoose');

const REVIEW_ANALYTICS_SCHEMA = new MONGOOSE.Schema(
  {
    // 리뷰 ID
    REVIEW_ID: {
      type: MONGOOSE.Schema.Types.ObjectId,
      ref: 'Review',
      required: true
    },
    
    // 가게 ID (리뷰 분석 용도로 중복 저장)
    SHOP_ID: {
      type: MONGOOSE.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true
    },

    // 사장님 ID (빠른 조회를 위해 중복 저장)
    OWNER_ID: {
      type: MONGOOSE.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    // 리뷰 작성자 ID
    AUTHOR_ID: {
      type: MONGOOSE.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    // 리뷰 작성자 이름
    AUTHOR_NAME: {
      type: String,
      default: '익명'
    },

    // 별점
    RATING: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },

    // 리뷰 내용
    CONTENT: {
      type: String,
      required: true
    },

    // 좋아요 개수
    LIKES_COUNT: {
      type: Number,
      default: 0
    },

    // 리뷰 생성 날짜
    CREATED_AT: {
      type: Date,
      default: Date.now,
      index: true
    },

    // AI 분석 요약 텍스트 저장 (캐시용)
    AI_SUMMARY_CACHE: {
      type: String,
      default: null
    },

    // AI 요약 생성 날짜
    AI_SUMMARY_GENERATED_AT: {
      type: Date,
      default: null
    },

    // 리뷰가 3개월 이내인지 플래그
    IS_RECENT: {
      type: Boolean,
      default: true
    }
  },
  {
    TIMESTAMPS: true,
    COLLECTION: 'REVIEW_ANALYTICS'
  }
);

// 인덱스 설정 (검색 성능 최적화)
REVIEW_ANALYTICS_SCHEMA.index({ OWNER_ID: 1, CREATED_AT: -1 });
REVIEW_ANALYTICS_SCHEMA.index({ SHOP_ID: 1, CREATED_AT: -1 });
REVIEW_ANALYTICS_SCHEMA.index({ IS_RECENT: 1, LIKES_COUNT: -1 });

module.exports = MONGOOSE.model('ReviewAnalytics', REVIEW_ANALYTICS_SCHEMA);
