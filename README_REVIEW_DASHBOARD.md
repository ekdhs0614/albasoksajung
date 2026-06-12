# 사장님 대시보드 - 우리 가게 리뷰 및 평가 섹션 구현

## 📋 프로젝트 개요

알바 구인 플랫폼의 사장님 대시보드(메인 화면)에 알바생들이 남긴 후기를 분석하고 보여주는 새로운 섹션을 추가했습니다. 이 섹션은 사장님들이 자신의 가게가 알바생들에게 어떻게 평가받고 있는지 실시간으로 확인할 수 있게 해줍니다.

---

## 🎯 기능명세

### 1. 위치 및 레이아웃 (UI)
- **위치**: 사장님 대시보드 메인 화면 → 최근 등록한 공고 섹션 위에 배치
- **레이아웃**: 최근 등록한 공고 섹션과 동일한 가로폭과 카드형 레이아웃 사용
- **타이틀**: "⭐ 우리 가게 리뷰 및 평가"
- **더보기 버튼**: 우측 상단에 배치 → `/owner/reviews-analytics` 페이지로 이동

### 2. 노출 데이터 (알바생 페이지 연동)

#### 평균 별점
- 알바생 페이지에서 작성된 우리 가게의 **모든 리뷰 데이터를 합산**하여 평균 별점 계산
- 크게 노출 (font-size: 48px, 진하게)
- 배경: 그라디언트 (`linear-gradient(135deg, #ffd89b 0%, #19547b 100%)`)

#### 인기 후기
- '공감(좋아요)'을 **가장 많이 받은 베스트 후기 1~2개**를 리스트 형태로 표시
- 각 리뷰에 표시되는 정보:
  - 작성자 이름
  - 별점
  - 리뷰 내용 (100자 이상 시 말줄임)
  - 좋아요 수

### 3. AI 실시간 리뷰 요약 기능

#### 데이터 소스
- 알바생들이 남긴 **최근 3개월간의 텍스트 리뷰** 만 추출
- 최대 10개의 리뷰 텍스트 활용

#### 기능
- OpenAI GPT-3.5 API를 활용하여 실시간 분석
- **3~4줄 분량의 핵심 요약** 텍스트 생성
- 가게의 **장단점 분석** 및 평가
- 데이터 소스 부족 시 대체 메시지 표시

---

## 📁 파일 구조

```
FRONTEND
├── src/
│   ├── components/
│   │   └── OwnerReviewDashboard.jsx          [신규] 리뷰 섹션 컴포넌트
│   └── pages/
│       └── Home.jsx                          [수정] OwnerReviewDashboard 임포트 및 렌더링

BACKEND
├── routes/
│   └── reviewAnalytics.js                    [기존] 리뷰 분석 API 라우트
├── models/
│   ├── Review.js                             [수정] UPPERCASE 변수명 통일
│   └── ReviewAnalytics.js                    [기존] 리뷰 분석 스키마
└── server.js                                 [수정] reviewAnalytics 라우트 등록
```

---

## 🔧 기술 스택

### Frontend
- **React**: UI 컴포넌트
- **useEffect**: 데이터 페칭
- **fetch API**: 백엔드 통신

### Backend
- **Express.js**: API 서버
- **MongoDB**: 데이터 저장소
- **Axios**: OpenAI API 호출
- **OpenAI GPT-3.5**: AI 리뷰 요약 생성

---

## 📊 데이터 흐름

### 1. 프론트엔드 데이터 흐름

```
OwnerReviewDashboard.jsx
  ↓
useEffect(() => FETCH_OWNER_REVIEWS())
  ↓
GET /api/review-analytics/owner/:OWNER_ID
  ↓
응답 데이터:
{
  AVERAGE_RATING: 4.5,
  BEST_REVIEWS: [...],
  AI_SUMMARY: "...",
  TOTAL_REVIEWS_COUNT: 15,
  RECENT_REVIEWS_COUNT: 8
}
  ↓
컴포넌트 렌더링
```

