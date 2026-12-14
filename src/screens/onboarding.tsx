import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CITIES, GENDERS, INTERESTS, LOOKING_FOR } from '../data'
import { Icon } from '../icons'
import { buzz, demoProfile, useApp } from '../state'
import { Btn, Check, Chips, Glow, Options, Orb, Screen, Sheet, Toggle, TopBar, useBack, useTimeout } from '../ui'

const dashedGlows = [
  { x: -60, y: 560, size: 460, color: '#c4b5fd', opacity: 0.55, blur: 150 },
  { x: 140, y: 300, size: 420, color: '#ffb59a', opacity: 0.5, blur: 150 },
  { x: -120, y: -80, size: 420, color: '#8fe3c3', opacity: 0.55, blur: 140 },
]

/* 01 + 02 + 03 · Splash → Sign In
   One component for both routes so the hand-off is seamless: the splash glows
   zoom out into the orb, then the sign-in actions fade in. */
export function SignIn({ intro }: { intro?: boolean }) {
  const nav = useNavigate()
  const { s, set } = useApp()
  // 0 glows only · 1 wordmark · 2 zoom out into the orb · 3 sign-in ready
  const [phase, setPhase] = useState(intro ? 0 : 3)
  const returning = intro && s.onboarded && s.signedIn
  useTimeout(() => setPhase(p => Math.max(p, 1)), intro ? 900 : null)
  useTimeout(() => { if (returning) nav('/home', { replace: true }); else setPhase(p => Math.max(p, 2)) }, intro ? 2100 : null)
  useTimeout(() => { setPhase(3); nav('/sign-in', { replace: true }) }, intro && !returning ? 3400 : null)
  const go = (email: string) => { set({ signedIn: false, email }); nav('/signup/phone') }
  const fade = (on: boolean, delay = 0): React.CSSProperties => ({ opacity: on ? 1 : 0, transition: `opacity .7s ease ${delay}ms`, pointerEvents: on ? undefined : 'none' })
  return (
    <Screen dark label={phase < 3 ? 'ting' : 'Sign in'} className={intro ? '' : 'no-enter'}>
      <div style={fade(phase < 2)}>{dashedGlows.map((g, i) => <Glow key={i} {...g} />)}</div>
      <div style={fade(phase >= 2)}><Glow x={40} y={60} size={300} color="#8fe3c3" opacity={0.25} /></div>
      <div className="body center-stack" style={{ paddingTop: 96, overflow: 'visible' }}>
        <div style={{ transform: phase >= 2 ? 'scale(1)' : 'scale(4.6)', opacity: phase >= 2 ? 1 : 0, transition: 'transform 1.3s cubic-bezier(.16,.84,.24,1), opacity .9s ease', willChange: 'transform' }}>
          <Orb size={210} tone="night" dark />
        </div>
        <h1 className="wordmark" style={{ fontSize: 64, margin: '40px 0 0', opacity: phase >= 1 ? 1 : 0, transform: phase === 1 ? 'scale(1.12)' : 'scale(1)', transition: 'opacity .8s ease, transform 1.3s cubic-bezier(.16,.84,.24,1)' }}>ting</h1>
        <p style={{ margin: 'auto 0 0', maxWidth: 300, color: '#6c6684', fontSize: 12, lineHeight: '17px', ...fade(phase >= 3, 150) }}>
          By tapping Sign in, you agree to our <a href="#terms">Terms</a>. Learn how we process your data in our <a href="#privacy">Privacy Policy</a> and <a href="#cookies">Cookies Policy</a>.
        </p>
      </div>
      <div className="foot" style={fade(phase >= 3)} aria-hidden={phase < 3}>
        <Btn variant="secondary" icon="facebook" onClick={() => go('')}>Sign in with Facebook</Btn>
        <Btn variant="secondary" icon="mail" onClick={() => go('')}>Sign in with Gmail</Btn>
        <Link to="/trouble" className="link" style={{ alignSelf: 'center', color: '#a39db8', fontSize: 14, marginTop: 10, textDecoration: 'none' }}>Trouble signing in?</Link>
      </div>
    </Screen>
  )
}

