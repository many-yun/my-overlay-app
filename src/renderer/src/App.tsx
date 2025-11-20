// src/renderer/src/App.jsx
import { useState, useEffect } from 'react'

function App(): React.JSX.Element {
  const [mode, setMode] = useState('game') // 'game' or 'interactive'

  useEffect(() => {
    // Preload에서 정의한 리스너 연결
    // @ts-ignore (define in dts)
    window.api.onModeChange((newMode) => {
      setMode(newMode)
    })
  }, [])

  // 스타일 정의
  const containerStyle = {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    // 제어 모드일 때만 배경색과 테두리를 줘서 잘 보이게 함
    backgroundColor: mode === 'interactive' ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.2)',
    border: mode === 'interactive' ? '4px solid #00ff00' : 'none', // 초록색 테두리
    color: 'white',
    transition: 'all 0.3s ease',
    padding: '10px',
    boxSizing: 'border-box'
  }

  return (
    <div style={containerStyle}>
      {/* 상단: 유튜브 들어갈 자리 */}
      <div
        style={{ height: '200px', background: '#333', marginBottom: '10px', borderRadius: '8px' }}
      >
        <p style={{ textAlign: 'center', paddingTop: '80px' }}>YouTube Area</p>
      </div>

      {/* 중간: 제어 버튼 */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
        <button disabled={mode === 'game'}>Prev</button>
        <button disabled={mode === 'game'}>Pause</button>
        <button disabled={mode === 'game'}>Next</button>
      </div>

      {/* 하단: 디스코드/채팅 영역 */}
      <div
        style={{
          flex: 1,
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '8px',
          padding: '10px'
        }}
      >
        <h3>Discord Chat</h3>
        <p>User1: 안녕하세요</p>
        <p>User2: 오버레이 테스트 중</p>
        <div style={{ marginTop: '20px', color: '#aaa', fontSize: '0.8rem' }}>
          {mode === 'interactive' ? '🟢 제어 모드 (Alt+Q로 해제)' : '⚪ 게임 모드 (Alt+Q로 제어)'}
        </div>
      </div>
    </div>
  )
}

export default App
