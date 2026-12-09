import { Link } from 'react-router-dom'
import Logo from '../components/Logo'
import { useAuth } from '../context/Auth'
import Icon from '../components/Icon'
import MarketStreet from '../components/MarketStreet'
import LivingScene from '../components/LivingScene'
import HeroSearch from '../components/HeroSearch'
import Reveal from '../components/Reveal'
import DemandSimulator from '../components/DemandSimulator'
import { homeFor } from '../components/ProtectedRoute'
import { useI18n } from '../i18n'
import { useTitle } from '../lib/useTitle'
import '../styles/hero-cinematic.css'
import '../styles/landing-market.css'

const COPY = {
  en: { hero1:'Good food.', hero2:'Right around the corner.', intro:'FerryWala connects neighbourhood customers with street vendors and helps vendors find where demand is growing.', caption:'An everyday Indian street market · illustration', story1:'A better day for every street.', story2:'Less guessing. More meaningful journeys.', try:'Explore the demand demo', map:'A neighbourhood in motion', customers:'01 / At home', vendors:'02 / On the street', footer:'Made for the streets we call home.', by:'Developed by Manish Yadav' },
  hi: { hero1:'ताज़ा सामान।', hero2:'बस आपकी गली के पास।', intro:'फ़ेरीवाला आसपास के ग्राहकों और फेरीवालों को जोड़ता है और वेंडरों को बढ़ती माँग वाले इलाके खोजने में मदद करता है।', caption:'भारत का रोज़मर्रा का बाज़ार · चित्रण', story1:'हर गली का बेहतर दिन।', story2:'कम अंदाज़ा। बेहतर रास्ते।', try:'माँग का डेमो देखें', map:'चलता-फिरता मोहल्ला', customers:'01 / घर पर', vendors:'02 / गली में', footer:'अपनी गलियों के लिए बनाया गया।', by:'Developed by Manish Yadav' },
  ta: { hero1:'புதிய பொருட்கள்.', hero2:'உங்கள் தெருவின் அருகிலேயே.', intro:'ஃபெரிவாலா அருகிலுள்ள வாடிக்கையாளர்களையும் தெரு வியாபாரிகளையும் இணைத்து, தேவை அதிகரிக்கும் பகுதிகளைக் கண்டுபிடிக்க உதவுகிறது.', caption:'இந்தியத் தெருச் சந்தை · விளக்கப்படம்', story1:'ஒவ்வொரு தெருவிற்கும் சிறந்த நாள்.', story2:'குறைந்த ஊகம். சிறந்த பாதைகள்.', try:'தேவை மாதிரியை முயலுங்கள்', map:'இயங்கும் குடியிருப்புப் பகுதி', customers:'01 / வீட்டில்', vendors:'02 / தெருவில்', footer:'நம் தெருக்களுக்காக உருவாக்கப்பட்டது.', by:'Developed by Manish Yadav' },
}
const FLOW_ICONS = ['cart','map','nav','store']
const SIGNAL_ICONS = ['receipt','list','box','clock']

