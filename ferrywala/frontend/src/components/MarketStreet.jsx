import { useId } from 'react'

/** Original, local vector illustration. No external photos, trackers or image requests. */
export default function MarketStreet() {
  const uid = useId().replaceAll(':','')
  const id = (n) => uid+n
  const url = (n) => 'url(#'+id(n)+')'
  const buildings = [
    {x:25,y:90,w:142,h:230,c:'#c88d61',roof:'#8c5038',side:'#9e694b'},
    {x:179,y:49,w:132,h:260,c:'#e7c89c',roof:'#aa7853',side:'#af906b'},
    {x:329,y:80,w:124,h:190,c:'#a9b7a1',roof:'#526d60',side:'#738e7b'},
    {x:477,y:40,w:158,h:244,c:'#dec6a0',roof:'#8d765a',side:'#ab9476'},
  ]
  return <svg className="ms-street" viewBox="0 0 720 570" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#d5c8a2"/><stop offset="1" stopColor="#f0d4a1"/></linearGradient>
      <linearGradient id={id('road')} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#b7a183"/><stop offset="1" stopColor="#806b58"/></linearGradient>
      <linearGradient id={id('wood')} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b67b49"/><stop offset="1" stopColor="#72452c"/></linearGradient>
      <radialGradient id={id('tomato')} cx=".28" cy=".22" r=".83"><stop stopColor="#f5a36c"/><stop offset=".42" stopColor="#cb5738"/><stop offset="1" stopColor="#8c3027"/></radialGradient>
      <radialGradient id={id('lime')} cx=".25" cy=".25" r=".8"><stop stopColor="#e0cb73"/><stop offset=".45" stopColor="#9ba459"/><stop offset="1" stopColor="#506638"/></radialGradient>
      <pattern id={id('awning')} width="54" height="70" patternUnits="userSpaceOnUse"><rect width="54" height="70" fill="#ebd4a4"/><rect width="26" height="70" fill="#ac4f38"/></pattern>
      <pattern id={id('paper')} width="39" height="29" patternUnits="userSpaceOnUse"><path d="M3 5h8m8 11h10M8 23h5" stroke="#fff5cf" strokeOpacity=".12" strokeWidth=".8"/></pattern>
    </defs>
    <rect width="720" height="570" fill={url('sky')}/>
    <circle cx="585" cy="90" r="57" fill="#f5e1ad"/>
    <g opacity=".5" fill="#a29677"><path d="M0 188V94h32V72h18v116M142 190V35h24V16h18v174M290 188V14h12v174M446 188V22h38v166M662 188V62h58v126"/></g>
    {buildings.map((b,i)=><g key={b.x}>
      <path d={'M'+b.x+' '+b.y+'h'+b.w+'v'+b.h+'h-'+b.w+'z'} fill={b.c} stroke="#76634c" strokeWidth="1.2"/>
      <path d={'M'+(b.x+b.w)+' '+b.y+'l26 19v'+(b.h-15)+'l-26 15z'} fill={b.side}/>
      <path d={'M'+(b.x-7)+' '+b.y+'h'+(b.w+14)+'v10h-'+(b.w+14)+'z'} fill={b.roof}/>
      <path d={'M'+b.x+' '+(b.y+55)+'h'+b.w+'m-'+b.w+' 68h'+b.w} stroke={b.side} strokeWidth="3"/>
      {[0,1].map(j=><g key={j} transform={'translate('+(b.x+20+j*58)+' '+(b.y+23)+')'}><rect width="35" height="34" rx="1" fill="#514e43"/><rect x="3" y="3" width="29" height="28" fill="#8c9e95"/><path d="M17 2v29M3 16h29" stroke="#e6d4b0" strokeWidth="2"/><path d="M-3 36h41" stroke={b.roof} strokeWidth="4"/></g>)}
      <rect x={b.x+25} y={b.y+b.h-80} width={b.w-46} height="80" fill={i%2?'#6e7a6b':'#705140'}/>
      <path d={'M'+(b.x+15)+' '+(b.y+b.h-88)+'h'+(b.w-25)+'v11h-'+(b.w-25)+'z'} fill={b.roof}/>
      <g opacity=".6" stroke="#e7d0a6" strokeWidth="1.5">{[0,1,2,3,4].map(j=><path key={j} d={'M'+(b.x+28)+' '+(b.y+b.h-70+j*13)+'h'+(b.w-52)}/>)}</g>
    </g>)}
    <path d="M0 329Q280 298 720 252V570H0z" fill={url('road')}/>
    <path d="M0 320Q290 295 720 247v22Q280 324 0 347z" fill="#d7bfa0"/>
    <path d="M0 352Q290 321 720 267" fill="none" stroke="#e1c9a1" strokeWidth="2"/>
    <g opacity=".25" stroke="#e9d3b0" strokeWidth="1.5">{[0,1,2,3,4,5,6].map(i=><path key={i} d={'M'+i*130+' 570l'+(210-i*28)+' -244'}/>)}</g>
    <g transform="translate(585 145)"><path d="M0 0v130" stroke="#4f5d42" strokeWidth="10"/><g fill="#687f59"><ellipse cx="-22" cy="0" rx="48" ry="29"/><ellipse cx="16" cy="-21" rx="55" ry="35"/><ellipse cx="42" cy="8" rx="48" ry="32"/></g><g fill="#889668" opacity=".8"><ellipse cx="-14" cy="-12" rx="33" ry="20"/><ellipse cx="31" cy="-24" rx="27" ry="17"/></g></g>
    <g transform="translate(80 355)" opacity=".95"><ellipse cx="12" cy="125" rx="26" ry="7" fill="#685949"/><path d="M0 68l-5 55h13l8-43 8 43h13l-5-55z" fill="#4c5b58"/><path d="M0 29q18-9 31 1l5 44H-4z" fill="#7f6750"/><circle cx="15" cy="12" r="13" fill="#b37c58"/><path d="M1 10Q0-7 15-4Q29-4 29 10" fill="#363d32"/><path d="M-2 33l-10 33m44-33 15 29" stroke="#b37c58" strokeWidth="7" fill="none" strokeLinecap="round"/></g>
    <g className="ms-cart">
      <ellipse cx="355" cy="514" rx="214" ry="25" fill="#433d32" opacity=".38"/>
      <g stroke="#62432d" strokeWidth="6"><path d="M168 225v216M464 225v216"/></g>
      <path d="M149 198h337l-25 62H125z" fill={url('awning')} stroke="#694630" strokeWidth="2.5"/>
      <path d="M125 260h336v12q-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0-14 14-28 0z" fill={url('awning')}/>
      <path d="M145 383h337l-15 93H163z" fill={url('wood')} stroke="#5b3e2a" strokeWidth="3"/>
      <path d="M152 406h325M156 433h317M161 458h309M180 386v85m100-85v85m104-85v85" stroke="#69442a" strokeWidth="2" opacity=".9"/>
      <path d="M145 383h337v93H145z" fill={url('paper')}/>
      {[204,424].map(x=><g key={x} transform={'translate('+x+' 484)'}><circle r="34" fill="#353c33" stroke="#564c39" strokeWidth="3"/><circle r="25" fill="#ab9574"/><g stroke="#635b48" strokeWidth="2">{[0,45,90,135].map(a=><path key={a} d="M0 -24V24" transform={'rotate('+a+')'}/>)}</g><circle r="6" fill="#e0c595"/></g>)}
      <g fill="#715233" stroke="#c49663" strokeWidth="2"><path d="M153 355h103v31H153zM260 355h106v31H260zM371 355h103v31H371z"/></g>
      <g fill={url('tomato')}>{Array.from({length:15},(_,i)=><circle key={i} cx={164+(i%6)*15+(i>=6&&i<12?5:0)} cy={i<6?360:i<12?346:333} r="10"/>)}</g>
      <g fill="#657e44" stroke="#43603a" strokeWidth="1">{Array.from({length:9},(_,i)=><path key={i} d={'M'+(271+i*10)+' 370q-14-28 3-42 19 9-3 42z'}/>)}</g>
      <g fill={url('lime')}>{Array.from({length:14},(_,i)=><circle key={i} cx={382+(i%6)*15+(i>=6?4:0)} cy={i<6?360:i<12?345:333} r="10"/>)}</g>
      <path d="M482 416h45" stroke="#6c482e" strokeWidth="7" strokeLinecap="round"/>
      <g transform="translate(525 288)">
        <ellipse cx="42" cy="214" rx="44" ry="8" fill="#473d31" opacity=".35"/>
        <path d="M14 112l-5 91h20l16-68 12 68h21l-7-91z" fill="#415453"/>
        <path d="M9 200h20l4 10H2zM57 200h21l12 10H57z" fill="#2d3630"/>
        <path d="M15 52q31-17 54 0l13 66H4z" fill="#e1b77a" stroke="#a87645" strokeWidth="2"/>
        <path d="M26 54l3 61h41l-4-61" fill="#a74b36"/><path d="M32 87h30v24H32z" fill="#bd6144" stroke="#7b3d30"/>
        <path d="M17 60l-23 57-14 3" fill="none" stroke="#ba825d" strokeWidth="13" strokeLinecap="round"/>
        <path d="M69 60l17 35-17 14" fill="none" stroke="#ba825d" strokeWidth="12" strokeLinecap="round"/>
        <circle cx="44" cy="25" r="24" fill="#ba825d"/><path d="M20 25Q16-8 44-3Q73-2 69 23L44 12Q30 25 20 25" fill="#313a30"/><path d="M21 16q23-13 46 0" fill="none" stroke="#d9b276" strokeWidth="7"/>
        <path d="M34 27h3m15 0h3" stroke="#30382e" strokeWidth="3" strokeLinecap="round"/><path d="M35 39q9 7 17-1" fill="none" stroke="#663c2d" strokeWidth="2"/>
      </g>
    </g>
    <path d="M-20 43Q180 101 385 30T740 54" fill="none" stroke="#766649" strokeWidth="2"/>
    <g className="ms-flags">{[0,1,2,3,4,5,6,7,8,9].map(i=><path key={i} d={'M'+(i*75)+' '+(i<4?53+i*3:70-(i%4)*9)+'l18 23 12-27z'} fill={['#9b513b','#e8ce86','#688366'][i%3]}/>)}</g>
    <rect width="720" height="570" fill={url('paper')} pointerEvents="none"/>
  </svg>
}
