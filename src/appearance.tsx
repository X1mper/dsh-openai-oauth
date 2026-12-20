import { useSyncExternalStore } from 'react'

const key = 'dsh-openai-oauth.appearance.v1'
function read() {
  try { return localStorage.getItem(key) === 'compact' ? 'compact' : 'original' }
  catch { return 'original' }
}
function subscribe(listener: () => void) {
  window.addEventListener('storage', listener)
  window.addEventListener(key, listener)
  return () => {
    window.removeEventListener('storage', listener)
    window.removeEventListener(key, listener)
  }
}
export function useAppearance() {
  return useSyncExternalStore(subscribe, read, () => 'original')
}
export function Appearance({ru}: {ru:boolean}) {
  const appearance = useAppearance()
  return <label style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap', marginBottom:14}}>
    {ru ? 'Индикатор у поля ввода' : 'Composer indicator'}
    <select value={appearance} onChange={event => {
      localStorage.setItem(key,event.target.value)
      window.dispatchEvent(new Event(key))
    }} style={{background:'transparent',color:'inherit',border:'1px solid var(--dsw-alias-border-l2)',borderRadius:7,padding:'6px 10px'}}>
      <option value="original">{ru ? 'Codex · квоты и контекст' : 'Codex · limits and context'}</option>
      <option value="compact">{ru ? 'Компактный · только контекст' : 'Compact · context only'}</option>
    </select>
  </label>
}