export default function LandingDetails() {
  const { t, lang } = useI18n()
  const c = COPY[lang] || COPY.en
  useTitle('')
  const { user } = useAuth()
  const vendorLink = user?.role === 'VENDOR' ? homeFor(user) : '/register?role=VENDOR'
  const vendorLabel = user?.role === 'VENDOR' ? t('land.ctaDashboard') : t('nav.joinVendor')
  const how = [1,2,3,4].map(n => ({n, title:t('land.how'+n+'t'), body:t('land.how'+n+'d')}))
  const faqs = [1,2,3,4,5,6].map(n => ({q:t('land.faq'+n+'q'),a:t('land.faq'+n+'a')}))

  return <div className="landing ms-home">
    <section className="ms-hero">
      <div className="ms-wrap ms-hero-grid">
        <div className="ms-hero-copy">
          <p className="ms-kicker"><span className="ms-mark"/>{t('land.eyebrow')}</p>
          <h1>{c.hero1}<span>{c.hero2}</span></h1>
          <p className="ms-intro">{c.intro}</p>
          <HeroSearch/>
          <div className="ms-cta-row">
            <Link className="ms-btn ms-primary" to="/vendors"><Icon name="pin" size={20}/>{t('land.ctaFind')}<Icon name="chevron" size={18}/></Link>
            <Link className="ms-btn ms-secondary" to={user ? homeFor(user) : vendorLink}>{user ? t('land.ctaDashboard') : vendorLabel}</Link>
          </div>
          <a className="ms-text-link" href="#try">{c.try}<Icon name="chevron" size={17}/></a>
        </div>
        <figure className="ms-hero-figure">
          <div className="ms-art-frame"><MarketStreet/><div className="ms-art-stamp" aria-hidden="true"><span>FERRY</span><span>WALA</span><Icon name="leaf" size={22}/></div></div>
          <figcaption><span>{c.caption}</span><span>FERRY WALA / 01</span></figcaption>
        </figure>
      </div>
      <div className="ms-wrap ms-trustline">
        {['land.pt1','land.pt2','land.pt3'].map((k,i)=><div key={k}><Icon name={['check','receipt','user'][i]} size={21}/><span>{t(k)}</span></div>)}
      </div>
    </section>
    <nav className="ms-chapter-nav" aria-label={t('land.explore')}><div className="ms-wrap">
      <a href="#story">{t('land.problem')}</a><a href="#how">{t('land.howEyebrow')}</a><a href="#try">{t('sim.eyebrow')}</a><a href="#people">{t('land.forCust')} / {t('land.forVend')}</a><a href="#faq">{t('land.faq')}</a>
    </div></nav>
    <Reveal as="section" className="ms-wrap ms-story" id="story">
      <div className="ms-story-title"><p className="ms-kicker"><span>01</span> / {t('land.problem')}</p><h2>{c.story1}</h2></div>
      <div className="ms-story-text"><h3>{t('land.problemH')}</h3><p>{t('land.problemP')}</p><p className="ms-story-accent">{c.story2}</p></div>
    </Reveal>
    <section className="ms-route-band" id="how">
      <div className="ms-wrap ms-route-grid">
        <Reveal className="ms-route-copy">
          <p className="ms-kicker"><span>02</span> / {t('land.solution')}</p><h2>{t('land.solutionH')}</h2>
          <ol className="ms-route-list">{how.map((h,i)=><li key={h.n}><span className="ms-route-icon"><Icon name={FLOW_ICONS[i]} size={24}/></span><div><small>0{h.n} / {t('land.flow'+h.n)}</small><h3>{h.title}</h3><p>{h.body}</p></div></li>)}</ol>
        </Reveal>
        <Reveal className="ms-route-map" i={1}><div className="ms-map-title"><Icon name="map" size={20}/><b>{c.map}</b><span className="ms-map-dot"/></div><LivingScene/></Reveal>
      </div>
    </section>
    <section className="ms-wrap ms-demo-section" id="try">
      <Reveal className="ms-demo-heading"><p className="ms-kicker"><span>03</span> / {t('sim.eyebrow')}</p><h2>{t('sim.title')}</h2><p>{t('sim.sub')}</p></Reveal>
      <div className="ms-demo-shell"><DemandSimulator/></div>
    </section>
    <section className="ms-wrap ms-people" id="people">
      <Reveal as="article" className="ms-person ms-person-home"><div className="ms-person-top"><span>{c.customers}</span><Icon name="store" size={34}/></div><p className="ms-kicker">{t('land.forCust')}</p><h2>{t('land.custH')}</h2><ul>{[1,2,3,4].map(n=><li key={n}><Icon name="check" size={19}/>{t('land.cust'+n)}</li>)}</ul><Link className="ms-btn ms-primary" to="/vendors">{t('land.ctaFindShort')}<Icon name="chevron" size={18}/></Link></Reveal>
      <Reveal as="article" i={1} className="ms-person ms-person-vendor"><div className="ms-person-top"><span>{c.vendors}</span><Icon name="sun" size={34}/></div><p className="ms-kicker">{t('land.forVend')}</p><h2>{t('land.vendH')}</h2><ul>{[1,2,3,4].map(n=><li key={n}><Icon name="check" size={19}/>{t('land.vend'+n)}</li>)}</ul><Link className="ms-btn ms-gold" to={vendorLink}>{vendorLabel}<Icon name="chevron" size={18}/></Link></Reveal>
    </section>
    <section className="ms-intel-band"><div className="ms-wrap ms-intel-grid">
      <Reveal><p className="ms-kicker"><span>04</span> / {t('land.intel')}</p><h2>{t('land.intelH')}</h2><p className="ms-intel-copy">{t('land.intelP')}</p></Reveal>
      <Reveal i={1} className="ms-signal-ledger"><ul>{[1,2,3,4].map((n,i)=><li key={n}><span className="ms-signal-icon"><Icon name={SIGNAL_ICONS[i]} size={25}/></span><div><h3>{t('land.sig'+n+'t')}</h3><p>{t('land.sig'+n+'d')}</p></div><span className="ms-signal-number">0{n}</span></li>)}</ul></Reveal>
    </div></section>
    <section className="ms-wrap ms-trust" id="trust">
      <Reveal className="ms-section-heading"><p className="ms-kicker"><span>05</span> / {t('land.trust')}</p><h2>{t('land.trustH')}</h2></Reveal>
      <div className="ms-trust-grid">{['shield','pin','check'].map((icon,i)=><Reveal as="article" key={icon} i={i}><Icon name={icon} size={30}/><h3>{t('land.tr'+(i+1)+'t')}</h3><p>{t('land.tr'+(i+1)+'d')}</p></Reveal>)}</div>
    </section>
    <section className="ms-wrap ms-faq-section" id="faq">
      <Reveal><p className="ms-kicker"><span>06</span> / {t('land.faq')}</p><h2>{t('land.faqH')}</h2></Reveal>
      <div className="ms-faq-list">{faqs.map((f,i)=><details key={f.q}><summary><span className="ms-faq-n">0{i+1}</span><span>{f.q}</span><span aria-hidden="true" className="ms-faq-plus">+</span></summary><p>{f.a}</p></details>)}</div>
    </section>
    <section className="ms-final"><div className="ms-wrap ms-final-inner"><p className="ms-kicker">FerryWala</p><h2>{t('land.finalH')}</h2><div className="ms-cta-row"><Link className="ms-btn ms-gold" to="/vendors">{t('land.ctaFind')}<Icon name="chevron" size={18}/></Link><Link className="ms-btn ms-outline" to={vendorLink}>{vendorLabel}</Link></div><div className="ms-final-sun" aria-hidden="true"/></div></section>
    <footer className="ms-footer"><div className="ms-wrap"><div className="ms-footer-grid">
      <div><Logo/><p>{c.footer}</p><span className="ms-signature" lang="en">{c.by}</span></div>
      <nav aria-label={t('land.explore')}><h3>{t('land.explore')}</h3><Link to="/vendors">{t('land.ctaFindShort')}</Link><Link to={vendorLink}>{vendorLabel}</Link><a href="#faq">{t('land.faq')}</a></nav>
      <nav aria-label={t('land.account')}><h3>{t('land.account')}</h3><Link to={user ? homeFor(user) : '/login'}>{user ? t('land.ctaDashboard') : t('nav.signIn')}</Link>{!user && <Link to="/register">{t('auth.createAccount')}</Link>}<Link to="/privacy">{t('land.privacy')}</Link></nav>
    </div><p className="ms-footer-note">© {new Date().getFullYear()} FerryWala. {t('land.footerNote')}</p></div></footer>
  </div>
}
