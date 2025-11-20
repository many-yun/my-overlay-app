// src/main/index.js
import { app, shell, BrowserWindow, globalShortcut } from 'electron'
import { join } from 'path'
import { electronApp, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

let mainWindow
let isInteractive = false // 현재 상호작용(클릭) 가능 상태인지 확인

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 350, // 사이드바 형태에 맞는 너비
    height: 700,
    show: false,
    frame: false, // 테두리 없애기 (필수)
    transparent: true, // 배경 투명하게 (필수)
    alwaysOnTop: true, // 항상 최상위 (필수)
    autoHideMenuBar: true,
    skipTaskbar: true, // 작업표시줄에 안 뜨게 (선택사항)
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  // 외부 링크 클릭 시 브라우저로 열기
  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR(개발환경) 또는 빌드 파일 로드
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // ★ 핵심: 초기 실행 시 '게임 모드' (클릭 투과)로 시작
  mainWindow.setIgnoreMouseEvents(true, { forward: true })
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')

  createWindow()

  // ★ 핵심: 단축키 등록 (Alt + Q)
  // 사용자가 이 키를 누르면 마우스 제어권이 바뀝니다.
  globalShortcut.register('Alt+Q', () => {
    isInteractive = !isInteractive

    if (isInteractive) {
      // [제어 모드] 마우스 클릭 가능
      // forward: true 옵션은 마우스가 요소 없는 곳에 있을 땐 뒤로 통과시키는 옵션인데,
      // 여기선 확실한 제어를 위해 단순히 false로 둡니다.
      mainWindow.setIgnoreMouseEvents(false)

      // 프론트엔드(React)에 "지금 제어 모드야!"라고 알려줌 (테두리 색칠 등을 위해)
      mainWindow.webContents.send('mode-change', 'interactive')
      console.log('Mode: Interactive')
    } else {
      // [게임 모드] 마우스 클릭 무시 (게임으로 통과)
      // forward: true를 주면 마우스 이동 감지는 되지만 클릭은 통과됨 (hover 효과 등을 위해 필요 시 사용)
      mainWindow.setIgnoreMouseEvents(true, { forward: true })

      // 프론트엔드(React)에 "지금 게임 모드야!"라고 알려줌
      mainWindow.webContents.send('mode-change', 'game')
      console.log('Mode: Game (Click-through)')
    }
  })

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
