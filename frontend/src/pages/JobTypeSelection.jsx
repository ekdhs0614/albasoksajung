import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/JobTypeSelection.css';

export default function JobTypeSelection() {
  const { shopName } = useParams();
  const navigate = useNavigate();
  const decodedShopName = decodeURIComponent(shopName);

  const jobTypes = [
    {
      id: 'serving',
      title: '홀서빙/주방보조',
      description: '고객 서빙과 주방 보조를 담당합니다',
      icon: '🍽️'
    },
    {
      id: 'weekend',
      title: '주말 알바',
      description: '주말에만 일하는 알바입니다',
      icon: '📅'
    },
    {
      id: 'opening-closing',
      title: '오픈/마감 스텝',
      description: '오픈이나 마감을 담당합니다',
      icon: '🔑'
    }
  ];

  const handleSelectJobType = (jobTypeId) => {
    navigate(`/job/apply/${encodeURIComponent(decodedShopName)}/${jobTypeId}`);
  };

  return (
    <div className="job-type-selection-container">
      <div className="selection-wrapper">
        <div className="selection-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            ← 돌아가기
          </button>
          <h1>📋 지원 종류 선택</h1>
          <p className="shop-name">{decodedShopName}</p>
        </div>

        <div className="job-types-grid">
          {jobTypes.map((jobType) => (
            <div
              key={jobType.id}
              className="job-type-card"
              onClick={() => handleSelectJobType(jobType.id)}
            >
              <div className="icon">{jobType.icon}</div>
              <h2>{jobType.title}</h2>
              <p>{jobType.description}</p>
              <button className="select-btn">선택하기</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
