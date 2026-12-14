import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BODY_QUESTION, PARTNER_QUESTION } from '../data'
import { Icon } from '../icons'
import { useApp, type Interaction } from '../state'
import { Avatar, Btn, IconBtn, NavBar, Options, Orb, Screen, Sheet, TopBar, useBack, useTimeout } from '../ui'

/* 16 · Hold on */
export function HoldOn() {
  return (
    <Screen dark label="A few questions" glows={[{ x: 40, y: 180, size: 320, color: '#8fe3c3', opacity: 0.28 }]}>
      <div className="body center-stack" style={{ paddingTop: 176 }}>
        <Orb size={260} tone="green" dark />
        <h1 className="h1 xl" style={{ marginTop: 90 }}>Hold on...</h1>
        <p className="sub">We have a few questions to ask you!</p>
      </div>
      <div className="foot"><Btn to="/questions/body">Let’s go</Btn></div>
    </Screen>
  )
}

function Question({ n, label, title, hint, options, value, onPick, next, back, glow }: { n: number; label: string; title: string; hint?: string; options: string[]; value: number | null; onPick: (i: number) => void; next: string; back: string; glow?: boolean }) {
  const goBack = useBack(back)
  return (
    <Screen label={label} glows={glow ? [{ x: 120, y: 280, size: 200, color: '#f7a588', opacity: 0.25, blur: 90 }] : undefined}>
      <div className="body">
        <TopBar back={goBack} step={`Question ${n} of 2`} />
        <h1 className="h1 md" style={{ marginTop: -12 }}>{title}</h1>
        {hint && <p className="sub">{hint}</p>}
        {!hint && <div style={{ display: 'flex', justifyContent: 'center', margin: '14px 0 -4px' }}><Orb size={150} /></div>}
        <div style={{ marginTop: hint ? 40 : 34 }}>
          <Options className="tight" label={title} options={options} value={value} onChange={(_, i) => onPick(i)} />
        </div>
      </div>
      <div className="foot"><Btn to={next} disabled={value === null}>Continue</Btn></div>
    </Screen>
  )
}

/* 17 · Body question */
export function BodyQuestion() {
  const { s, set } = useApp()
  return <Question n={1} label="Body question" glow title={BODY_QUESTION.q} options={BODY_QUESTION.options} value={s.answers.body} onPick={i => set({ answers: { ...s.answers, body: i } })} next="/questions/partner" back="/questions" />
}

/* 18 · Partner question */
export function PartnerQuestion() {
  const { s, set } = useApp()
  return <Question n={2} label="Question for your match" title={PARTNER_QUESTION.q} hint={PARTNER_QUESTION.hint} options={PARTNER_QUESTION.options} value={s.answers.partner} onPick={i => set({ answers: { ...s.answers, partner: i } })} next="/home" back="/questions/body" />
}

/* 19 · Processing */
export function Processing() {
  const nav = useNavigate()
  useTimeout(() => nav('/search', { replace: true }), 2800)
  return (
    <Screen dark label="Processing" glows={[{ x: 140, y: 300, size: 260, color: '#8fe3c3', opacity: 0.2, blur: 130 }, { x: 20, y: 160, size: 360, color: '#c4b5fd', opacity: 0.22, blur: 150 }]}>
      <div className="body center-stack" style={{ paddingTop: 176 }}>
        <div style={{ position: 'relative' }}>
          <div className="rings" style={{ left: '50%', top: '50%' }} aria-hidden="true"><i style={{ width: 340, height: 340, borderColor: 'rgba(243,240,250,.08)' }} /><i style={{ width: 300, height: 300, borderColor: 'rgba(243,240,250,.14)' }} /></div>
          <Orb size={260} tone="night" dark />
        </div>
        <h1 className="h1 xl" style={{ marginTop: 90 }}>Perfect!</h1>
        <p className="sub">Now let me process your data.</p>
        <div className="dots" style={{ marginTop: 45 }} role="status" aria-label="Processing"><i /><i /><i /></div>
      </div>
    </Screen>
  )
}

const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 19 ? 'Good afternoon' : 'Good evening' }

export function InteractionRow({ i, sub, right }: { i: Interaction; sub: string; right?: React.ReactNode }) {
  return (
    <Link className="item" to={`/summary/score?i=${i.id}`}>
      <Avatar size={40} gradient={i.gradient} photo={i.avatar} />
      <span className="t"><b>{i.name}</b><small>{sub}</small></span>
      {right ?? <Icon name="chevR" size={16} />}
    </Link>
  )
}

