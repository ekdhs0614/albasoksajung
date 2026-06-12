import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './JobPostingForm.css';

function JobPostingForm() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    shopId: '',
    title: '',
    description: '',
    position: '',
    workType: '시간제',
    hourlyWage: '',
    workDays: [],
    workHours: {
      startTime: '',
      endTime: '',
    },
    expiresAt: '',
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'OWNER') {
      alert('사장님만 공고를 올릴 수 있습니다');
      navigate('/');
      return;
    }

    fetchOwnerShops();
  }, [isAuthenticated, user]);

  const fetchOwnerShops = async () => {
    try {
      const res = await api.get('/shops/owner/my-shops');
      setShops(res.data.data || []);
      if (res.data.data && res.data.data.length > 0) {
        setFormData((prev) => ({
          ...prev,
          shopId: res.data.data[0]._id,
        }));
      }
    } catch (error) {
      console.error('가게 조회 실패:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleWorkDaysChange = (day) => {
    setFormData((prev) => ({
      ...prev,
      workDays: prev.workDays.includes(day)
        ? prev.workDays.filter((d) => d !== day)
        : [...prev.workDays, day],
    }));
  };

  const handleWorkHoursChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      workHours: {
        ...prev.workHours,
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.shopId || !formData.title || !formData.description) {
      alert('필수 정보를 입력해주세요');
      return;
    }

    setLoading(true);
    try {
      const endpoint = id ? `/job-postings/${id}` : '/job-postings';
      const method = id ? 'put' : 'post';

      await api[method](endpoint, formData);

      alert(id ? '공고가 수정되었습니다' : '공고가 등록되었습니다');
      navigate('/owner/postings');
    } catch (error) {
      console.error('공고 저장 실패:', error);
      alert('공고 저장에 실패했습니다');
    } finally {
      setLoading(false);
    }
  };

  const days = ['월', '화', '수', '목', '금', '토', '일'];

  return (
    <div className="job-posting-form-container">
      <div className="form-wrapper">
        <h1>구인 공고 {id ? '수정' : '작성'}</h1>

        <form onSubmit={handleSubmit} className="job-posting-form">
          {/* 가게 선택 */}
          <div className="form-group">
            <label htmlFor="shopId">가게 선택 *</label>
            <select
              id="shopId"
              name="shopId"
              value={formData.shopId}
              onChange={handleInputChange}
              required
            >
              <option value="">가게를 선택해주세요</option>
              {shops.map((shop) => (
                <option key={shop._id} value={shop._id}>
                  {shop.name}
                </option>
              ))}
            </select>
          </div>

          {/* 공고 제목 */}
          <div className="form-group">
            <label htmlFor="title">공고 제목 *</label>
            <input
              id="title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="예: 주말 카운터 직원 모집"
              required
            />
          </div>

          {/* 공고 설명 */}
          <div className="form-group">
            <label htmlFor="description">공고 설명 *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="근무 조건, 업무 내용 등을 자세히 설명해주세요"
              rows="6"
              required
            ></textarea>
          </div>

          {/* 직급 */}
          <div className="form-group">
            <label htmlFor="position">직급 *</label>
            <select
              id="position"
              name="position"
              value={formData.position}
              onChange={handleInputChange}
              required
            >
              <option value="">직급을 선택해주세요</option>
              <option value="홀서빙">홀서빙</option>
              <option value="주방">주방</option>
              <option value="카운터">카운터</option>
              <option value="배달">배달</option>
              <option value="기타">기타</option>
            </select>
          </div>

          {/* 근무 형태 */}
          <div className="form-group">
            <label htmlFor="workType">근무 형태 *</label>
            <select
              id="workType"
              name="workType"
              value={formData.workType}
              onChange={handleInputChange}
            >
              <option value="시간제">시간제</option>
              <option value="단기">단기</option>
              <option value="장기">장기</option>
            </select>
          </div>

          {/* 시급 */}
          <div className="form-group">
            <label htmlFor="hourlyWage">시급 (원) *</label>
            <input
              id="hourlyWage"
              type="number"
              name="hourlyWage"
              value={formData.hourlyWage}
              onChange={handleInputChange}
              placeholder="예: 10000"
              min="0"
              required
            />
          </div>

          {/* 근무 요일 */}
          <div className="form-group">
            <label>근무 요일</label>
            <div className="days-selector">
              {days.map((day) => (
                <button
                  key={day}
                  type="button"
                  className={`day-btn ${
                    formData.workDays.includes(day) ? 'active' : ''
                  }`}
                  onClick={() => handleWorkDaysChange(day)}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* 근무 시간 */}
          <div className="form-group">
            <label>근무 시간</label>
            <div className="time-inputs">
              <input
                type="time"
                value={formData.workHours.startTime}
                onChange={(e) =>
                  handleWorkHoursChange('startTime', e.target.value)
                }
                placeholder="시작 시간"
              />
              <span>~</span>
              <input
                type="time"
                value={formData.workHours.endTime}
                onChange={(e) =>
                  handleWorkHoursChange('endTime', e.target.value)
                }
                placeholder="종료 시간"
              />
            </div>
          </div>

          {/* 공고 만료일 */}
          <div className="form-group">
            <label htmlFor="expiresAt">공고 만료일</label>
            <input
              id="expiresAt"
              type="date"
              name="expiresAt"
              value={formData.expiresAt}
              onChange={handleInputChange}
            />
          </div>

          {/* 제출 버튼 */}
          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? '저장 중...' : id ? '수정하기' : '공고 올리기'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
            >
              취소
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default JobPostingForm;