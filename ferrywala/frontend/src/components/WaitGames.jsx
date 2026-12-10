import { useState } from 'react'
import FruitCrush from './FruitCrush'
import { useI18n } from '../i18n'
import { gameCopy } from '../i18n/gameCopy'
import '../styles/wait-games.css'

const colours=['#38694c','#aa4d35','#315b87','#b88931','#79528a']
const produce=['🍅','🥔','🥭','🍌','🥕','🧅']
function Cart({c}) {
  const [colour,setColour]=useState(0)
  const [roof,setRoof]=useState(0)
  const [stock,setStock]=useState([0,2,4])
  return <div className="wg-play">
    <svg className="wg-cart" viewBox="0 0 340 170" role="img" aria-label={c.cart}>
      <rect width="340" height="170" rx="14" fill="#efe5ce"/>
      <circle cx="278" cy="32" r="19" fill="#e4bd68"/>
      <path d="M0 125Q170 108 340 125V170H0Z" fill="#cbbd9d"/>
      <path d="M0 151H340" stroke="#fff7de" strokeWidth="3" strokeDasharray="15 9"/>
      <g className="wg-cart-body">
        <path d="M91 113V53M245 113V53" stroke="#71553d" strokeWidth="5"/>
        <path d={roof===0?'M74 57L99 24H237L263 57Z':roof===1?'M74 57Q168 -5 263 57Z':'M74 57L82 29H255L263 57Z'} fill={colours[colour]}/>
        <path d="M74 57H263" stroke="#f9d88d" strokeWidth="5" strokeDasharray="17 8"/>
        <rect x="83" y="101" width="169" height="28" rx="5" fill={colours[colour]}/>
        <path d="M253 113h36l12 -12" stroke="#71553d" strokeWidth="6" fill="none" strokeLinecap="round"/>
        {stock.map((p,i)=><text key={p} x={91+i*25} y="99" fontSize="23">{produce[p]}</text>)}
        {[112,225].map(x=><g key={x}><circle cx={x} cy="135" r="20" fill="#3d473a"/><circle cx={x} cy="135" r="13" fill="#d6ba83"/><path d={'M'+(x-10)+' 135h20M'+x+' 125v20'} stroke="#795e43" strokeWidth="3"/></g>)}
      </g>
    </svg>
    <strong>{c.colour}</strong><div className="wg-options">{colours.map((v,i)=><button type="button" key={v} aria-label={c.colour+' '+(i+1)} aria-pressed={colour===i} className="wg-swatch" style={{background:v}} onClick={()=>setColour(i)}>{colour===i?'✓':''}</button>)}</div>
    <strong>{c.canopy}</strong><div className="wg-options">{['△','◠','▱'].map((v,i)=><button type="button" key={v} aria-label={c.canopy+' '+(i+1)} aria-pressed={roof===i} onClick={()=>setRoof(i)}>{v}</button>)}</div>
    <strong>{c.stock}</strong><div className="wg-options">{produce.map((v,i)=><button type="button" key={v} aria-label={c.stock+' '+v} aria-pressed={stock.includes(i)} onClick={()=>setStock(s=>s.includes(i)?s.filter(n=>n!==i):[...s,i])}>{v}</button>)}</div>
    <button type="button" className="wg-reset" onClick={()=>{setColour(0);setRoof(0);setStock([0,2,4])}}>{c.reset}</button>
  </div>
}
const levels=[{houses:[4,10,19,24],blocks:[6,7,12,16],moves:18},{houses:[2,9,15,24],blocks:[6,8,11,13,18],moves:19},{houses:[4,11,20,24],blocks:[2,6,13,16,17],moves:20}]
function Route({c}) {
  const [level,setLevel]=useState(0)
  const spec=levels[level%levels.length]
  const [state,setState]=useState({pos:0,left:spec.moves,served:[]})
  const won=state.served.length===spec.houses.length
  const finished=won||state.left===0
  function adjacent(i,p){return Math.abs(i%5-p%5)+Math.abs(Math.floor(i/5)-Math.floor(p/5))===1}
  function move(i){setState(s=>{if(s.left===0||s.served.length===spec.houses.length||!adjacent(i,s.pos)||spec.blocks.includes(i))return s
    return {pos:i,left:s.left-1,served:spec.houses.includes(i)&&!s.served.includes(i)?[...s.served,i]:s.served}
  })}
  function reset(next=level){setLevel(next);setState({pos:0,left:levels[next%levels.length].moves,served:[]})}
  return <div className="wg-play">
    <p>{c.target}</p><div className="wg-stats"><span>{c.moves} <b>{state.left}</b></span><span>{c.served} <b>{state.served.length}/4</b></span></div>
    <div className="wg-board" dir="ltr">{Array.from({length:25},(_,i)=>{const blocked=spec.blocks.includes(i),house=spec.houses.includes(i),served=state.served.includes(i),active=state.pos===i
      return <button key={i} type="button" disabled={finished||blocked||!adjacent(i,state.pos)} className={(blocked?'wg-block ':house?'wg-house ':'')+(active?'wg-current ':'')+(served?'wg-served':'')} aria-label={(i+1)+' '+(active?'🛒':blocked?'🌳':served?'✓':house?'🏠':'→')} onClick={()=>move(i)}>{active?'🛒':blocked?'🌳':served?'✓':house?'🏠':adjacent(i,state.pos)?'·':''}</button>
    })}</div>
    {finished&&<p className="wg-result" role="status">{won?'🏆':'↻'} {c.served} {state.served.length}/4 · {c.moves} {state.left}</p>}
    <div className="wg-options"><button type="button" className="wg-reset" onClick={()=>reset()}>{c.reset}</button>{won&&<button type="button" className="wg-action" onClick={()=>reset(level+1)}>{c.next} →</button>}</div>
  </div>
}
const markets=[
  [{p:0,d:8,cost:10,price:19,travel:12},{p:2,d:4,cost:20,price:39,travel:22},{p:1,d:10,cost:8,price:14,travel:7}],
  [{p:5,d:7,cost:12,price:23,travel:8},{p:0,d:9,cost:10,price:21,travel:18},{p:3,d:6,cost:9,price:17,travel:10}],
  [{p:2,d:5,cost:20,price:43,travel:18},{p:4,d:9,cost:11,price:19,travel:9},{p:1,d:12,cost:8,price:15,travel:16}],
  [{p:3,d:12,cost:9,price:18,travel:14},{p:5,d:8,cost:12,price:24,travel:19},{p:0,d:6,cost:10,price:22,travel:8}],
  [{p:2,d:8,cost:20,price:42,travel:24},{p:4,d:11,cost:11,price:22,travel:14},{p:1,d:14,cost:8,price:16,travel:10}]
]
function Tycoon({c}) {
  const [s,setS]=useState({cash:300,round:0,sold:0})
  const [choice,setChoice]=useState(0)
  const [qty,setQty]=useState(4)
  const [premium,setPremium]=useState(false)
  const done=s.round===markets.length
  const m=markets[Math.min(s.round,markets.length-1)][choice]
  const demand=Math.max(1,m.d-(premium?3:0)), price=m.price+(premium?5:0)
  const outlay=m.cost*qty+m.travel, sold=Math.min(qty,demand)
  const profit=sold*price-outlay
  function sell(){setS(old=>old.round!==s.round||old.cash<outlay?old:{cash:old.cash+profit,round:old.round+1,sold:old.sold+sold});setChoice(0);setQty(4);setPremium(false)}
  return <div className="wg-play">
    <div className="wg-stats"><span>{c.cash}<b>₹{s.cash}</b></span><span>{c.round}<b>{Math.min(s.round+1,5)}/5</b></span><span>{c.profit}<b>{s.cash>=300?'+':''}₹{s.cash-300}</b></span></div>
    {done?<div className="wg-result" role="status">🏆 {c.done} · {c.profit} ₹{s.cash-300}<br/>{c.served} {s.sold}</div>:<>
      <strong>{c.demand}</strong><div className="wg-markets">{markets[s.round].map((v,i)=><button type="button" key={i} aria-pressed={choice===i} onClick={()=>{setChoice(i);setPremium(false)}}><span>🏘️ {i+1} · {produce[v.p]}</span><small>{c.demand} {v.d} · ₹{v.price}</small><small>{c.travel} ₹{v.travel}</small></button>)}</div>
      <strong>{c.buy} · {produce[m.p]} ₹{m.cost}</strong><div className="wg-options"><button type="button" disabled={qty<=1} aria-label={c.stock+' −'} onClick={()=>setQty(q=>Math.max(1,q-1))}>−</button><b>{qty}</b><button type="button" disabled={qty>=16} aria-label={c.stock+' +'} onClick={()=>setQty(q=>Math.min(16,q+1))}>+</button></div>
      <strong>{c.price}</strong><div className="wg-options">{[false,true].map(v=><button type="button" key={String(v)} aria-pressed={premium===v} onClick={()=>setPremium(v)}>₹{m.price+(v?5:0)}</button>)}</div>
      <div className="wg-stats"><span>{c.demand}<b>{demand}</b></span><span>{c.buy}<b>₹{outlay}</b></span><span>{c.profit}<b>{profit>=0?'+':''}₹{profit}</b></span></div>
      <button type="button" className="wg-action" disabled={s.cash<outlay} onClick={sell}>{c.sell} · {produce[m.p]} {sold}/{qty}</button>
    </>}
    <button type="button" className="wg-reset" onClick={()=>{setS({cash:300,round:0,sold:0});setChoice(0);setQty(4);setPremium(false)}}>{c.reset}</button>
  </div>
}
export default function WaitGames({waiting}) {
  const {lang}=useI18n()
  const c=gameCopy[lang]||gameCopy.en
  const [game,setGame]=useState(null)
  return <aside className="wg-panel" id="fw-wait-games" aria-labelledby="wg-heading">
    <span className="wg-kicker" lang="en">FERRYWALA PLAYROOM</span>
    <h2 id="wg-heading">{waiting?c.wait:c.ready}</h2>
    <p className="wg-note">{c.demo}</p>
    {game===null?<div className="wg-choices">{[['crush','🍉'],['cart','🛒'],['route','🗺️'],['business','🪙']].map(([key,emoji])=><button type="button" key={key} onClick={()=>setGame(key)}><span aria-hidden="true">{emoji}</span><strong>{c[key]}</strong><b aria-hidden="true">→</b></button>)}</div>:<>
      <div className="wg-game-head"><strong>{c[game]}</strong><button type="button" className="wg-reset" onClick={()=>setGame(null)}>{c.close}</button></div>
      {game==='crush'?<FruitCrush c={c}/>:game==='cart'?<Cart c={c}/>:game==='route'?<Route c={c}/>:<Tycoon c={c}/>}
    </>}
    <div className="wg-credit" lang="en" dir="ltr"><small>Every street has a story.</small><strong>Manish Yadav</strong><i className="fw-signature-rule" aria-hidden="true"/><b>The mind behind FerryWala</b><span>Built for every gali. Inspired by every vendor.</span></div>
  </aside>
}
