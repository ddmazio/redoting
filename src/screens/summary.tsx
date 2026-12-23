import { useEffect, useRef } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { DAYS, DAY_NAMES, METRICS, SUMMARY, type Metric } from '../data'
import { Icon } from '../icons'
import { useApp } from '../state'
import { IconBtn, NavBar, Orb, Screen, TopBar, useBack } from '../ui'

const EMPTY_BARS = Array.from({ length: 24 }, (_, i) => [28, 34, 40][i % 3])

/* 20–27 · Interaction Summary (with empty states) */
export function Summary() {
  const nav = useNavigate()
  const { s, notify } = useApp()
  const back = useBack('/home')
  const metric = (useParams().metric as Metric) || 'score'
  const m = SUMMARY[metric] ?? SUMMARY.score
  const meta = METRICS.find(x => x.id === metric) ?? METRICS[0]
  const [q] = useSearchParams()
  const withData = s.interactions.filter(i => i.hasData && i.day >= 0)
  const base = s.interactions.find(i => i.id === q.get('i')) ?? withData[0]
  const day = q.has('d') ? Number(q.get('d')) : base?.day ?? 4
  const it = base && base.day === day && !q.has('d') ? base : withData.find(i => i.day === day)
  const has = !!it?.hasData
  // The screen stays mounted between tabs (no dark flash); only go back to the top of the new tab
  const bodyRef = useRef<HTMLDivElement>(null)
  useEffect(() => { bodyRef.current?.scrollTo(0, 0) }, [metric])
  const go = (next: Metric, params: { i?: string; d?: number } = {}) => {
    const sp = new URLSearchParams()
    const iid = params.i ?? (params.d === undefined ? it?.id : undefined)
    if (iid) sp.set('i', iid)
    if (params.d !== undefined) sp.set('d', String(params.d))
    nav(`/summary/${next}?${sp}`, { replace: true })
  }
  const pickDay = (d: number) => {
    const found = withData.find(i => i.day === d)
    go(metric, found ? { i: found.id } : { d })
  }
  const share = async () => {
    const text = has ? `My ting summary: ${it!.score}% Ting Score with ${it!.first}.` : 'My ting summary'
    try { if (navigator.share) { await navigator.share({ title: 'ting summary', text }); return } } catch { return }
    try { await navigator.clipboard.writeText(text) } catch { /* ignore */ }
    notify({ app: 'ting', title: 'Copied', body: 'Your summary is ready to paste. Body data is never included.' })
  }
  const head: [string, string] = metric === 'score' ? [`${it?.score ?? 80}%`, ' Ting Score'] : m.head
  const glow = metric === 'heartbeat' ? '#f7a588' : metric === 'temperature' ? '#7fd9b5' : '#b9a6fb'
  const mins = it ? Math.max(1, Math.round(it.seconds / 60)) : 0
  return (
    <Screen label={`Interaction summary, ${meta.label}`} glows={[{ x: 180, y: -120, size: 320, color: glow, opacity: 0.16, blur: 130 }]}>
      <div ref={bodyRef} className="body" style={{ paddingBottom: 130 }}>
        <TopBar back={back} title="Interaction Summary" right={<IconBtn icon="share" label="Share summary" onClick={share} />} compact />
        <div className="days" role="group" aria-label="Day of the week">
          {DAYS.map((d, i) => {
            const dot = withData.some(x => x.day === i)
            return <button key={i} type="button" className="day" aria-pressed={day === i} aria-label={`${DAY_NAMES[i]}${dot ? ', has an interaction' : ''}`} onClick={() => pickDay(i)}>{d}<i className={dot ? '' : 'none'} /></button>
          })}
        </div>
        <div className="tabs" role="tablist" aria-label="Body signal">
          {METRICS.map(x => <button key={x.id} type="button" role="tab" className="tab" aria-selected={x.id === metric} onClick={() => go(x.id)}><i style={{ background: x.dot }} />{x.label}</button>)}
        </div>
        {has && it && <p style={{ margin: '18px 0 0', color: 'var(--muted)', fontSize: 13, fontWeight: 500 }}>With {it.name} · {it.when}{it.seconds ? ` · ${mins} min` : ''}</p>}

        <div className="headline" style={{ marginTop: has ? 8 : 22 }}>
          {has ? (
            <h2><span style={{ color: m.accent }}>{head[0]}</span>{head[1]}<br /><span className="rest">{m.sub}</span></h2>
          ) : (
            <h2>{metric === 'score' ? <><span className="rest">-%</span> Ting Score</> : meta.label}<br /><span className="rest">No data yet</span></h2>
          )}
          {metric === 'score' && <Orb size={70} motion={has ? 'breathe' : 'none'} style={has ? undefined : { opacity: 0.3 }} />}
        </div>

        <div className="chart" style={{ marginTop: has ? 48 : 70 }}>
          <div className={`bars ${has ? '' : 'empty'}`} role="img" aria-label={has ? `${meta.label} over the interaction: ${m.sub}` : 'No data'}>
            {(has ? m.bars : EMPTY_BARS.map(h => [h, '#dfd8cc'] as [number, string])).map(([h, c], k) => <i key={`${metric}-${it?.id}-${k}`} style={{ height: h, background: c, animationDelay: `${k * 18}ms` }} />)}
          </div>
          {has && <span className="tip" style={{ left: `${(m.peakIndex + 0.5) / 24 * 100}%`, top: 150 - Math.max(...m.bars.map(b => b[0])) }}>{m.peakLabel}</span>}
          <div className="axis"><span>Start</span><span>time of day</span><span>End</span></div>
        </div>

        {has && (
          <div className="duo">
            <div style={{ background: m.card1.gradient }}>
              <span><small>{m.card1.fromLabel}</small><strong>{m.card1.from}</strong></span>
              <span><small>{m.card1.toLabel}</small><strong>{m.card1.to}</strong></span>
            </div>
            <div style={{ background: '#e6deff' }}>
              <span className={`big ${m.card2.big.length > 4 ? 'word' : ''}`}>{metric === 'score' ? `${it!.score}%` : m.card2.big}</span>
              <p>{m.card2.text}</p>
            </div>
          </div>
        )}

        <section className="card insight">
          <span className="k"><Icon name={meta.icon} size={16} style={{ color: meta.dot }} />{m.insightTitle}</span>
          <p>{has ? m.insight : it === undefined && s.interactions.some(i => i.day === day) ? 'Body data wasn’t recorded for this interaction.' : 'No data yet.'}</p>
        </section>

        {has && metric === 'score' && (
          <section className="card" style={{ marginTop: 22, padding: '18px 16px 10px 20px' }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>Body signals</h3>
            {(['heartbeat', 'temperature', 'posture'] as Metric[]).map(k => {
              const x = METRICS.find(y => y.id === k)!
              return (
                <Link key={k} to={`/summary/${k}?i=${it!.id}`} replace className="item" style={{ minHeight: 56, padding: '10px 0', border: 0 }}>
                  <span className="ic sm" style={{ background: `${x.dot}29`, color: k === 'heartbeat' ? '#e2704b' : k === 'temperature' ? '#2f9e74' : '#7c5cf0' }}><Icon name={x.icon} size={18} /></span>
                  <span className="t"><b style={{ fontSize: 15 }}>{x.label}</b></span>
                  <span className="meta">{SUMMARY[k].signal}</span>
                  <Icon name="chevR" size={16} />
                </Link>
              )
            })}
          </section>
        )}
      </div>
      <div className="fade-bottom" />
      <div className="navbar-float"><NavBar /></div>
    </Screen>
  )
}