/* 53 · Trouble Signing In */
export function Trouble() {
  const back = useBack('/sign-in')
  return (
    <Screen label="Trouble signing in">
      <div className="body">
        <TopBar back={back} />
        <h1 className="h1">Trouble signing in?</h1>
        <p className="sub">Tell us what’s going on and we’ll help you get back in.</p>
        <div className="list" style={{ marginTop: 52 }}>
          <Link className="item" to="/signup/phone"><span className="ic"><Icon name="phone" /></span><span className="t"><b>Sign in with my phone number</b><small>We’ll send you a code</small></span><Icon name="chevR" size={16} /></Link>
          <Link className="item" to="/signup/phone"><span className="ic"><Icon name="mail" /></span><span className="t"><b>I lost access to my email</b><small>Recover your account with your phone</small></span><Icon name="chevR" size={16} /></Link>
          <a className="item" href="mailto:support@ting.app?subject=Trouble%20signing%20in"><span className="ic"><Icon name="message" /></span><span className="t"><b>Contact support</b><small>We usually reply within a day</small></span><Icon name="chevR" size={16} /></a>
        </div>
      </div>
    </Screen>
  )
}

/* Shared layout for sign-up steps */
function Step({ label, progress, title, sub, children, cta = 'Continue', canGo, onNext, back, error }: {
  label: string; progress?: number; title: string; sub?: string; children: React.ReactNode; cta?: string; canGo: boolean; onNext: () => void; back: string; error?: string | null
}) {
  const goBack = useBack(back)
  return (
    <Screen label={label}>
      <form className="body" onSubmit={e => { e.preventDefault(); if (canGo) onNext() }} id="step">
        <TopBar back={goBack} progress={progress} />
        <h1 className="h1" style={{ marginTop: 0 }}>{title}</h1>
        {sub && <p className="sub">{sub}</p>}
        <div style={{ marginTop: 44 }}>{children}</div>
        {error && <p className="error" role="alert">{error}</p>}
      </form>
      <div className="foot">
        <Btn type="submit" disabled={!canGo} onClick={() => canGo && onNext()}>{cta}</Btn>
      </div>
    </Screen>
  )
}

const COUNTRIES = [
  { code: '+351', label: 'PT', digits: 9 },
  { code: '+55', label: 'BR', digits: 11 },
  { code: '+34', label: 'ES', digits: 9 },
  { code: '+44', label: 'UK', digits: 10 },
  { code: '+1', label: 'US', digits: 10 },
]
const fmtPhone = (d: string) => d.replace(/\D/g, '').replace(/(\d{3})(?=\d)/g, '$1 ').trim()

/* 04 · Phone Number */
export function Phone() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [cc, setCc] = useState(s.phoneCountry)
  const [num, setNum] = useState(s.phone)
  const digits = num.replace(/\D/g, '')
  const need = COUNTRIES.find(c => c.code === cc)?.digits ?? 9
  const [touched, setTouched] = useState(false)
  return (
    <Step label="Phone number" back="/sign-in" progress={0.08} title="My number is" canGo={digits.length === need}
      onNext={() => { set({ phoneCountry: cc, phone: fmtPhone(digits) }); nav('/signup/code') }}
      error={touched && digits.length > 0 && digits.length !== need ? `Enter a ${need}-digit number.` : null}>
      <div className="row">
        <label className="field country">
          <span className="sr-only">Country code</span>
          <select value={cc} onChange={e => setCc(e.target.value)}>{COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.label} {c.code}</option>)}</select>
          <Icon name="chevD" size={16} />
        </label>
        <label className={`field ${touched && digits.length > 0 && digits.length !== need ? 'invalid' : ''}`} style={{ flex: 1 }}>
          <span className="sr-only">Phone number</span>
          <input autoFocus inputMode="tel" autoComplete="tel-national" placeholder="999 222 555" value={num} onBlur={() => setTouched(true)}
            onChange={e => setNum(fmtPhone(e.target.value.replace(/\D/g, '').slice(0, need)))} />
        </label>
      </div>
      <p className="helper">We will send a text with a verification code. Message and data rates may apply.</p>
    </Step>
  )
}

