// src/preload/index.ts
import { contextBridge, ipcRenderer, desktopCapturer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

interface CustomApi {
  onModeChange: (callback: (mode: string) => void) => void
  closeApp: () => void
  // ★ 창 목록 가져오는 함수 (썸네일 포함)
  getSources: () => Promise<Electron.DesktopCapturerSource[]>
}

const api: CustomApi = {
  onModeChange: (callback) =>
    ipcRenderer.on('mode-change', (_event, value) => callback(value as string)),
  closeApp: () => ipcRenderer.send('close-app'),

  getSources: async () => {
    // 화면(screen)과 프로그램 창(window) 모두 가져옴
    return await desktopCapturer.getSources({
      types: ['window', 'screen'],
      thumbnailSize: { width: 300, height: 300 },
      fetchWindowIcons: true
    })
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (types)
  window.electron = electronAPI
  // @ts-ignore (types)
  window.api = api
}
