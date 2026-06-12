import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { onVerificationUpdated, joinUserNotifications } from '../services/socketService';
import '../styles/VerificationApply.css';

export default function VerificationApply() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    shopName: '',
    employeeType: 'part-time',
    position: ''
  });

  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [applications, setApplications] = useState([]);
  const [showApplications, setShowApplications] = useState(false);

  // Socket 연결
  useEffect(() => {
    if (user?._id) {
      joinUserNotifications(user._id);

      onVerificationUpdated((data) => {
        console.log('인증 상태 업데이트:', data);
        // 애플리케이션 목록 새로고침
        fetchApplications();
      });
    }
  }, [user]);

  // 신청 목록 조회
  const fetchApplications = async () => {
    try {
      const response = await api.get('/verifications/my-applications');
      if (response.data.success) {
        setApplications(response.data.data);
      }
    } catch (error) {
      console.error('신청 목록 조회 실패:', error);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // 파일 검증
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSize) {
      setError('파일 크기는 10MB 이하여야 합니다');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('지원하는 파일 형식: JPG, PNG, GIF, PDF');
      return;
    }

    setFile(selectedFile);
    setError('');

    // 미리보기 (이미지만)
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFilePreview(e.target.result);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setFilePreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.shopName || !formData.employeeType || !file) {
      setError('모든 필드를 입력해주세요');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('shopName', formData.shopName);
      formDataToSend.append('employeeType', formData.employeeType);
      formDataToSend.append('position', formData.position);
      formDataToSend.append('verificationFile', file);

      const response = await api.post('/verifications/apply', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setSuccess('인증 신청이 완료되었습니다!');
        setFormData({
          shopName: '',
          employeeType: 'part-time',
          position: ''
        });
        setFile(null);
        setFilePreview(null);

        // 신청 목록 새로고침
        setTimeout(() => {
          fetchApplications();
        }, 500);
      }
    } catch (error) {
      setError(error.response?.data?.message || '인증 신청에 실패했습니다');
      console.error('에러:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return '대기 중';
      case 'approved':
        return '승인됨';
      case 'rejected':
        return '거부됨';
      default:
        return '알 수 없음';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ffa500';
      case 'approved':
        return '#2196F3';
      case 'rejected':
        return '#ff4444';
      default:
        return '#999';
    }
  };

  return (
    <div className="verification-apply-container">
      <div className="verification-wrapper">
        <h1>직원 인증 신청</h1>
        <p className="subtitle">가게에서 근무하고 있음을 인증해주세요</p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="verification-form">
          {/* 가게명 */}
          <div className="form-group">
            <label htmlFor="shopName">가게명 *</label>
            <input
              type="text"
              id="shopName"
              name="shopName"
              value={formData.shopName}
              onChange={handleInputChange}
              placeholder="근무 중인 가게명을 입력하세요"
              required
            />
          </div>

          {/* 직원 유형 */}
          <div className="form-group">
            <label htmlFor="employeeType">직원 유형 *</label>
            <select
              id="employeeType"
              name="employeeType"
              value={formData.employeeType}
              onChange={handleInputChange}
              required
            >
              <option value="part-time">알바 (파트타임)</option>
              <option value="full-time">정규직</option>
              <option value="intern">인턴</option>
            </select>
          </div>

          {/* 직책 */}
          <div className="form-group">
            <label htmlFor="position">직책 (선택사항)</label>
            <input
              type="text"
              id="position"
              name="position"
              value={formData.position}
              onChange={handleInputChange}
              placeholder="예: 홀서빙, 주방보조"
            />
          </div>

          {/* 파일 업로드 */}
          <div className="form-group">
            <label>인증 파일 (신분증, 근무 증명서 등) *</label>
            <div className="file-upload-area">
              <input
                type="file"
                id="verificationFile"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="file-input"
              />
              <label htmlFor="verificationFile" className="upload-label">
                <div className="upload-icon">📁</div>
                <p>클릭하여 파일 선택</p>
                <span>지원 형식: JPG, PNG, GIF, PDF (최대 10MB)</span>
              </label>
            </div>

            {filePreview && (
              <div className="file-preview">
                <img src={filePreview} alt="미리보기" />
              </div>
            )}

            {file && (
              <div className="file-info">
                <p>선택된 파일: <strong>{file.name}</strong></p>
                <p className="file-size">({(file.size / 1024 / 1024).toFixed(2)}MB)</p>
              </div>
            )}
          </div>

          {/* 제출 버튼 */}
          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-secondary"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={loading || !formData.shopName || !file}
              className="btn btn-primary"
            >
              {loading ? '신청 중...' : '인증 신청'}
            </button>
          </div>
        </form>

        {/* 신청 목록 */}
        <div className="applications-section">
          <button
            className="applications-toggle"
            onClick={() => setShowApplications(!showApplications)}
          >
            {showApplications ? '▼' : '▶'} 내 신청 현황 ({applications.length})
          </button>

          {showApplications && (
            <div className="applications-list">
              {applications.length > 0 ? (
                applications.map((app) => (
                  <div key={app._id} className="application-item">
                    <div className="app-header">
                      <h3>{app.shopName}</h3>
                      <span
                        className="app-status"
                        style={{ color: getStatusColor(app.status) }}
                      >
                        {getStatusText(app.status)}
                      </span>
                    </div>
                    <div className="app-details">
                      <p>
                        직원 유형: <strong>{app.employeeType === 'part-time' ? '알바' : app.employeeType === 'full-time' ? '정규직' : '인턴'}</strong>
                      </p>
                      {app.position && <p>직책: <strong>{app.position}</strong></p>}
                      <p>신청일: <strong>{new Date(app.createdAt).toLocaleDateString('ko-KR')}</strong></p>

                      {app.status === 'rejected' && app.rejectionReason && (
                        <div className="rejection-reason">
                          <p><strong>거부 사유:</strong></p>
                          <p>{app.rejectionReason}</p>
                        </div>
                      )}

                      {app.status === 'approved' && (
                        <p className="approval-date">
                          승인일: <strong>{new Date(app.approvedAt).toLocaleDateString('ko-KR')}</strong>
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-applications">아직 신청한 내역이 없습니다</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
