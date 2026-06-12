import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MyPageInfo() {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '조민진',
    birthDate: '2004년 04월 16일',
    phone: '010-9128-9437',
    email: 'alswls04161@gmail.com',
    memberType: '알바생'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    setIsEditing(false);
    alert('✅ 정보가 수정되었습니다!');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '30px 20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* 헤더 */}
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '10px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          marginBottom: '30px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 style={{ margin: 0, fontSize: '24px', color: '#333' }}>🔧 내 정보</h1>
            <div style={{ display: 'flex', gap: '10px' }}>
              {!isEditing ? (
                <button onClick={() => setIsEditing(true)} style={{ padding: '10px 20px', background: '#c9a876', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 600 }}>
                  ✏️ 수정하기
                </button>
              ) : (
                <button onClick={handleSave} style={{ padding: '10px 20px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 600 }}>
                  💾 저장하기
                </button>
              )}
              <button onClick={() => navigate('/mypage/worker')} style={{ padding: '10px 20px', background: '#f0f0f0', color: '#666', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 600 }}>
                ← 돌아가기
              </button>
            </div>
          </div>
        </div>

        {/* 기본 정보 섹션 */}
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '10px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333' }}>👤 기본 정보</h2>
          
          <div style={{ display: 'flex', padding: '16px 0', borderBottom: '1px solid #f0f0f0', alignItems: 'center' }}>
            <div style={{ fontWeight: 600, color: '#333', minWidth: '150px', fontSize: '15px' }}>이름</div>
            {isEditing ? (
              <input type="text" name="name" value={formData.name} onChange={handleChange} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '15px', flex: 1 }} />
            ) : (
              <div style={{ color: '#666', fontSize: '15px' }}>{formData.name}</div>
            )}
          </div>
          
          <div style={{ display: 'flex', padding: '16px 0', borderBottom: '1px solid #f0f0f0', alignItems: 'center' }}>
            <div style={{ fontWeight: 600, color: '#333', minWidth: '150px', fontSize: '15px' }}>생년월일</div>
            {isEditing ? (
              <input type="text" name="birthDate" value={formData.birthDate} onChange={handleChange} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '15px', flex: 1 }} />
            ) : (
              <div style={{ color: '#666', fontSize: '15px' }}>{formData.birthDate}</div>
            )}
          </div>
          
          <div style={{ display: 'flex', padding: '16px 0', borderBottom: '1px solid #f0f0f0', alignItems: 'center' }}>
            <div style={{ fontWeight: 600, color: '#333', minWidth: '150px', fontSize: '15px' }}>전화번호</div>
            {isEditing ? (
              <input type="text" name="phone" value={formData.phone} onChange={handleChange} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '15px', flex: 1 }} />
            ) : (
              <div style={{ color: '#666', fontSize: '15px' }}>{formData.phone}</div>
            )}
          </div>
          
          <div style={{ display: 'flex', padding: '16px 0', borderBottom: '1px solid #f0f0f0', alignItems: 'center' }}>
            <div style={{ fontWeight: 600, color: '#333', minWidth: '150px', fontSize: '15px' }}>이메일</div>
            {isEditing ? (
              <input type="email" name="email" value={formData.email} onChange={handleChange} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '15px', flex: 1 }} />
            ) : (
              <div style={{ color: '#666', fontSize: '15px' }}>{formData.email}</div>
            )}
          </div>
          
          <div style={{ display: 'flex', padding: '16px 0', alignItems: 'center' }}>
            <div style={{ fontWeight: 600, color: '#333', minWidth: '150px', fontSize: '15px' }}>회원 유형</div>
            {isEditing ? (
              <select name="memberType" value={formData.memberType} onChange={handleChange} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '15px', flex: 1 }}>
                <option value="알바생">알바생</option>
                <option value="사장님">사장님</option>
              </select>
            ) : (
              <div style={{ color: '#666', fontSize: '15px' }}>{formData.memberType}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
