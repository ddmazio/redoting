import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Icon, StatusIndicators, type IconName } from './icons'
import { useApp } from './state'

export function useBack(fallback: string) {
  const nav = useNavigate()
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) nav(-1)
    else nav(fallback, { replace: true })
  }
}

/** Runs `fn` once after `ms`, cancelled on unmount. */
export function useTimeout(fn: () => void, ms: number | null, deps: unknown[] = []) {
  useEffect(() => {
    if (ms === null) return
    const t = window.setTimeout(fn, ms)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ms, ...deps])
}

export function Screen({ dark, children, glows, className = '', label }: { dark?: boolean; children: React.ReactNode; glows?: GlowProps[]; className?: string; label: string }) {
  useEffect(() => { document.title = `${label} · ting` }, [label])
  return (
    <main className={`screen ${dark ? 'dark' : ''} ${className}`} aria-label={label}>
      {glows?.map((g, i) => <Glow key={i} {...g} />)}
      <div className="statusbar" aria-hidden="true"><span>9:41</span><StatusIndicators /></div>
      {children}
      <div className="home-ind" />
    </main>
  )
}

export type GlowProps = { x: number; y: number; size: number; color: string; opacity: number; blur?: number }
export function Glow({ x, y, size, color, opacity, blur = 140 }: GlowProps) {
  const pad = blur * 0.9
  return (
    <div className="glow" aria-hidden="true" style={{
      left: x - pad, top: y - pad, width: size + pad * 2, height: size + pad * 2, opacity,
      background: `radial-gradient(closest-side, ${color} 0%, ${color} ${Math.max(10, 50 - blur / 6)}%, transparent 100%)`,
    }} />
  )
}

export function TopBar({ back, progress, title, step, right, compact }: { back?: () => void; progress?: number; title?: string; step?: string; right?: React.ReactNode; compact?: boolean }) {
  return (
    <div className={`topbar ${compact ? 'compact' : ''}`}>
      {back ? <IconBtn icon="chevL" label="Back" onClick={back} /> : <span className="spacer" />}
      {progress !== undefined && <div className="progress" role="progressbar" aria-label="Sign-up progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}><i style={{ width: `${Math.max(6, progress * 100)}%` }} /></div>}
      {title !== undefined && <h1 className="title">{title}</h1>}
      {step && <span className="step-pill">{step}</span>}
      {title !== undefined && (right ?? <span className="spacer" />)}
      {title === undefined && right}
    </div>
  )
}

export function IconBtn({ icon, label, onClick, to, badge, style }: { icon: IconName; label: string; onClick?: () => void; to?: string; badge?: boolean; style?: React.CSSProperties }) {
  const inner = <><Icon name={icon} size={20} />{badge && <span className="badge" />}</>
  if (to) return <Link className="icon-btn" to={to} aria-label={label} style={style}>{inner}</Link>
  return <button type="button" className="icon-btn" aria-label={label} onClick={onClick} style={style}>{inner}</button>
}

type BtnProps = { children: React.ReactNode; onClick?: () => void; to?: string; variant?: 'primary' | 'secondary' | 'outline'; icon?: IconName; disabled?: boolean; type?: 'button' | 'submit'; className?: string; replace?: boolean }
export function Btn({ children, onClick, to, variant = 'primary', icon, disabled, type = 'button', className = '', replace }: BtnProps) {
  const cls = `btn ${variant === 'primary' ? '' : variant} ${className}`
  const inner = <>{icon && <Icon name={icon} size={20} />}<span>{children}</span></>
  if (to && !disabled) return <Link className={cls} to={to} onClick={onClick} replace={replace}>{inner}</Link>
  return <button type={type} className={cls} onClick={onClick} disabled={disabled}>{inner}</button>
}

export function Options({ label, options, value, onChange, multi, className = '' }: { label: string; options: string[]; value: string | string[] | number | null; onChange: (v: string, i: number) => void; multi?: boolean; className?: string }) {
  const isOn = (o: string, i: number) => Array.isArray(value) ? value.includes(o) : typeof value === 'number' ? value === i : value === o
  return (
    <div className={`options ${className}`} role={multi ? 'group' : 'radiogroup'} aria-label={label}>
      {options.map((o, i) => (
        <button key={o} type="button" className="option" role={multi ? 'checkbox' : 'radio'} aria-checked={isOn(o, i)} onClick={() => onChange(o, i)}>
          <span className="txt">{o}</span>
          <span className="ind">{isOn(o, i) && <Icon name="check" size={14} />}</span>
        </button>
      ))}
    </div>
  )
}

export function Chips({ label, options, value, onToggle, check = true }: { label: string; options: string[]; value: string[]; onToggle?: (o: string) => void; check?: boolean }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(o => {
        const on = value.includes(o)
        return onToggle
          ? <button key={o} type="button" className="chip" aria-pressed={on} onClick={() => onToggle(o)}>{on && check && <Icon name="check" size={14} />}{o}</button>
          : <span key={o} className="chip static" aria-pressed={on}>{on && check && <Icon name="check" size={14} />}{o}</span>
      })}
    </div>
  )
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} className="check" onClick={() => onChange(!checked)}>
      <span className="box">{checked && <Icon name="check" size={14} />}</span>
      <span>{children}</span>
    </button>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className="toggle" onClick={() => onChange(!on)}><i /></button>
}

