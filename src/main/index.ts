// src/main/index.ts
import { app, shell, BrowserWindow, globalShortcut, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

let mainWindow: BrowserWindow | null = null
let isInteractive = false

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 350,
    height: 700,
    show: false,
    frame: false, // 테두리 없음
    transparent: true, // 투명 배경
    alwaysOnTop: true, // 항상 위
    autoHideMenuBar: true,
    skipTaskbar: true, // 작업표시줄 숨김
    backgroundColor: '#00000000', // ★ 투명 배경 명시적 설정 (ARGB)
    hasShadow: false, // 윈도우 그림자 제거 (깔끔하게 보이게)
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    if (mainWindow) mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // 초기 상태: 게임 모드 (클릭 투과)
  mainWindow.setIgnoreMouseEvents(true, { forward: true })
}

ipcMain.on('close-app', () => {
  app.quit()
})

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()

  // 단축키 등록 (Alt + Q)
  globalShortcut.register('Alt+Q', () => {
    isInteractive = !isInteractive

    if (!mainWindow) return

    if (isInteractive) {
      // [제어 모드]
      console.log('Mode: Interactive')
      mainWindow.setIgnoreMouseEvents(false)
      mainWindow.webContents.send('mode-change', 'interactive')
      mainWindow.focus() // 포커스 강제
    } else {
      // [게임 모드]
      console.log('Mode: Game')
      mainWindow.setIgnoreMouseEvents(true, { forward: true })
      mainWindow.webContents.send('mode-change', 'game')
      mainWindow.blur() // 포커스 해제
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
