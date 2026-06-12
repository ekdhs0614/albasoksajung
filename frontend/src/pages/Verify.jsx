import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { shopsData } from '../data/shopsData';
import piexif from 'piexifjs';
import '../styles/Verify.css';

function Verify() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1); // 1: 가게선택, 2: 사진업로드, 3: 완료
  const [selectedShop, setSelectedShop] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [photoDescriptions, setPhotoDescriptions] = useState(['', '', '']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 새로운 인증 자료 상태
  const [paySlip, setPaySlip] = useState(null); // 급여내역 (필수)
  const [paySlipDate, setPaySlipDate] = useState(''); // 급여내역 날짜
  const [contract, setContract] = useState(null); // 근로계약서 (선택)
  const [locationProofs, setLocationProofs] = useState([]); // 위치 인증 사진 (선택, 최대 3개)
  const [verificationType, setVerificationType] = useState('contract'); // 'contract' or 'location'
  const [isReVerification, setIsReVerification] = useState(false); // 재인증 여부
  const [expiredShopInfo, setExpiredShopInfo] = useState(null); // 만료된 매장 정보

  const filteredShops = shopsData.filter(shop =>
    shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    shop.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const extractGPSFromPhoto = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = event.target.result;
          const exifData = piexif.load(data);
          
          if (exifData.GPS && exifData.GPS[2] && exifData.GPS[4]) {
            const gpsLat = exifData.GPS[2]; // 위도
            const gpsLon = exifData.GPS[4]; // 경도
            
            // DMS를 십진수로 변환
            let latitude = (gpsLat[0][0] / gpsLat[0][1]) + 
                           ((gpsLat[1][0] / gpsLat[1][1]) / 60) + 
                           ((gpsLat[2][0] / gpsLat[2][1]) / 3600);
            
            let longitude = (gpsLon[0][0] / gpsLon[0][1]) + 
                            ((gpsLon[1][0] / gpsLon[1][1]) / 60) + 
                            ((gpsLon[2][0] / gpsLon[2][1]) / 3600);
            
            // GPS 남동쪽 확인
            if (exifData.GPS[1] === 'S') {
              latitude = -latitude;
            }
            if (exifData.GPS[3] === 'W') {
              longitude = -longitude;
            }
            
            resolve({ latitude, longitude });
          } else {
            resolve(null);
          }
        } catch (error) {
          console.error('GPS 데이터 추출 실패:', error);
          resolve(null);
        }
      };
      reader.readAsArrayBuffer(file);
    });
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files);
    
    for (let i = 0; i < files.length && uploadedPhotos.length < 3; i++) {
      const file = files[i];
      
      // GPS 데이터 추출
      const gpsData = await extractGPSFromPhoto(file);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedPhotos(prev => [...prev, {
          id: Date.now() + i,
          src: event.target.result,
          file: file,
          gps: gpsData
        }]);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = (id) => {
    setUploadedPhotos(prev => prev.filter(photo => photo.id !== id));
  };

  const handleSubmitVerification = async () => {
    // 필수: 급여내역
    if (!paySlip) {
      alert('급여내역은 필수입니다!');
      return;
    }

    // 급여내역 날짜 체크 (필수)
    if (!paySlipDate) {
      alert('급여내역 날짜를 입력해주세요!');
      return;
    }

    // 재인증인 경우 날짜 유효성 체크 (만료일 기준 1개월 이내)
    if (isReVerification && expiredShopInfo) {
      const payDate = new Date(paySlipDate);
      const expiryDate = new Date(expiredShopInfo.expiresAt);
      const oneMonthBeforeExpiry = new Date(expiryDate);
      oneMonthBeforeExpiry.setMonth(oneMonthBeforeExpiry.getMonth() - 1);

      if (payDate < oneMonthBeforeExpiry) {
        alert(`재인증은 만료일(${expiryDate.toLocaleDateString('ko-KR')}) 기준 1개월 이내 급여내역만 인정됩니다.\n제출하신 급여내역: ${payDate.toLocaleDateString('ko-KR')}`);
        return;
      }
    }

    // 선택: 근로계약서만 체크 (위치 인증은 마이페이지에서)
    if (verificationType === 'contract' && !contract) {
      alert('근로계약서를 업로드해주세요!');
      return;
    }

    setIsSubmitting(true);
    try {
      // 유저-매장 인증 테이블에 저장 (승인됨으로 바로 저장)
      const userShopVerifications = JSON.parse(localStorage.getItem(`userShopVerifications_${user?._id}`) || '[]');
      
      // 중복 확인
      const alreadyVerified = userShopVerifications.find(v => v.shopId === selectedShop.id);
      if (alreadyVerified) {
        alert('이미 이 매장에 대해 인증을 완료했습니다.');
        setIsSubmitting(false);
        return;
      }

      // 새 인증 정보 추가
      userShopVerifications.push({
        shopId: selectedShop.id,
        shopName: selectedShop.name,
        shopAddress: selectedShop.address,
        verifiedAt: new Date().toISOString(),
        status: 'pending'
      });
      
      localStorage.setItem(`userShopVerifications_${user?._id}`, JSON.stringify(userShopVerifications));

      // 나의 인증 현황에 추가 (마이페이지용)
      const myVerifications = JSON.parse(localStorage.getItem(`myVerificationStatus_${user?._id}`) || '[]');
      myVerifications.push({
        shopId: selectedShop.id,
        shopName: selectedShop.name,
        shopAddress: selectedShop.address,
        shopLatitude: selectedShop.latitude,
        shopLongitude: selectedShop.longitude,
        verificationType: verificationType,
        locationVerifyCount: 0,
        locationVerifyHistory: [],
        lastLocationVerifyTime: null,
        paySlipUploaded: true,
        contractUploaded: verificationType === 'contract' ? true : false,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem(`myVerificationStatus_${user?._id}`, JSON.stringify(myVerifications));

      setStep(3);
    } catch (error) {
      console.error('인증 제출 실패:', error);
      alert('인증 제출 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="verify-container">
      <div className="verify-wrapper">
        <div className="verify-header">
          <h1>🔐 알바 인증</h1>
          <p>내가 근무하는 곳을 인증하고 후기의 신뢰도를 높여보세요!</p>
        </div>

        {/* Step 1: 가게 선택 */}
        {step === 1 && (
          <section className="verify-step">
            <div className="step-title">
              <span className="step-number">1단계</span>
              <h2>근무하는 곳이 어디인가요?</h2>
            </div>

            <div className="shop-search">
              <input
                type="text"
                placeholder="가게 이름 또는 주소로 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="shop-list">
              {filteredShops.length > 0 ? (
                filteredShops.map(shop => (
                  <div
                    key={shop.id}
                    className={`shop-item ${selectedShop?.id === shop.id ? 'selected' : ''}`}
                    onClick={() => setSelectedShop(shop)}
                  >
                    <div className="shop-info">
                      <h3>{shop.name}</h3>
                      <p className="shop-address">{shop.address}</p>
                      <p className="shop-category">#{shop.category}</p>
                    </div>
                    <div className="shop-check">
                      {selectedShop?.id === shop.id && <span>✓</span>}
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-results">
                  <p>검색 결과가 없습니다.</p>
                </div>
              )}
            </div>

            <button
              className="btn-next"
              onClick={() => setStep(2)}
              disabled={!selectedShop}
            >
              다음 단계 →
            </button>
          </section>
        )}

        {/* Step 2: 인증 자료 업로드 */}
        {step === 2 && (
          <section className="verify-step">
            <div className="step-title">
              <span className="step-number">2단계</span>
              <h2>인증 자료 업로드</h2>
            </div>

            <div className="selected-shop">
              <h3>선택된 가게</h3>
              <div className="shop-card">
                <p className="shop-name">{selectedShop?.name}</p>
                <p className="shop-address">{selectedShop?.address}</p>
              </div>
              <button
                className="btn-change"
                onClick={() => setStep(1)}
              >
                가게 변경
              </button>
            </div>

            {/* 1. 급여내역 (필수) */}
            <div className="verification-section required">
              <div className="section-header">
                <h3>💰 급여내역</h3>
                <span className="badge-required">필수</span>
              </div>
              <p className="section-description">급여명세서, 통장 입금내역 등 급여 수령 증빙 자료를 업로드해주세요.</p>
              
              <label className="upload-area">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files[0]) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        setPaySlip({
                          id: Date.now(),
                          src: event.target.result,
                          file: e.target.files[0]
                        });
                      };
                      reader.readAsDataURL(e.target.files[0]);
                    }
                  }}
                  style={{ display: 'none' }}
                />
                <div className="upload-content">
                  {!paySlip ? (
                    <>
                      <p className="upload-icon">📄</p>
                      <p className="upload-text">클릭하여 급여내역 업로드</p>
                    </>
                  ) : (
                    <div className="uploaded-preview">
                      <img src={paySlip.src} alt="급여내역" />
                      <button
                        className="btn-remove-small"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setPaySlip(null);
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </label>

              {/* 급여내역 날짜 입력 */}
              {paySlip && (
                <div className="date-input-section">
                  <label htmlFor="paySlipDate" className="date-label">
                    📅 급여 지급일 (필수)
                  </label>
                  <input
                    type="date"
                    id="paySlipDate"
                    value={paySlipDate}
                    onChange={(e) => setPaySlipDate(e.target.value)}
                    className="date-input"
                    required
                  />
                  <p className="date-help-text">
                    급여를 받은 날짜를 선택해주세요 {isReVerification && '(재인증은 만료일 기준 3개월 이내 급여만 인정)'}
                  </p>
                </div>
              )}
            </div>

            {/* 2. 인증 유형 선택 */}
            <div className="verification-section">
              <div className="section-header">
                <h3>📋 추가 인증 선택</h3>
                <span className="badge-optional">선택 (둘 중 하나)</span>
              </div>
              <p className="section-description">근로계약서 또는 매장 위치 인증 중 하나를 선택해주세요.</p>
              
              <div className="type-selector">
                <button
                  className={`type-btn ${verificationType === 'contract' ? 'active' : ''}`}
                  onClick={() => setVerificationType('contract')}
                >
                  📝 근로계약서
                </button>
                <button
                  className={`type-btn ${verificationType === 'location' ? 'active' : ''}`}
                  onClick={() => setVerificationType('location')}
                >
                  📍 매장 위치 인증 (3회)
                </button>
              </div>
            </div>

            {/* 2-1. 근로계약서 업로드 */}
            {verificationType === 'contract' && (
              <div className="verification-section">
                <div className="section-header">
                  <h3>📝 근로계약서</h3>
                </div>
                <p className="section-description">근로계약서 사본을 업로드해주세요.</p>
                
                <label className="upload-area">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files[0]) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setContract({
                            id: Date.now(),
                            src: event.target.result,
                            file: e.target.files[0]
                          });
                        };
                        reader.readAsDataURL(e.target.files[0]);
                      }
                    }}
                    style={{ display: 'none' }}
                  />
                  <div className="upload-content">
                    {!contract ? (
                      <>
                        <p className="upload-icon">📄</p>
                        <p className="upload-text">클릭하여 근로계약서 업로드</p>
                      </>
                    ) : (
                      <div className="uploaded-preview">
                        <img src={contract.src} alt="근로계약서" />
                        <button
                          className="btn-remove-small"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setContract(null);
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>
                </label>
              </div>
            )}

            {/* 2-2. 매장 위치 인증 */}
            {verificationType === 'location' && (
              <div className="verification-section">
                <div className="section-header">
                  <h3>📍 매장 위치 인증</h3>
                </div>
                <p className="section-description">
                  제출 후 <strong>마이페이지</strong>에서 매장 근처에서 "위치 인증하기" 버튼을 3회 눌러주세요!
                </p>
                <div className="location-verify-notice">
                  <p className="notice-icon">ℹ️</p>
                  <div className="notice-content">
                    <p className="notice-title">위치 인증 방법</p>
                    <ol className="notice-steps">
                      <li>인증 제출 후 <strong>마이페이지</strong>로 이동</li>
                      <li>매장 근처(<strong>30m 이내</strong>)에서 <strong>"위치 인증하기"</strong> 버튼 클릭</li>
                      <li>총 <strong>3회 인증</strong> 완료 시 제출 완료!</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}

            <div className="step-buttons">
              <button
                className="btn-back"
                onClick={() => setStep(1)}
              >
                ← 이전 단계
              </button>
              <button
                className="btn-submit"
                onClick={handleSubmitVerification}
                disabled={!paySlip || (verificationType === 'contract' && !contract) || isSubmitting}
              >
                {isSubmitting ? '제출 중...' : '인증 제출'}
              </button>
            </div>
          </section>
        )}

        {/* Step 3: 완료 */}
        {step === 3 && (
          <section className="verify-step complete">
            <div className="complete-content">
              <div className="complete-icon">✓</div>
              <h2>인증 신청이 완료되었습니다!</h2>
              <p>관리자 승인을 기다리고 있습니다.</p>
              <p className="complete-info">
                승인된 후에는 후기 작성 시 인증 배지가 표시됩니다.<br/>
                보통 24시간 내에 처리됩니다.
              </p>

              <div className="verification-info">
                <h3>인증 정보</h3>
                <div className="info-item">
                  <span>가게:</span>
                  <strong>{selectedShop?.name}</strong>
                </div>
                <div className="info-item">
                  <span>주소:</span>
                  <strong>{selectedShop?.address}</strong>
                </div>
                <div className="info-item">
                  <span>업로드 사진:</span>
                  <strong>{uploadedPhotos.length}장</strong>
                </div>
                <div className="info-item">
                  <span>상태:</span>
                  <strong className="status-badge pending">승인 대기중</strong>
                </div>
              </div>

              <button
                className="btn-home"
                onClick={() => navigate('/')}
              >
                홈으로 돌아가기
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default Verify;
