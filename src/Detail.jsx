import ArchiveEditor from './ArchiveEditor';
import React,{useEffect,useRef,useState} from 'react';
import {civ,civNotes} from './civilizations';
export const dateLabel=r=>r.when.replace(/^(\d{4})-(\d{2})$/,'$1 年 $2 月')+(r.date_precision==='year'?' 年':'')+(r.frequency==='multiple_unspecified'?' · 多次':'');
export const daysLabel=d=>d==null?'天数待补充':`${d} 天`;
const placeRole=p=>p.role==='residence'?'主要居住地':p.role==='transit'?'转机地点':p.role==='mixed_visit_airport'?'含机场出行':p.kind==='region'?'地区／群岛':p.kind==='countrywide'?'全国范围':'到访地点';
export default function Detail({sheet,closeSheet,saveEdit,wishlist,updateWish,country,records,recordId,setRecordId,allRecords,countries,onSelect,iso,name}){
 const [editing,setEditing]=useState(null);
 const editable=allRecords.filter(x=>(x.map_iso3||x.iso3)===iso);
 const [place,setPlace]=useState(null);const panel=useRef();useEffect(()=>{setPlace(null);if(panel.current)panel.current.scrollTop=0},[recordId,iso]);
 const r=records.find(r=>r.id===recordId)||records[0];const c=civ(iso);
 return <aside ref={panel} id="country-detail" className={'detail '+(sheet?'sheet-open':'')}><button className="sheet-close" onClick={closeSheet}>关闭详情</button><div className="detail-head"><h2>{country?.country_zh||name||'选择一个国家'}</h2><span className="iso">{iso?.startsWith('region:')?'':iso}</span></div><div className="civilization-label"><i style={{background:c.color}}/>{c.name}</div>
  {editing?<ArchiveEditor key={editing.id||editing.iso3} value={editing} onClose={()=>setEditing(null)} onSave={value=>{setPlace(null);saveEdit(value);setEditing(null)}}/>:(country||editable.length>0)&&<div className="archive-actions">
    {country&&<button onClick={()=>setEditing(country)}>编辑国家资料</button>}
    {editable.length>0&&<select aria-label="选择要编辑的到访记录" value="" onChange={e=>setEditing(editable.find(item=>item.id===e.target.value))}><option value="" disabled>编辑到访或转机记录…</option>{editable.map(item=><option key={item.id} value={item.id}>{dateLabel(item)} · {({travel:'旅行',residence:'居住',transit:'转机'})[item.kind]}</option>)}</select>}
  </div>}
  {iso&&!allRecords.some(x=>(x.map_iso3||x.iso3)===iso&&x.kind!=='transit')&&<section className="wish-editor"><h3>未来想去</h3>{wishlist[iso]?<><p className="wish-status">♡ 已加入待去清单</p><label>计划年份<input type="number" min="2026" max="2100" placeholder="时间待定" value={wishlist[iso].year||''} onChange={e=>updateWish(iso,{...wishlist[iso],year:e.target.value})}/></label><label>旅行笔记<textarea rows="5" placeholder="想去的城市、季节、体验，或让你心动的理由…" value={wishlist[iso].note||''} onChange={e=>updateWish(iso,{...wishlist[iso],note:e.target.value})}/></label><small>自动保存到当前浏览器</small><button onClick={()=>updateWish(iso,null)}>移出待去清单</button></>:<button onClick={()=>updateWish(iso,{name:country?.country_zh||name||iso,year:'',note:''})}>♡ 加入待去清单</button>}</section>}
  {records.length>0?<>
   <p className="muted">当前筛选：{records.filter(x=>x.kind==='travel').length} 条旅行记录 · {records.filter(x=>x.kind==='residence').length} 条居住记录{records.some(x=>x.kind==='transit')&&` · ${records.filter(x=>x.kind==='transit').length} 条转机记录`}</p>
   {records.some(x=>x.frequency==='multiple_unspecified')&&<div className="frequency-note">多次到访 · 具体次数未记录<br/>以下按年份汇总，记录条数不代表到访次数。</div>}
   {records.length>1&&<label className="record-selector">选择记录<select value={r.id} onChange={e=>setRecordId(e.target.value)}>{records.map(x=><option key={x.id} value={x.id}>{dateLabel(x)} · {{travel:'旅行',residence:'居住',transit:'转机'}[x.kind]}</option>)}</select></label>}
   {r.kind==='transit'&&<div className="frequency-note">转机记录{r.transit_count===2?' · 往返均经过':''} · 不计入到访国家数</div>}<div className="date-band"><span>{dateLabel(r)}</span><span>{daysLabel(r.duration_days)}{r.duration_basis==='elapsed_days'&&<small>日期差 · 约半年</small>}</span></div>
   <h3>{r.journey_id?'行程路线':r.kind==='residence'?'居住与期间到访地点':r.kind==='transit'?'转机地点':'到访地点'}</h3>
   {r.places.length?<div className="places">{r.places.map((p,i)=><button className={'place '+(place===i?'chosen':'')} key={i} onClick={()=>setPlace(i)}><i className={p.role==='residence'?'residence-dot':''}/><span>{p.name}<small>{placeRole(p)}{p.when_text?' · '+p.when_text:''} · {daysLabel(p.duration_days)}</small></span></button>)}</div>:<p className="muted">城市尚未提供</p>}
   {place!==null&&r.places[place]&&<div className="place-info"><strong>{r.places[place].name}</strong><p>{placeRole(r.places[place])} · {r.places[place].when_text||'到访日期待补充'}<br/>{daysLabel(r.places[place].duration_days)}</p></div>}
   <div className="note">{r.notes||'这条记录尚无备注。'}{!r.journey_id&&!r.date_note&&r.date_precision!=='exact_range'&&<p>{r.date_precision==='month'?'原始日期精确到月份。':r.date_precision==='year_range'?'原始日期为起止年份，不推算居住天数。':'原始日期仅记录年份。'}</p>}{r.date_note&&<p>{r.date_note}</p>}</div>
   {r.journey_id&&<section className="journey"><h3>本次行程 <small>{allRecords.filter(x=>x.journey_id===r.journey_id).reduce((s,x)=>s+(x.duration_days||0),0)} 天</small></h3>{allRecords.filter(x=>x.journey_id===r.journey_id).map(x=><button key={x.id} className={x.id===r.id?'selected':''} onClick={()=>onSelect(x.iso3,'',x.id)}><span>{countries.find(c=>c.iso3===x.iso3)?.country_zh}</span><span>{daysLabel(x.duration_days)}</span></button>)}<p className="source">合肥出发 · 约 2026-03-10<br/>国家停留天数合计，抵离日期待补充。</p></section>}
  </>:<div className="empty">当前筛选下没有此国家的旅行或居住记录。</div>}
  {civNotes[iso]&&<p className="civilization-note">分类说明：{civNotes[iso]}</p>}
 </aside>
}
