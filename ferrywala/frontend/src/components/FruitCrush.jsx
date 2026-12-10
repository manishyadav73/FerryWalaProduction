import { useEffect, useRef, useState } from 'react'

const W=360,H=300
const items=['🍎','🥭','🍉','🍌','🍍','🍊','🍅','🥕','🥔','🧅','🥦','🌽','👕','🧣','🧦','🌷','🧺']
const tools=[{icon:'⚔️',color:'#ffdc87',radius:19},{icon:'⚡',color:'#85eaff',radius:24},{icon:'❄️',color:'#d7baff',radius:21}]
const blank=()=>({score:0,misses:0,time:60,combo:0})
function distance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y;const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
function spawn(score){const side=Math.floor(Math.random()*4),u=.18+Math.random()*.64;const x=side===0?-28:side===1?W+28:W*u,y=side===2?-28:side===3?H+28:H*u;const tx=W*(.25+Math.random()*.5),ty=H*(.24+Math.random()*.52);const angle=Math.atan2(ty-y,tx-x),speed=78+Math.min(95,score*.20)+Math.random()*45;return {x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,emoji:items[Math.floor(Math.random()*items.length)],age:0,rot:Math.random()-.5,hit:false}}
export default function FruitCrush({c}){
 const canvas=useRef(null),sim=useRef(null),pointer=useRef(null)
 const [tool,setTool]=useState(0),[mode,setMode]=useState('menu'),[hud,setHud]=useState(blank)
 const [best,setBest]=useState(()=>{try{return Number(localStorage.getItem('fw_fruit_best'))||0}catch{return 0}})
 const [session,setSession]=useState(0)
 function start(){sim.current=null;pointer.current=null;setHud(blank());setSession(n=>n+1);setMode('play')}
 function cut(a,b){const s=sim.current;if(!s||s.over)return;let n=0;const active=tools[tool];s.trail.push({a,b,life:.16});for(const p of s.objects){if(p.hit||distance(p,a,b)>active.radius+9)continue;p.hit=true;n++;for(let j=0;j<8;j++){const a=Math.random()*Math.PI*2,v=35+Math.random()*110;s.particles.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+Math.random()*.3,color:active.color})}s.slices.push({x:p.x,y:p.y,emoji:p.emoji,life:.45})}
 if(n){s.combo=s.elapsed-s.lastHit<.48?s.combo+n:n;s.lastHit=s.elapsed;s.score+=n*10+Math.max(0,s.combo-1)*3;s.objects=s.objects.filter(p=>!p.hit);s.scoreFlash=.25;setHud({score:s.score,misses:s.misses,time:Math.ceil(60-s.elapsed),combo:s.combo})}}
 useEffect(()=>{if(mode!=='play'||!canvas.current)return;const el=canvas.current,ctx=el.getContext('2d');if(!ctx){setMode('menu');return}const dpr=Math.min(2,window.devicePixelRatio||1);el.width=W*dpr;el.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
 const s=sim.current={score:0,misses:0,elapsed:0,combo:0,lastHit:-10,objects:[],particles:[],slices:[],trail:[],spawnAt:.25,over:false,scoreFlash:0}
 let frame=0,last=0,lastHud=0,disposed=false;
 function draw(){ctx.clearRect(0,0,W,H);const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#203e31');bg.addColorStop(1,'#10261d');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
 ctx.strokeStyle='#ffffff0d';ctx.lineWidth=1;for(let x=0;x<W;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='32px system-ui, sans-serif';for(const p of s.objects){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot+Math.sin(p.age*3)*.25);ctx.shadowColor='#0008';ctx.shadowBlur=9;ctx.fillText(p.emoji,0,0);ctx.restore()}
 for(const p of s.slices){ctx.globalAlpha=Math.min(1,p.life*3);ctx.save();ctx.translate(p.x,p.y);ctx.font='30px system-ui';for(const side of [-1,1]){ctx.save();ctx.translate(side*(.45-p.life)*36,0);ctx.rotate(side*(.45-p.life)*2);ctx.beginPath();ctx.rect(side<0?-24:0,-24,24,48);ctx.clip();ctx.fillText(p.emoji,0,0);ctx.restore()}ctx.restore()}ctx.globalAlpha=1
 for(const p of s.particles){ctx.globalAlpha=Math.min(1,p.life*3);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1
 for(const t of s.trail){ctx.strokeStyle=tools[tool].color;ctx.globalAlpha=t.life/.16;ctx.lineWidth=5;ctx.lineCap='round';ctx.shadowColor=tools[tool].color;ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(t.a.x,t.a.y);ctx.lineTo(t.b.x,t.b.y);ctx.stroke()}ctx.shadowBlur=0;ctx.globalAlpha=1
 if(s.combo>1&&s.elapsed-s.lastHit<.7){ctx.font='bold 19px system-ui';ctx.fillStyle='#ffe5a5';ctx.fillText('×'+s.combo,W/2,22)}
 }
 function tick(now){if(disposed)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!document.hidden){s.elapsed+=dt;while(s.elapsed>=s.spawnAt){s.objects.push(spawn(s.score));s.spawnAt+=Math.max(.34,.95-s.score*.0011)}for(const p of s.objects){p.x+=p.vx*dt;p.y+=p.vy*dt;p.age+=dt}
 s.objects=s.objects.filter(p=>{if(p.age>1&&(p.x< -42||p.x>W+42||p.y< -42||p.y>H+42)){s.misses++;return false}return true})
 for(const p of s.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=100*dt;p.life-=dt}for(const p of s.slices)p.life-=dt;for(const t of s.trail)t.life-=dt;s.particles=s.particles.filter(p=>p.life>0);s.slices=s.slices.filter(p=>p.life>0);s.trail=s.trail.filter(t=>t.life>0)
 if(now-lastHud>160){lastHud=now;setHud({score:s.score,misses:s.misses,time:Math.max(0,Math.ceil(60-s.elapsed)),combo:s.elapsed-s.lastHit<.7?s.combo:0})}
 if(s.elapsed>=60||s.misses>=7){s.over=true;setHud({score:s.score,misses:s.misses,time:Math.max(0,Math.ceil(60-s.elapsed)),combo:s.combo});setBest(old=>{const value=Math.max(old,s.score);try{localStorage.setItem('fw_fruit_best',String(value))}catch{}return value});setMode('end');return}
 draw()}frame=requestAnimationFrame(tick)}
 draw();frame=requestAnimationFrame(tick);return()=>{disposed=true;cancelAnimationFrame(frame);pointer.current=null;sim.current=null}
 },[mode,session,tool])
 function point(e){const b=e.currentTarget.getBoundingClientRect();return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}}
 return <div className="wg-play wg-crush">
 <div className="wg-stats"><span>{c.score}<b>{hud.score}</b></span><span>⏱<b>{hud.time}s</b></span><span>♥<b>{Math.max(0,7-hud.misses)}/7</b></span></div>
 {mode==='play'?<><canvas ref={canvas} className="wg-arena" tabIndex={0} aria-label={c.sliceHint} onPointerDown={e=>{if(pointer.current)return;e.currentTarget.setPointerCapture(e.pointerId);const p=point(e);pointer.current={id:e.pointerId,p};cut(p,p)}} onPointerMove={e=>{if(pointer.current?.id!==e.pointerId)return;const p=point(e);cut(pointer.current.p,p);pointer.current.p=p}} onPointerUp={()=>{pointer.current=null}} onPointerCancel={()=>{pointer.current=null}} onLostPointerCapture={()=>{pointer.current=null}} onKeyDown={e=>{if(e.key!==' '&&e.key!=='Enter')return;e.preventDefault();const s=sim.current;if(!s?.objects.length)return;const p=s.objects.reduce((a,b)=>Math.hypot(a.x-W/2,a.y-H/2)<Math.hypot(b.x-W/2,b.y-H/2)?a:b);cut(p,p)}}/><p className="wg-note">{c.sliceHint}</p><button type="button" className="wg-reset" onClick={()=>setMode('menu')}>{c.reset}</button></>:<><div className="wg-crush-preview" aria-hidden="true"><span>🍉</span><span>🥭</span><span>👕</span><span>🍅</span><span className="wg-crush-blade">{tools[tool].icon}</span></div>{mode==='end'&&<div className="wg-result" role="status">🏆 {c.score} {hud.score} · {c.best} {best}</div>}<strong>{c.selectTool}</strong><div className="wg-options">{tools.map((t,i)=><button type="button" key={i} aria-label={c.selectTool+' '+(i+1)} aria-pressed={i===tool} onClick={()=>setTool(i)} style={{fontSize:'1.6rem'}}>{t.icon}</button>)}</div><p>{c.sliceHint}</p><button type="button" className="wg-action" onClick={start}>{mode==='end'?c.reset:c.startGame} →</button></>}
 <small>{c.best}: {best}</small>
 </div>
}
