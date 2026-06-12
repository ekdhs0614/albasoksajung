import axios from 'axios';

const TEST_USER_ID = '69f305d02195c6d3b72bbd3d'; // 위에서 본 ownerId (사장님)
const JOB_ID = '6a15286176da7f1a49d805db';
const API_URL = 'http://localhost:5000/api';

// 가짜 토큰 (실제 테스트는 로그인 토큰 필요)
const fakeToken = 'fake-token-for-test';

async function testApply() {
  try {
    console.log('🚀 지원 API 테스트 시작');
    console.log(`공고 ID: ${JOB_ID}`);
    console.log(`사장님 ID: ${TEST_USER_ID}`);
    
    const response = await axios.post(
      `${API_URL}/job-postings/${JOB_ID}/apply`,
      {
        message: '테스트 지원합니다',
        phone: '010-1234-5678',
        availableTime: '주말 가능',
        applicantName: '테스트 알바생'
      },
      {
        headers: {
          Authorization: `Bearer ${fakeToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('응답:', response.data);
  } catch (error) {
    console.error('❌ 에러:', error.response?.data || error.message);
  }
  process.exit(0);
}

setTimeout(testApply, 1000);
