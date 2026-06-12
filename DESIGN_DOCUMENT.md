# 알바 구인 플랫폼 - 공고 관리 기능 설계 문서

## 1. 데이터베이스 스키마

### Job Posting Collection (공고)

```javascript
{
  _ID: ObjectId,
  USER_ID: ObjectId,                          // 사장님 ID
  SHOP_NAME: String,                          // 가게명
  POSITION: String,                           // 직급
  WAGE: Number,                               // 시급
  WORK_TYPE: String,                          // 근무형태 (시간제/단기/장기)
  WORK_DAYS: [String],                        // 근무 요일 [월, 화, ...]
  WORK_HOURS: {
    START_TIME: String,                       // HH:mm
    END_TIME: String                          // HH:mm
  },
  DESCRIPTION: String,                        // 상세 설명
  STATUS: String,                             // 상태 (RECRUITING/CLOSED)
  RECRUITMENT_PERIOD: {
    TYPE: String,                             // ALWAYS/UNTIL_HIRED/PERIOD
    END_DATE: Date                            // 마감일 (PERIOD인 경우만)
  },
  CREATED_AT: Date,
  LAST_MODIFIED: Date,
  AUTO_CLOSED_AT: Date                        // 자동 마감된 시간
}
```

### 상태 플로우

```
RECRUITING (모집 중)
    ↓
    ├─→ 사장님이 [마감하기] 클릭 → CLOSED
    ├─→ RECRUITMENT_PERIOD.TYPE = PERIOD 이고 END_DATE 경과 → CLOSED (자동)
    └─→ RECRUITMENT_PERIOD.TYPE = UNTIL_HIRED 이고 지원자 채용 완료 → CLOSED (수동)

CLOSED (모집 마감)
    ↓
    └─→ 사장님이 [재모집] 클릭 → RECRUITING
```

---

## 2. 프론트엔드 컴포넌트 구조

### JobPostingManagement.jsx (공고 관리 페이지)

**기능:**
- 상태 필터링 (전체/모집중/모집마감)
- 가게별 필터링
- 키워드 검색
- 실시간 D-DAY 계산
- 상태 토글 (마감/재모집)
- 삭제 기능

**상태 관리:**
```javascript
const ALL_POSTINGS = [];              // 전체 공고
const FILTERED_POSTINGS = [];         // 필터링된 공고
const SELECTED_STATUS = 'ALL';        // 선택된 상태
const SELECTED_SHOP = 'ALL';          // 선택된 가게
```

**핵심 로직:**
```javascript
function APPLY_FILTERS() {
  // 1. 상태 필터
  // 2. 가게 필터
  // 3. 키워드 필터
  // 4. 자동 상태 업데이트 (END_DATE 확인)
}

function CALCULATE_D_DAY(END_DATE) {
  // 마감일까지의 남은 일수 계산
}
```

### JobPostingForm.jsx (공고 등록/수정 페이지)

**추가 필드:**
- RECRUITMENT_PERIOD (라디오 버튼 선택)
  - ALWAYS: 상시 모집
  - UNTIL_HIRED: 채용 시 마감
  - PERIOD: 기간 설정 (Date Picker)

**Date Picker 제약:**
- 최소날짜: 오늘 (GET_MIN_DATE())
- 과거 날짜 선택 불가

---

## 3. 백엔드 처리 로직 (Node.js + MongoDB)

### Job Post Model

```javascript
const JOB_POST_SCHEMA = new Schema({
  USER_ID: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  SHOP_NAME: { type: String, required: true },
  POSITION: { type: String, required: true },
  WAGE: { type: Number, required: true },
  WORK_TYPE: String,
  WORK_DAYS: [String],
  WORK_HOURS: {
    START_TIME: String,
    END_TIME: String
  },
  DESCRIPTION: String,
  STATUS: { 
    type: String, 
    enum: ['RECRUITING', 'CLOSED'],
    default: 'RECRUITING'
  },
  RECRUITMENT_PERIOD: {
    TYPE: { 
      type: String,
      enum: ['ALWAYS', 'UNTIL_HIRED', 'PERIOD'],
      default: 'UNTIL_HIRED'
    },
    END_DATE: Date
  },
  CREATED_AT: { type: Date, default: Date.now },
  LAST_MODIFIED: { type: Date, default: Date.now },
  AUTO_CLOSED_AT: Date
}, { timestamps: true });

// 인덱스
JOB_POST_SCHEMA.index({ USER_ID: 1, CREATED_AT: -1 });
JOB_POST_SCHEMA.index({ STATUS: 1 });
JOB_POST_SCHEMA.index({ RECRUITMENT_PERIOD.END_DATE: 1 });
```

