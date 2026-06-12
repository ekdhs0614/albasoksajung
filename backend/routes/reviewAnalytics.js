import express from 'express';
import Review from '../models/Review.js';
import Shop from '../models/Shop.js';
import axios from 'axios';

const ROUTER = express.Router();

// 사장님의 가게 리뷰 분석 데이터 조회
ROUTER.get('/owner/:OWNER_ID', async (REQ, RES) => {
  try {
    const OWNER_ID = REQ.params.OWNER_ID;

    // 사장님의 모든 가게 조회
    const OWNER_SHOPS = await Shop.find({ OWNER_ID });
    const SHOP_IDS = OWNER_SHOPS.map(SHOP => SHOP._id);

    if (SHOP_IDS.length === 0) {
      return RES.json({
        AVERAGE_RATING: 0,
        BEST_REVIEWS: [],
        AI_SUMMARY: '등록된 가게가 없습니다'
      });
    }

    // 해당 가게들의 모든 리뷰 조회
    const ALL_REVIEWS = await Review.find({
      SHOP_ID: { $in: SHOP_IDS }
    }).sort({ CREATED_AT: -1 });

    // 평균 별점 계산
    const AVERAGE_RATING = ALL_REVIEWS.length > 0
      ? (ALL_REVIEWS.reduce((SUM, REVIEW) => SUM + (REVIEW.RATING || 0), 0) / ALL_REVIEWS.length).toFixed(1)
      : 0;

    // 좋아요 많은 순 정렬 (베스트 리뷰)
    const BEST_REVIEWS = ALL_REVIEWS
      .sort((A, B) => (B.LIKES_COUNT || 0) - (A.LIKES_COUNT || 0))
      .slice(0, 2)
      .map(REVIEW => ({
        _id: REVIEW._id,
        AUTHOR_NAME: REVIEW.AUTHOR_NAME || '익명',
        RATING: REVIEW.RATING || 0,
        CONTENT: REVIEW.CONTENT || '',
        LIKES_COUNT: REVIEW.LIKES_COUNT || 0,
        CREATED_AT: REVIEW.CREATED_AT
      }));

    // 최근 3개월 리뷰 필터링
    const THREE_MONTHS_AGO = new Date();
    THREE_MONTHS_AGO.setMonth(THREE_MONTHS_AGO.getMonth() - 3);

    const RECENT_REVIEWS = ALL_REVIEWS.filter(REVIEW => 
      new Date(REVIEW.CREATED_AT) >= THREE_MONTHS_AGO
    );

    // AI 요약 생성
    let AI_SUMMARY = '';
    if (RECENT_REVIEWS.length > 0) {
      AI_SUMMARY = await GENERATE_AI_SUMMARY(RECENT_REVIEWS);
    } else {
      AI_SUMMARY = '최근 3개월간 작성된 리뷰가 없습니다.';
    }

    RES.json({
      AVERAGE_RATING: parseFloat(AVERAGE_RATING),
      BEST_REVIEWS,
      AI_SUMMARY,
      TOTAL_REVIEWS_COUNT: ALL_REVIEWS.length,
      RECENT_REVIEWS_COUNT: RECENT_REVIEWS.length
    });

  } catch (ERROR) {
    console.error('리뷰 분석 조회 실패:', ERROR);
    RES.status(500).json({ MESSAGE: '리뷰 분석 조회 실패' });
  }
});

// AI를 이용한 리뷰 요약 생성
async function GENERATE_AI_SUMMARY(RECENT_REVIEWS) {
  try {
    // 리뷰 텍스트 추출
    const REVIEW_TEXTS = RECENT_REVIEWS
      .map(R => R.CONTENT)
      .filter(TEXT => TEXT && TEXT.length > 0)
      .slice(0, 10)
      .join(' | ');

    if (!REVIEW_TEXTS) {
      return '리뷰 텍스트가 충분하지 않습니다.';
    }

    // OpenAI API 호출
    const AI_RESPONSE = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '당신은 알바 후기를 분석하는 전문가입니다. 주어진 후기들을 분석하여 가게의 장단점을 3-4줄로 핵심만 요약해주세요. 한국어로 답변해주세요.'
          },
          {
            role: 'user',
            content: `다음은 우리 가게에 대한 알바생들의 후기입니다:\n\n${REVIEW_TEXTS}\n\n이 후기들을 분석하여 우리 가게가 알바생들에게 어떤 평가를 받고 있는지 3-4줄로 요약해주세요.`
          }
        ],
        max_tokens: 200,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const SUMMARY = AI_RESPONSE.data.choices[0].message.content;
    return SUMMARY || '리뷰 분석 중 오류가 발생했습니다.';

  } catch (ERROR) {
    console.error('AI 요약 생성 실패:', ERROR);
    return '현재 AI 분석이 불가능합니다. 나중에 다시 시도해주세요.';
  }
}

export default ROUTER;
