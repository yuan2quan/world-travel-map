import React,{useEffect,useMemo,useRef,useState} from 'react';
import {geoNaturalEarth1,geoPath,geoCentroid} from 'd3-geo';
import {select} from 'd3-selection';
import {zoom,zoomIdentity} from 'd3-zoom';
import {civ,civilizations,CIV_NOTE,SOURCE} from './civilizations';
export default function Map({wishlist,world,countries,records,selected,onSelect,mode,setMode}){
 const svg=useRef(),layer=useRef(),zoomRef=useRef();const [tip,setTip]=useState('');
 const projection=useMemo(()=>geoNaturalEarth1().fitExtent([[25,20],[975,505]],world),[world]);
 const path=useMemo(()=>geoPath(projection),[projection]);
 const byIso=Object.fromEntries(countries.map(c=>[c.iso3,c]));
 const visited=useMemo(()=>{const m={};records.forEach(r=>{const code=r.map_iso3||r.iso3;m[code]??=new Set();m[code].add(r.kind)});return m},[records]);
 useEffect(()=>{const z=zoom().scaleExtent([1,12]).extent([[0,0],[1000,530]]).translateExtent([[-500,-250],[1500,800]]).on('zoom',e=>select(layer.current).attr('transform',e.transform));zoomRef.current=z;select(svg.current).call(z);return ()=>select(svg.current).on('.zoom',null)},[]);
 const fill=iso=>wishlist[iso]?'#db7093':mode==='civilization'?(civ(iso).key==='mixed'?'url(#mixed)':civ(iso).color):!visited[iso]?'#dfe3e2':visited[iso].has('residence')&&visited[iso].has('travel')?'url(#both)':visited[iso].has('residence')?'#d98b37':visited[iso].has('travel')?'#288b91':'#9b94bd';
 const names=new Intl.DisplayNames(['zh-CN'],{type:'region'});
 const countryName=f=>byIso[f.properties.iso3]?.country_zh||(/^[A-Z]{2}$/.test(f.properties.iso2||'')?names.of(f.properties.iso2):f.properties.name);
 const pick=f=>onSelect(f.properties.iso3,countryName(f));
 const markers=world.features.filter(f=>visited[f.properties.iso3]&&['SGP','HKG','MLT','ARE','DNK','NLD'].includes(f.properties.iso3));
 return <section className="map-section" aria-label="交互式世界地图">
  <div className="map-top"><div className="segmented"><button className={mode==='footprints'?'active':''} onClick={()=>setMode('footprints')}>足迹地图</button><button className={mode==='civilization'?'active':''} onClick={()=>setMode('civilization')}>文明分区</button></div><span className="muted">拖动移动 · 滚轮缩放</span></div>
  <div className="map-canvas"><svg ref={svg} viewBox="0 0 1000 530" role="img" aria-label="点击国家查看记录"><defs><pattern id="both" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="8" fill="#288b91"/><rect width="4" height="8" fill="#d98b37"/></pattern><pattern id="mixed" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="8" fill="#9caaab"/><rect width="3" height="8" fill="#e9edeb"/></pattern></defs><g ref={layer}>
   {world.features.map((f,i)=>{const iso=f.properties.iso3;const name=countryName(f);return <path key={i} d={path(f)} fill={fill(iso)} stroke={iso===selected?'#163f39':mode==='civilization'&&visited[iso]?'#244f45':'#fff'} strokeWidth={iso===selected?2.4:mode==='civilization'&&visited[iso]?1.4:.45} vectorEffect="non-scaling-stroke" className="country" onClick={()=>pick(f)} onMouseEnter={()=>setTip(`${name} · ${mode==='civilization'?civ(iso).name:wishlist[iso]?'待去清单':visited[iso]?'已有足迹':'暂无记录'}`)} onMouseLeave={()=>setTip('')} tabIndex={0} role="button" aria-label={name} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(f)}}}><title>{name} · {civ(iso).name}</title></path>})}
   {markers.map(f=>{const iso=f.properties.iso3,p=projection(geoCentroid(f));return <circle key={iso} cx={p[0]} cy={p[1]} r="4.5" fill={fill(iso)} stroke="#fff" strokeWidth="1.3" onClick={()=>pick(f)} className="country"><title>{byIso[iso]?.country_zh}</title></circle>})}
   {mode==='civilization'&&world.features.filter(f=>visited[f.properties.iso3]?.has('residence')).map(f=>{const p=projection(geoCentroid(f));return <g key={f.properties.iso3} transform={`translate(${p[0]},${p[1]})`} onClick={()=>pick(f)} className="country"><circle r="10" fill="#fff" stroke="#214e43" strokeWidth=".6"/><path d="M-6 0 L0-5 L6 0 M-4-1 V5 H4 V-1 M-1 5 V1 H1 V5" stroke="#945716" fill="none" strokeWidth="1.3"/><title>{countryName(f)} · 居住过</title></g>})}
  </g></svg><div className="map-controls"><button aria-label="放大" onClick={()=>select(svg.current).call(zoomRef.current.scaleBy,1.5)}>＋</button><button aria-label="缩小" onClick={()=>select(svg.current).call(zoomRef.current.scaleBy,1/1.5)}>−</button><button onClick={()=>select(svg.current).call(zoomRef.current.transform,zoomIdentity)}>世界视图</button></div>{tip&&<div className="map-tip">{tip}</div>}</div>
  <div className="legend"><span><i style={{background:'#db7093'}}/>待去清单</span>{mode==='footprints'?<><span><i style={{background:'#288b91'}}/>旅行</span><span><i style={{background:'#d98b37'}}/>居住</span><span><i className="both"/>旅行与居住</span><span><i style={{background:'#9b94bd'}}/>仅转机</span></>:Object.entries(civilizations).map(([k,c])=><span key={k}><i style={{background:c.color}}/>{c.name}</span>)}</div>
  {mode==='civilization'&&<p className="map-note">{CIV_NOTE} 深色边框表示当前筛选中的足迹，小屋表示居住过，转机可用下方筛选单独查看。<a href={SOURCE} target="_blank" rel="noreferrer">查看原书</a></p>}
 </section>
}
