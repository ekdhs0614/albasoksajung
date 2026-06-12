// 카카오 Maps JavaScript SDK를 사용하여 실제 가게 정보 가져오기

/**
 * Kakao Maps Places 서비스로 키워드 검색
 * @param {string} query - 검색어 (예: '스타벅스', '맥도날드')
 * @param {number} x - 경도 (longitude)
 * @param {number} y - 위도 (latitude)
 * @param {number} radius - 반경 (미터)
 * @returns {Promise<Array>} 장소 목록
 */
export async function searchPlacesByKeyword(query, x, y, radius = 5000) {
  return new Promise((resolve, reject) => {
    if (!window.kakao || !window.kakao.maps || !window.kakao.maps.services) {
      console.error('❌ Kakao Maps SDK가 로드되지 않았습니다');
      resolve([]);
      return;
    }

    try {
      const ps = new window.kakao.maps.services.Places();
      const center = new window.kakao.maps.LatLng(y, x);

      // 키워드 검색 옵션
      const options = {
        location: center,
        radius: radius,
        size: 15
      };

      console.log(`🔍 "${query}" 검색 중... (위치: ${y}, ${x}, 반경: ${radius}m)`);

      ps.keywordSearch(query, (data, status) => {
        if (status === window.kakao.maps.services.Status.OK) {
          console.log(`✅ "${query}" 검색 결과: ${data.length}개`);
          resolve(data);
        } else if (status === window.kakao.maps.services.Status.ZERO_RESULT) {
          console.log(`⚠️ "${query}" 검색 결과 없음`);
          resolve([]);
        } else {
          console.error(`❌ "${query}" 검색 실패:`, status);
          resolve([]);
        }
      }, options);
    } catch (error) {
      console.error('❌ 카카오 장소 검색 실패:', error);
      resolve([]);
    }
  });
}

/**
 * 카테고리별로 장소 검색
 * @param {string} category - 카테고리 코드 (CE7: 카페, FD6: 음식점, CS2: 편의점 등)
 * @param {number} x - 경도
 * @param {number} y - 위도
 * @param {number} radius - 반경 (미터)
 * @returns {Promise<Array>} 장소 목록
 */
export async function searchPlacesByCategory(category, x, y, radius = 5000) {
  return new Promise((resolve, reject) => {
    if (!window.kakao || !window.kakao.maps || !window.kakao.maps.services) {
      console.error('❌ Kakao Maps SDK가 로드되지 않았습니다');
      resolve([]);
      return;
    }

    try {
      const ps = new window.kakao.maps.services.Places();
      const center = new window.kakao.maps.LatLng(y, x);

      const options = {
        location: center,
        radius: radius,
        size: 15
      };

      ps.categorySearch(category, (data, status) => {
        if (status === window.kakao.maps.services.Status.OK) {
          console.log(`✅ 카테고리 "${category}" 검색 결과: ${data.length}개`);
          resolve(data);
        } else {
          console.warn(`⚠️ 카테고리 "${category}" 검색 실패:`, status);
          resolve([]);
        }
      }, options);
    } catch (error) {
      console.error('❌ 카카오 카테고리 검색 실패:', error);
      resolve([]);
    }
  });
}

/**
 * 여러 키워드로 주변 가게 검색 (순차적으로 검색하여 API 제한 회피)
 * @param {Array<string>} keywords - 검색 키워드 목록
 * @param {number} x - 경도
 * @param {number} y - 위도
 * @param {number} radius - 반경
 * @returns {Promise<Array>} 통합된 장소 목록
 */
