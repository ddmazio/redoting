import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FEELINGS, PARTNER_QUESTION, PEOPLE } from '../data'
import { Icon } from '../icons'
import { buzz, useApp, type Interaction } from '../state'
import { Avatar, Btn, Chips, IconBtn, NavBar, Options, Orb, Rings, Screen, Sheet, TopBar, useBack, useTimeout } from '../ui'

function useCurrent() {
  const { s, person } = useApp()
  return person(s.current) ?? PEOPLE[0]
}

/* 28 · Searching */
export function Searching() {
  const nav = useNavigate()
  const { s, set } = useApp()
  useTimeout(() => {
    const next = PEOPLE.find(p => !s.passed.includes(p.id))
    if (!next) return nav('/search/none', { replace: true })
    set({ current: next.id })
    nav('/match', { replace: true })
  }, 3800)
  const dots = [
    { x: 60, y: 330, s: 22, c: '#ffb59a', d: 0 }, { x: 318, y: 300, s: 18, c: '#8fe3c3', d: 0.8 },
    { x: 330, y: 520, s: 26, c: '#c4b5fd', d: 1.6 }, { x: 96, y: 560, s: 16, c: '#efe8ff', d: 2.2 },
  ]
  return (
    <Screen dark label="Searching" glows={[{ x: 60, y: 240, size: 300, color: '#8fe3c3', opacity: 0.22 }]}>
      <div className="body center-stack" style={{ paddingTop: 74 }}>
        <h1 className="h1" aria-live="polite">Searching<span className="sr-only"> for people nearby</span>…</h1>
        <div style={{ position: 'relative', marginTop: 186 }}>
          <Rings sizes={[]} pulse />
          <div className="rings" aria-hidden="true">{[380, 290, 200].map((w, i) => <i key={w} style={{ width: w, height: w, borderColor: `rgba(196,181,253,${[0.06, 0.1, 0.16][i]})` }} />)}</div>
          <Orb size={150} tone="night" dark />
        </div>
      </div>
      {dots.map((d, i) => <i key={i} aria-hidden="true" style={{ position: 'absolute', zIndex: 2, left: d.x, top: d.y, width: d.s, height: d.s, borderRadius: '50%', background: d.c, boxShadow: `0 0 14px ${d.c}b3`, animation: `dot 2.8s ${d.d}s ease-in-out infinite` }} />)}
      <div className="foot with-nav" style={{ alignItems: 'center' }}><NavBar /></div>
    </Screen>
  )
}

/* 48 · Nobody Nearby */
export function NobodyNearby() {
  const nav = useNavigate()
  const { set, notify } = useApp()
  return (
    <Screen dark label="No one nearby">
      <div className="body center-stack" style={{ paddingTop: 136 }}>
        <div style={{ position: 'relative' }}>
          <div className="rings" aria-hidden="true">{[380, 290, 200].map((w, i) => <i key={w} style={{ width: w, height: w, borderColor: `rgba(196,181,253,${[0.06, 0.1, 0.16][i]})` }} />)}</div>
          <Orb size={120} tone="night" dark style={{ opacity: 0.45 }} />
        </div>
        <h1 className="h1" style={{ marginTop: 'auto', fontSize: 30, lineHeight: '34px' }}>No one nearby right now</h1>
        <p className="sub">Try again later, or turn on notifications and we’ll tell you when someone shows up.</p>
      </div>
      <div className="foot">
        <Btn icon="bell" onClick={() => { set({ notifyWhenNearby: true }); notify({ app: 'ting', title: 'You’re on the list', body: 'We’ll let you know when someone compatible is nearby.' }); nav('/home') }}>Notify me</Btn>
        <Btn variant="outline" icon="refresh" onClick={() => { set({ passed: [] }); nav('/search', { replace: true }) }}>Try again</Btn>
      </div>
    </Screen>
  )
}