/* 36 · Verification Code */
const SENT = '482715'
export function Code() {
  const nav = useNavigate()
  const { s, notify } = useApp()
  const [d, setD] = useState<string[]>(Array(6).fill(''))
  const [left, setLeft] = useState(30)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const send = () => {
    setLeft(30)
    notify({ app: 'Messages', title: 'ting', body: `Your verification code is ${SENT.slice(0, 3)} ${SENT.slice(3)}. Tap to fill it in.` }, 6000)
  }
  useTimeout(send, 900)
  useEffect(() => {
    if (left <= 0) return
    const t = window.setTimeout(() => setLeft(l => l - 1), 1000)
    return () => window.clearTimeout(t)
  }, [left])
  useEffect(() => {
    const fill = () => setD(SENT.split(''))
    window.addEventListener('ting:fill-code', fill)
    return () => window.removeEventListener('ting:fill-code', fill)
  }, [])
  const put = (i: number, v: string) => {
    const chars = v.replace(/\D/g, '').split('')
    if (chars.length > 1) { // paste
      const next = [...d]; chars.slice(0, 6 - i).forEach((c, k) => { next[i + k] = c }); setD(next)
      refs.current[Math.min(5, i + chars.length)]?.focus(); return
    }
    const next = [...d]; next[i] = chars[0] ?? ''; setD(next)
    if (chars[0] && i < 5) refs.current[i + 1]?.focus()
  }
  const full = d.every(x => x)
  return (
    <Step label="Verification code" back="/signup/phone" progress={0.12} title="Enter the code" sub={`We sent a 6-digit code to ${s.phoneCountry} ${s.phone || '999 222 555'}.`} cta="Verify" canGo={full} onNext={() => nav('/signup/name')}>
      <div className="code" role="group" aria-label="6-digit code">
        {d.map((v, i) => (
          <input key={i} ref={el => { refs.current[i] = el }} value={v} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} aria-label={`Digit ${i + 1}`} autoFocus={i === 0}
            onChange={e => put(i, e.target.value)} onKeyDown={e => { if (e.key === 'Backspace' && !v && i > 0) refs.current[i - 1]?.focus() }} />
        ))}
      </div>
      <p className="helper" style={{ marginTop: 24, fontSize: 14 }}>
        Didn’t get it? {left > 0 ? <span>Resend in 0:{String(left).padStart(2, '0')}</span> : <button type="button" onClick={send}>Resend code</button>}
      </p>
    </Step>
  )
}

/* 05 · First Name */
export function Name() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [v, setV] = useState(s.firstName)
  const ok = /^[\p{L}' -]{2,30}$/u.test(v.trim())
  return (
    <Step label="First name" back="/signup/code" progress={0.16} title="My first name is" canGo={ok} onNext={() => { set({ firstName: v.trim(), username: s.username || '@' + v.trim().toLowerCase().replace(/\s+/g, '') }); nav('/signup/birthday') }}
      error={v.length > 1 && !ok ? 'Use letters only (2 to 30).' : null}>
      <label className="field big" style={{ height: 68, borderRadius: 28 }}>
        <span className="sr-only">First name</span>
        <input autoFocus autoComplete="given-name" placeholder="Tessa" value={v} maxLength={30} onChange={e => setV(e.target.value)} />
      </label>
      <p className="helper">This is how it will appear on your profile.</p>
    </Step>
  )
}

/* 06 · Birthday */
export function Birthday() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [b, setB] = useState(s.birth)
  const y = +b.y, m = +b.m, d = +b.d
  const date = new Date(y, m - 1, d)
  const complete = b.y.length === 4 && b.m.length > 0 && b.d.length > 0
  const real = complete && date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d && y > 1900
  const now = new Date()
  const age = real ? now.getFullYear() - y - (now < new Date(now.getFullYear(), m - 1, d) ? 1 : 0) : 0
  const error = !complete ? null : !real ? 'That date doesn’t exist. Check the day and month.' : age < 18 ? 'You need to be 18 or older to use ting.' : age > 100 ? 'Check the year.' : null
  const num = (k: 'y' | 'm' | 'd', max: number) => (e: React.ChangeEvent<HTMLInputElement>) => setB({ ...b, [k]: e.target.value.replace(/\D/g, '').slice(0, max) })
  return (
    <Step label="Birthday" back="/signup/name" progress={0.24} title="My birthday is" canGo={complete && !error} onNext={() => { set({ birth: { y: b.y, m: b.m.padStart(2, '0'), d: b.d.padStart(2, '0') } }); nav('/signup/nice') }} error={error}>
      <div className="date">
        <label><span>Year</span><input autoFocus inputMode="numeric" placeholder="2001" value={b.y} onChange={num('y', 4)} autoComplete="bday-year" /></label>
        <label><span>Month</span><input inputMode="numeric" placeholder="06" value={b.m} onChange={num('m', 2)} autoComplete="bday-month" /></label>
        <label><span>Day</span><input inputMode="numeric" placeholder="10" value={b.d} onChange={num('d', 2)} autoComplete="bday-day" /></label>
      </div>
      <p className="helper">Your age will be public.</p>
    </Step>
  )
}

