// 메가커피 강남역점 승인 스크립트
const userId = '69cfab4bfc69970c20d805dc';
const key = `userShopVerifications_${userId}`;

// 현재 데이터 확인
const currentData = JSON.parse(localStorage.getItem(key) || '[]');
console.log('📋 현재 인증 데이터:', currentData);

// 메가커피 강남역점 찾아서 승인하기
const updated = currentData.map(cert => {
  if (cert.shopName === '메가커피 강남역점') {
    console.log('✅ 메가커피 강남역점 승인 처리...');
    return { ...cert, status: 'approved' };
  }
  return cert;
});

// 저장
localStorage.setItem(key, JSON.stringify(updated));

console.log('✅ 승인 완료! 업데이트된 데이터:', updated);