function Photo({ p, w, h, r, big }: { p: (typeof PEOPLE)[number]; w: number | string; h: number; r: number; big?: boolean }) {
  return (
    <div style={{ position: 'relative', width: w, height: h, borderRadius: r, background: '#2a2539', overflow: 'hidden', flex: 'none' }}>
      <i style={{ position: 'absolute', left: -60, top: -40, width: big ? 354 : 260, height: big ? 354 : 260, borderRadius: '50%', background: big ? '#c4b5fd' : p.gradient[0], filter: 'blur(60px)', opacity: 0.9 }} />
      <i style={{ position: 'absolute', left: big ? 124 : 90, top: big ? 152 : 120, width: big ? 336 : 240, height: big ? 336 : 240, borderRadius: '50%', background: p.gradient[1], filter: 'blur(60px)', opacity: 0.85 }} />
      <i style={{ position: 'absolute', left: -40, top: big ? 228 : 180, width: big ? 283 : 200, height: big ? 283 : 200, borderRadius: '50%', background: big ? '#8fe3c3' : '#c4b5fd', filter: 'blur(60px)', opacity: 0.7 }} />
      {p.photo
        ? <img src={p.photo} alt={`${p.first}, ${p.age}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%' }} />
        : <span style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', color: '#15121e', opacity: 0.35 }}><Icon name="user" size={96} /></span>}
      <span style={{ position: 'absolute', left: 16, top: 16, display: 'inline-flex', gap: 6, alignItems: 'center', padding: '7px 12px 7px 10px', borderRadius: 16, background: 'rgba(21,18,30,.7)', color: '#f3f0fa', fontSize: 13, fontWeight: 500, backdropFilter: 'blur(12px)' }}><Icon name="pin" size={14} />{p.distance}m away</span>
    </div>
  )
}

function MatchActions({ onPass, onLike, name }: { onPass: () => void; onLike: () => void; name: string }) {
  return (
    <div style={{ display: 'flex', gap: 24, justifyContent: 'center' }}>
      <button type="button" className="round" style={{ background: '#2a2539', color: '#f3f0fa' }} onClick={onPass} aria-label={`Pass on ${name}`}><Icon name="x" size={28} /></button>
      <button type="button" className="round" style={{ background: '#c4b5fd', color: '#15121e' }} onClick={onLike} aria-label={`I want to meet ${name}`}><Icon name="heart" size={28} /></button>
    </div>
  )
}

function usePassLike() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const p = useCurrent()
  return {
    pass: () => { set({ passed: [...new Set([...s.passed, p.id])], current: null }); nav('/search', { replace: true }) },
    like: () => nav('/match/waiting'),
  }
}

/* 29 · Match */
export function Match() {
  const nav = useNavigate()
  const p = useCurrent()
  const { pass, like } = usePassLike()
  useEffect(() => { buzz([200, 100, 200]) }, [])
  return (
    <Screen dark label="You have a match" glows={[{ x: 200, y: 260, size: 280, color: '#8fe3c3', opacity: 0.18 }, { x: -60, y: 120, size: 300, color: '#ffb59a', opacity: 0.18 }]}>
      <div className="body center-stack" style={{ paddingTop: 48 }}>
        <h1 className="h1" aria-live="polite">You have a match!</h1>
        <button type="button" onClick={() => nav('/match/profile')} aria-label={`See ${p.first}’s profile`} style={{ border: 0, padding: 0, background: 'none', borderRadius: 44, marginTop: 26 }}><Photo p={p} w={250} h={300} r={44} /></button>
        <h2 style={{ margin: '20px 0 0', fontSize: 26, fontWeight: 600, letterSpacing: '-.03em' }}>{p.name}, {p.age}</h2>
        <div className="row" style={{ gap: 12, width: '100%', marginTop: 14, textAlign: 'left' }}>
          <div className="stat" style={{ background: 'linear-gradient(90deg,#c4b5fd,#dcd2ff 50%,#8fe3c3)', color: '#15121e' }}><b>{p.match}%</b><span style={{ opacity: 0.65 }}>good match</span></div>
          <div className="stat" style={{ background: '#1f1b2b' }}><b>+{p.traits.length}</b><span style={{ color: '#a39db8' }}>traits in common</span></div>
        </div>
        <div style={{ marginTop: 24 }}><MatchActions onPass={pass} onLike={like} name={p.first} /></div>
      </div>
      <div className="foot with-nav" style={{ alignItems: 'center' }}><NavBar /></div>
    </Screen>
  )
}

/* 41 · Match Profile */
export function MatchProfile() {
  const { s } = useApp()
  const p = useCurrent()
  const back = useBack('/match')
  const { pass, like } = usePassLike()
  const q = s.answers.partner ?? 0
  return (
    <Screen dark label={`${p.first}’s profile`} glows={[{ x: -80, y: 80, size: 300, color: '#ffb59a', opacity: 0.18 }]}>
      <div className="body" style={{ paddingBottom: 140 }}>
        <TopBar back={back} compact />
        <Photo p={p} w="100%" h={380} r={40} big />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '18px 0' }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 600, letterSpacing: '-.03em' }}>{p.name}, {p.age}</h1>
          <span style={{ padding: '6px 12px', borderRadius: 16, background: 'linear-gradient(90deg,#c4b5fd,#efe8ff 50%,#8fe3c3)', color: '#15121e', fontSize: 13, fontWeight: 600 }}>{p.match}% match</span>
        </div>
        <section className="card" style={{ padding: '18px 20px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ color: 'var(--muted)', fontSize: 13, fontWeight: 500 }}>You asked</span>
          <p style={{ margin: 0, fontSize: 17, lineHeight: '23px', fontWeight: 500 }}>{PARTNER_QUESTION.options[q]}</p>
          <div style={{ background: '#efe8ff', color: '#15121e', borderRadius: 20, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ opacity: 0.55, fontSize: 12, fontWeight: 500 }}>{p.first} answered</span>
            <span style={{ fontSize: 16, lineHeight: '22px' }}>{p.answers[q]}</span>
          </div>
        </section>
        <h2 style={{ margin: '18px 0 12px', fontSize: 17, fontWeight: 600 }}>{p.traits.length} traits in common</h2>
        <Chips label="Traits in common" options={p.traits} value={p.traits} />
      </div>
      <div className="fade-bottom" style={{ height: 180 }} />
      <div style={{ position: 'absolute', zIndex: 4, left: 0, right: 0, bottom: 44 }}><MatchActions onPass={pass} onLike={like} name={p.first} /></div>
    </Screen>
  )
}

/* 42 · Waiting */
export function Waiting() {
  const nav = useNavigate()
  const { s, set, notify } = useApp()
  const p = useCurrent()
  useTimeout(() => {
    if (p.accepts) {
      buzz([200, 100, 200, 100, 300])
      notify({ app: 'ting', title: `${p.first} said yes!`, body: `${p.pronoun === 'she' ? 'She' : p.pronoun === 'he' ? 'He' : 'They'}’s ${p.distance}m away. Follow the map to meet.` })
      nav('/match/tracking', { replace: true })
    } else {
      set({ passed: [...new Set([...s.passed, p.id])] })
      nav('/match/declined', { replace: true })
    }
  }, 4200)
  return (
    <Screen dark label={`Waiting for ${p.first}`} glows={[{ x: 40, y: 200, size: 320, color: '#c4b5fd', opacity: 0.2 }]}>
      <div className="body center-stack" style={{ paddingTop: 246 }}>
        <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
          <Avatar size={96} photo={s.photos[0]} style={{ border: '4px solid #15121e' }} />
          <i style={{ width: 70, height: 2, background: 'rgba(196,181,253,.5)' }} />
          <Avatar size={96} gradient={['#ffb59a', '#8fe3c3']} photo={p.avatar} style={{ border: '4px solid #15121e' }} />
          <Orb size={44} tone="night" dark style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -22, marginTop: -22 }} />
        </div>
        <h1 className="h1" style={{ marginTop: 74 }} aria-live="polite">Waiting for {p.first}...</h1>
        <p className="sub">We’ll let you know as soon as {p.pronoun} says yes.</p>
        <div className="dots" style={{ marginTop: 60 }} aria-hidden="true"><i /><i /><i /></div>
      </div>
      <div className="foot"><Btn variant="outline" onClick={() => nav('/search', { replace: true })}>Cancel</Btn></div>
    </Screen>
  )
}

/* 47 · Match Declined */
export function Declined() {
  const p = useCurrent()
  return (
    <Screen dark label="This match didn’t happen" glows={[{ x: 60, y: 200, size: 300, color: '#8fe3c3', opacity: 0.16 }]}>
      <div className="body center-stack" style={{ paddingTop: 176 }}>
        <Orb size={200} tone="green" dark style={{ opacity: 0.55 }} />
        <h1 className="h1 lg" style={{ marginTop: 70 }}>This match didn’t happen</h1>
        <p className="sub">{p.first} isn’t available right now. Don’t worry, there’s someone out there for you.</p>
      </div>
      <div className="foot"><Btn icon="search" to="/search" replace>Keep searching</Btn></div>
    </Screen>
  )
}

/* Map shared by tracking, arrival and safety */
const ROUTE = 'M100 520 L100 470 C110 410 150 360 200 330 C250 300 285 250 300 206'
function MapView({ progress = 0, arrived }: { progress?: number; arrived?: boolean }) {
  const ref = useRef<SVGPathElement>(null)
  const [pt, setPt] = useState({ x: 100, y: 470 })
  const p = useCurrent()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const len = el.getTotalLength()
    const start = 50
    const at = arrived ? len - 58 : start + (len - start - 22) * progress
    const q = el.getPointAtLength(at)
    setPt({ x: q.x, y: q.y })
  }, [progress, arrived])
  return (
    <div className="map" aria-hidden="true">
      <svg className="streets" width="402" height="560" viewBox="0 0 402 560">
        <rect x="292" y="120" width="92" height="70" rx="8" fill="#2a2340" />
        <rect x="20" y="20" width="70" height="90" rx="8" fill="#2a2340" />
        <rect x="170" y="420" width="90" height="70" rx="8" fill="#211c30" />
        <g stroke="#332c47" strokeWidth="11" fill="none" strokeLinecap="round">
          <path d="M-20 150 L430 110" /><path d="M-20 400 L430 330" /><path d="M140 -20 L210 600" /><path d="M330 -20 L260 600" /><path d="M-20 560 L200 250 L430 40" />
        </g>
        <g stroke="#221d30" strokeWidth="5" fill="none"><path d="M-10 260 L420 220" /><path d="M60 -10 L90 570" /><path d="M-10 480 L420 450" /><path d="M380 -10 L400 570" /></g>
        <path d={ROUTE} stroke="#c4b5fd" strokeWidth="18" fill="none" opacity=".35" style={{ filter: 'blur(14px)' }} />
        <path ref={ref} d={ROUTE} stroke="#c4b5fd" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M70 560 L100 520" stroke="#c4b5fd" strokeOpacity=".35" strokeWidth="7" strokeLinecap="round" />
      </svg>
      <span className="lbl" style={{ left: 118, top: 120 }}>UNION</span>
      <span className="lbl" style={{ left: 150, top: 430 }}>STREET</span>
      <span className="lbl" style={{ left: 262, top: 300 }}>LOWER VAILSBURG</span>
      <Avatar size={52} gradient={p.gradient} photo={p.avatar} className="pin-avatar" style={{ left: 300, top: 180, position: 'absolute' }} />
      <span className="pin-label" style={{ left: 303, top: 212 }}>{p.first}</span>
      <span className="me" style={{ left: pt.x, top: pt.y }}><Icon name="nav" size={20} /></span>
    </div>
  )
}

/* 30 · Match Tracking */
export function Tracking() {
  const nav = useNavigate()
  const back = useBack('/home')
  const p = useCurrent()
  const [t, setT] = useState(0)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const DURATION = 10
  useEffect(() => {
    if (confirmEnd) return
    if (t >= DURATION) { buzz(300); nav('/match/arrived', { replace: true }); return }
    const id = window.setTimeout(() => setT(x => x + 1), 1000)
    return () => window.clearTimeout(id)
  }, [t, nav, confirmEnd])
  const mins = Math.max(1, Math.ceil(7 * (1 - t / DURATION)))
  return (
    <Screen dark label="Match tracking">
      <MapView progress={t / DURATION} />
      <div className="top-actions"><IconBtn icon="chevL" label="Back" onClick={back} /><IconBtn icon="shield" label="Safety" to="/match/safety" /></div>
      <div className="map-sheet">
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-.03em' }}>Match Tracking</h1>
        <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Avatar size={28} gradient={p.gradient} photo={p.avatar} /><span style={{ fontSize: 18, fontWeight: 500 }}>{p.name}</span></div>
          <i style={{ width: 2, height: 30, background: 'rgba(196,181,253,.45)', margin: '6px 0 6px 13px' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <i style={{ width: 28, height: 28, borderRadius: 14, border: '3px solid #c4b5fd', boxShadow: '0 0 12px rgba(196,181,253,.5)' }} />
            <span><small style={{ display: 'block', color: 'var(--muted)', fontSize: 13 }}>Time to get to {p.first}</small><b style={{ fontSize: 22, fontWeight: 500 }} aria-live="polite">{mins} minute{mins > 1 ? 's' : ''}</b></span>
          </div>
        </div>
        <div style={{ marginTop: 'auto', paddingBottom: 48 }}><Btn variant="outline" onClick={() => setConfirmEnd(true)}>End match</Btn></div>
      </div>
      <Sheet open={confirmEnd} onClose={() => setConfirmEnd(false)} label="End this match?">
        <h2>End this match?</h2>
        <p>{p.first} will be told the meeting was cancelled. You can tell us why.</p>
        <div className="btns"><Btn onClick={() => nav('/match/report', { replace: true })}>End match</Btn><Btn variant="outline" onClick={() => setConfirmEnd(false)}>Keep going</Btn></div>
      </Sheet>
    </Screen>
  )
}

/* 31 · Arrived */
export function Arrived() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const back = useBack('/home')
  const p = useCurrent()
  const start = () => {
    const today = (new Date().getDay() + 6) % 7
    const it: Interaction = { id: `i-${Date.now()}`, name: p.name, first: p.first, pronoun: p.pronoun, gradient: p.gradient, day: today, when: 'Today', score: 0, status: 'pending', feelings: [], seeAgain: null, hasData: s.privacy.record, seconds: 0, avatar: p.avatar }
    set({ interactions: [it, ...s.interactions], live: { startedAt: Date.now(), interactionId: it.id } })
    nav('/live', { replace: true })
  }
  return (
    <Screen dark label="You found each other">
      <MapView arrived />
      <div className="top-actions"><IconBtn icon="chevL" label="Back" onClick={back} /><IconBtn icon="shield" label="Safety" to="/match/safety" /></div>
      <div className="map-sheet">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ width: 32, height: 32, borderRadius: 16, background: '#c4b5fd', color: '#15121e', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={18} /></span><h1 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-.03em' }}>Tang complete!</h1></div>
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 14, padding: 12, borderRadius: 26, background: 'var(--surface2)' }}><Avatar size={48} gradient={p.gradient} photo={p.avatar} /><b style={{ fontSize: 18, fontWeight: 500 }}>{p.name}</b></div>
        <p style={{ margin: '18px 0 0', fontSize: 17, fontWeight: 500 }}>You made it to your ting match!</p>
        <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 15 }}>Enjoy your time with {p.first}!</p>
        <div style={{ marginTop: 'auto', paddingBottom: 48 }}><Btn icon="play" onClick={start}>Start interaction</Btn></div>
      </div>
    </Screen>
  )
}

/* 46 · Safety */
export function Safety() {
  const nav = useNavigate()
  const back = useBack('/match/tracking')
  const { s, set, notify } = useApp()
  const p = useCurrent()
  const [block, setBlock] = useState(false)
  const share = async () => {
    const text = `I’m meeting ${p.name} through ting. Follow my live location until the meeting ends.`
    try { if (navigator.share) { await navigator.share({ title: 'ting · live location', text }); return } } catch { return }
    notify({ app: 'ting', title: 'Meeting shared', body: 'Your friend can follow your live location until the meeting ends.' })
  }
  const rows = [
    { icon: 'users' as const, t: 'Share my meeting with a friend', d: 'They’ll see your live location until it ends', on: share },
    { icon: 'x' as const, t: `Block ${p.first}`, d: `${p.pronoun === 'she' ? 'She' : p.pronoun === 'he' ? 'He' : 'They'} won’t be able to find you again`, on: () => setBlock(true) },
    { icon: 'flag' as const, t: `Report ${p.first}`, d: 'Tell us what happened', on: () => nav('/match/report') },
  ]
  return (
    <Screen dark label="Safety">
      <MapView progress={0.3} />
      <div className="top-actions"><IconBtn icon="chevL" label="Back" onClick={back} /></div>
      <div className="scrim" onClick={back} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Safety" style={{ background: '#1f1b2b', padding: '32px 24px 48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <span className="ic" style={{ background: '#c4b5fd', color: '#15121e' }}><Icon name="shield" /></span>
          <span><h2>Safety</h2><small style={{ color: 'var(--muted)', fontSize: 13 }}>You’re meeting {p.name}</small></span>
        </div>
        <a className="item" href="tel:112" style={{ border: 0 }}>
          <span className="ic" style={{ background: 'rgba(255,142,110,.18)', color: '#ff8e6e' }}><Icon name="phone" /></span>
          <span className="t"><b style={{ color: '#ff8e6e' }}>Call emergency services</b><small>112</small></span>
        </a>
        {rows.map(r => (
          <button type="button" key={r.t} className="item" style={{ border: 0 }} onClick={r.on}>
            <span className="ic"><Icon name={r.icon} /></span>
            <span className="t"><b>{r.t}</b><small>{r.d}</small></span>
          </button>
        ))}
        <div style={{ marginTop: 14 }}><Btn variant="outline" onClick={back}>Cancel</Btn></div>
      </div>
      <Sheet open={block} onClose={() => setBlock(false)} label={`Block ${p.first}?`}>
        <h2>Block {p.first}?</h2>
        <p>The meeting ends now and {p.first} won’t be able to find or match with you again.</p>
        <div className="btns">
          <Btn onClick={() => { set({ passed: [...new Set([...s.passed, p.id])], current: null }); notify({ app: 'ting', title: `${p.first} is blocked`, body: 'You won’t be matched again. Take care of yourself.' }); nav('/home', { replace: true }) }}>Block</Btn>
          <Btn variant="outline" onClick={() => setBlock(false)}>Cancel</Btn>
        </div>
      </Sheet>
    </Screen>
  )
}

/* 32 · Report */
export function Report() {
  const nav = useNavigate()
  const back = useBack('/home')
  const { s, set, notify } = useApp()
  const [t, setT] = useState('')
  const send = () => {
    set({ passed: [...new Set([...s.passed, s.current ?? ''])].filter(Boolean), current: null })
    notify({ app: 'ting', title: 'Thanks for telling us', body: 'Our safety team reads every report within 24 hours.' })
    nav('/home', { replace: true })
  }
  return (
    <Screen label="You ended the match" glows={[{ x: 180, y: -100, size: 300, color: '#f7a588', opacity: 0.14, blur: 130 }]}>
      <div className="body">
        <TopBar back={back} compact />
        <h1 className="h1 lg" style={{ marginTop: 14 }}>You ended the match...</h1>
        <p className="sub">Help us understand why you ended this match. Use the space below to tell us more about it:</p>
        <label className="sr-only" htmlFor="report">What happened</label>
        <textarea id="report" className="area" style={{ marginTop: 40 }} maxLength={500} value={t} onChange={e => setT(e.target.value)} placeholder="Type here what you need to tell us!" />
        <div className="count" aria-live="polite">{t.length} / 500</div>
      </div>
      <div className="foot"><Btn icon="send" disabled={!t.trim()} onClick={send}>Send</Btn><Btn variant="outline" onClick={() => nav('/home', { replace: true })}>Skip</Btn></div>
    </Screen>
  )
}

/* 43 · Interaction Live */
export function Live() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const p = useCurrent()
  const startedAt = s.live.startedAt ?? Date.now()
  const [now, setNow] = useState(Date.now())
  const [sig, setSig] = useState({ bpm: 84, temp: 36.6, posture: 0 })
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(Date.now())
      setSig(v => ({
        bpm: Math.round(Math.min(112, Math.max(70, v.bpm + (Math.random() - 0.45) * 6))),
        temp: +Math.min(37.3, Math.max(36.3, v.temp + (Math.random() - 0.45) * 0.08)).toFixed(1),
        posture: Math.min(2, v.posture + (Math.random() < 0.06 ? 1 : 0)),
      }))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])
  const sec = Math.floor((now - startedAt) / 1000)
  const clock = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
  const end = () => {
    set({ interactions: s.interactions.map(i => i.id === s.live.interactionId ? { ...i, seconds: sec } : i) })
    nav('/after', { replace: true })
  }
  const recording = s.privacy.record
  return (
    <Screen dark label="Interaction live" glows={[{ x: 200, y: 320, size: 280, color: '#8fe3c3', opacity: 0.2 }, { x: -60, y: 200, size: 300, color: '#ffb59a', opacity: 0.2 }]}>
      <div className="body center-stack" style={{ paddingTop: 8 }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px 8px 12px', borderRadius: 18, background: 'var(--surface)', fontSize: 13, fontWeight: 500 }}>
            <i style={{ width: 8, height: 8, borderRadius: 4, background: recording ? '#ffb59a' : '#6c6684', boxShadow: recording ? '0 0 8px #ffb59a' : 'none', animation: recording ? 'dot 1.6s infinite' : 'none' }} />{recording ? 'Recording' : 'Not recording'}
          </span>
          <IconBtn icon="shield" label="Safety" to="/match/safety" />
        </div>
        <div style={{ fontSize: 64, fontWeight: 500, letterSpacing: '-.04em', marginTop: 20, fontVariantNumeric: 'tabular-nums' }} role="timer" aria-label={`Interaction time ${clock}`}>{clock}</div>
        <p className="sub" style={{ margin: 0 }}>with {p.name}</p>
        <Orb size={230} tone="night" dark motion="beat" beat={sig.bpm} style={{ marginTop: 32 }} />
        {recording ? (
          <div className="signals" style={{ width: '100%', marginTop: 38, textAlign: 'left' }}>
            <div><Icon name="activity" style={{ color: '#ffb59a' }} /><b>{sig.bpm}</b><span>bpm</span></div>
            <div><Icon name="thermo" style={{ color: '#8fe3c3' }} /><b>{sig.temp.toFixed(1)}°</b><span>temp</span></div>
            <div><Icon name="posture" style={{ color: '#c4b5fd' }} /><b>{['Neutral', 'Open', 'Leaning'][sig.posture]}</b><span>posture</span></div>
          </div>
        ) : <p className="sub" style={{ marginTop: 38 }}>Body data recording is off. Turn it on in Privacy & Data to get a summary.</p>}
        <p style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--muted)', fontSize: 13, margin: '24px 0 0' }}><Icon name="lock" size={14} />Only you can see this.</p>
      </div>
      <div className="foot"><Btn variant="secondary" icon="stop" onClick={end}>End interaction</Btn></div>
    </Screen>
  )
}

/* 44 · After the Meeting */
export function After() {
  const nav = useNavigate()
  const { s, set, notify } = useApp()
  const p = useCurrent()
  const [feel, setFeel] = useState<string[]>([])
  const [again, setAgain] = useState<number | null>(null)
  const id = s.live.interactionId
  const score = useMemo(() => p.id === 'carlos' ? 80 : 55 + Math.round(Math.random() * 35), [p.id])
  const finish = () => {
    const yes = again === 0
    const status = yes ? (p.accepts ? 'mutual' : 'pending') : 'ended'
    set({ interactions: s.interactions.map(i => i.id === id ? { ...i, feelings: feel, seeAgain: yes, status, score } : i), live: { startedAt: null, interactionId: null }, current: null })
    if (status === 'mutual') window.setTimeout(() => notify({ app: 'ting', title: 'It’s mutual!', body: `${p.first} also wants to see you again. Find ${p.pronoun === 'she' ? 'her' : p.pronoun === 'he' ? 'him' : 'them'} in Connections.` }), 1600)
    nav(`/summary/score?i=${id ?? 'i-carlos'}`, { replace: true })
  }
  return (
    <Screen dark label="How did it feel" glows={[{ x: 120, y: -60, size: 300, color: '#8fe3c3', opacity: 0.22 }]}>
      <div className="body" style={{ paddingTop: 16 }}>
        <Orb size={72} tone="night" dark />
        <h1 className="h1" style={{ marginTop: 18 }}>How did it feel?</h1>
        <p className="sub">Only you will see this. Choose all that apply.</p>
        <div style={{ marginTop: 33 }}><Chips label="How it felt" options={FEELINGS} value={feel} onToggle={o => setFeel(feel.includes(o) ? feel.filter(x => x !== o) : [...feel, o])} /></div>
        <h2 style={{ margin: '48px 0 0', fontSize: 22, lineHeight: '26px', fontWeight: 600, letterSpacing: '-.01em' }}>Would you like to see {p.first} again?</h2>
        <p className="sub">{p.pronoun === 'she' ? 'She' : p.pronoun === 'he' ? 'He' : 'They'} won’t know unless you both say yes.</p>
        <div style={{ marginTop: 16 }}><Options className="tight" label={`See ${p.first} again`} options={['Yes, I’d love to', 'Not right now']} value={again} onChange={(_, i) => setAgain(i)} /></div>
      </div>
      <div className="foot"><Btn icon="sparkle" disabled={again === null} onClick={finish}>See my summary</Btn></div>
    </Screen>
  )
}