const TONES = {
  mix: { base: ['#7fd9b5', '#f7a588', '#b9a6fb'], b: ['#7fd9b5', '#b9a6fb', '#f7a588'] },
  night: { base: ['#8fe3c3', '#ffb59a', '#c4b5fd'], b: ['#8fe3c3', '#c4b5fd', '#ffb59a'] },
  lilac: { base: ['#efe8ff', '#c4b5fd', '#9d86f5'], b: ['#efe8ff', '#a58ff7', '#c4b5fd'] },
  coral: { base: ['#ffe3d8', '#ffb59a', '#f08a68'], b: ['#ffe3d8', '#f39272', '#ffb59a'] },
  green: { base: ['#ddf7ec', '#8fe3c3', '#4fc79c'], b: ['#ddf7ec', '#66d0aa', '#8fe3c3'] },
} as const
export type Tone = keyof typeof TONES
export function Orb({ size, tone = 'mix', dark, motion = 'breathe', style, beat }: { size: number; tone?: Tone; dark?: boolean; motion?: 'breathe' | 'beat' | 'none'; style?: React.CSSProperties; beat?: number }) {
  const t = TONES[tone]
  return (
    <div className={`orb ${motion === 'none' ? '' : motion}`} aria-hidden="true" style={{ width: size, height: size, ['--s' as string]: `${size}px`, ['--orb-glow' as string]: `${t.b[1]}55`, ['--beat' as string]: beat ? `${60 / beat}s` : undefined, ...style }}>
      <i className="base" style={{ background: `linear-gradient(160deg, ${t.base[0]} 0%, ${t.base[1]} 50%, ${t.base[2]} 100%)` }} />
      <i className="b1" style={{ background: t.b[0] }} />
      <i className="b2" style={{ background: t.b[1] }} />
      <i className="b3" style={{ background: t.b[2] }} />
      <i className="hl" style={{ background: dark ? '#332c47' : '#fff' }} />
    </div>
  )
}

export function Avatar({ size, gradient = ['#b9a6fb', '#efe8ff'], photo, style, className = '' }: { size: number; gradient?: [string, string]; photo?: string; style?: React.CSSProperties; className?: string }) {
  return (
    <span className={`avatar ${photo ? 'photo' : ''} ${className}`} aria-hidden="true" style={{ width: size, height: size, background: `linear-gradient(180deg, ${gradient[0]}, ${gradient[1]})`, ...style }}>
      {photo ? <img src={photo} alt="" /> : <Icon name="user" size={Math.round(size / 2)} />}
    </span>
  )
}

export function NavBar() {
  const { pathname } = useLocation()
  const { s } = useApp()
  const tab = pathname.startsWith('/summary') ? 'summary' : ['/connections', '/search', '/match'].some(x => pathname.startsWith(x)) ? 'matches' : 'home'
  const items: { id: string; to: string; icon: IconName; label: string }[] = [
    { id: 'home', to: '/home', icon: 'home', label: 'Home' },
    { id: 'matches', to: s.device.connected ? '/search' : '/device', icon: 'heart', label: 'Find a match' },
    { id: 'summary', to: '/summary/score', icon: 'activity', label: 'Interaction summary' },
  ]
  return (
    <nav className="navbar" aria-label="Main">
      {items.map(i => <Link key={i.id} to={i.to} aria-label={i.label} aria-current={tab === i.id ? 'page' : undefined}><Icon name={i.icon} size={22} /></Link>)}
    </nav>
  )
}

export function Sheet({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: React.ReactNode; label: string }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label}>{children}</div>
    </>
  )
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    if (!msg) return
    const t = window.setTimeout(() => setMsg(null), 2600)
    return () => window.clearTimeout(t)
  }, [msg])
  const node = msg ? <div className="toast" role="status"><Icon name="check" size={18} />{msg}</div> : null
  return [node, setMsg] as const
}

export const Rings = ({ sizes, pulse }: { sizes: number[]; pulse?: boolean }) => (
  <div className={`rings ${pulse ? 'pulse' : ''}`} aria-hidden="true">
    {sizes.map((s, i) => <i key={i} style={pulse ? undefined : { width: s, height: s, borderColor: `rgba(196,181,253,${[0.06, 0.1, 0.16, 0.14][i] ?? 0.1})` }} />)}
  </div>
)
