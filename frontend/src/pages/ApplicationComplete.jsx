import { useNavigate, useLocation } from 'react-router-dom';

export default function ApplicationComplete() {
  const navigate = useNavigate();
  const location = useLocation();
  const shopName = location.state?.shopName || '';

  return (
    <div style={{
      minHeight: 'calc(100vh - 70px)',
      background: '#f5f5f5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        padding: '60px 40px',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        textAlign: 'center',
        maxWidth: '500px',
        width: '100%'
      }}>
        {/* 성공 아이콘 */}
        <div style={{
          width: '100px',
          height: '100px',
          background: 'linear-gradient(135deg, #c9a876 0%, #b89968 100%)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 30px',
          fontSize: '50px'
        }}>
          ✅
        </div>

        <h1 style={{
          margin: '0 0 16px 0',
          fontSize: '28px',
          color: '#333',
          fontWeight: 700
        }}>
          지원 완료!
        </h1>

        {shopName && (
          <p style={{
            margin: '0 0 12px 0',
            fontSize: '18px',
            color: '#c9a876',
            fontWeight: 600
          }}>
            {shopName}
          </p>
        )}

        <p style={{
          margin: '0 0 30px 0',
          fontSize: '15px',
          color: '#666',
          lineHeight: 1.6
        }}>
          지원이 성공적으로 완료되었습니다! 🎉<br/>
          사장님이 확인 후 연락드릴 예정입니다.
        </p>

        {/* 안내 박스 */}
        <div style={{
          background: '#f9f9f9',
          padding: '20px',
          borderRadius: '10px',
          marginBottom: '30px',
          textAlign: 'left'
        }}>
          <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#333', fontWeight: 600 }}>
            📌 안내사항
          </p>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#666', lineHeight: 1.8 }}>
            <li>지원 결과는 마이페이지에서 확인할 수 있습니다.</li>
            <li>보통 1~3일 내에 연락이 옵니다.</li>
            <li>추가 문의는 가게에 직접 연락해주세요.</li>
          </ul>
        </div>

        {/* 버튼들 */}
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={() => navigate('/mypage/applications')}
            style={{
              padding: '14px 28px',
              background: '#c9a876',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '15px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            📋 지원 현황 보기
          </button>
          <button
            onClick={() => navigate('/jobs')}
            style={{
              padding: '14px 28px',
              background: 'white',
              color: '#c9a876',
              border: '2px solid #c9a876',
              borderRadius: '8px',
              fontSize: '15px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            🔍 다른 알바 보기
          </button>
        </div>
      </div>
    </div>
  );
}
