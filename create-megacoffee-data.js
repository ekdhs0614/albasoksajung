// Node.js로 실행하거나 브라우저 콘솔에서 실행
const userId = '69f305d02195c6d3b72bbd3d'; // 사장님 계정 ID

// 1. 메가커피 화양사거리점 가게 추가
const megaCoffeeShop = {
  _id: Date.now().toString(),
  name: '메가커피 화양사거리점',
  category: '카페',
  address: '서울 광진구 화양동',
  reviewCount: 0,
  createdAt: new Date().toISOString()
};

const existingShops = JSON.parse(localStorage.getItem(`ownerShops_${userId}`) || '[]');
existingShops.push(megaCoffeeShop);
localStorage.setItem(`ownerShops_${userId}`, JSON.stringify(existingShops));

console.log('✅ 메가커피 화양사거리점 가게 추가 완료!');

// 2. 메가커피 공고 3개 추가
const megaCoffeeJobs = [
  {
    _id: Date.now() + '101',
    shopName: '메가커피 화양사거리점',
    position: '바리스타',
    wage: 11500,
    workType: '시간제',
    workDays: ['월', '화', '수', '목', '금'],
    workHours: {
      startTime: '09:00',
      endTime: '18:00'
    },
    description: '평일 오픈~마감 바리스타를 모집합니다. 커피 제조, 매장 관리, 재고 정리 업무를 담당합니다. 신입 가능하며 체계적인 교육을 제공합니다. 4대 보험 가입 가능, 식사 제공, 주휴수당 지급.',
    userId: userId,
    createdAt: new Date().toISOString()
  },
  {
    _id: Date.now() + '102',
    shopName: '메가커피 화양사거리점',
    position: '카운터',
    wage: 10000,
    workType: '시간제',
    workDays: ['토', '일'],
    workHours: {
      startTime: '14:00',
      endTime: '22:00'
    },
    description: '주말 오후~마감 카운터 알바를 모집합니다. 주문 받기, 음료 제조 보조, 홀 관리, 청소 등을 담당합니다. 주말만 가능하신 분도 환영합니다. 주휴수당 지급, 음료 할인 혜택 제공.',
    userId: userId,
    createdAt: new Date().toISOString()
  },
  {
    _id: Date.now() + '103',
    shopName: '메가커피 화양사거리점',
    position: '홀서빙',
    wage: 10500,
    workType: '장기',
    workDays: ['월', '수', '금'],
    workHours: {
      startTime: '06:00',
      endTime: '12:00'
    },
    description: '오픈 시간대 홀 담당 알바를 모집합니다. 매장 오픈 준비, 테이블 세팅, 청소, 간단한 음료 제조 보조 업무를 담당합니다. 장기 근무 가능하신 분 우대합니다. 교통비 별도 지급, 식사 제공.',
    userId: userId,
    createdAt: new Date().toISOString()
  }
];

const existingJobs = JSON.parse(localStorage.getItem(`ownerJobPostings_${userId}`) || '[]');
const updatedJobs = [...existingJobs, ...megaCoffeeJobs];
localStorage.setItem(`ownerJobPostings_${userId}`, JSON.stringify(updatedJobs));

console.log('✅ 메가커피 공고 3개 추가 완료!');
console.log('📋 추가된 공고:');
megaCoffeeJobs.forEach((job, idx) => {
  console.log(`  ${idx + 1}. ${job.position} - ${job.workDays.join(', ')} ${job.workHours.startTime}~${job.workHours.endTime}`);
});

console.log('\n🔄 페이지를 새로고침하세요!');