/* 07, 13, 16 · Pause screens */
export function Pause({ label, title, sub, tone, glow, next, cta, ms = 2400 }: { label: string; title: string; sub: string; tone: 'lilac' | 'coral' | 'green'; glow: string; next: string; cta?: string; ms?: number }) {
  const nav = useNavigate()
  useTimeout(() => { if (!cta) nav(next, { replace: true }) }, cta ? null : ms)
  return (
    <Screen dark label={label} glows={[{ x: 40, y: 180, size: 320, color: glow, opacity: 0.3 }]}>
      <div className="body center-stack" style={{ paddingTop: 176 }} onClick={() => !cta && nav(next, { replace: true })}>
        <Orb size={260} tone={tone} dark />
        <h1 className="h1 xl" style={{ marginTop: 90 }} aria-live="polite">{title}</h1>
        <p className="sub" style={{ marginTop: 10 }}>{sub}</p>
      </div>
      {cta && <div className="foot"><Btn to={next}>{cta}</Btn></div>}
    </Screen>
  )
}

/* 08 · Gender */
export function Gender() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [g, setG] = useState(s.gender)
  const [show, setShow] = useState(s.showGender)
  return (
    <Step label="Gender" back="/signup/birthday" progress={0.32} title="I identify as..." canGo={!!g} onNext={() => { set({ gender: g, showGender: show }); nav('/signup/looking-for') }}>
      <Options label="Gender" options={GENDERS} value={g} onChange={setG} />
      <div style={{ marginTop: 40 }}><Check checked={show} onChange={setShow}>Show my gender on my profile</Check></div>
    </Step>
  )
}

/* 09 · Looking for */
export function LookingFor() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [v, setV] = useState<string[]>(s.lookingFor)
  const toggle = (o: string) => setV(v.includes(o) ? v.filter(x => x !== o) : [...v, o])
  return (
    <Step label="Looking for" back="/signup/gender" progress={0.4} title="I am looking for..." sub="Choose all that apply." canGo={v.length > 0} onNext={() => { set({ lookingFor: v }); nav('/signup/preferences') }}>
      <Options label="Who you want to meet" options={GENDERS} value={v} onChange={toggle} multi />
    </Step>
  )
}

/* 10 · Preferences */
export function Preferences() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [v, setV] = useState<string[]>(s.preferences)
  const toggle = (o: string) => setV(v.includes(o) ? v.filter(x => x !== o) : [...v, o])
  return (
    <Step label="What you are looking for" back="/signup/looking-for" progress={0.48} title="What are you looking for on ting?" sub="Choose at least 1 option to continue." canGo={v.length > 0} onNext={() => { set({ preferences: v }); nav('/signup/photos') }}>
      <div style={{ marginTop: -14 }}><Options label="What you are looking for" options={LOOKING_FOR} value={v} onChange={toggle} multi /></div>
    </Step>
  )
}

async function toDataUrl(file: File, max = 640): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url })
    const k = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.82)
  } finally { URL.revokeObjectURL(url) }
}