/* 40 · Home */
export function Home() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const [device, setDevice] = useState(false)
  const recent = s.interactions.filter(i => i.day >= 0).slice(0, 3)
  const start = () => nav(s.device.connected ? '/questions/processing' : '/device')
  return (
    <Screen label="Home" glows={[{ x: -120, y: 120, size: 260, color: '#7fd9b5', opacity: 0.25, blur: 130 }, { x: 200, y: -80, size: 320, color: '#b9a6fb', opacity: 0.35, blur: 130 }]}>
      <div className="body" style={{ paddingBottom: 120 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <Link to="/profile" aria-label="My profile" style={{ borderRadius: '50%' }}><Avatar size={44} photo={s.photos[0]} /></Link>
          <div style={{ flex: 1 }}>
            <div style={{ color: 'var(--muted)', fontSize: 13 }}>{greeting()}</div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: '-.01em' }}>Hi, {s.firstName || 'there'}</h1>
          </div>
          <IconBtn icon="bell" label="Notification settings" to="/profile/notifications" />
        </div>
        <button type="button" onClick={() => s.device.connected ? setDevice(true) : nav('/device')} aria-label={`Your ting: ${s.device.connected ? 'connected' : 'disconnected'}. Open device details`}
          style={{ border: 0, height: 120, borderRadius: 32, padding: '0 16px 0 20px', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', color: '#1e1a2b',
            background: s.device.connected ? 'linear-gradient(90deg,#b9a6fb 0%,#e6deff 50%,#7fd9b5 100%)' : 'linear-gradient(90deg,#dfd8cc,#eae4da)' }}>
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ opacity: 0.6, fontSize: 14, fontWeight: 500 }}>Your ting</span>
            <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-.03em' }}>{s.device.connected ? 'Connected' : 'Disconnected'}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500 }}><Icon name={s.device.connected ? 'battery' : 'wifiOff'} size={18} />{s.device.connected ? `${s.device.battery}% battery` : 'Tap to reconnect'}</span>
          </span>
          <Orb size={84} motion={s.device.connected ? 'breathe' : 'none'} style={s.device.connected ? undefined : { filter: 'grayscale(1)', opacity: 0.5 }} />
        </button>
        <div style={{ marginTop: 16, background: '#1e1a2b', color: '#f3eee6', borderRadius: 32, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600, letterSpacing: '-.03em' }}>Ready to meet someone?</h2>
          <p style={{ margin: 0, opacity: 0.7, fontSize: 14, lineHeight: '20px' }}>Turn on searching and ting will find people nearby who match your energy.</p>
          <Btn icon="search" onClick={start}>Start searching</Btn>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '24px 0 16px' }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, letterSpacing: '-.01em' }}>Recent interactions</h2>
          <Link to="/connections" style={{ color: 'var(--link)', fontSize: 14, fontWeight: 500, textDecoration: 'none' }}>See all</Link>
        </div>
        {recent.length ? <div className="list">{recent.map(i => <InteractionRow key={i.id} i={i} sub={`${i.when} · ${i.hasData ? `${i.score}% Ting Score` : 'No body data'}`} />)}</div>
          : <div className="card empty-state">Your interactions will show up here after your first meeting.</div>}
      </div>
      <div className="fade-bottom" />
      <div className="navbar-float"><NavBar /></div>
      <Sheet open={device} onClose={() => setDevice(false)} label="Your ting">
        <h2>ting · {s.tingCode || '39145'}</h2>
        <p>Connected over Bluetooth · {s.device.battery}% battery. It will vibrate gently on your back when someone compatible is near.</p>
        <div className="btns">
          <Btn icon="activity" onClick={() => { setDevice(false); window.setTimeout(() => window.dispatchEvent(new Event('ting:buzz')), 50) }}>Test vibration</Btn>
          <Btn variant="outline" icon="wifiOff" onClick={() => { set({ device: { ...s.device, connected: false } }); setDevice(false) }}>Simulate a disconnection</Btn>
        </div>
      </Sheet>
    </Screen>
  )
}

