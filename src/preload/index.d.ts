// src/preload/index.d.ts
import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      onModeChange: (callback: (mode: string) => void) => void
      closeApp: () => void
      getSources: () => Promise<Electron.DesktopCapturerSource[]>
    }
  }
}
