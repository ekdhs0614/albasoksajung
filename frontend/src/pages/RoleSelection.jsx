/**
 * Role Selection Page Component
 * First page users see - choose between Worker (USER) or Owner (OWNER)
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
function RoleSelection() {
  const [selectedRole, setSelectedRole] = useState(null);
  const navigate = useNavigate();
  const { setSelectedRole: setContextRole } = useAuth();
  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setContextRole(role);
    navigate('/login');
  };
  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h1 style={styles.title}>👋 환영합니다!</h1>
        <p style={styles.subtitle}>당신의 역할을 선택해주세요</p>
        <div style={styles.cardsContainer}>
          {/* Worker Card */}
          <div
            style={{
              ...styles.card,
              ...(selectedRole === 'USER' ? styles.cardSelected : {}),
            }}
            onClick={() => handleRoleSelect('USER')}
          >
            <div style={styles.icon}>👤</div>
            <h2 style={styles.cardTitle}>알바생</h2>
            <p style={styles.cardDescription}>
              일자리 후기를 읽고 작성하세요
            </p>
            <ul style={styles.featuresList}>
              <li>✓ 가게 후기 읽기</li>
              <li>✓ 익명 후기 작성</li>
              <li>✓ 별점 평가</li>
            </ul>
          </div>
          {/* Owner Card */}
          <div
            style={{
              ...styles.card,
              ...(selectedRole === 'OWNER' ? styles.cardSelected : {}),
            }}
            onClick={() => handleRoleSelect('OWNER')}
          >
            <div style={styles.icon}>🏪</div>
            <h2 style={styles.cardTitle}>사장님</h2>
            <p style={styles.cardDescription}>
              가게를 등록하고 관리하세요
            </p>
            <ul style={styles.featuresList}>
              <li>✓ 가게 등록</li>
              <li>✓ 후기 관리</li>
              <li>✓ 통계 확인</li>
            </ul>
          </div>
        </div>
        <p style={styles.note}>
          나중에 설정에서 역할을 변경할 수 있습니다
        </p>
      </div>
    </div>
  );
}
const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px',
  },
  content: {
    background: 'white',
    borderRadius: '20px',
    padding: '60px 40px',
    maxWidth: '900px',
    width: '100%',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    textAlign: 'center',
  },
  title: {
    fontSize: '48px',
    color: '#2c3e50',
    marginBottom: '10px',
    fontWeight: '700',
  },
  subtitle: {
    fontSize: '20px',
    color: '#7f8c8d',
    marginBottom: '50px',
  },
  cardsContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '30px',
    marginBottom: '40px',
  },
  card: {
    background: '#f8f9fa',
    border: '3px solid #ecf0f1',
    borderRadius: '15px',
    padding: '40px 30px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textAlign: 'center',
  },
  cardSelected: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderColor: '#667eea',
    color: 'white',
  },
  icon: {
    fontSize: '60px',
    marginBottom: '20px',
  },
  cardTitle: {
    fontSize: '28px',
    fontWeight: '700',
    marginBottom: '10px',
    color: '#2c3e50',
  },
  cardDescription: {
    fontSize: '16px',
    color: '#7f8c8d',
    marginBottom: '25px',
  },
  featuresList: {
    listStyle: 'none',
    padding: '0',
    margin: '0',
    textAlign: 'left',
  },
  note: {
    fontSize: '14px',
    color: '#95a5a6',
    marginTop: '20px',
  },
};
export default RoleSelection;
