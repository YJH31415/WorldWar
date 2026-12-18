import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { geoContains, geoPath, geoEquirectangular, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import "./style.css";

type Cell = { id: string; q: number; r: number; x: number; y: number; d: string };
type Nation = { id: string; name: string; color: string; cells: Set<string>; money: number; population: number; isAI?: boolean };
type Locale = "ko" | "en" | "es" | "fr" | "zh";
const TEXT: Record<Locale, Record<string,string>> = {
 ko:{title:"WORLDWAR",subtitle:"세계를 무대로, 나만의 국가를 세우세요.",new:"새 게임",name:"국가 이름",nameHint:"국가 이름 입력",color:"국가 색상",start:"국가 창설",cancel:"취소",map:"지도",world:"전 세계",continent:"대륙",zoom:"확대",expand:"영토 확장",select:"시작할 육지 위치를 선택하세요",empty:"아직 국가가 없습니다",money:"자금",population:"인구",territory:"영토",turn:"실시간",tip:"육지의 빈 타일을 선택해 국가를 창설하세요. 인접한 타일을 선택하면 영토를 확장합니다.",cost:"확장 비용",owned:"이미 점령된 영토입니다.",notAdjacent:"국경에 인접한 빈 영토를 선택하세요.",reset:"새 게임",language:"언어",countries:"국가",ai:"AI 국가"},
 en:{title:"WORLDWAR",subtitle:"Build a nation. Shape the world.",new:"New Game",name:"Nation name",nameHint:"Enter nation name",color:"Nation color",start:"Found nation",cancel:"Cancel",map:"Map",world:"World",continent:"Continent",zoom:"Zoom",expand:"Expand territory",select:"Select a land tile to start",empty:"No nations yet",money:"Treasury",population:"Population",territory:"Territory",turn:"LIVE",tip:"Select an unclaimed land tile to found your nation. Claim an adjacent tile to expand.",cost:"Expansion cost",owned:"This territory is already claimed.",notAdjacent:"Choose an unclaimed tile adjacent to your border.",reset:"New game",language:"Language",countries:"Nations",ai:"AI nations"},
 es:{title:"WORLDWAR",subtitle:"Construye una nación. Cambia el mundo.",new:"Nueva partida",name:"Nombre del país",nameHint:"Introduce el nombre",color:"Color",start:"Fundar país",cancel:"Cancelar",map:"Mapa",world:"Mundo",continent:"Continente",zoom:"Zoom",expand:"Expandir territorio",select:"Elige una casilla terrestre",empty:"Aún no hay países",money:"Tesoro",population:"Población",territory:"Territorio",turn:"EN VIVO",tip:"Elige una casilla libre para fundar tu país. Expande a casillas adyacentes.",cost:"Coste",owned:"Territorio ocupado.",notAdjacent:"Elige una casilla libre junto a tu frontera.",reset:"Nueva partida",language:"Idioma",countries:"Países",ai:"Países IA"},
 fr:{title:"WORLDWAR",subtitle:"Bâtissez une nation. Façonnez le monde.",new:"Nouvelle partie",name:"Nom du pays",nameHint:"Saisir un nom",color:"Couleur",start:"Fonder le pays",cancel:"Annuler",map:"Carte",world:"Monde",continent:"Continent",zoom:"Zoom",expand:"Étendre le territoire",select:"Choisissez une case terrestre",empty:"Aucun pays",money:"Trésorerie",population:"Population",territory:"Territoire",turn:"EN DIRECT",tip:"Choisissez une case libre pour fonder votre pays. Étendez-vous aux cases voisines.",cost:"Coût",owned:"Territoire occupé.",notAdjacent:"Choisissez une case libre voisine.",reset:"Nouvelle partie",language:"Langue",countries:"Pays",ai:"Pays IA"},
 zh:{title:"WORLDWAR",subtitle:"建立国家，改变世界。",new:"新游戏",name:"国家名称",nameHint:"输入国家名称",color:"国家颜色",start:"建立国家",cancel:"取消",map:"地图",world:"世界",continent:"大陆",zoom:"缩放",expand:"扩张领土",select:"选择一块陆地",empty:"暂无国家",money:"国库",population:"人口",territory:"领土",turn:"实时",tip:"选择未占领的陆地建立国家，并向相邻空地扩张。",cost:"扩张成本",owned:"该领土已被占领。",notAdjacent:"请选择边界相邻的空地。",reset:"新游戏",language:"语言",countries:"国家",ai:"AI国家"}
};
const COLORS=["#4da3ff","#f97362","#e8b84a","#a78bfa","#2dd4bf","#f472b6","#a3e635"];
const W=1200,H=620,STEP=5.2;
function cellPath(x:number,y:number){const r=5.2;return Array.from({length:6},(_,i)=>{const a=Math.PI/3*i;return `${x+r*Math.cos(a)},${y+r*Math.sin(a)}`}).join(" ")}
function App(){
 const [lang,setLang]=useState<Locale>("ko"); const t=TEXT[lang];
 const [topo,setTopo]=useState<any>(null); const [cells,setCells]=useState<Cell[]>([]);
 const [nations,setNations]=useState<Nation[]>([]); const [modal,setModal]=useState(false);
 const [nationName,setNationName]=useState(""); const [nationColor,setNationColor]=useState(COLORS[0]);
 const [selected,setSelected]=useState<string|null>(null); const [message,setMessage]=useState("");
 const [zoom,setZoom]=useState(1); const [offset,setOffset]=useState({x:0,y:0});
 const [mapMode,setMapMode]=useState("world"); const [paused,setPaused]=useState(false);
 const svgRef=useRef<SVGSVGElement>(null); const drag=useRef<{x:number;y:number;ox:number;oy:number}|null>(null); const suppressClick=useRef(false);
 const [tick,setTick]=useState(0);
 useEffect(()=>{fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then(r=>r.json()).then(setTopo).catch(()=>setMessage("지도 데이터를 불러오지 못했습니다. 인터넷 연결을 확인하세요."));},[]);
 useEffect(()=>{if(!topo)return; const fc=feature(topo,topo.objects.countries) as FeatureCollection<Geometry>;
 const projection=geoEquirectangular().fitExtent([[8,8],[W-8,H-8]],fc as GeoPermissibleObjects);
 const generated:Cell[]=[]; const seen=new Set<string>(); let idx=0;
 for(let r=0;r<Math.floor(H/(STEP*1.5));r++){for(let q=0;q<Math.floor(W/(STEP*1.72));q++){
 const x=q*STEP*1.72+(r%2)*STEP*.86+8,y=r*STEP*1.5+8;
 const ll=projection.invert?.([x,y]); if(!ll||!fc.features.some(f=>geoContains(f as GeoPermissibleObjects,ll)))continue;
 const id=`${q}:${r}`; if(seen.has(id))continue;seen.add(id);
 generated.push({id,q,r,x,y,d:cellPath(x,y)});idx++;
 }} setCells(generated);
 },[topo]);
 useEffect(()=>{if(paused)return;const timer=setInterval(()=>{setTick(v=>v+1);setNations(prev=>prev.map(n=>({...n,money:n.money+Math.max(1,n.cells.size*0.18),population:n.population+n.cells.size*2})));},1800);return()=>clearInterval(timer)},[paused]);
 const cellById=useMemo(()=>new Map(cells.map(c=>[c.id,c])),[cells]);
 const owner=useMemo(()=>{const m=new Map<string,Nation>();nations.forEach(n=>n.cells.forEach(id=>m.set(id,n)));return m},[nations]);
 const neighbors=(c:Cell)=>{const dirs=c.r%2===0?[[-1,0],[1,0],[-1,-1],[0,-1],[-1,1],[0,1]]:[[-1,0],[1,0],[0,-1],[1,-1],[0,1],[1,1]];return dirs.map(([dq,dr])=>cellById.get(`${c.q+dq}:${c.r+dr}`)).filter(Boolean) as Cell[]};
 const player=nations.find(n=>!n.isAI);
 const found=(cell:Cell)=>{if(!nationName.trim())return; if(owner.has(cell.id)){setMessage(t.owned);return;}const id="player";setNations(prev=>[...prev,{id,name:nationName.trim(),color:nationColor,cells:new Set([cell.id]),money:500,population:1000}]);setSelected(cell.id);setModal(false);setMessage("");};
 const clickCell=(c:Cell)=>{if(suppressClick.current){suppressClick.current=false;return;}const currentOwner=owner.get(c.id);if(!player){found(c);return;}if(currentOwner){setSelected(c.id);return;}const adjacent=neighbors(c).some(n=>owner.get(n.id)?.id===player.id);if(!adjacent){setMessage(t.notAdjacent);return;}if(player.money<100){setMessage("자금이 부족합니다.");return;}setNations(prev=>prev.map(n=>n.id===player.id?{...n,cells:new Set([...n.cells,c.id]),money:n.money-100}:n));setSelected(c.id);setMessage("");};
 const addAI=()=>{if(!cells.length)return;const free=cells.filter(c=>!owner.has(c.id));if(!free.length)return;const c=free[Math.floor(free.length*.38)];setNations(prev=>[...prev,{id:"ai-"+Date.now(),name:"Frontier AI",color:COLORS[(prev.length+1)%COLORS.length],cells:new Set([c.id]),money:400,population:800,isAI:true}]);};
 const path=useMemo(()=>topo?geoPath(geoEquirectangular().fitExtent([[8,8],[W-8,H-8]],feature(topo,topo.objects.countries) as GeoPermissibleObjects)):null,[topo]);
 const onPointerDown=(e:React.PointerEvent)=>{drag.current={x:e.clientX,y:e.clientY,ox:offset.x,oy:offset.y};(e.currentTarget as Element).setPointerCapture(e.pointerId)};
 const onPointerMove=(e:React.PointerEvent)=>{if(drag.current){setOffset({x:drag.current.ox+(e.clientX-drag.current.x),y:drag.current.oy+(e.clientY-drag.current.y)})}};
 const onPointerUp=(e:React.PointerEvent)=>{if(drag.current){const moved=Math.hypot(e.clientX-drag.current.x,e.clientY-drag.current.y);drag.current=null;if(moved>3){suppressClick.current=true;e.stopPropagation()}}};
 const reset=()=>{setNations([]);setSelected(null);setMessage("");setOffset({x:0,y:0});setZoom(1)};
 return <main className="app">
  <header className="topbar"><div className="brand"><span className="brand-mark">W</span><div><strong>WORLDWAR</strong><small>ALPHA 0.1 · WORLD STRATEGY</small></div></div><div className="top-actions"><span className="live"><i/> {t.turn}</span><select aria-label="Language" value={lang} onChange={e=>setLang(e.target.value as Locale)}>{(["ko","en","es","fr","zh"] as Locale[]).map(l=><option value={l} key={l}>{({ko:"한국어",en:"English",es:"Español",fr:"Français",zh:"中文"} as any)[l]}</option>)}</select><button className="ghost" onClick={reset}>{t.reset}</button></div></header>
  <section className="intro"><div><div className="eyebrow">REAL-TIME TERRITORY STRATEGY</div><h1>{t.subtitle}</h1><p>Claim land · Grow your nation · Compete for the world</p></div><button className="primary" onClick={()=>setModal(true)}>＋ {t.new}</button></section>
  <section className="dashboard">
   <div className="map-card"><div className="map-toolbar"><div><span className="section-label">{t.map}</span><strong>{t.world}</strong></div><div className="map-controls"><button onClick={()=>setZoom(z=>Math.min(2.8,z+.2))}>＋</button><button onClick={()=>setZoom(z=>Math.max(.7,z-.2))}>−</button><button onClick={()=>{setZoom(1);setOffset({x:0,y:0})}}>⌂</button></div></div>
    <div className="map-viewport" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onWheel={e=>setZoom(z=>Math.max(.7,Math.min(2.8,z+(e.deltaY<0?.1:-.1))))}>
     <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="World map" style={{transform:`translate(${offset.x}px,${offset.y}px) scale(${zoom})`}}>
      <defs><pattern id="ocean" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#24405a"/></pattern></defs>
      <rect width={W} height={H} fill="url(#ocean)"/>
      {topo&&path&&<g className="countries">{(feature(topo,topo.objects.countries) as FeatureCollection).features.map((f:any,i:number)=><path key={i} d={path(f)||""} className="country-shape"/>)}</g>}
      <g className="territory-grid">{cells.map(c=>{const n=owner.get(c.id);const near=player&&!n&&neighbors(c).some(x=>owner.get(x.id)?.id===player.id);return <polygon key={c.id} points={c.d} fill={n?n.color:near?"#6ca9cf":"#183047"} fillOpacity={n?.92:near?.42:.22} stroke={n?n.color:near?"#9dd8ff":"#35536a"} strokeWidth={n?1.1:near?.9:.35} className={near?"claimable":""} onClick={()=>clickCell(c)}/>})}</g>
      {selected&&cellById.get(selected)&&<circle cx={cellById.get(selected)!.x} cy={cellById.get(selected)!.y} r="10" fill="none" stroke="#fff" strokeWidth="2"/>}
     </svg>
     {!topo&&<div className="map-loading">Loading world map…</div>}
     {topo&&<div className="map-hint">{player?t.tip:t.select}</div>}
    </div>
    <div className="map-footer"><span><i className="legend-dot land"/> {t.world}</span><span><i className="legend-dot owned"/> {t.territory}</span><span><i className="legend-dot free"/> {t.expand}</span><button onClick={addAI}>＋ {t.ai}</button></div>
   </div>
   <aside className="side-column">
    <div className="panel nation-panel"><div className="panel-heading"><span>{t.countries}</span><b>{nations.length}</b></div>{player?<><div className="nation-title"><i style={{background:player.color}}/><strong>{player.name}</strong><em>PLAYER</em></div><div className="stats"><div><small>{t.money}</small><strong>{Math.floor(player.money).toLocaleString()}</strong></div><div><small>{t.population}</small><strong>{player.population.toLocaleString()}</strong></div><div><small>{t.territory}</small><strong>{player.cells.size}</strong></div></div></>:<div className="empty-state">{t.empty}<button onClick={()=>setModal(true)}>{t.new}</button></div>}
    </div>
    <div className="panel list-panel"><div className="panel-heading"><span>{t.countries} · RANKING</span><span className="muted">LIVE</span></div>{[...nations].sort((a,b)=>b.cells.size-a.cells.size).map((n,i)=><div className="rank-row" key={n.id}><span className="rank">{String(i+1).padStart(2,"0")}</span><i style={{background:n.color}}/><span className="rank-name">{n.name}</span><b>{n.cells.size}</b></div>)}</div>
    <div className="panel guide"><div className="panel-heading"><span>HOW TO PLAY</span></div><p>{t.tip}</p><div className="cost-row"><span>{t.cost}</span><b>100 ◈</b></div><div className="cost-row"><span>PASSIVE INCOME</span><b>+0.18 / tile</b></div></div>
   </aside>
  </section>
  <footer><span>WORLDWAR ALPHA 0.1</span><span>Prototype · Local session · Map data: World Atlas</span><span>© 2026 WorldWar</span></footer>
  {modal&&<div className="modal-backdrop" onClick={()=>setModal(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-kicker">CREATE YOUR NATION</div><h2>{t.new}</h2><label>{t.name}<input autoFocus value={nationName} onChange={e=>setNationName(e.target.value)} placeholder={t.nameHint} maxLength={28}/></label><label>{t.color}<div className="swatches">{COLORS.map(c=><button key={c} className={nationColor===c?"chosen":""} style={{background:c}} onClick={()=>setNationColor(c)} aria-label={c}/>)}</div></label><p className="modal-note">{t.select}</p><div className="modal-actions"><button className="ghost" onClick={()=>setModal(false)}>{t.cancel}</button><button className="primary" disabled={!nationName.trim()} onClick={()=>{setModal(false);setMessage(t.select)}}>{t.start} →</button></div></div></div>}
  {message&&<div className="toast" onClick={()=>setMessage("")}>{message}<button>×</button></div>}
 </main>
}
createRoot(document.getElementById("root")!).render(<React.StrictMode><App/></React.StrictMode>);
