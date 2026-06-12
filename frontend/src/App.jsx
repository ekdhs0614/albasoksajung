import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
// import RestartButton from './components/RestartButton';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import JobList from './pages/JobList';
import WorkReviews from './pages/WorkReviews';
import WorkReviewDetail from './pages/WorkReviewDetail';
import ShopDetail from './pages/ShopDetail';
import ReviewForm from './pages/ReviewForm';
import Community from './pages/Community';
import CommunityDetail from './pages/CommunityDetail';
import CommunityWrite from './pages/CommunityWrite';
import OwnerCommunity from './pages/OwnerCommunity';
import Settings from './pages/Settings';
import MyPageWorker from './pages/MyPageWorker';
import MyPageOwner from './pages/MyPageOwner';
import MyPageInfo from './pages/MyPageInfo';
import MyPageReviews from './pages/MyPageReviews';
import MyPageBookmarks from './pages/MyPageBookmarks';
import MyPageApplications from './pages/MyPageApplications';
import MyPageCertifications from './pages/MyPageCertifications';
import Verify from './pages/Verify';
import SupportPage from './pages/SupportPage';
import MapPage from './pages/MapPage';
import NotificationPage from './pages/NotificationPage';
import ApplicationComplete from './pages/ApplicationComplete';
import AdminApproval from './pages/AdminApproval';
import JobApplication from './pages/JobApplication';
import JobTypeSelection from './pages/JobTypeSelection';
import AdminPage from './pages/AdminPage';
import './App.css';

function App() {
  const [dataInitialized, setDataInitialized] = useState(false);

  // 저장된 테마 적용 및 다크모드 스타일 강제 적용
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // 다크모드일 때 인라인 스타일 강제 변경
    const applyDarkModeStyles = () => {
      if (savedTheme === 'dark') {
        const style = document.createElement('style');
        style.id = 'dark-mode-override';
        style.textContent = `
          [data-theme="dark"] * {
            color: #f5efe6 !important;
          }
          [data-theme="dark"] div, 
          [data-theme="dark"] span, 
          [data-theme="dark"] p, 
          [data-theme="dark"] h1, 
          [data-theme="dark"] h2, 
          [data-theme="dark"] h3, 
          [data-theme="dark"] h4, 
          [data-theme="dark"] h5, 
          [data-theme="dark"] label,
          [data-theme="dark"] a,
          [data-theme="dark"] li {
            color: #f5efe6 !important;
          }
        `;
        const existing = document.getElementById('dark-mode-override');
        if (existing) existing.remove();
        document.head.appendChild(style);
      }
    };
    
    applyDarkModeStyles();
  }, []);

  // 앱 시작 시 전역 데이터 초기화 (한 번만 실행)
  useEffect(() => {
    // 이미 초기화되었는지 확인
    if (dataInitialized) {
      console.log('✅ 전역 데이터 이미 초기화됨, 스킵');
      return;
    }

    const initializeData = async () => {
      console.log('🚀 App 전역 데이터 초기화 시작...');

      // Kakao SDK 로드 대기
      let attempts = 0;
      while ((!window.kakao || !window.kakao.maps || !window.kakao.maps.services) && attempts < 50) {
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }

      if (!window.kakao || !window.kakao.maps || !window.kakao.maps.services) {
        console.error('❌ Kakao SDK 로드 실패');
        return;
      }

      console.log('✅ Kakao SDK 로드 완료');

      // 카카오 API로 매장 검색
      const { getNearbyJobPlaces } = await import('./services/kakaoPlaceService');
      const { initializeGlobalData } = await import('./data/globalKakaoData');
      const { generateReviewsFromKakaoShops } = await import('./services/reviewDataService');

      const defaultLat = 37.5665;
      const defaultLng = 126.9780;

      try {
        const shops = await getNearbyJobPlaces(defaultLat, defaultLng, 5000);
        console.log('✅ 매장 검색 완료:', shops.length, '개');

        // ❌ 가짜 후기 생성 제거 - 실제 사용자 데이터만 사용
        const reviews = [];
        console.log('⚠️ 가짜 후기 생성 비활성화 - 실제 DB에서만 로드');

        // ❌ 가짜 구인공고 제거 - 실제 백엔드 데이터만 사용
        const jobPostings = [];
        console.log('⚠️ 가짜 구인공고 생성 비활성화 - 실제 DB에서만 로드');

        // 전역 데이터 저장 (실제 데이터만)
        initializeGlobalData(shops, reviews, jobPostings);
        
        console.log('📊 전역 데이터 초기화 완료!');
        console.log('  - 매장:', shops.length, '개');
        console.log('  - 후기:', reviews.length, '개');
        console.log('  - 구인공고:', jobPostings.length, '개');

        setDataInitialized(true);
      } catch (error) {
        console.error('❌ 전역 데이터 초기화 실패:', error);
      }
    };

    initializeData();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/jobs" element={<JobList />} />
          <Route path="/job/apply/select/:shopName" element={<JobTypeSelection />} />
          <Route path="/job/apply/:shopName/:jobType" element={<JobApplication />} />
          <Route path="/job/apply/:jobId" element={<JobApplication />} />
          <Route path="/reviews" element={<WorkReviews />} />
          <Route path="/reviews/:id" element={<WorkReviewDetail />} />
          <Route path="/shop/:shopName" element={<ShopDetail />} />
          <Route path="/review/new" element={<ReviewForm />} />
          <Route path="/community" element={<Community />} />
          <Route path="/community/write" element={<CommunityWrite />} />
          <Route path="/community/:id" element={<CommunityDetail />} />
          <Route path="/owner-community" element={<OwnerCommunity />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/mypage/worker" element={<MyPageWorker />} />
          <Route path="/mypage/owner" element={<MyPageOwner />} />
          <Route path="/mypage/info" element={<MyPageInfo />} />
          <Route path="/mypage/reviews" element={<MyPageReviews />} />
          <Route path="/mypage/bookmarks" element={<MyPageBookmarks />} />
          <Route path="/mypage/applications" element={<MyPageApplications />} />
          <Route path="/mypage/certifications" element={<MyPageCertifications />} />
          <Route path="/notifications" element={<NotificationPage />} />
          <Route path="/application/complete" element={<ApplicationComplete />} />
          <Route path="/admin/approval" element={<AdminApproval />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/support" element={<SupportPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;