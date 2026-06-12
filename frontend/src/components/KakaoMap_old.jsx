import React, { useEffect, useRef, useState } from 'react';
import './KakaoMap.css';
function KakaoMap({ onPlaceSelect }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  useEffect(() => {
    if (mapInstanceRef.current) {
      console.log('✅ 지도가 이미 생성됨');
      setMapLoaded(true);
      return;
    }
    if (!mapRef.current) {
      console.error('❌ mapRef.current가 null입니다');
      return;
    }
    if (!window.kakao || !window.kakao.maps) {
      console.error('❌ 카카오 지도 API가 로드되지 않았습니다');
      setMapLoaded(true);
      return;
    }
    try {
      console.log('🗺️ 카카오 지도 초기화 시작');
      // 서울 중심 좌표
      const seoulCenter = new window.kakao.maps.LatLng(37.5665, 126.9780);
      // 지도 옵션
      const mapOptions = {
        center: seoulCenter,
        level: 5,
        draggable: true,
        scrollwheel: true,
      };
      // 지도 생성
      const map = new window.kakao.maps.Map(mapRef.current, mapOptions);
      const map = new window.kakao.maps.Map(mapRef.current, mapOptions);
mapInstanceRef.current = map;
console.log('✅ 카카오 지도 생성 완료');

// 💡 모바일 화면 크기 변화에 맞춰 지도를 강제로 다시 그려주는 코드 추가
setTimeout(() => {
  if (mapInstanceRef.current) {
    mapInstanceRef.current.relayout();
    mapInstanceRef.current.setCenter(centerPosition);
  }
}, 300);

setMapLoaded(true);
    } catch (error) {
      console.error('❌ 지도 초기화 중 오류:', error);
      setMapLoaded(true);
    }
    return () => {
      console.log('🧹 KakaoMap 언마운트');
    };
  }, []);
  const addMarkers = (map) => {
    markersRef.current.forEach(marker => {
      marker.setMap(null);
    });
    markersRef.current = [];
    const markerData = [
      { lat: 37.5665, lng: 126.9780, title: '서울시청', address: '서울특별시 중구 세종대로 110' },
      { lat: 37.4979, lng: 127.0276, title: '강남역', address: '서울특별시 강남구 강남대로 396' },
      { lat: 37.5567, lng: 126.9236, title: '홍대입구역', address: '서울특별시 마포구 양화로 160' },
      { lat: 37.5591, lng: 126.9368, title: '신촌역', address: '서울특별시 서대문구 신촌로 83' },
      { lat: 37.5614, lng: 127.0374, title: '왕십리역', address: '서울특별시 성동구 왕십리로 222' },
    ];
    markerData.forEach((place) => {
      const marker = new window.kakao.maps.Marker({
        position: new window.kakao.maps.LatLng(place.lat, place.lng),
        map: map,
        title: place.title,
      });
      window.kakao.maps.event.addListener(marker, 'click', () => {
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
    <div className="kakao-map-wrapper">
      <div ref={mapRef} id="map" className="kakao-map"></div>
      {!mapLoaded && (
        <div className="map-loading">
          <div className="spinner"></div>
          <p>지도 로드 중...</p>
        </div>
      )}
    </div>
  );
}
export default KakaoMap;