### 2. 백엔드 데이터 흐름

```
요청: GET /api/review-analytics/owner/:OWNER_ID
  ↓
1. SHOP 컬렉션에서 OWNER_ID로 모든 가게 조회
  ↓
2. REVIEW 컬렉션에서 해당 가게들의 모든 리뷰 조회
  ↓
3. 평균 별점 계산
   - 모든 리뷰의 RATING 합산 / 리뷰 개수
  ↓
4. 베스트 리뷰 추출
   - LIKES_COUNT 기준 내림차순 정렬
   - 상위 2개 선택
  ↓
5. 최근 3개월 리뷰 필터링
   - CREATED_AT이 3개월 이내인 리뷰만 선택
  ↓
6. AI 요약 생성
   - OpenAI GPT-3.5 API 호출
   - 리뷰 텍스트를 프롬프트로 전달
   - 3~4줄의 요약 텍스트 반환
  ↓
응답 전송
```

---

## 🔌 API 스펙

### Endpoint: `GET /api/review-analytics/owner/:OWNER_ID`

#### Request
```
GET /api/review-analytics/owner/674cc03f94e07906b92f1fe1
```

#### Response (200 OK)
```json
{
  "AVERAGE_RATING": 4.5,
  "BEST_REVIEWS": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "AUTHOR_NAME": "김알바",
      "RATING": 5,
      "CONTENT": "시급도 좋고 사장님도 친절하세요! 재근무 의사 있습니다.",
      "LIKES_COUNT": 24,
      "CREATED_AT": "2024-05-20T10:30:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "AUTHOR_NAME": "이알바",
      "RATING": 4,
      "CONTENT": "분위기가 좋고 직원들이 친해요.",
      "LIKES_COUNT": 18,
      "CREATED_AT": "2024-05-15T14:20:00Z"
    }
  ],
  "AI_SUMMARY": "우리 가게는 알바생들에게 친절하고 따뜻한 업장으로 평가받고 있습니다. 시급이 합리적이며 직원 간의 분위기가 좋다는 긍정적인 평가가 많습니다. 다만 바쁜 시간대 업무 강도가 높다는 점이 개선 대상으로 언급되고 있습니다.",
  "TOTAL_REVIEWS_COUNT": 15,
  "RECENT_REVIEWS_COUNT": 8
}
```

---

## 🗄️ 데이터베이스 스키마

### Review 컬렉션 (수정사항)

모든 필드명을 UPPERCASE로 통일:

```javascript
{
  USER_ID: ObjectId,           // 리뷰 작성자 ID
  SHOP_ID: ObjectId,           // 가게 ID
  SHOP_NAME: String,           // 가게 이름
  RATING: Number (1~5),        // 별점
  CONTENT: String,             // 리뷰 내용
  AUTHOR_NAME: String,         // 작성자 이름
  LIKES_COUNT: Number,         // 좋아요 수
  KEYWORDS: [String],          // 키워드
  IMAGES: [String],            // 이미지 URL
  WORK_INTENSITY: Number,      // 업무 강도 (1~5)
  GENDER_RATIO: String,        // 남녀 성비
  CREATED_AT: Date,            // 생성 날짜
  updatedAt: Date              // 수정 날짜 (자동)
}
```

### ReviewAnalytics 컬렉션 (기존)

```javascript
{
  REVIEW_ID: ObjectId,              // 원본 리뷰 ID
  SHOP_ID: ObjectId,                // 가게 ID
  OWNER_ID: ObjectId,               // 사장님 ID
  AUTHOR_ID: ObjectId,              // 작성자 ID
  AUTHOR_NAME: String,              // 작성자 이름
  RATING: Number,                   // 별점
  CONTENT: String,                  // 리뷰 내용
  LIKES_COUNT: Number,              // 좋아요 수
  CREATED_AT: Date,                 // 생성 날짜
  AI_SUMMARY_CACHE: String,         // 캐시된 AI 요약
  AI_SUMMARY_GENERATED_AT: Date,    // AI 요약 생성 날짜
  IS_RECENT: Boolean,               // 최근 3개월 여부
  createdAt: Date,                  // 문서 생성 날짜
  updatedAt: Date                   // 문서 수정 날짜
}
```

