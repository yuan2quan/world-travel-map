export const SOURCE='https://msuweb.montclair.edu/~lebelp/1993SamuelPHuntingtonTheClashOfCivilizationsAndTheRemakingofWorldOrder.pdf';
export const civilizations={western:{name:'西方文明',color:'#527ba8'},latin:{name:'拉美文明',color:'#ad6f9c'},orthodox:{name:'东正教文明',color:'#8c81b9'},islamic:{name:'伊斯兰文明',color:'#3d967c'},sinic:{name:'中华文明',color:'#ca6d55'},buddhist:{name:'佛教文化区',color:'#c4a546'},japanese:{name:'日本文明',color:'#d287a1'},hindu:{name:'印度文明',color:'#de9445'},african:{name:'非洲文明',color:'#a28a60'},mixed:{name:'跨文明／需细分',color:'#9caaab'},other:{name:'其他／未细分',color:'#d7dcdc'}};
// A country-level index for exploration, not a reproduction of subnational fault lines.
const lists={
western:'USA CAN GBR IRL FRA DEU ITA ESP PRT NLD BEL LUX CHE AUT DNK SWE NOR FIN ISL EST LVA LTU POL CZE SVK HUN SVN HRV MLT AND MCO LIE SMR VAT AUS NZL GRL FRO BMU SPM FLK GIB JEY GGY IMN NFK',
latin:'MEX GTM SLV HND NIC CRI PAN CUB DOM COL VEN ECU PER BOL BRA PRY CHL ARG URY PRI',
orthodox:'RUS BLR GRC BGR SRB MNE MKD MDA GEO ARM CYP',
islamic:'TUR SAU ARE QAT BHR KWT OMN YEM IRN IRQ SYR JOR LBN PSE EGY LBY TUN DZA MAR ESH MRT SEN GMB MLI NER SOM DJI COM AFG PAK BGD MDV AZE KAZ UZB TKM KGZ TJK MYS IDN BRN ALB',
sinic:'CHN KOR PRK VNM SGP TWN HKG MAC',buddhist:'THA KHM LAO MMR MNG BTN LKA',japanese:'JPN',hindu:'IND NPL',
african:'ZAF NAM BWA LSO SWZ ZMB ZWE MOZ MWI MDG AGO COD COG GAB GNQ CMR CAF SSD RWA BDI UGA GHA CIV LBR SLE GIN GNB CPV STP BFA',
mixed:'UKR ROU BIH NGA TCD SDN ERI KEN TZA BEN TGO PHL GUY SUR FJI MUS',
other:'ISR ETH HTI'
};
const lookup=Object.fromEntries(Object.entries(lists).flatMap(([k,s])=>s.split(' ').map(iso=>[iso,k])));
export function civ(iso){const key=lookup[iso]||'other';return {key,...civilizations[key]};}
export const CIV_NOTE='依据亨廷顿《文明的冲突与世界秩序的重建》（1996）图 1.3 与正文制作的国家级简化索引。文明边界不等于国界；跨文明国家另标，国内分区未绘制。佛教按文化区单列，其他或未细分地区用灰色。';
export const civNotes={TUR:'在该框架中归入伊斯兰文明；正文另将土耳其讨论为认同转向中的“无所适从国家”。',CHN:'国家级简化：国内不同文化区域未按原图细分。',MEX:'归入拉美文明；正文也讨论其文明认同转向。',SGP:'按书中中华文化联系归入中华文明；不表示所有居民拥有同一种文化认同。',VNM:'该框架将越南与中华文化圈联系起来，不能直接沿用原表“东南亚文明”。'};
