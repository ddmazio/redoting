import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GENDERS, INTERESTS, LANGUAGES, LOOKING_FOR } from '../data'
import { Icon, type IconName } from '../icons'
import { useApp } from '../state'
import { Avatar, Btn, Chips, IconBtn, NavBar, Screen, Sheet, Toggle, TopBar, useBack, useToast } from '../ui'

/* 33 · My Profile */
export function Profile() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const back = useBack('/home')
  const [out, setOut] = useState(false)
  const items: { to: string; icon: IconName; t: string }[] = [
    { to: '/profile/edit', icon: 'user', t: 'Edit Profile' },
    { to: '/profile/preferences', icon: 'heart', t: 'Interests & preferences' },
    { to: '/profile/language', icon: 'globe', t: 'Languages' },
    { to: '/profile/location', icon: 'pin', t: 'Location' },
    { to: '/profile/notifications', icon: 'bell', t: 'Notifications' },
    { to: '/profile/privacy', icon: 'shield', t: 'Privacy & Data' },
  ]
  return (
    <Screen label="My profile" glows={[{ x: -80, y: 40, size: 320, color: '#b9a6fb', opacity: 0.14 }]}>
      <div className="body" style={{ paddingBottom: 120 }}>
        <TopBar back={back} title="My Profile" right={<IconBtn icon="sliders" label="Interests and preferences" to="/profile/preferences" />} compact />
        <div className="card" style={{ position: 'relative', overflow: 'hidden', borderRadius: 36, padding: '40px 20px 38px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <i className="glow" style={{ left: -60, top: -80, width: 240, height: 240, background: 'radial-gradient(closest-side,#b9a6fb,transparent)', opacity: 0.5 }} />
          <i className="glow" style={{ left: 220, top: 120, width: 220, height: 220, background: 'radial-gradient(closest-side,#7fd9b5,transparent)', opacity: 0.45 }} />
          <i className="glow" style={{ left: 260, top: -90, width: 160, height: 160, background: 'radial-gradient(closest-side,#f7a588,transparent)', opacity: 0.35 }} />
          <Link to="/profile/photos" style={{ position: 'relative' }} aria-label="Change profile photos">
            <Avatar size={96} photo={s.photos[0]} />
            <span style={{ position: 'absolute', right: -2, bottom: 0, width: 32, height: 32, borderRadius: 16, background: '#b9a6fb', border: '3px solid #f3eee6', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#1e1a2b' }}><Icon name="camera" size={16} /></span>
          </Link>
          <div style={{ position: 'relative', textAlign: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600, letterSpacing: '-.03em' }}>{[s.firstName || 'Tessa', s.lastName].filter(Boolean).join(' ')}</h2>
            <span style={{ color: 'var(--muted)', fontSize: 14 }}>{s.email || s.username || `${s.phoneCountry} ${s.phone}`}</span>
          </div>
        </div>
        <nav className="list" style={{ marginTop: 24 }} aria-label="Settings">
          {items.map(i => <Link key={i.to} className="item" to={i.to}><span className="ic sm"><Icon name={i.icon} size={18} /></span><span className="t"><b>{i.t}</b></span><Icon name="chevR" size={16} /></Link>)}
        </nav>
        <div className="list" style={{ marginTop: 14 }}>
          <button type="button" className="item" onClick={() => setOut(true)}><span className="ic sm" style={{ background: 'rgba(247,165,136,.16)', color: '#e2704b' }}><Icon name="logout" size={18} /></span><span className="t"><b style={{ color: '#d0623f' }}>Log Out</b></span><Icon name="chevR" size={16} /></button>
        </div>
      </div>
      <div className="fade-bottom" />
      <div className="navbar-float"><NavBar /></div>
      <Sheet open={out} onClose={() => setOut(false)} label="Log out?">
        <h2>Log out of ting?</h2>
        <p>Your ting stays paired. You’ll need a code sent to your phone to sign back in.</p>
        <div className="btns"><Btn onClick={() => { set({ signedIn: false }); nav('/sign-in', { replace: true }) }}>Log out</Btn><Btn variant="outline" onClick={() => setOut(false)}>Cancel</Btn></div>
      </Sheet>
    </Screen>
  )
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><span className="label" style={{ margin: 0 }}>{label}</span>{children}</label>
}

/* 34 · Edit Profile */
export function EditProfile() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const back = useBack('/profile')
  const [f, setF] = useState({ firstName: s.firstName, lastName: s.lastName, username: s.username, email: s.email, phone: s.phone, phoneCountry: s.phoneCountry, birth: s.birth.y ? `${s.birth.y}-${s.birth.m}-${s.birth.d}` : '', gender: s.gender })
  const [pw, setPw] = useState(false)
  const emailOk = !f.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)
  const ok = f.firstName.trim().length > 1 && emailOk
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })
  const save = () => {
    const [y = '', m = '', d = ''] = f.birth.split('-')
    set({ firstName: f.firstName.trim(), lastName: f.lastName.trim(), username: f.username.startsWith('@') || !f.username ? f.username : '@' + f.username, email: f.email.trim(), phone: f.phone, phoneCountry: f.phoneCountry, birth: { y, m, d }, gender: f.gender })
    nav(-1)
  }
  return (
    <Screen label="Edit profile" glows={[{ x: 200, y: -60, size: 300, color: '#7fd9b5', opacity: 0.14 }]}>
      <form className="body" onSubmit={e => { e.preventDefault(); if (ok) save() }}>
        <TopBar back={back} title="Edit Profile" compact />
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
          <Link to="/profile/photos" style={{ position: 'relative' }} aria-label="Change profile photos">
            <Avatar size={104} photo={s.photos[0]} />
            <span style={{ position: 'absolute', right: -2, bottom: 0, width: 34, height: 34, borderRadius: 17, background: '#b9a6fb', border: '3px solid #f3eee6', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#1e1a2b' }}><Icon name="pencil" size={16} /></span>
          </Link>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Labeled label="First Name"><span className="field small"><input value={f.firstName} onChange={up('firstName')} autoComplete="given-name" /></span></Labeled>
          <Labeled label="Last Name"><span className="field small"><input value={f.lastName} onChange={up('lastName')} autoComplete="family-name" placeholder="Silva" /></span></Labeled>
          <Labeled label="Username"><span className="field small"><input value={f.username} onChange={up('username')} placeholder="@tessa" autoCapitalize="off" /></span></Labeled>
          <Labeled label="Email"><span className={`field small ${emailOk ? '' : 'invalid'}`}><input type="email" value={f.email} onChange={up('email')} autoComplete="email" placeholder="tessa.silva@gmail.com" /></span>{!emailOk && <span className="error" style={{ margin: 0 }}>Check the email address.</span>}</Labeled>
          <Labeled label="Phone Number">
            <span className="field small">
              <select value={f.phoneCountry} onChange={up('phoneCountry')} style={{ flex: 'none', width: 64, fontWeight: 500 }} aria-label="Country code">{['+351', '+55', '+34', '+44', '+1'].map(c => <option key={c}>{c}</option>)}</select>
              <i style={{ width: 1, height: 20, background: 'var(--line)' }} />
              <input inputMode="tel" value={f.phone} onChange={up('phone')} autoComplete="tel-national" placeholder="999 222 555" />
            </span>
          </Labeled>
          <Labeled label="Birth"><span className="field small"><input type="date" value={f.birth} onChange={up('birth')} max={new Date(new Date().getFullYear() - 18, 11, 31).toISOString().slice(0, 10)} /></span></Labeled>
          <Labeled label="Gender"><span className="field small"><select value={f.gender} onChange={up('gender')}>{['', ...GENDERS].map(g => <option key={g} value={g}>{g || 'Prefer not to say'}</option>)}</select><Icon name="chevD" size={18} /></span></Labeled>
        </div>
        <div className="list" style={{ marginTop: 22 }}>
          <button type="button" className="item" onClick={() => setPw(true)}><span className="ic sm"><Icon name="lock" size={18} /></span><span className="t"><b>Sign-in & security</b></span><Icon name="chevR" size={16} /></button>
        </div>
      </form>
      <div className="foot"><Btn disabled={!ok} onClick={save}>Save changes</Btn></div>
      <Sheet open={pw} onClose={() => setPw(false)} label="Sign-in and security">
        <h2>No password needed</h2>
        <p>You sign in to ting with Facebook, Gmail or a code sent to {s.phoneCountry} {s.phone || 'your phone'}. To change how you sign in, update your phone number above.</p>
        <div className="btns"><Btn onClick={() => setPw(false)}>Got it</Btn></div>
      </Sheet>
    </Screen>
  )
}

/* 52 · Interests & Preferences */
export function InterestsPrefs() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const back = useBack('/profile')
  const [pref, setPref] = useState(s.preferences)
  const [int, setInt] = useState(s.interests)
  const tog = (v: string[], f: (x: string[]) => void) => (o: string) => f(v.includes(o) ? v.filter(x => x !== o) : [...v, o])
  const ok = pref.length > 0 && int.length >= 3
  return (
    <Screen label="Interests and preferences">
      <div className="body">
        <TopBar back={back} title="Interests & preferences" compact />
        <p className="section-label">Looking for</p>
        <Chips label="Looking for" options={LOOKING_FOR} value={pref} onToggle={tog(pref, setPref)} />
        <p className="section-label" style={{ marginTop: 30 }}>Interests · {int.length} selected</p>
        <Chips label="Interests" options={INTERESTS} value={int} onToggle={tog(int, setInt)} />
        {!ok && <p className="error">{pref.length === 0 ? 'Choose at least 1 thing you’re looking for.' : 'Choose at least 3 interests.'}</p>}
      </div>
      <div className="foot"><Btn disabled={!ok} onClick={() => { set({ preferences: pref, interests: int }); nav(-1) }}>Save changes</Btn></div>
    </Screen>
  )
}

/* 35 · Language */
export function Language() {
  const { s, set } = useApp()
  const back = useBack('/profile')
  const [toast, show] = useToast()
  const row = (l: string) => (
    <button key={l} type="button" role="radio" aria-checked={s.language === l} className="item" style={{ minHeight: 50, padding: '14px 0' }} onClick={() => { set({ language: l }); if (l !== 'English (US)' && l !== 'English (UK)') show(`${l} is coming soon. The prototype stays in English.`) }}>
      <span className="t"><b style={{ fontWeight: s.language === l ? 500 : 400 }}>{l}</b></span>
      <span className="ind" style={{ width: 22, height: 22, ...(s.language === l ? { border: 0, background: 'var(--accent)' } : {}) }}>{s.language === l && <Icon name="check" size={13} />}</span>
    </button>
  )
  return (
    <Screen label="Language">
      <div className="body">
        <TopBar back={back} title="Language" compact />
        <p className="section-label">Suggested</p>
        <div className="list" role="radiogroup" aria-label="Suggested languages">{LANGUAGES.suggested.map(row)}</div>
        <p className="section-label" style={{ marginTop: 30 }}>Others</p>
        <div className="list" role="radiogroup" aria-label="Other languages">{LANGUAGES.others.map(row)}</div>
      </div>
      {toast}
    </Screen>
  )
}

/* 51 · Notifications */
export function Notifications() {
  const { s, set } = useApp()
  const back = useBack('/profile')
  const rows: [string, string][] = [['nearby', 'New matches nearby'], ['saidYes', 'Your match said yes'], ['close', 'Your match is close'], ['summary', 'Interaction summary ready'], ['tips', 'Tips and news from ting']]
  return (
    <Screen label="Notifications">
      <div className="body">
        <TopBar back={back} title="Notifications" compact />
        {!s.permissions.notifications && <p className="card" style={{ padding: 16, margin: '0 0 14px', fontSize: 14, lineHeight: '20px' }}>Notifications are off for ting on this phone. <button type="button" className="link" onClick={() => set({ permissions: { ...s.permissions, notifications: true } })}>Turn on</button></p>}
        <div className="list">
          {rows.map(([k, t]) => <div key={k} className="item" style={{ minHeight: 58 }}><span className="t"><b>{t}</b></span><Toggle label={t} on={s.notif[k]} onChange={v => set({ notif: { ...s.notif, [k]: v } })} /></div>)}
        </div>
      </div>
    </Screen>
  )
}

/* 50 · Privacy & Data */
export function Privacy() {
  const nav = useNavigate()
  const { s, set } = useApp()
  const back = useBack('/profile')
  const [del, setDel] = useState(false)
  const [toast, show] = useToast()
  const stored = s.interactions.filter(i => i.hasData).length
  const exportData = () => {
    const data = { exportedAt: new Date().toISOString(), profile: { firstName: s.firstName, lastName: s.lastName, email: s.email, city: s.city }, interactions: s.interactions.map(({ gradient: _g, ...i }) => i) }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'ting-my-data.json' }); a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    show('Your data was downloaded.')
  }
  const firstWithData = s.interactions.find(i => i.hasData)
  return (
    <Screen label="Privacy and data">
      <div className="body">
        <TopBar back={back} title="Privacy & Data" compact />
        <div style={{ background: '#e6deff', borderRadius: 28, padding: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="ic" style={{ width: 44, height: 44, borderRadius: 22, background: '#b9a6fb' }}><Icon name="shield" size={22} /></span>
          <span><b style={{ display: 'block', fontSize: 17, fontWeight: 600 }}>{stored} interaction{stored === 1 ? '' : 's'} stored</b><small style={{ fontSize: 13, opacity: 0.6 }}>Only you can see your body data.</small></span>
        </div>
        <p className="section-label" style={{ marginTop: 18 }}>Recording</p>
        <div className="list">
          <div className="item"><span className="t"><b>Record body data</b><small>During interactions only</small></span><Toggle label="Record body data" on={s.privacy.record} onChange={v => set({ privacy: { ...s.privacy, record: v } })} /></div>
          <div className="item"><span className="t"><b>Share Ting Score with matches</b><small>They’ll see only the score, never your body data</small></span><Toggle label="Share Ting Score with matches" on={s.privacy.shareScore} onChange={v => set({ privacy: { ...s.privacy, shareScore: v } })} /></div>
        </div>
        <p className="section-label" style={{ marginTop: 18 }}>Your data</p>
        <div className="list">
          <button type="button" className="item" disabled={!firstWithData} onClick={() => firstWithData && nav(`/summary/score?i=${firstWithData.id}`)}><span className="ic plain"><Icon name="eye" /></span><span className="t"><b>See my data</b></span><Icon name="chevR" size={16} /></button>
          <button type="button" className="item" onClick={exportData}><span className="ic plain"><Icon name="download" /></span><span className="t"><b>Export my data</b></span><Icon name="chevR" size={16} /></button>
          <button type="button" className="item danger" onClick={() => setDel(true)} disabled={stored === 0}><span className="ic danger"><Icon name="trash" /></span><span className="t"><b>Delete all body data</b></span></button>
        </div>
      </div>
      {toast}
      <Sheet open={del} onClose={() => setDel(false)} label="Delete all body data?">
        <h2>Delete all body data?</h2>
        <p>This permanently removes the heartbeat, temperature and posture data from {stored} interaction{stored === 1 ? '' : 's'}. Your connections stay. This can’t be undone.</p>
        <div className="btns">
          <button type="button" className="btn" style={{ background: '#d9573a', color: '#fff' }} onClick={() => { set({ interactions: s.interactions.map(i => ({ ...i, hasData: false })) }); setDel(false); show('All body data was deleted.') }}>Delete everything</button>
          <Btn variant="outline" onClick={() => setDel(false)}>Cancel</Btn>
        </div>
      </Sheet>
    </Screen>
  )
}