/* 45 · Connections */
export function Connections() {
  const { s } = useApp()
  const [f, setF] = useState<'all' | 'mutual' | 'pending'>('all')
  const list = s.interactions.filter(i => f === 'all' || i.status === f)
  const sub = (i: Interaction) => `${i.when} · ${i.status === 'mutual' ? 'You both want to meet again' : i.status === 'pending' ? `Waiting for ${i.pronoun === 'she' ? 'her' : i.pronoun === 'he' ? 'his' : 'their'} answer` : 'Interaction ended'}`
  return (
    <Screen label="Connections" glows={[{ x: 220, y: -80, size: 300, color: '#7fd9b5', opacity: 0.3, blur: 130 }]}>
      <div className="body" style={{ paddingBottom: 120 }}>
        <h1 className="h1" style={{ marginTop: 8 }}>Connections</h1>
        <div className="segmented" role="tablist" aria-label="Filter connections" style={{ margin: '22px 0 18px' }}>
          {(['all', 'mutual', 'pending'] as const).map(k => <button key={k} role="tab" type="button" aria-selected={f === k} onClick={() => setF(k)}>{k[0].toUpperCase() + k.slice(1)}</button>)}
        </div>
        {list.length ? (
          <div className="list">
            {list.map(i => <InteractionRow key={i.id} i={i} sub={sub(i)} right={<span className={`tag ${i.status === 'mutual' ? 'on' : ''}`}>{i.status === 'mutual' ? 'Mutual' : i.status === 'pending' ? 'Pending' : 'Ended'}</span>} />)}
          </div>
        ) : <div className="card empty-state">No {f} connections yet.</div>}
      </div>
      <div className="fade-bottom" />
      <div className="navbar-float"><NavBar /></div>
    </Screen>
  )
}

/* 49 · Ting Disconnected */
export function Disconnected() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const back = useBack('/home')
  const [busy, setBusy] = useState(false)
  const [help, setHelp] = useState(false)
  const steps = ['Hold the button on your ting for 3 seconds', 'Wait until the light turns blue', 'Keep Bluetooth on']
  const reconnect = () => { setBusy(true); window.setTimeout(() => { set({ device: { ...s.device, connected: true } }); nav('/signup/connected?from=home', { replace: true }) }, 1500) }
  return (
    <Screen label="Your ting got disconnected">
      <div className="body">
        <TopBar back={back} compact />
        <div style={{ position: 'relative', width: 120, height: 120, borderRadius: 38, background: 'var(--surface)', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <i style={{ width: 18, height: 18, borderRadius: 9, background: busy ? '#7ab8ff' : '#a39fae', boxShadow: busy ? '0 0 14px #7ab8ff' : 'none', transition: 'all .3s' }} />
          <span className="ic danger" style={{ position: 'absolute', top: -8, right: -8, background: '#d9573a', color: '#fff' }}><Icon name="wifiOff" /></span>
        </div>
        <h1 className="h1" style={{ marginTop: 34 }}>Your ting got disconnected</h1>
        <p className="sub">Make sure it’s charged and close to your phone.</p>
        <ol className="list" style={{ margin: '20px 0 0', listStyle: 'none', padding: '10px 20px' }}>
          {steps.map((t, k) => <li key={t} className="item" style={{ minHeight: 52 }}><span style={{ width: 28, height: 28, borderRadius: 14, background: '#e6deff', color: '#7c5cf0', fontWeight: 600, fontSize: 14, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{k + 1}</span><span style={{ fontSize: 15, lineHeight: '20px' }}>{t}</span></li>)}
        </ol>
      </div>
      <div className="foot">
        <Btn icon="bluetooth" onClick={reconnect} disabled={busy}>{busy ? 'Reconnecting…' : 'Reconnect'}</Btn>
        <Btn variant="outline" onClick={() => setHelp(true)}>Need help?</Btn>
      </div>
      <Sheet open={help} onClose={() => setHelp(false)} label="Help with your ting">
        <h2>Still not connecting?</h2>
        <p>Turn Bluetooth off and on, then hold the button for 10 seconds to restart your ting. If the light stays off, it needs charging.</p>
        <div className="btns"><Btn onClick={() => setHelp(false)}>Try again</Btn><Btn variant="outline" icon="message" onClick={() => { window.location.href = 'mailto:support@ting.app?subject=My%20ting%20won%E2%80%99t%20connect' }}>Contact support</Btn></div>
      </Sheet>
    </Screen>
  )
}