### API 엔드포인트

#### 1. 공고 생성
```
POST /api/job-postings
Body: {
  SHOP_NAME, POSITION, WAGE, WORK_TYPE, WORK_DAYS,
  WORK_HOURS, DESCRIPTION, RECRUITMENT_PERIOD
}
Response: 생성된 공고 객체
```

#### 2. 공고 조회 (필터링)
```
GET /api/job-postings?userId=ID&status=RECRUITING&shop=카페
Response: 필터링된 공고 배열
```

#### 3. 상태 업데이트
```
PATCH /api/job-postings/:JOB_ID/status
Body: { STATUS: 'RECRUITING' | 'CLOSED' }
Response: 업데이트된 공고
```

#### 4. 공고 삭제
```
DELETE /api/job-postings/:JOB_ID
Response: { success: true }
```

### 자동화 로직 (Cron Job)

```javascript
// 매시간 실행 (매 정각)
const AUTO_UPDATE_JOB_STATUS = async () => {
  const NOW = new Date();
  
  // PERIOD 타입의 마감일이 지난 공고 찾기
  const EXPIRED_POSTINGS = await JobPost.find({
    STATUS: 'RECRUITING',
    'RECRUITMENT_PERIOD.TYPE': 'PERIOD',
    'RECRUITMENT_PERIOD.END_DATE': { $lt: NOW }
  });

  // 모두 CLOSED로 업데이트
  for (let POSTING of EXPIRED_POSTINGS) {
    await JobPost.findByIdAndUpdate(POSTING._id, {
      STATUS: 'CLOSED',
      AUTO_CLOSED_AT: NOW
    });
    
    // 사장님에게 알림
    SEND_NOTIFICATION(POSTING.USER_ID, {
      TITLE: `공고 자동 마감: ${POSTING.SHOP_NAME} - ${POSTING.POSITION}`,
      MESSAGE: '모집 기간이 만료되어 공고가 자동으로 마감되었습니다.'
    });
  }
};

// Cron 스케줄
schedule.scheduleJob('0 * * * *', AUTO_UPDATE_JOB_STATUS);
```

---

## 4. 핵심 알고리즘

### D-DAY 계산 함수

```javascript
function CALCULATE_D_DAY(END_DATE) {
  const TODAY = new Date();
  TODAY.setHours(0, 0, 0, 0);
  
  const END = new Date(END_DATE);
  END.setHours(0, 0, 0, 0);
  
  const DIFF_TIME = END - TODAY;
  const DIFF_DAYS = Math.ceil(DIFF_TIME / (1000 * 60 * 60 * 24));
  
  if (DIFF_DAYS < 0) return '마감됨';
  if (DIFF_DAYS === 0) return '오늘 마감';
  return `D-${DIFF_DAYS}`;
}
```

### 자동 상태 업데이트 함수

```javascript
function UPDATE_POSTING_STATUS(POSTING) {
  // PERIOD 타입인 경우
  if (POSTING.RECRUITMENT_PERIOD.TYPE === 'PERIOD') {
    const TODAY = new Date();
    const END_DATE = new Date(POSTING.RECRUITMENT_PERIOD.END_DATE);
    
    if (TODAY > END_DATE && POSTING.STATUS === 'RECRUITING') {
      return { ...POSTING, STATUS: 'CLOSED' };
    }
  }
  return POSTING;
}
```

---

## 5. 데이터 흐름 다이어그램