export async function searchMultipleKeywords(keywords, x, y, radius = 5000) {
  try {
    const allPlaces = [];
    
    // 순차적으로 검색 (동시 요청으로 인한 제한 회피)
    for (const keyword of keywords) {
      const places = await searchPlacesByKeyword(keyword, x, y, radius);
      allPlaces.push(...places);
      // 약간의 딜레이 추가 (API 제한 회피)
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    // 중복 제거 (id 기준)
    const uniquePlaces = Array.from(
      new Map(allPlaces.map(place => [place.id, place])).values()
    );
    
    console.log(`✅ 총 ${uniquePlaces.length}개 고유 장소 발견`);
    return uniquePlaces;
  } catch (error) {
    console.error('❌ 다중 키워드 검색 실패:', error);
    return [];
  }
}

/**
 * 카카오 API 장소 데이터를 앱 형식으로 변환
 * @param {Object} kakaoPlace - 카카오 API 장소 객체
 * @returns {Object} 앱에서 사용하는 형식의 가게 객체
 */
export function convertKakaoPlaceToShop(kakaoPlace, index) {
  // 카테고리 매핑
  const categoryMap = {
    'CE7': '카페',
    'FD6': '음식점',
    'CS2': '편의점',
    'CT1': '문화시설',
    'AG2': '중개업소',
    'PK6': '주차장',
    'OL7': '주유소',
    'SW8': '지하철역',
    'BK9': '은행',
    'AT4': '관광명소',
    'AD5': '숙박',
    'HP8': '병원',
    'PM9': '약국'
  };

  // 카테고리명에서 업종 추출
  const categoryName = kakaoPlace.category_name || '';
  let category = '기타';
  
  if (categoryName.includes('카페') || categoryName.includes('커피')) {
    category = '카페';
  } else if (categoryName.includes('음식점') || categoryName.includes('한식') || 
             categoryName.includes('중식') || categoryName.includes('일식') || 
             categoryName.includes('양식') || categoryName.includes('패스트푸드') ||
             categoryName.includes('치킨') || categoryName.includes('피자')) {
    category = '음식점';
  } else if (categoryName.includes('편의점')) {
    category = '편의점';
  } else if (categoryName.includes('제과') || categoryName.includes('베이커리') || 
             categoryName.includes('빵') || categoryName.includes('제빵')) {
    category = '베이커리';
  }

  // 평점은 랜덤 생성 (3.5 ~ 4.5)
  const ratings = [3.5, 4.0, 4.5];
  const rating = ratings[Math.floor(Math.random() * ratings.length)];

  return {
    id: parseInt(kakaoPlace.id) || index,
    name: kakaoPlace.place_name,
    category: category,
    address: kakaoPlace.road_address_name || kakaoPlace.address_name,
    rating: rating,
    latitude: parseFloat(kakaoPlace.y),
    longitude: parseFloat(kakaoPlace.x),
    phone: kakaoPlace.phone || '',
    kakaoPlaceUrl: kakaoPlace.place_url || ''
  };
}

/**
 * 사용자 위치 주변의 알바 가능한 가게들 검색
 * @param {number} latitude - 사용자 위도
 * @param {number} longitude - 사용자 경도
 * @param {number} radius - 검색 반경 (미터)
 * @returns {Promise<Array>} 가게 목록
 */
export async function getNearbyJobPlaces(latitude, longitude, radius = 5000) {
  const keywords = [
    '스타벅스', '투썸플레이스', '이디야', '빽다방', '메가커피',
    '맥도날드', '버거킹', 'KFC',
    'BBQ', '교촌치킨',
    '파리바게뜨', '뚜레쥬르',
    'GS25', 'CU',
    '카페', '음식점', '베이커리'
  ];

  try {
    const places = await searchMultipleKeywords(keywords, longitude, latitude, radius);
    // 1. 진짜 카카오 가게 데이터만 변환해서 담습니다.
    const shops = places.map((place, index) => convertKakaoPlaceToShop(place, index + 1));
    
    console.log(`✅ 카카오 API로 ${shops.length}개 실제 가게 로드 완료`);
    
    // 2. ⚠️ 가짜 데이터를 섞던 shopStatusService 로직을 과감하게 지우거나 주석 처리합니다!
    /*
    const { enrichShopsWithStatus } = await import('./shopStatusService.js');
    const enrichedShops = enrichShopsWithStatus(shops);
    return enrichedShops;
    */

    // 3. 순수한 진짜 가게 정보만 그대로 화면(지도)에 넘겨줍니다.
    return shops; 

  } catch (error) {
    console.error('주변 가게 검색 실패:', error);
    return [];
  }
}