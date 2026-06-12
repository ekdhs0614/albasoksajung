import React, { useEffect, useRef, useState } from 'react';
import './NaverMap.css';

function NaverMap({ onPlaceSelect }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const initAttemptRef = useRef(0);

  useEffect(() => {
    // 이미 지도가 생성되었으면 실행하지 않음
    if (mapInstanceRef.current) {
      console.log('✅ 지도가 이미 생성됨');
      setMapLoaded(true);
      return;
    }

    const initializeMap = () => {
      // window.naver 확인
      if (!window.naver || !window.naver.maps) {
        initAttemptRef.current++;
        if (initAttemptRef.current < 50) {
          console.log(`⏳ window.naver 준비 중... (${initAttemptRef.current}/50)`);
          setTimeout(initializeMap, 100);
        } else {
          console.error('❌ window.naver 로드 실패');
        }
        return;
      }

      // mapRef 확인
      if (!mapRef.current) {
        console.error('❌ mapRef.current가 null입니다');
        return;
      }

      try {
        console.log('🗺️ 지도 초기화 시작');

        // 서울 중심 좌표
        const seoulCenter = new window.naver.maps.LatLng(37.5665, 126.9780);

        // 지도 생성
        const map = new window.naver.maps.Map(mapRef.current, {
          center: seoulCenter,
          zoom: 13,
          mapTypeControl: true,
          zoomControl: true,
          scaleControl: true,
        });

        mapInstanceRef.current = map;
        console.log('✅ 지도 생성 완료');

        // 마커 추가
        addMarkers(map);

        setMapLoaded(true);

      } catch (error) {
        console.error('❌ 지도 초기화 중 오류:', error);
      }
    };

    initializeMap();

    // cleanup 함수 (언마운트 시에만 실행)
    return () => {
      console.log('🧹 NaverMap 언마운트');
      // 지도 인스턴스는 유지 (사라지지 않도록)
    };
  }, []); // 빈 배열: 마운트 시 1번만 실행

  const addMarkers = (map) => {
    // 기존 마커 제거
    markersRef.current.forEach(marker => {
      marker.setMap(null);
    });
    markersRef.current = [];

    // 샘플 마커 데이터
    const markerData = [
      { lat: 37.5665, lng: 126.9780, title: '서울시청', address: '서울특별시 중구 세종대로 110' },
      { lat: 37.4979, lng: 127.0276, title: '강남역', address: '서울특별시 강남구 강남대로 396' },
      { lat: 37.5567, lng: 126.9236, title: '홍대입구역', address: '서울특별시 마포구 양화로 160' },
      { lat: 37.5591, lng: 126.9368, title: '신촌역', address: '서울특별시 서대문구 신촌로 83' },
      { lat: 37.5614, lng: 127.0374, title: '왕십리역', address: '서울특별시 성동구 왕십리로 222' },
    ];

    markerData.forEach((place) => {
      const marker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(place.lat, place.lng),
        map: map,
        title: place.title,
      });

      // 마커 클릭 이벤트
      window.naver.maps.Event.addListener(marker, 'click', () => {
        console.log('📍 마커 클릭:', place.title);
        if (onPlaceSelect) {
          onPlaceSelect({
            name: place.title,
            address: place.address,
            lat: place.lat,
            lng: place.lng,
          });
        }
      });

      markersRef.current.push(marker);
    });

    console.log(`✅ ${markersRef.current.length}개 마커 추가됨`);
  };

  return (
    <div className="naver-map-wrapper">
      <div ref={mapRef} id="map" className="naver-map"></div>
      {!mapLoaded && (
        <div className="map-loading">
          <div className="spinner"></div>
          <p>지도 로드 중...</p>
        </div>
      )}
    </div>
  );
}

export default NaverMap;