```
┌─────────────────────────────────────────────────────────────┐
│                    공고 등록 페이지                           │
├─────────────────────────────────────────────────────────────┤
│  [가게 선택] [직급] [시급] [요일] [시간]                      │
│  ┌───────────────────────────────────┐                      │
│  │   모집 기간 설정                    │                      │
│  │  ◉ 상시 모집                       │                      │
│  │  ○ 채용 시 마감                    │                      │
│  │  ○ 기간 설정  [Date Picker]       │                      │
│  └───────────────────────────────────┘                      │
│  [기타 내용] [취소] [등록]                                    │
└──────────────────┬──────────────────────────────────────────┘
                   │ (저장)
                   ▼
         ┌─────────────────────┐
         │  LocalStorage/DB    │
         │  (공고 데이터 저장) │
         └──────────┬──────────┘
                    │
                    ▼
    ┌────────────────────────────────────┐
    │      공고 관리 페이지               │
    ├────────────────────────────────────┤
    │ [필터] [가게선택] [검색] [+신규]    │
    ├────────────────────────────────────┤
    │ ┌──────────────────────────────┐   │
    │ │ [모집중] D-3                 │   │
    │ │ 카페 - 바리스타              │   │
    │ │ 💰 12,000원  📅 월~금        │   │
    │ │ ⏰ 09:00~18:00              │   │
    │ │ [지원자확인] [수정] [마감] [삭] │
    │ └──────────────────────────────┘   │
    └────────────────────────────────────┘
           │
           ├─→ [지원자확인] → 지원자 관리 페이지
           ├─→ [수정] → 공고 등록 페이지 (수정 모드)
           ├─→ [마감] → 상태 RECRUITING → CLOSED
           └─→ [삭제] → 데이터 삭제

┌──────────────────────────────────────┐
│  Cron Job (1시간마다 실행)            │
│  - 마감일 지난 공고 자동 마감          │
│  - 사장님 알림 발송                   │
└──────────────────────────────────────┘
```

---

## 6. 구현 우선순위

### Phase 1 (필수)
1. ✅ JobPostingManagement 페이지 (필터링, 상태 토글, 삭제)
2. ✅ JobPostingForm 모집기간 필드 추가
3. ✅ 상태 자동 업데이트 로직
4. ✅ D-DAY 배지 표시

### Phase 2 (권장)
1. 백엔드 API 구현
2. Cron Job 자동화
3. 알림 기능 연동
4. 기간 연장 기능

### Phase 3 (선택)
1. 고급 필터링 (시급 범위, 근무형태 등)
2. 공고 통계 대시보드
3. 지원자 자동 선발 로직

---

## 7. 테스트 시나리오

### 시나리오 1: 기간 설정 공고 자동 마감
```
1. 공고 등록 시 RECRUITMENT_PERIOD.TYPE = PERIOD
2. END_DATE = 2024-01-15
3. 2024-01-15 00:00:01 이후 조회
4. 예상: STATUS = CLOSED로 자동 변경
```

### 시나리오 2: 상태 토글
```
1. 상태 = RECRUITING인 공고 카드 확인
2. [마감하기] 버튼 클릭
3. 예상: 상태 → CLOSED, 버튼 → [재모집]으로 변경
```

### 시나리오 3: 필터링
```
1. 가게 선택 = "카페"
2. 상태 = "모집중"
3. 예상: 해당 조건의 공고만 표시
```

---

## 8. 변수명 규칙 (UPPERCASE)

```javascript
// 상수
const TODAY = new Date();
const STORAGE_KEY = `ownerJobPostings_${USER_ID}`;

// 함수
function CALCULATE_D_DAY(END_DATE) {}
function LOAD_POSTINGS() {}
function APPLY_FILTERS() {}

// 상태 변수 (useState)
const [ALL_POSTINGS, SET_ALL_POSTINGS] = useState([]);
const [SELECTED_STATUS, SET_SELECTED_STATUS] = useState('ALL');

// 객체 속성
const POSTING = {
  SHOP_NAME: '카페',
  POSITION: '바리스타',
  WAGE: 12000
};
```

---

## 9. 성능 최적화

### 렌더링 최적화
- 공고 목록은 10개 단위로 페이지네이션
- useMemo로 필터링 결과 메모이제이션
- useCallback으로 이벤트 핸들러 최적화

### 데이터 최적화
- 클라이언트: LocalStorage 활용
- 서버: 인덱스 활용 (USER_ID, STATUS, END_DATE)
- 캐싱: 공고 목록 5분 TTL

---

**작성 일자:** 2024-01-10  
**버전:** 1.0  
**상태:** 설계 완료
