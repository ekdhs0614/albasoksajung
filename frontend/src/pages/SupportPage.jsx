import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SupportPage.css';

export default function SupportPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('faq');
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [chatMessages, setChatMessages] = useState([
    { id: 1, type: 'bot', text: '안녕하세요! 알바속닥 고객센터입니다 😊' },
    { id: 2, type: 'bot', text: '무엇을 도와드릴까요?' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const faqs = [
    {
      id: 1,
      question: '후기는 어떻게 작성하나요?',
      answer: '마이페이지 > 후기 작성하기 버튼을 클릭하거나, 가게 상세 페이지에서 "후기 작성" 버튼을 눌러 작성할 수 있습니다.'
    },
    {
      id: 2,
      question: '알바 인증은 어떻게 하나요?',
      answer: '상단 메뉴의 "인증" 버튼을 클릭하여 근무처를 선택하고, 재직 증명 서류를 업로드하면 인증 신청이 완료됩니다. 보통 1-2일 내에 승인됩니다.'
    },
    {
      id: 3,
      question: '후기 수정/삭제는 어떻게 하나요?',
      answer: '마이페이지 > 내가 쓴 후기에서 수정하거나 삭제할 수 있습니다. 단, 작성 후 7일이 지난 후기는 수정이 제한될 수 있습니다.'
    },
    {
      id: 4,
      question: '신고는 어떻게 하나요?',
      answer: '부적절한 후기나 게시글의 우측 상단 "..." 버튼을 클릭하여 신고할 수 있습니다. 신고 내용은 검토 후 조치됩니다.'
    },
    {
      id: 5,
      question: '회원 탈퇴는 어떻게 하나요?',
      answer: '마이페이지 > 내 정보 > 회원 탈퇴에서 진행할 수 있습니다. 탈퇴 시 작성한 후기와 게시글은 모두 삭제됩니다.'
    }
  ];

  const notices = [
    {
      id: 1,
      title: '🎉 알바속닥 서비스 오픈!',
      date: '2024.01.15',
      content: '안녕하세요! 알바생을 위한 솔직한 후기 플랫폼, 알바속닥이 오픈했습니다.'
    },
    {
      id: 2,
      title: '📢 커뮤니티 이용 규칙 안내',
      date: '2024.01.14',
      content: '건전한 커뮤니티 문화를 위한 이용 규칙을 안내드립니다.'
    },
    {
      id: 3,
      title: '🔒 개인정보 처리방침 업데이트',
      date: '2024.01.10',
      content: '개인정보 처리방침이 업데이트되었습니다. 확인 부탁드립니다.'
    }
  ];

  return (
    <div className="support-page" style={{ minHeight: '100vh', background: 'var(--bg-color, #f5f5f5)', padding: '30px 20px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* 헤더 */}
        <div className="support-card" style={{
          background: 'var(--card-bg, white)',
          padding: '30px',
          borderRadius: '10px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          <h1 style={{ margin: '0 0 10px 0', fontSize: '28px', color: 'var(--text-color, #333)' }}>📞 고객센터</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary, #666)' }}>무엇을 도와드릴까요?</p>
        </div>

        {/* 탭 메뉴 */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '20px'
        }}>
          <button
            onClick={() => setActiveTab('faq')}
            className="support-tab"
            style={{
              flex: 1,
              padding: '15px',
              background: activeTab === 'faq' ? '#c9a876' : 'var(--card-bg, white)',
              color: activeTab === 'faq' ? 'white' : 'var(--text-color, #333)',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            ❓ 자주 묻는 질문
          </button>
          <button
            onClick={() => setActiveTab('notice')}
            className="support-tab"
            style={{
              flex: 1,
              padding: '15px',
              background: activeTab === 'notice' ? '#c9a876' : 'var(--card-bg, white)',
              color: activeTab === 'notice' ? 'white' : 'var(--text-color, #333)',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            📢 공지사항
          </button>
          <button
            onClick={() => setActiveTab('inquiry')}
            className="support-tab"
            style={{
              flex: 1,
              padding: '15px',
              background: activeTab === 'inquiry' ? '#c9a876' : 'var(--card-bg, white)',
              color: activeTab === 'inquiry' ? 'white' : 'var(--text-color, #333)',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            ✉️ 1:1 문의
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className="support-tab"
            style={{
              flex: 1,
              padding: '15px',
              background: activeTab === 'chat' ? '#c9a876' : 'var(--card-bg, white)',
              color: activeTab === 'chat' ? 'white' : 'var(--text-color, #333)',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            💬 빠른 채팅
          </button>
        </div>

        {/* FAQ 탭 */}
        {activeTab === 'faq' && (
          <div className="support-card" style={{
            background: 'var(--card-bg, white)',
            borderRadius: '10px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden'
          }}>
            {faqs.map((faq) => (
              <div key={faq.id} className="faq-item" style={{ borderBottom: '1px solid var(--border-color, #f0f0f0)' }}>
                <div
                  onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                  style={{
                    padding: '20px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: expandedFaq === faq.id ? 'var(--bg-secondary, #faf7f3)' : 'var(--card-bg, white)'
                  }}
                >
                  <span style={{ fontWeight: 600, color: 'var(--text-color, #333)' }}>Q. {faq.question}</span>
                  <span style={{ color: '#c9a876', fontSize: '20px' }}>
                    {expandedFaq === faq.id ? '−' : '+'}
                  </span>
                </div>
                {expandedFaq === faq.id && (
                  <div className="faq-answer" style={{
                    padding: '20px',
                    background: 'var(--bg-secondary, #faf7f3)',
                    color: 'var(--text-secondary, #666)',
                    lineHeight: '1.6'
                  }}>
                    A. {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 공지사항 탭 */}
        {activeTab === 'notice' && (
          <div className="support-card" style={{
            background: 'var(--card-bg, white)',
            borderRadius: '10px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden'
          }}>
            {notices.map((notice) => (
              <div
                key={notice.id}
                style={{
                  padding: '20px',
                  borderBottom: '1px solid var(--border-color, #f0f0f0)',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-color, #333)' }}>{notice.title}</h3>
                  <span style={{ color: 'var(--text-secondary, #999)', fontSize: '14px' }}>{notice.date}</span>
                </div>
                <p style={{ margin: 0, color: 'var(--text-secondary, #666)', fontSize: '14px' }}>{notice.content}</p>
              </div>
            ))}
          </div>
        )}

        {/* 1:1 문의 탭 */}
        {activeTab === 'inquiry' && (
          <div className="support-card" style={{
            background: 'var(--card-bg, white)',
            borderRadius: '10px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            padding: '30px'
          }}>
            <h3 style={{ margin: '0 0 20px 0', color: 'var(--text-color, #333)' }}>1:1 문의하기</h3>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: 'var(--text-color, #333)' }}>
                문의 유형
              </label>
              <select style={{
                width: '100%',
                padding: '12px',
                border: '1px solid var(--border-color, #ddd)',
                borderRadius: '8px',
                fontSize: '14px',
                background: 'var(--card-bg, white)',
                color: 'var(--text-color, #333)'
              }}>
                <option>서비스 이용 문의</option>
                <option>후기/인증 관련</option>
                <option>계정 문의</option>
                <option>신고/제보</option>
                <option>기타</option>
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: 'var(--text-color, #333)' }}>
                제목
              </label>
              <input
                type="text"
                placeholder="문의 제목을 입력해주세요"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid var(--border-color, #ddd)',
                  borderRadius: '8px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  background: 'var(--card-bg, white)',
                  color: 'var(--text-color, #333)'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: 'var(--text-color, #333)' }}>
                문의 내용
              </label>
              <textarea
                placeholder="문의 내용을 자세히 작성해주세요"
                rows={6}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid var(--border-color, #ddd)',
                  borderRadius: '8px',
                  fontSize: '14px',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  background: 'var(--card-bg, white)',
                  color: 'var(--text-color, #333)'
                }}
              />
            </div>

            <button
              onClick={() => alert('✅ 문의가 접수되었습니다. 빠른 시일 내에 답변 드리겠습니다!')}
              style={{
                width: '100%',
                padding: '15px',
                background: '#c9a876',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              문의 접수하기
            </button>
          </div>
        )}

        {/* 빠른 채팅 탭 */}
        {activeTab === 'chat' && (
          <div className="support-card" style={{
            background: 'var(--card-bg, white)',
            borderRadius: '10px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            height: '500px'
          }}>
            {/* 채팅 헤더 */}
            <div style={{
              padding: '15px 20px',
              background: '#c9a876',
              color: 'white',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '20px' }}>💬</span>
              <span>빠른 채팅 문의</span>
              <span style={{ marginLeft: 'auto', fontSize: '12px', background: '#4CAF50', padding: '4px 8px', borderRadius: '10px' }}>● 온라인</span>
            </div>

            {/* 채팅 메시지 영역 */}
            <div style={{
              flex: 1,
              padding: '20px',
              overflowY: 'auto',
              background: 'var(--bg-secondary, #f9f9f9)'
            }}>
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    justifyContent: msg.type === 'user' ? 'flex-end' : 'flex-start',
                    marginBottom: '12px'
                  }}
                >
                  <div className={msg.type === 'bot' ? 'chat-message bot' : ''} style={{
                    maxWidth: '70%',
                    padding: '12px 16px',
                    borderRadius: msg.type === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: msg.type === 'user' ? '#c9a876' : 'var(--card-bg, white)',
                    color: msg.type === 'user' ? 'white' : 'var(--text-color, #333)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* 채팅 입력 영역 */}
            <div style={{
              padding: '15px',
              borderTop: '1px solid var(--border-color, #eee)',
              display: 'flex',
              gap: '10px'
            }}>
              <input
                type="text"
                className="chat-input"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="메시지를 입력하세요..."
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && chatInput.trim()) {
                    const newUserMsg = { id: Date.now(), type: 'user', text: chatInput };
                    setChatMessages(prev => [...prev, newUserMsg]);
                    setChatInput('');
                    
                    // 자동 응답 (1초 후)
                    setTimeout(() => {
                      const botResponses = [
                        '네, 확인했습니다! 잠시만 기다려주세요 😊',
                        '문의 감사합니다. 담당자가 곧 답변드릴게요!',
                        '해당 내용은 확인 후 안내드리겠습니다.',
                        '추가로 궁금한 점이 있으시면 말씀해주세요!'
                      ];
                      const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
                      setChatMessages(prev => [...prev, { id: Date.now(), type: 'bot', text: randomResponse }]);
                    }, 1000);
                  }
                }}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  border: '1px solid var(--border-color, #ddd)',
                  borderRadius: '24px',
                  background: 'var(--card-bg, white)',
                  color: 'var(--text-color, #333)',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
              <button
                onClick={() => {
                  if (chatInput.trim()) {
                    const newUserMsg = { id: Date.now(), type: 'user', text: chatInput };
                    setChatMessages(prev => [...prev, newUserMsg]);
                    setChatInput('');
                    
                    setTimeout(() => {
                      const botResponses = [
                        '네, 확인했습니다! 잠시만 기다려주세요 😊',
                        '문의 감사합니다. 담당자가 곧 답변드릴게요!',
                        '해당 내용은 확인 후 안내드리겠습니다.',
                        '추가로 궁금한 점이 있으시면 말씀해주세요!'
                      ];
                      const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
                      setChatMessages(prev => [...prev, { id: Date.now(), type: 'bot', text: randomResponse }]);
                    }, 1000);
                  }
                }}
                style={{
                  padding: '12px 20px',
                  background: '#c9a876',
                  color: 'white',
                  border: 'none',
                  borderRadius: '24px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                전송
              </button>
            </div>
          </div>
        )}

        {/* 연락처 정보 */}
        <div className="support-card" style={{
          background: 'var(--card-bg, white)',
          borderRadius: '10px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          padding: '30px',
          marginTop: '20px',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 20px 0', color: 'var(--text-color, #333)' }}>📱 다른 방법으로 문의하기</h3>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>📧</div>
              <div style={{ fontWeight: 600, color: 'var(--text-color, #333)' }}>이메일</div>
              <div style={{ color: 'var(--text-secondary, #666)' }}>support@albasokdak.com</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>📞</div>
              <div style={{ fontWeight: 600, color: 'var(--text-color, #333)' }}>전화</div>
              <div style={{ color: 'var(--text-secondary, #666)' }}>1588-0000</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>⏰</div>
              <div style={{ fontWeight: 600, color: 'var(--text-color, #333)' }}>운영시간</div>
              <div style={{ color: 'var(--text-secondary, #666)' }}>평일 09:00 - 18:00</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