---

## 🚀 사용 방법

### 1. 프론트엔드 컴포넌트 사용

```jsx
import OwnerReviewDashboard from '../components/OwnerReviewDashboard';

// Home.jsx의 사장님 대시보드 섹션에서
<OwnerReviewDashboard />
```

### 2. API 호출 (커스텀)

```javascript
const fetchReviewAnalytics = async (OWNER_ID) => {
  try {
    const RESPONSE = await fetch(
      `/api/review-analytics/owner/${OWNER_ID}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }
    );
    const DATA = await RESPONSE.json();
    console.log(DATA);
  } catch (ERROR) {
    console.error('Error:', ERROR);
  }
};
```

---

## 🔐 보안 고려사항

1. **API 키 보호**
   - OpenAI API 키는 `.env` 파일에 저장 (민감한 정보)
   - 프론트엔드에서는 노출되지 않음

2. **인증/인가**
   - 자신의 가게 리뷰만 조회 가능
   - Authorization 헤더로 사용자 인증

3. **Rate Limiting**
   - OpenAI API 호출 제한
   - 캐싱을 통한 불필요한 호출 방지

---

## ⚠️ 주의사항

1. **환경변수 설정**
   ```bash
   # backend/.env
   OPENAI_API_KEY=sk-...
   ```

2. **버전 호환성**
   - MongoDB 4.0 이상 필요
   - Node.js 14 이상 필요

3. **AI 분석 실패 처리**
   - API 호출 실패 시 평균 별점 기반 대체 텍스트 표시
   - 리뷰가 부족할 경우 안내 메시지 표시

---

## 📈 향후 확장 기능

1. **더보기 페이지** (`/owner/reviews-analytics`)
   - 모든 리뷰 목록 표시
   - 필터링 (별점, 날짜, 키워드)
   - 상세 분석 그래프

2. **AI 기능 강화**
   - 장점/단점 자동 분류
   - 월별 트렌드 분석
   - 감정 분석 (Sentiment Analysis)

3. **알림 기능**
   - 새로운 리뷰 등록 시 실시간 알림
   - 부정적인 리뷰 경고

4. **비교 분석**
   - 다른 가게와의 비교
   - 업종별 평균 비교

---

## 📞 문의

구현 중 문제가 발생하면:
1. OpenAI API 키 확인
2. MongoDB 연결 상태 확인
3. 백엔드 서버 로그 확인
4. 프론트엔드 브라우저 콘솔 확인

---

## ✅ 체크리스트

- [x] 프론트엔드 컴포넌트 생성 (OwnerReviewDashboard.jsx)
- [x] Home.jsx에 컴포넌트 임포트 및 렌더링
- [x] 백엔드 API 라우트 생성 (reviewAnalytics.js)
- [x] 백엔드 서버에 라우트 등록 (server.js)
- [x] Review 모델 UPPERCASE 변수명 통일
- [x] AI 요약 기능 구현 (OpenAI API)
- [x] 데이터 흐름 문서화
- [x] API 스펙 문서화

---

## 📝 변수명 통일 규칙

**모든 변수는 UPPERCASE_WITH_UNDERSCORE 형식으로 통일:**

```javascript
// ❌ 구식
const ownerShops = [];
let averageRating = 0;

// ✅ 새 방식
const OWNER_SHOPS = [];
let AVERAGE_RATING = 0;
```

---

**마지막 수정**: 2024년 5월 22일
**작성자**: Arkain Agent
