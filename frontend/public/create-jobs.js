// 브라우저 콘솔에서 실행하세요
const userId = '69f305d02195c6d3b72bbd3d';

const dummyJobs = [
  {
    _id: Date.now() + '1',
    shopName: '스타벅스 강남점',
    position: '바리스타',
    wage: 12000,
    workType: '시간제',
    workDays: ['월', '화', '수', '목', '금'],
    workHours: {
      startTime: '09:00',
      endTime: '18:00'
    },
    description: '커피 제조 및 매장 관리 업무를 담당합니다. 친절한 서비스와 팀워크를 중요시합니다. 신입 환영하며, 교육 제공됩니다.',
    userId: userId,
    createdAt: new Date().toISOString()
  },
  {
    _id: Date.now() + '2',
    shopName: 'CU 편의점 역삼점',
    position: '카운터',
    wage: 10000,
    workType: '시간제',
    workDays: ['토', '일'],
    workHours: {
      startTime: '22:00',
      endTime: '06:00'
    },
    description: '야간 근무 편의점 카운터 업무입니다. 물품 정리, 계산, 재고 관리 등을 담당합니다. 야간 수당 별도 지급.',
    userId: userId,
    createdAt: new Date().toISOString()
  },
  {
    _id: Date.now() + '3',
    shopName: '피자헛 신논현점',
    position: '홀서빙',
    wage: 11000,
    workType: '단기',
    workDays: ['금', '토', '일'],
    workHours: {
      startTime: '17:00',
      endTime: '23:00'
    },
    description: '주말 피크타임 홀서빙 아르바이트입니다. 주문 받기, 서빙, 테이블 정리 업무를 담당합니다. 식사 제공 및 교통비 지급.',
    userId: userId,
    createdAt: new Date().toISOString()
  },
  {
    _id: Date.now() + '4',
    shopName: '맥도날드 서초점',
    position: '주방',
    wage: 11500,
    workType: '장기',
    workDays: ['월', '수', '금'],
    workHours: {
      startTime: '10:00',
      endTime: '14:00'
    },
    description: '점심 시간대 주방 보조 업무입니다. 버거 조리 보조, 감자튀김 조리, 주방 정리 등을 담당합니다. 장기 근무 환영.',
    userId: userId,
    createdAt: new Date().toISOString()
  },
  {
    _id: Date.now() + '5',
    shopName: '파리바게뜨 역삼점',
    position: '카운터',
    wage: 10500,
    workType: '시간제',
    workDays: ['화', '목', '토'],
    workHours: {
      startTime: '07:00',
      endTime: '12:00'
    },
    description: '오전 시간대 베이커리 카페 카운터 업무입니다. 빵 진열, 계산, 청소 등을 담당합니다. 빵 할인 혜택 제공.',
    userId: userId,
    createdAt: new Date().toISOString()
  }
];

localStorage.setItem(`ownerJobPostings_${userId}`, JSON.stringify(dummyJobs));
console.log('✅ 더미 공고 생성 완료!');
window.location.reload();
