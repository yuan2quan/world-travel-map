import React, {useState} from 'react';

const labels = {
  country_zh:'中文名称', country_en:'英文名称', when:'到访时间', year:'开始年份',
  end_year:'结束年份', kind:'记录类型', duration_days:'停留天数', notes:'旅行备注',
  places:'城市和地点', name:'名称', date_note:'日期说明', date_precision:'日期精度',
  frequency:'到访频率', journey_id:'行程编号', role:'地点用途', when_text:'地点到访时间'
};

export default function ArchiveEditor({value, onSave, onClose}) {
  const [draft,setDraft] = useState(value);
  const [advanced,setAdvanced] = useState(null);
  const [error,setError] = useState('');
  const update = (key,value) => setDraft({...draft,[key]:value});
  const field = (key, obj, change) => {
    const label = labels[key] || key;
    if (key === 'kind' && obj.id) return <label key={key}>{label}<select value={obj[key]} onChange={e=>change(key,e.target.value)}><option value="travel">旅行</option><option value="residence">居住</option><option value="transit">转机</option></select></label>;
    const numeric = typeof obj[key] === 'number' || ['duration_days','year','end_year'].includes(key);
    return <label key={key}>{label}{key==='notes'?<textarea value={obj[key]??''} onChange={e=>change(key,e.target.value)}/>:<input type={numeric?'number':'text'} value={obj[key]??''} onChange={e=>change(key,numeric?(e.target.value===''?null:Number(e.target.value)):e.target.value)}/>}</label>;
  };
  function save(e){
    e.preventDefault();
    try {
      const next = advanced === null ? draft : JSON.parse(advanced);
      if (!next || typeof next!=='object' || Array.isArray(next) || next.iso3!==value.iso3 || (value.id && (next.id!==value.id || !Array.isArray(next.places) || next.places.some(p=>!p || typeof p.name!=='string') || !Number.isInteger(next.year) || typeof next.when!=='string' || !next.when.trim() || !['travel','residence','transit'].includes(next.kind) || (next.end_year!=null && (!Number.isInteger(next.end_year) || next.end_year<next.year || next.end_year-next.year>150)))) || (!value.id && (typeof next.country_zh!=='string' || !next.country_zh.trim()))) throw Error('请检查年份、名称、日期、记录类型和地点。记录编号及国家代码应保持原值。');
      onSave(next);
    } catch(e){setError(e.message)}
  }
  return <form className="archive-editor" onSubmit={save}>
    <h3>{value.id?'编辑到访记录':'编辑国家资料'}</h3>
    {advanced===null?<>{(value.id?['when','year','end_year','kind','duration_days','notes']:['country_zh','country_en']).map(k=>field(k,draft,update))}
    {value.id&&<fieldset><legend>城市和地点</legend>{draft.places.map((place,i)=><div className="edit-place" key={i}>{['name','when_text','duration_days'].map(k=>field(k,place,(key,val)=>update('places',draft.places.map((p,j)=>i===j?{...p,[key]:val}:p))))}<button type="button" onClick={()=>update('places',draft.places.filter((_,j)=>j!==i))}>移除地点</button></div>)}<button type="button" onClick={()=>update('places',[...draft.places,{name:'',role:'travel',kind:'city',duration_days:null}])}>添加地点</button></fieldset>}</>:<label>完整数据<textarea rows="12" value={advanced} onChange={e=>setAdvanced(e.target.value)}/></label>}
    {advanced===null&&<button type="button" onClick={()=>setAdvanced(JSON.stringify(draft,null,2))}>编辑完整字段</button>}
    {error&&<p role="alert">{error}</p>}<div className="archive-actions"><button type="submit">保存修改</button><button type="button" onClick={onClose}>取消</button></div>
  </form>;
}
