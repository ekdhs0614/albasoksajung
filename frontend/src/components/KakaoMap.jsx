import React, { useEffect, useRef, useState } from 'react';
import { getNearbyJobPlaces } from '../services/kakaoPlaceService';
import './KakaoMap.css';

function KakaoMap({ onPlaceSelect }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const infoWindowRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyShops, setNearbyShops] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // 사용자 위치 가져오기 및 카카오 API로 주변 가게 검색
  useEffect(() => {
    console.log('🗺️ KakaoMap useEffect 시작');
    
    const loadShops = async (lat, lng) => {
      // Kakao SDK 로드 대기
      if (!window.kakao || !window.kakao.maps || !window.kakao.maps.services) {
        console.log('⏳ Kakao SDK 로드 대기 중...');
        
        // 최대 5초 대기
        for (let i = 0; i < 50; i++) {
          await new Promise(resolve => setTimeout(resolve, 100));
          if (window.kakao && window.kakao.maps && window.kakao.maps.services) {
            console.log('✅ Kakao SDK 로드 완료!');
            break;
          }
        }
        
        if (!window.kakao || !window.kakao.maps || !window.kakao.maps.services) {
          console.error('❌ Kakao SDK 로드 실패 (타임아웃)');
          return;
        }
      }

      console.log('📍 KakaoMap: 가게 검색 시작:', lat, lng);
      try {
        const shops = await getNearbyJobPlaces(lat, lng, 5000);
        console.log('✅ KakaoMap: 검색된 가게:', shops.length, '개');
        
        setNearbyShops(shops);
      } catch (error) {
        console.error('❌ KakaoMap: 가게 검색 실패:', error);
      }
    };

    if (navigator.geolocation) {
      console.log('🌍 위치 권한 요청 중...');
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          console.log('✅ 사용자 위치 획득:', latitude, longitude);
          await loadShops(latitude, longitude);
        },
        async (error) => {
          console.warn('⚠️ 위치 권한 거부, 기본 위치(서울 시청) 사용:', error.message);
          const defaultLat = 37.5665;
          const defaultLng = 126.9780;
          setUserLocation({ lat: defaultLat, lng: defaultLng });
          await loadShops(defaultLat, defaultLng);
        }
      );
    } else {
      console.warn('⚠️ Geolocation 미지원, 기본 위치(서울 시청) 사용');
      const defaultLat = 37.5665;
      const defaultLng = 126.9780;
      setUserLocation({ lat: defaultLat, lng: defaultLng });
      loadShops(defaultLat, defaultLng);
    }
  }, []);



  // 지도 초기화 (사용자 위치가 확보되면)
  useEffect(() => {
    if (!userLocation) return;
    if (mapInstanceRef.current) {
      console.log('✅ 지도가 이미 생성됨, 마커만 업데이트');
      if (nearbyShops.length > 0) {
        addNearbyShopMarkers(mapInstanceRef.current, nearbyShops);
      }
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

      // 사용자 위치 중심 좌표
      const centerPosition = new window.kakao.maps.LatLng(userLocation.lat, userLocation.lng);

      // 지도 옵션
      const mapOptions = {
        center: centerPosition,
        level: 5,
        draggable: true,
        scrollwheel: true,
      };

      // 지도 생성
      const map = new window.kakao.maps.Map(mapRef.current, mapOptions);
      mapInstanceRef.current = map;
      console.log('✅ 카카오 지도 생성 완료');

      setMapLoaded(true);

    } catch (error) {
      console.error('❌ 지도 초기화 중 오류:', error);
      setMapLoaded(true);
    }
  }, [userLocation]);

  // 가게 데이터가 로드되면 마커 추가
  useEffect(() => {
    if (nearbyShops.length > 0 && mapInstanceRef.current) {
      console.log(`🎯 ${nearbyShops.length}개 가게 마커 추가`);
      addNearbyShopMarkers(mapInstanceRef.current, nearbyShops);
      
      // 지도 중심 변경 이벤트 리스너
      window.kakao.maps.event.addListener(mapInstanceRef.current, 'center_changed', () => {
        const center = mapInstanceRef.current.getCenter();
        const newLat = center.getLat();
        const newLng = center.getLng();
        
        // 지도 중심 기준으로 가까운 30개만 표시
        const sortedShops = [...nearbyShops].sort((a, b) => {
          const distA = Math.sqrt(Math.pow(a.latitude - newLat, 2) + Math.pow(a.longitude - newLng, 2));
          const distB = Math.sqrt(Math.pow(b.latitude - newLat, 2) + Math.pow(b.longitude - newLng, 2));
          return distA - distB;
        });
        
        const visibleShops = sortedShops.slice(0, 30);
        addNearbyShopMarkers(mapInstanceRef.current, visibleShops);
      });
    }
  }, [nearbyShops]);

  // 주변 가게 마커 추가 (우선순위: 구인중 > 후기 > 평점우수)
  const addNearbyShopMarkers = (map, shops) => {
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    console.log(`✅ 카카오 API에서 가져온 ${shops.length}개 가게 마커 표시`);

    shops.forEach((shop) => {
      // 구인공고 있는 매장만 마커 표시
      if (!shop.hasJobPosting) return;

      // HTML 마커 콘텐츠 (구인중 매장만)
      const markerId = `marker-${shop.id}`;
      const markerContent = `<div id="${markerId}" style="width:24px;height:24px;background:linear-gradient(135deg,#ffb3b3 0%,#ff9999 100%);border:2px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(255,153,153,0.3);font-size:13px;cursor:pointer;opacity:0.9">🔥</div>`;

      const customMarker = new window.kakao.maps.CustomOverlay({
        position: new window.kakao.maps.LatLng(shop.latitude, shop.longitude),
        content: markerContent,
        yAnchor: 0.5,
        zIndex: 3
      });

      customMarker.setMap(map);

      // 클릭 이벤트 - DOM 로드 후 추가
      setTimeout(() => {
        const markerElement = document.getElementById(markerId);
        if (markerElement) {
          markerElement.addEventListener('click', () => {
            console.log('📍 마커 클릭:', shop.name);
            showShopInfo(map, customMarker, shop);
          });
        }
      }, 100);

      markersRef.current.push(customMarker);
    });
  };

  // 현재 지도 중심 기준 검색 함수
  const handleSearchCurrentLocation = async () => {
    if (!mapInstanceRef.current) return;
    
    setIsSearching(true);
    try {
      const center = mapInstanceRef.current.getCenter();
      const lat = center.getLat();
      const lng = center.getLng();
      
      console.log('🔍 현 위치에서 검색:', lat, lng);
      const shops = await getNearbyJobPlaces(lat, lng, 5000);
      console.log('✅ 검색된 가게:', shops.length, '개');
      
      setNearbyShops(shops);
    } catch (error) {
      console.error('❌ 검색 실패:', error);
      alert('검색에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSearching(false);
    }
  };

  const showShopInfo = (map, marker, shop) => {
    // 기존 인포윈도우 제거
    if (infoWindowRef.current) {
      infoWindowRef.current.setMap(null);
      infoWindowRef.current = null;
    }

    // 뱃지 HTML 생성
    let badgesHtml = '<div style="display: flex; gap: 4px; margin: 6px 0; flex-wrap: wrap;">';
    
    if (shop.hasJobPosting) {
      badgesHtml += `<span style="background: #ffb3b3; color: #333; padding: 2px 6px; border-radius: 8px; font-size: 10px; font-weight: bold;">🔥 구인중</span>`;
    }
    
    if (shop.hasReviews && shop.reviewCount > 0) {
      badgesHtml += `<span style="background: #a8d5a8; color: #333; padding: 2px 6px; border-radius: 8px; font-size: 10px; font-weight: bold;">💬 후기 ${shop.reviewCount}개</span>`;
    }
    
    if (shop.rating >= 4.5) {
      badgesHtml += `<span style="background: #ffe680; color: #333; padding: 2px 6px; border-radius: 8px; font-size: 10px; font-weight: bold;">⭐ 평점우수</span>`;
    }
    
    badgesHtml += '</div>';

    // 구인정보 HTML
    let jobInfoHtml = '';
    if (shop.hasJobPosting && shop.jobPosting) {
      jobInfoHtml = `
        <div style="background: #f9f9f9; padding: 6px 8px; border-radius: 6px; margin: 6px 0; border-left: 3px solid #ffb3b3;">
          <p style="margin: 2px 0; color: #555; font-size: 11px;">💰 ${shop.jobPosting.hourlyWage.toLocaleString()}원</p>
          <p style="margin: 2px 0; color: #555; font-size: 11px;">⏰ ${shop.jobPosting.workTime}</p>
          <p style="margin: 2px 0; color: #555; font-size: 11px;">📅 ${shop.jobPosting.workDays.join(', ')}</p>
        </div>
      `;
    }

    const content = `
      <div style="
        position: relative;
        padding: 12px;
        min-width: 240px;
        max-width: 280px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        background: white;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        border: 1px solid #e0e0e0;
      ">
        <button onclick="this.closest('.customoverlay').parentElement.remove()" style="
          position: absolute;
          top: 8px;
          right: 8px;
          background: none;
          border: none;
          font-size: 18px;
          color: #999;
          cursor: pointer;
          padding: 0;
          width: 20px;
          height: 20px;
          line-height: 20px;
        ">×</button>
        <h3 onclick="location.href='/shop/${encodeURIComponent(shop.name)}'" style="margin: 0 20px 4px 0; font-size: 14px; color: #333; font-weight: 700; line-height: 1.3; cursor: pointer; text-decoration: underline;">${shop.name}</h3>
        ${badgesHtml}
        <p style="margin: 4px 0; color: #666; font-size: 11px; line-height: 1.4;">
          📍 ${shop.address.length > 35 ? shop.address.substring(0, 35) + '...' : shop.address}
        </p>
        <p style="margin: 4px 0; color: #666; font-size: 11px;">
          🏪 ${shop.category} | ⭐ ${shop.rating}/5
        </p>
        ${jobInfoHtml}
        <div style="margin-top: 8px; display: flex; gap: 4px;">
          ${shop.hasJobPosting ? `
            <button onclick="location.href='/job/apply/select/${encodeURIComponent(shop.name)}'" 
              style="flex: 1; padding: 6px; background: #ffb3b3; color: #333; border: none; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 600;">
              지원하기
            </button>
          ` : ''}
          ${shop.hasReviews ? `
            <button onclick="location.href='/reviews?shopName=${encodeURIComponent(shop.name)}'" 
              style="flex: 1; padding: 6px; background: #a8d5a8; color: #333; border: none; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 600;">
              후기보기
            </button>
          ` : `
            <button onclick="location.href='/shop/${encodeURIComponent(shop.name)}'" 
              style="flex: 1; padding: 6px; background: #e0e0e0; color: #333; border: none; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 600;">
              가게정보
            </button>
          `}
        </div>
      </div>
    `;

    const customOverlay = new window.kakao.maps.CustomOverlay({
      position: marker.getPosition(),
      content: content,
      yAnchor: 0.5,
      xAnchor: 0.5,
      zIndex: 1000
    });

    customOverlay.setMap(map);
    infoWindowRef.current = customOverlay;
    
    // 팝업이 지도 안에 보이도록 지도 중심 조정
    setTimeout(() => {
      map.panTo(marker.getPosition());
    }, 100);
  };

  return (
    <div className="kakao-map-wrapper">
      <div ref={mapRef} id="map" className="kakao-map"></div>
      
      {/* 현 위치 검색 버튼 */}
      <button 
        className="search-current-location-btn"
        onClick={handleSearchCurrentLocation}
        disabled={isSearching || !mapLoaded}
      >
        {isSearching ? '검색 중...' : '📍 현 위치에서 검색'}
      </button>
      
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
