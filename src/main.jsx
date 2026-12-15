import React,{useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Map from './Map';import Detail,{dateLabel,daysLabel} from './Detail';import {civ,civilizations,CIV_NOTE,SOURCE} from './civilizations';import './style.css';
import {storageKey,readStored,validateBackup} from './archive';
function App(){
 const [stored,setStored]=useState(()=>readStored(storageKey,null));
 const [countryQuery,setCountryQuery]=useState('');
 const [focus,setFocus]=useState(null);
 const [sheet,setSheet]=useState(false);
 const [notice,setNotice]=useState('');
 useEffect(()=>{if(!sheet)return;const close=e=>{if(e.key==='Escape')setSheet(false)};window.addEventListener('keydown',close);return ()=>window.removeEventListener('keydown',close)},[sheet]);

 const [wishlist,setWishlist]=useState(()=>{if(stored)return stored.wishlist;try{const value=JSON.parse(localStorage.getItem('world-travel-wishlist')||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}});
 const [saveError,setSaveError]=useState('');
 function updateWish(code,value){
  const next={...wishlist};
  if(value===null)delete next[code];else next[code]=value;
  persist(archive,next);
 }
 function persist(nextArchive,nextWishlist){
  const next={version:1,archive:nextArchive,wishlist:nextWishlist};
  setStored(next);setWishlist(nextWishlist);
  try{localStorage.setItem(storageKey,JSON.stringify(next));setSaveError('')}
  catch{setSaveError('浏览器无法保存。请导出备份以保留本次修改。')}
 }
 function saveEdit(value){
  const key=value.id?'records':'countries';
  const id=value.id?'id':'iso3';
  persist({...archive,[key]:archive[key].map(item=>item[id]===value[id]?value:item)},wishlist);
  setNotice('已更新资料');
 }
 function exportBackup(){
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,archive,wishlist},null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='世界旅行地图备份.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 async function importBackup(e){
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
   const backup=JSON.parse(await file.text());
   if(!validateBackup(backup))throw Error('备份格式无效，当前数据未修改。');
   if(!window.confirm('导入会替换当前旅行记录、国家资料和待去清单。继续导入？'))return;
   persist(backup.archive,backup.wishlist);setNotice('已导入备份');
  }catch(error){setNotice(error.message)}
 }


 const [data,setData]=useState(null),[world,setWorld]=useState(null),[error,setError]=useState('');
 const [year,setYear]=useState('all'),[query,setQuery]=useState(''),[kind,setKind]=useState('all'),[civilization,setCivilization]=useState('all'),[iso,setIso]=useState('VNM'),[name,setName]=useState(''),[recordId,setRecordId]=useState('n001'),[mode,setMode]=useState('footprints');
 useEffect(()=>{Promise.all([fetch('./travel-data.json').then(r=>{if(!r.ok)throw new Error('无法读取数据库');return r.json()}),fetch('./world.json').then(r=>r.json())]).then(([d,w])=>{setData(d);setWorld(w)}).catch(e=>setError(e.message))},[]);
 const archive=stored?.archive||data;
 const countries=archive?.countries||[],allRecords=archive?.records||[];const byIso=useMemo(()=>Object.fromEntries(countries.map(c=>[c.iso3,c])),[countries]);
 const filtered=useMemo(()=>allRecords.filter(r=>(year==='all'||(r.year<=+year&&(r.end_year||r.year)>=+year))&&(kind==='all'||r.kind===kind)&&(civilization==='all'||civ(r.iso3).key===civilization)&&(!query||[byIso[r.iso3]?.country_zh,byIso[r.iso3]?.country_en,r.iso3,...r.places.map(p=>p.name)].join(' ').toLowerCase().includes(query.toLowerCase()))).sort((a,b)=>b.year-a.year||b.when.localeCompare(a.when)||a.id.localeCompare(b.id)),[allRecords,year,kind,civilization,query,byIso]);
 const years=[...new Set(allRecords.flatMap(r=>Array.from({length:(r.end_year||r.year)-r.year+1},(_,i)=>r.year+i)))].sort((a,b)=>b-a);
 function selectCountry(code,n='',id=null){setIso(code);setName(n);setRecordId(id);setSheet(true)}
 const regionNames=useMemo(()=>new Intl.DisplayNames(['zh-CN'],{type:'region'}),[]);
 const searchResults=useMemo(()=>{
  const query=countryQuery.trim().toLowerCase();
  if(!query||!world)return [];
  const seen=new Set();
  return world.features.flatMap(({properties:p})=>{
   const code=p.iso3;
   const label=byIso[code]?.country_zh||(/^[A-Z]{2}$/.test(p.iso2||'')?regionNames.of(p.iso2):p.name);
   if(seen.has(code)||![label,p.name,code,p.iso2].some(name=>name?.toLowerCase().includes(query)))return [];
   seen.add(code);return [{code,label}];
  }).slice(0,10);
 },[world,byIso,countryQuery,regionNames]);

 function reset(){setQuery('');setYear('all');setKind('all');setCivilization('all')}
 if(error)return <main className="loading"><h1>地图暂时无法打开</h1><p>{error}</p><button onClick={()=>location.reload()}>重新加载</button></main>;
 if(!data||!world)return <main className="loading">正在展开你的旅行地图…</main>;
 return <><header><a className="brand" href="./">我的旅行地图</a><div><span className="muted">旅行档案 · 分享版</span></div></header><main className="workspace"><div className="main-column"><section className="intro"><div><h1>世界很大，足迹慢慢留下</h1><p>点击地图上的国家，回看每一段旅程。</p></div><div className="stats"><div><strong>{new Set(allRecords.filter(r=>r.kind!=='transit').map(r=>r.iso3)).size}</strong><span title="仅转机经过的国家不计入">到访国家</span></div><div><strong>{allRecords.filter(r=>r.kind==='travel').length}</strong><span>旅行记录</span></div><div><strong>{allRecords.filter(r=>r.kind==='residence').length}</strong><span>居住记录</span></div><div><strong>{allRecords.filter(r=>r.kind==='transit').length}</strong><span>转机地点</span></div></div></section>
 <div className="filters"><select aria-label="年份" value={year} onChange={e=>setYear(e.target.value)}><option value="all">全部年份</option>{years.map(y=><option key={y}>{y}</option>)}</select><input aria-label="搜索国家或地点" placeholder="搜索国家或地点" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="文明筛选" value={civilization} onChange={e=>setCivilization(e.target.value)}><option value="all">全部文明区</option>{Object.entries(civilizations).filter(([key])=>allRecords.some(r=>civ(r.iso3).key===key)).map(([key,c])=><option key={key} value={key}>{c.name}</option>)}</select>{(year!=='all'||query||kind!=='all'||civilization!=='all')&&<button onClick={reset}>重置筛选</button>}</div>
 <section className="country-search"><label>查找国家或地区<input type="search" value={countryQuery} onChange={e=>setCountryQuery(e.target.value)} placeholder="输入中文、英文或国家代码"/></label>{countryQuery.trim()&&<div className="search-results">{searchResults.length?searchResults.map(({code,label})=><button key={code} onClick={()=>{setFocus({code});selectCountry(code,label);setCountryQuery('')}}>{label} <small>{code}</small></button>):<span>没有找到匹配的国家或地区</span>}</div>}</section>
 <Map focus={focus} wishlist={wishlist} {...{world,countries,records:filtered,selected:iso,onSelect:selectCountry,mode,setMode}}/>
 <section className="wishlist-panel"><div className="archive-actions"><button onClick={exportBackup}>导出全部数据</button><label className="backup-import">导入备份<input type="file" accept=".json,application/json" onChange={importBackup}/></label></div><p className="muted">网页编辑保存在当前浏览器。换设备前可导出备份。</p><p role="status">{notice}</p><h2>待去清单 <small>{Object.keys(wishlist).length} 个目的地</small></h2><p className="muted">点击未到访国家加入清单。笔记自动保存在当前浏览器，不会同步到其他设备。</p>{saveError&&<p role="alert">{saveError}</p>}<div className="wish-list">{Object.entries(wishlist).map(([code,w])=><button key={code} onClick={()=>selectCountry(code,w.name)}><strong>♡ {w.name||code}</strong><span>{w.year?`计划 ${w.year} 年`:'时间待定'}</span><small>{w.note||'写下想去的理由…'}</small></button>)}</div>{!Object.keys(wishlist).length&&<p className="muted">下一段旅程，从地图上选一个心动的国家开始。</p>}</section>
 <section className="records-panel"><div className="records-title"><h2>旅行记录</h2><div className="segmented">{[['all','全部'],['travel','旅行'],['residence','居住'],['transit','转机']].map(([k,n])=><button key={k} className={kind===k?'active':''} onClick={()=>setKind(k)}>{n}</button>)}</div><span className="muted">{filtered.length} 条</span></div><div className="table-scroll"><table><thead><tr><th>时间</th><th>国家／地区</th><th>城市／地点</th><th>天数</th><th>类型</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id} className={r.id===recordId?'selected':''}><td>{dateLabel(r)}</td><td><button onClick={()=>selectCountry(r.map_iso3||r.iso3,r.map_iso3==='HKG'?'中国香港':'',r.id)}>{r.map_iso3==='HKG'?'中国香港':byIso[r.iso3].country_zh}</button></td><td>{r.places.map(p=>p.name).join(' / ')||'城市待补充'}</td><td>{r.duration_days??'待补充'}</td><td><span className={'kind '+r.kind}>{{travel:'旅行',residence:'居住',transit:'转机'}[r.kind]}</span></td></tr>)}</tbody></table>{!filtered.length&&<div className="empty">没有匹配的记录。<button onClick={reset}>清除筛选</button></div>}</div><p className="table-note">多次到访可按年汇总；记录条数不等于旅行次数。转机单列，不计入到访国家数；未填天数不计入总时长。</p></section>
 <footer>地图轮廓：<a href="https://github.com/datasets/geo-countries" target="_blank" rel="noreferrer">Natural Earth / geo-countries</a>。文明分类：<a href={SOURCE} target="_blank" rel="noreferrer">亨廷顿（1996）</a>，国家级简化。分享版 · 更新于 2026 年 9 月 8 日。</footer></div>
 {sheet&&<button className="sheet-backdrop" onClick={()=>setSheet(false)} aria-label="关闭国家详情"/>}
 <Detail key={iso} sheet={sheet} closeSheet={()=>setSheet(false)} saveEdit={saveEdit} wishlist={wishlist} updateWish={updateWish} country={byIso[iso]} records={filtered.filter(r=>(r.map_iso3||r.iso3)===iso)} {...{recordId,setRecordId,allRecords,countries,iso,name}} onSelect={selectCountry}/></main></>
}
createRoot(document.getElementById('root')).render(<App/>);
