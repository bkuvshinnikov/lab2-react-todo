import { ImageResponse } from 'next/og'

export const alt = 'Task Manager — organize your day and focus on what matters'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '88px', background: '#f5f6f3', color: '#1c2b27', fontFamily: 'sans-serif' }}>
      <div style={{ width: 76, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 22, background: '#14745e', color: 'white', fontSize: 30, fontWeight: 700 }}>TM</div>
      <div style={{ marginTop: 32, color: '#14745e', fontSize: 24, fontWeight: 700, letterSpacing: 6 }}>PRODUCTIVITY WORKSPACE</div>
      <div style={{ marginTop: 12, fontSize: 76, lineHeight: 1.1, fontWeight: 750, letterSpacing: -4 }}>Task Manager</div>
      <div style={{ marginTop: 16, color: '#586761', fontSize: 30 }}>Organize your day. Focus on what matters.</div>
    </div>,
    size,
  )
}
