import { useState } from 'react'
import { Link } from 'react-router-dom'
import CountUp from '../../components/CountUp'
import Avatar from '../../components/Avatar'
import Icon from '../../components/Icon'
import LazyMap from '../../components/LazyMap'
import Onboarding from '../../components/Onboarding'
import WelcomeJourney from '../../components/WelcomeJourney'
import OpportunityCard from '../../components/OpportunityCard'
import { EmptyState, ErrorState, ListSkeleton } from '../../components/States'
import { useAuth } from '../../context/Auth'
import { useToast } from '../../context/Toast'
import { useI18n } from '../../i18n'
import { api } from '../../lib/api'
import { money } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { useLive } from '../../lib/useLive'
import { useTitle } from '../../lib/useTitle'

function OnlineToggle({ vendor, onChange }) {
  const toast = useToast()
  const { t, errMsg } = useI18n()
  const [busy, setBusy] = useState(false)
  async function toggle() {
    setBusy(true)
    try {
      onChange(await api.vendorStatus(!vendor.online))
      toast.success(vendor.online ? t('dash.nowOffline') : t('dash.nowOnline'))
    } catch (e) {
      toast.error(errMsg(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <button type="button" className={`switch ${vendor.online ? 'on' : ''}`} role="switch" aria-checked={vendor.online} onClick={toggle} disabled={busy}>
      <i aria-hidden="true" />
      <span>{vendor.online ? t('common.online') : t('common.offline')}</span>
    </button>
  )
}

export default function Dashboard() {
  const { t, pname, windowLabel, dist, errMsg, speechLang } = useI18n()
  useTitle(t('nav.today'))
  const { user } = useAuth()
  const toast = useToast()
  const me = useAsync((s) => api.vendorMe(s), [])
  const opp = useAsync((s) => api.vendorOpportunities({}, s), [])
  const stats = useAsync((s) => api.vendorStats(s), [])
  const products = useAsync((s) => api.vendorProducts(s), [])
  const [map, setMap] = useState(false)
  const [goingOnline, setGoingOnline] = useState(false)

  useLive('/user/queue/orders', () => { stats.reload() })

  const vendor = me.data
  const o = opp.data
  const date = new Intl.DateTimeFormat(speechLang, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  async function goOnline() {
    if (!vendor || goingOnline || vendor.online) return
    setGoingOnline(true)
    try { me.setData(await api.vendorStatus(true)); toast.success(t('dash.nowOnline')) } catch (e) { toast.error(errMsg(e)) } finally { setGoingOnline(false) }
  }

  return (
    <div className="page fw-market-dashboard">
      <header className="fw-market-header">
        <div className="fw-market-identity">
          <Avatar name={vendor?.shopName || user.name} src={vendor?.imageUrl} category={vendor?.category} size={58} rounded={15}/>
          <div className="fw-market-name"><p>{t('dash.namaste', { name: user.name.split(' ')[0] })}</p><h1>{vendor?.shopName ?? t('nav.today')}</h1><span><Icon name="clock" size={14}/> {date}{vendor?.area && <> · <Icon name="pin" size={14}/> {vendor.area}</>}</span></div>
        </div>
        {vendor && <OnlineToggle vendor={vendor} onChange={(v) => me.setData(v)}/>}
      </header>
      {me.error && <ErrorState error={me.error} onRetry={me.reload}/>}
      <WelcomeJourney role="VENDOR" vendor={vendor} pending={stats.data?.pending} onGoOnline={goOnline} busy={goingOnline}/>
      <section className="fw-market-ledger" aria-label={t('nav.today')}>
        <div className="fw-ledger-heading"><h2>{t('nav.today')}</h2><span>{date}</span></div>
        {stats.loading && !stats.data && <ListSkeleton count={1}/>}
        {stats.error && <ErrorState error={stats.error} onRetry={stats.reload}/>}
        {stats.data && <div className="fw-ledger-grid">
          <Link to="/vendor/requests" className={`fw-ledger-cell ${stats.data.pending > 0 ? 'fw-ledger-attn' : ''}`}><span className="fw-ledger-icon"><Icon name="bell" size={20}/></span><span>{t('dash.newRequests')}</span><b><CountUp value={stats.data.pending}/></b><Icon className="fw-ledger-arrow" name="chevron" size={18}/></Link>
          <div className="fw-ledger-cell"><span className="fw-ledger-icon"><Icon name="box" size={20}/></span><span>{t('dash.open')}</span><b><CountUp value={stats.data.open}/></b></div>
          <div className="fw-ledger-cell"><span className="fw-ledger-icon"><Icon name="check" size={20}/></span><span>{t('dash.doneToday')}</span><b><CountUp value={stats.data.completedToday}/></b></div>
          <div className="fw-ledger-cell fw-ledger-revenue"><span className="fw-ledger-icon"><Icon name="receipt" size={20}/></span><span>{t('dash.today')}</span><b><CountUp value={stats.data.revenueToday} format={money}/></b></div>
        </div>}
      </section>
      <div className="fw-workspace">
        <section className="fw-demand-column stack-sm" aria-label={t('opp.best')}>
      {opp.loading && !o && <ListSkeleton count={1} />}
      {opp.error && <ErrorState error={opp.error} onRetry={opp.reload} title={t('dash.oppFail')} />}

      {o && !o.best && (
        <EmptyState icon="map" title={t('dash.noOpp')}>
          {t('dash.noOppSub')}
        </EmptyState>
      )}

      {o?.best && <OpportunityCard o={o.best} featured />}
      {o && <p className="muted small">{t('dash.basedOn', { n: o.dataQuality?.signalsConsidered ?? 0, d: o.dataQuality?.windowDays ?? 30 })}</p>}

      {o && o.others.length > 0 && (
        <section className="stack-sm">
          <div className="spread">
            <h2 className="h2-sm">{t('dash.others')}</h2>
            <button type="button" className="link" onClick={() => setMap((m) => !m)}><Icon name="map" size={16} /> {map ? t('geo.hideMap') : t('dash.showMap')}</button>
          </div>
          {map && (
            <LazyMap height={300} label={t('dash.others')} markers={[
              ...(o.vendorLatitude != null ? [{ id: 'me', lat: o.vendorLatitude, lng: o.vendorLongitude, kind: 'me', title: t('dash.you') }] : []),
              ...[o.best, ...o.others].filter(Boolean).map((a, i) => ({ id: a.areaKey, lat: a.latitude, lng: a.longitude, kind: 'demand', label: String(i + 1), title: a.areaName, body: `${t('dash.score')} ${a.score}` })),
            ]} />
          )}
          <ul className="plain stack-sm">
            {o.others.map((a) => (
              <li key={a.areaKey} className="card flat spread">
                <div>
                  <b>{a.areaName}</b>
                  <div className="muted small">{a.topProducts.slice(0, 3).map((p) => pname(p.name)).join(', ')} · {windowLabel(a.recommendedWindow)}</div>
                </div>
                <span className="muted small">{a.distanceKm != null ? dist(a.distanceKm) : ''}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
        </section>
        <aside className="fw-workspace-side stack-sm">
          {vendor && products.data && <Onboarding me={vendor} productCount={products.data.length} onGoOnline={goOnline}/>}
          {products.error && <ErrorState error={products.error} onRetry={products.reload}/>}
          <Link className="fw-shop-shortcut" to="/vendor/products"><Icon name="tag" size={24}/><span><b>{t('nav.products')}</b>{products.data && <small>{products.data.length}</small>}</span><Icon name="chevron" size={20}/></Link>
          <Link className="fw-shop-shortcut" to="/vendor/profile"><Icon name="store" size={24}/><span><b>{t('nav.profile')}</b><small>{vendor?.shopName}</small></span><Icon name="chevron" size={20}/></Link>
        </aside>
      </div>
    </div>
  )
}