/* 11 · Add Photos */
export function Photos({ edit }: { edit?: boolean }) {
  const nav = useNavigate()
  const { s, set } = useApp()
  const preset = s.gender === 'Women' ? 'woman' : s.gender === 'Men' ? 'man' : null
  // Example photos, picked from the gender chosen a few steps before (the person can swap them).
  const [p, setP] = useState<string[]>(s.photos.length || edit || !preset ? s.photos : [`/photos/${preset}-1.jpg`, `/photos/${preset}-2.jpg`])
  const [err, setErr] = useState<string | null>(null)
  const pick = useRef<HTMLInputElement>(null)
  const cam = useRef<HTMLInputElement>(null)
  const add = async (files: FileList | null) => {
    if (!files) return
    setErr(null)
    try {
      const next = [...p]
      for (const f of Array.from(files)) { if (next.length >= 2) break; if (!f.type.startsWith('image/')) { setErr('That file isn’t a photo.'); continue } next.push(await toDataUrl(f)) }
      setP(next)
    } catch { setErr('We couldn’t read that photo. Try another one.') }
  }
  const slot = (i: number) => p[i]
    ? <div className="photo-tile" key={i}><img src={p[i]} alt={`Photo ${i + 1}`} /><button type="button" className="rm" aria-label={`Remove photo ${i + 1}`} onClick={() => setP(p.filter((_, k) => k !== i))}><Icon name="x" size={16} /></button></div>
    : i === p.length
      ? <button type="button" className="photo-tile upload" key={i} onClick={() => pick.current?.click()}>
          <Glow x={60} y={-60} size={140} color="#e6deff" opacity={0.8} blur={40} />
          <Glow x={-40} y={90} size={170} color="#b9a6fb" opacity={0.9} blur={40} />
          <Glow x={90} y={140} size={120} color="#7fd9b5" opacity={0.5} blur={40} />
          <span style={{ position: 'relative', width: 52, height: 52, borderRadius: 26, background: 'rgba(246,242,234,.85)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="upload" size={22} /></span>
          <b style={{ position: 'relative', fontSize: 15, fontWeight: 600 }}>Select file</b>
        </button>
      : <div className="photo-tile empty" key={i}><Icon name="plus" size={24} /><span>{i + 1} of 2</span></div>
  return (
    <Step label="Add photos" back={edit ? '/profile/edit' : '/signup/preferences'} progress={edit ? undefined : 0.56} title="Add photos" sub="Add 2 photos to continue." cta={edit ? 'Save changes' : 'Continue'} canGo={p.length === 2}
      onNext={() => { set({ photos: p }); edit ? nav(-1) : nav('/signup/interests') }} error={err}>
      <div className="row" style={{ gap: 12, marginTop: -28 }}>{[0, 1].map(slot)}</div>
      <input ref={pick} type="file" accept="image/*" multiple hidden onChange={e => { add(e.target.files); e.target.value = '' }} />
      <input ref={cam} type="file" accept="image/*" capture="user" hidden onChange={e => { add(e.target.files); e.target.value = '' }} />
      <div className="divider-or">or</div>
      <Btn variant="secondary" icon="camera" onClick={() => cam.current?.click()} disabled={p.length >= 2}>Open Camera & Take Photo</Btn>
    </Step>
  )
}

/* 12 · Interests */
export function Interests() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [v, setV] = useState<string[]>(s.interests)
  const toggle = (o: string) => setV(v.includes(o) ? v.filter(x => x !== o) : [...v, o])
  return (
    <Step label="Interests" back="/signup/photos" progress={0.64} title="Interests" sub="Let everyone know what you’re interested in by adding it to your profile. Choose at least 3." canGo={v.length >= 3} onNext={() => { set({ interests: v }); nav('/signup/perfect') }}>
      <div style={{ marginTop: -14 }}><Chips label="Interests" options={INTERESTS} value={v} onToggle={toggle} /></div>
      <p className="counter" aria-live="polite">{v.length} selected</p>
    </Step>
  )
}

/* 14 · City (also used from Profile → Location) */
export function City({ edit }: { edit?: boolean }) {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [v, setV] = useState(s.city)
  const matches = v.trim() ? CITIES.filter(c => c.toLowerCase().startsWith(v.trim().toLowerCase()) && c !== v) : []
  return (
    <Step label="City" back={edit ? '/profile' : '/signup/interests'} progress={edit ? undefined : 0.8} title="Find your match in your city" sub="Enter your city of residence to get location-based recommendations."
      cta={edit ? 'Save changes' : 'Continue'} canGo={v.trim().length > 1} onNext={() => { set({ city: v.trim() }); edit ? nav(-1) : nav('/signup/ting-code') }}>
      <label className="field" style={{ marginTop: -14 }}>
        <Icon name="pin" size={22} />
        <span className="sr-only">City</span>
        <input autoFocus autoComplete="address-level2" placeholder="Lisboa" value={v} onChange={e => setV(e.target.value)} />
      </label>
      {matches.length > 0 && <div className="suggest" aria-label="Suggestions">{matches.slice(0, 4).map(c => <button type="button" key={c} className="chip" onClick={() => setV(c)}>{c}</button>)}</div>}
    </Step>
  )
}

/* 15 · Ting Code */
export function TingCode() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [d, setD] = useState<string[]>(s.tingCode ? s.tingCode.split('') : Array(5).fill(''))
  const [busy, setBusy] = useState(false)
  const [help, setHelp] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const put = (i: number, v: string) => {
    const c = v.replace(/\D/g, '').slice(-1); const n = [...d]; n[i] = c; setD(n)
    if (c && i < 4) refs.current[i + 1]?.focus()
  }
  const full = d.every(x => x)
  const finish = () => {
    setBusy(true)
    window.setTimeout(() => { set({ tingCode: d.join(''), device: { connected: true, battery: 82 } }); buzz([120, 80, 120]); nav('/signup/connected') }, 1600)
  }
  return (
    <Step label="Ting code" back="/signup/city" progress={1} title="My ting code is" cta={busy ? 'Connecting to your ting…' : 'Finish'} canGo={full && !busy} onNext={finish}>
      <div className="code big" role="group" aria-label="5-digit ting code">
        {d.map((v, i) => <input key={i} ref={el => { refs.current[i] = el }} className={i === 4 && v ? 'filled-last' : ''} value={v} inputMode="numeric" aria-label={`Digit ${i + 1}`} autoFocus={i === 0}
          onChange={e => put(i, e.target.value)} onKeyDown={e => { if (e.key === 'Backspace' && !v && i > 0) refs.current[i - 1]?.focus() }} />)}
      </div>
      <p className="helper" style={{ marginTop: 24 }}>Your ting code is on the back of the device. Hold the button until the light turns blue. <button type="button" onClick={() => setHelp(true)}>Didn’t receive a number?</button></p>
      <div className="card" style={{ marginTop: 48, display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px 16px 16px' }}>
        <span className="device-dot" style={{ background: 'var(--surface2)', marginTop: -28, marginBottom: -28 }}><i className={busy ? 'blink' : ''} style={{ background: busy ? '#7ab8ff' : '#7fd9b5', boxShadow: `0 0 12px ${busy ? '#7ab8ff' : '#7fd9b5'}` }} /></span>
        <span style={{ fontSize: 14, fontWeight: 500 }}>{busy ? 'Light is blue. Pairing…' : 'Hold until the light turns blue'}</span>
      </div>
      <Sheet open={help} onClose={() => setHelp(false)} label="Find your ting code">
        <h2>Can’t find your code?</h2>
        <p>Turn your ting over: the 5-digit code is printed under the clip. If the light doesn’t turn on, charge it for 10 minutes and try again.</p>
        <div className="btns"><Btn onClick={() => setHelp(false)}>Got it</Btn><Btn variant="outline" to="/trouble">Contact support</Btn></div>
      </Sheet>
    </Step>
  )
}

/* 37 · Ting Connected */
export function Connected() {
  const nav = useNavigate()
  const { s } = useApp()
  const fromHome = new URLSearchParams(useLocation().search).get('from') === 'home'
  useEffect(() => { buzz(160) }, [])
  return (
    <Screen dark label="Your ting is connected" glows={[{ x: 160, y: 300, size: 240, color: '#8fe3c3', opacity: 0.18, blur: 120 }, { x: 40, y: 140, size: 320, color: '#c4b5fd', opacity: 0.25 }]}>
      <div className="body center-stack" style={{ paddingTop: 96 }}>
        <Orb size={220} tone="night" dark />
        <h1 className="h1" style={{ marginTop: 60 }}>Your ting is connected</h1>
        <p className="sub">When someone compatible is near, your ting will vibrate gently on your back. That’s your cue to look around.</p>
        <div className="card" style={{ marginTop: 'auto', width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: 14, textAlign: 'left' }}>
          <span className="device-dot" style={{ background: 'var(--surface2)' }}><i style={{ background: '#c4b5fd', boxShadow: '0 0 12px #c4b5fd' }} /></span>
          <span style={{ flex: 1 }}><b style={{ display: 'block', fontWeight: 500 }}>ting · {s.tingCode || '39145'}</b><small style={{ color: 'var(--muted)', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 4, background: '#8fe3c3' }} />Connected · {s.device.battery}% battery</small></span>
          <Icon name="bluetooth" />
        </div>
      </div>
      <div className="foot"><Btn onClick={() => nav(fromHome ? '/home' : '/signup/permissions', { replace: fromHome })}>Continue</Btn></div>
    </Screen>
  )
}

/* 38 · Permissions */
export function Permissions() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const back = useBack('/signup/connected')
  const [p, setP] = useState(s.permissions)
  const all = p.location && p.bluetooth && p.notifications
  const rows: { k: keyof typeof p; icon: 'pin' | 'bluetooth' | 'bell'; t: string; d: string }[] = [
    { k: 'location', icon: 'pin', t: 'Location', d: 'To find people nearby and guide you to your match' },
    { k: 'bluetooth', icon: 'bluetooth', t: 'Bluetooth', d: 'To stay connected to your ting' },
    { k: 'notifications', icon: 'bell', t: 'Notifications', d: 'To know when you have a match' },
  ]
  return (
    <Screen label="Permissions">
      <div className="body">
        <TopBar back={back} />
        <h1 className="h1">A few permissions</h1>
        <p className="sub">ting needs these to find matches near you and stay connected to your wearable.</p>
        <div className="list" style={{ marginTop: 52 }}>
          {rows.map(r => (
            <div className="item" key={r.k}>
              <span className="ic"><Icon name={r.icon} /></span>
              <span className="t"><b>{r.t}</b><small>{r.d}</small></span>
              <Toggle label={r.t} on={p[r.k]} onChange={v => setP({ ...p, [r.k]: v })} />
            </div>
          ))}
        </div>
        <p className="helper">{!p.location || !p.bluetooth ? <span style={{ color: 'var(--danger)' }}>Without location and Bluetooth, ting can’t find people near you.</span> : 'You can change this anytime in Settings.'}</p>
      </div>
      <div className="foot"><Btn onClick={() => { set({ permissions: p }); nav('/signup/consent') }}>{all ? 'Allow and continue' : 'Continue'}</Btn></div>
    </Screen>
  )
}

/* 39 · Body Data Consent */
export function Consent() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const back = useBack('/signup/permissions')
  const [ok, setOk] = useState(s.consent)
  const [policy, setPolicy] = useState(false)
  const promises = ['Body data is only recorded during an interaction.', 'Your data is never shared with your match.', 'You can see, export or delete it anytime.']
  return (
    <Screen label="Your body, your data">
      <div className="body">
        <TopBar back={back} compact />
        <span className="ic" style={{ width: 64, height: 64, borderRadius: 32 }}><Icon name="shield" size={32} /></span>
        <h1 className="h1" style={{ marginTop: 20 }}>Your body, your data</h1>
        <p className="sub">ting reads your heartbeat, body temperature and posture to understand how you feel in a connection. Here’s our promise:</p>
        <ul style={{ listStyle: 'none', padding: 0, margin: '40px 0 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {promises.map(p => <li key={p} style={{ display: 'flex', gap: 12, fontSize: 15, lineHeight: '21px' }}><span style={{ width: 24, height: 24, flex: 'none', borderRadius: 12, background: 'var(--accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={12} /></span>{p}</li>)}
        </ul>
        <div style={{ marginTop: 'auto', paddingTop: 32 }}>
          <Check checked={ok} onChange={setOk}><span style={{ fontSize: 14 }}>I agree to the <a href="#policy" onClick={e => { e.preventDefault(); e.stopPropagation(); setPolicy(true) }} style={{ color: 'var(--link)' }}>Biometric Data Policy</a></span></Check>
        </div>
      </div>
      <div className="foot"><Btn disabled={!ok} onClick={() => { set({ consent: true, signedIn: true, onboarded: true }); nav('/questions') }}>I agree</Btn></div>
      <Sheet open={policy} onClose={() => setPolicy(false)} label="Biometric Data Policy">
        <h2>Biometric Data Policy</h2>
        <p>Your ting records heart rate, skin temperature and posture only while an interaction is running. The data stays encrypted on your phone and in your account, is never shown to the person you meet, and is used only to build your private summary. You can turn recording off, export or delete everything in Privacy & Data at any time.</p>
        <div className="btns"><Btn onClick={() => { setOk(true); setPolicy(false) }}>I agree</Btn><Btn variant="outline" onClick={() => setPolicy(false)}>Close</Btn></div>
      </Sheet>
    </Screen>
  )
}

/* Shortcut for testers: jump past onboarding with a ready profile */
export function useSkipOnboarding() {
  const { set } = useApp()
  const nav = useNavigate()
  return () => { set(demoProfile()); nav('/home') }
}

