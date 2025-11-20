// src/renderer/src/App.tsx
import { useEffect, useState } from 'react'

function App(): React.JSX.Element {
  const [mode, setMode] = useState<string>('game')

  useEffect(() => {
    // Preload에서 타입이 정의되었으므로 자동완성 됨
    window.api.onModeChange((newMode) => {
      setMode(newMode)
    })
  }, [])

  const isInteractive = mode === 'interactive'

  // 스타일 객체 (TypeScript라 CSS Properties 타입 자동 체크됨)
  const containerStyle: React.CSSProperties = {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    // ★ 핵심: 게임 모드일 땐 배경색을 완전히 날려야(transparent) 함
    // 제어 모드일 땐 잘 보이게 어두운 배경 깔아줌
    backgroundColor: isInteractive ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.0)',

    // 테두리 처리
    border: isInteractive ? '2px solid #4ade80' : '2px solid transparent',
    borderRadius: '8px',
    transition: 'background-color 0.2s, border 0.2s',
    padding: '12px',
    boxSizing: 'border-box',
    pointerEvents: 'auto' // 내부 요소들은 클릭 가능하게 유지
  }

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        // 배경 및 테두리 설정
        backgroundColor: isInteractive ? 'rgba(0, 0, 0, 0.85)' : 'transparent',
        border: isInteractive ? '2px solid #4ade80' : '2px solid transparent',
        borderRadius: '8px',
        boxSizing: 'border-box',
        overflow: 'hidden', // 내용이 둥근 모서리 튀어나가지 않게
        transition: 'background-color 0.2s, border 0.2s'
      }}
    >
      {/* ★ [손잡이 영역]
        이 부분이 핵심입니다.
      */}
      <div
        style={
          {
            height: '30px',
            background: isInteractive ? '#333' : 'transparent', // 제어 모드일 때만 색상 보임
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 10px',
            cursor: isInteractive ? 'grab' : 'default', // 마우스 커서 변경

            // ★★★ 핵심 CSS: 이 영역을 드래그 가능하게 만듦 ★★★
            // TypeScript에서 오류가 날 경우 (React.CSSProperties as any)로 감싸주세요.
            WebkitAppRegion: isInteractive ? 'drag' : 'no-drag'
          } as React.CSSProperties
        }
      >
        {/* 왼쪽 제목 */}
        <span style={{ fontSize: '12px', fontWeight: 'bold', opacity: isInteractive ? 1 : 0 }}>
          Overlay App
        </span>

        {/* 오른쪽 닫기 버튼 (테두리 없어서 X버튼도 직접 만들어야 함) */}
        {isInteractive && (
          <button
            onClick={() => window.close()} // 닫기 기능은 preload에 추가 필요(아래 설명)
            style={{
              WebkitAppRegion: 'no-drag', // ★ 버튼은 드래그 안 되게 제외해야 클릭됨
              background: 'transparent',
              border: 'none',
              color: '#ff5555',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            ✕
          </button>
        )}
      </div>
      <div
        style={{
          height: '20px',
          // -webkit-app-region: drag 는 창 이동 가능하게 함 (제어 모드에서만 작동하게 하려면 조건부 필요)
          WebkitAppRegion: isInteractive ? 'drag' : 'no-drag',
          marginBottom: '10px',
          cursor: isInteractive ? 'move' : 'default'
        }}
      />

      {/* 유튜브 영역 */}
      <div
        style={{
          background: 'rgba(255, 0, 0, 0.2)',
          height: '200px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '15px'
        }}
      >
        YouTube Placeholder
      </div>

      {/* 컨트롤 버튼 */}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px' }}>
        <button disabled={!isInteractive}>⏮ Prev</button>
        <button disabled={!isInteractive}>⏯ Play/Pause</button>
        <button disabled={!isInteractive}>⏭ Next</button>
      </div>

      {/* 채팅 영역 */}
      <div
        style={{
          flex: 1,
          background: isInteractive ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.3)', // 게임중에도 채팅은 살짝 보이게
          borderRadius: '8px',
          padding: '10px',
          overflow: 'hidden'
        }}
      >
        <h4 style={{ margin: '0 0 10px 0' }}>Discord Chat</h4>
        <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>
          <p>UserA: 어디?</p>
          <p>UserB: 2층 복도</p>
        </div>
      </div>

      {/* 상태 표시 */}
      <div style={{ marginTop: '10px', textAlign: 'center', fontSize: '0.8rem', color: '#aaa' }}>
        {isInteractive ? '🟢 Interactive Mode' : '⚪ Game Mode (Alt+Q)'}
      </div>
    </div>
  )
}

export default App
