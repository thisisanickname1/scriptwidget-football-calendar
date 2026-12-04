// Football Calendar for ScriptWidget (cross-platform beta).
// Widget parameter: RSO;TIME=BOTH;TZ=DEVICE;THEME=AUTO
// or ALL;MODE=CALENDAR;MONTH=0;TIME=MY
const DEFAULT_TEAM = 'RSO'; // preset generator changes these two defaults
const DEFAULT_MODE = 'NEXT';
const TEAMS = { FCB:{id:83,name:'FC Barcelona',color:'#F57B9F',light:'#B51D50'}, PSG:{id:160,name:'PSG',color:'#6EACFF',light:'#1454AE'}, ESP:{id:164,name:'Spain',color:'#F2BF57',light:'#926000'}, FRA:{id:478,name:'France',color:'#A5A2FF',light:'#4944AF'}, RSO:{id:89,name:'Real Sociedad',color:'#5AA9FF',light:'#1B5FAF'} };
const API='https://site.api.espn.com/apis/site/v2/sports/soccer/all/';
const KEYS=Object.keys(TEAMS), MONTHS='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
const pad=n=>String(n).padStart(2,'0');
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function config(raw){
 const a={TEAM:DEFAULT_TEAM,MODE:DEFAULT_MODE,TIME:'BOTH',TZ:'DEVICE',THEME:'AUTO',MONTH:'0',NAME:'FULL',COUNTDOWN:'ON'};
 for(const token of String(raw||'').split(';')){const i=token.indexOf('=');if(i<0){const k=token.trim().toUpperCase();if(KEYS.includes(k)||k==='ALL')a.TEAM=k;}else{const k=token.slice(0,i).trim().toUpperCase();if(Object.prototype.hasOwnProperty.call(a,k))a[k]=token.slice(i+1).trim();}}
 for(const k of ['TEAM','MODE','TIME','THEME','NAME','COUNTDOWN'])a[k]=a[k].toUpperCase();
 if(!KEYS.includes(a.TEAM)&&a.TEAM!=='ALL')a.TEAM=DEFAULT_TEAM;
 if(a.MODE!=='CALENDAR')a.MODE='NEXT';
 if(!['MY','LOCAL','BOTH'].includes(a.TIME))a.TIME='MY';
 if(a.MODE==='CALENDAR'&&a.TIME==='BOTH')a.TIME='MY';
 if(a.TZ.toUpperCase()==='DEVICE'||!validZone(a.TZ))a.TZ='DEVICE';
 return a;
}
function validZone(z){if(typeof z!=='string'||!z)return false;try{new Intl.DateTimeFormat('en',{timeZone:z}).format(0);return true;}catch(e){return false;}}
function parts(ms,z){const d=new Date(ms);if(z==='DEVICE')return {y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate(),h:d.getHours(),min:d.getMinutes()};const a={};for(const p of new Intl.DateTimeFormat('en-GB',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d))a[p.type]=p.value;return {y:+a.year,m:+a.month,d:+a.day,h:+a.hour%24,min:+a.minute};}
const dayKey=p=>`${p.y}-${pad(p.m)}-${pad(p.d)}`;
const dateLabel=p=>`${MONTHS[p.m-1]} ${pad(p.d)}`;
const clock=p=>`${pad(p.h)}:${pad(p.min)}`;
function stamp(m,z){if(m.tbd)return {date:dateLabel(parts(m.time,z)),time:'TBD'};const p=parts(m.time,z);return {date:dateLabel(p),time:clock(p)};}
const COUNTRY={france:'Europe/Paris',fra:'Europe/Paris',germany:'Europe/Berlin',ger:'Europe/Berlin',italy:'Europe/Rome',ita:'Europe/Rome',england:'Europe/London',eng:'Europe/London',unitedkingdom:'Europe/London',gbr:'Europe/London',scotland:'Europe/London',wales:'Europe/London',ireland:'Europe/Dublin',netherlands:'Europe/Amsterdam',belgium:'Europe/Brussels',switzerland:'Europe/Zurich',austria:'Europe/Vienna',denmark:'Europe/Copenhagen',norway:'Europe/Oslo',sweden:'Europe/Stockholm',poland:'Europe/Warsaw',czechia:'Europe/Prague',croatia:'Europe/Zagreb',turkey:'Europe/Istanbul',greece:'Europe/Athens',saudiarabia:'Asia/Riyadh',qatar:'Asia/Qatar',japan:'Asia/Tokyo'};
const CITY={barcelona:'Europe/Madrid',madrid:'Europe/Madrid',valencia:'Europe/Madrid',vigo:'Europe/Madrid',sevilla:'Europe/Madrid',seville:'Europe/Madrid',bilbao:'Europe/Madrid',girona:'Europe/Madrid',malaga:'Europe/Madrid',paris:'Europe/Paris',toulouse:'Europe/Paris',marseille:'Europe/Paris',lyon:'Europe/Paris',lille:'Europe/Paris',monaco:'Europe/Monaco',nice:'Europe/Paris',brest:'Europe/Paris',nantes:'Europe/Paris',lens:'Europe/Paris',rennes:'Europe/Paris',london:'Europe/London',munich:'Europe/Berlin',lisbon:'Europe/Lisbon'};
function venueZone(v){if(typeof v==='string')v={name:v};if(!v)return null;for(const z of [v.timeZone,v.timezone,v.timeZone?.id,v.timezone?.name])if(typeof z==='string'&&z.includes('/')&&validZone(z))return z;const c=norm(v.city||v.address?.city),n=norm(v.fullName||v.name||v.displayName||v.shortName),country=norm(v.country?.name||v.country||v.address?.country);if(/tenerife|grancanaria|laspalmas|canary/.test(c+n))return 'Atlantic/Canary';if(/azores|pontadelgada/.test(c+n))return 'Atlantic/Azores';if(/madeira|funchal/.test(c+n))return 'Atlantic/Madeira';if(/mestalla|campnou|montjuic|bernabeu|balaidos/.test(n))return 'Europe/Madrid';if(/parcdesprinces|stadefrance|stadiumdetoulouse/.test(n))return 'Europe/Paris';if(CITY[c])return CITY[c];if(c&&['spain','esp'].includes(country))return 'Europe/Madrid';if(c&&['portugal','por'].includes(country))return 'Europe/Lisbon';return c?COUNTRY[country]||null:null;}
function side(t){t=t||{};const id=String(t.id||''),k=KEYS.find(x=>String(TEAMS[x].id)===id)||'',name=k?TEAMS[k].name:t.shortDisplayName||t.displayName||t.name||'TBD';let logo=t.logos?.[0]?.href||t.logo||'';if(!/^https:\/\/a\.espncdn\.com\//i.test(logo))logo=/^\d+$/.test(id)?`https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`:'';return {id,k,name,abbr:k||String(t.abbreviation||name.slice(0,3)).toUpperCase(),logo};}
function league(n){const s=typeof n==='string'?n:n?.name||n?.shortName||'Football';return ({spanishlaliga:'La Liga',frenchligue1:'Ligue 1',uefachampionsleague:'Champions League',spanishcopadelrey:'Copa del Rey',frenchcoupedefrance:'Coupe de France',uefanationsleague:'Nations League',fifaworldcup:'World Cup'})[norm(s)]||s;}
function parse(j,k){if(!Array.isArray(j.events))throw Error('Unexpected ESPN response');return j.events.flatMap(e=>{const c=e.competitions?.[0],s=c?.status?.type||e.status?.type||{},a=c?.competitors||[],h=side(a.find(x=>x.homeAway==='home')?.team),v=side(a.find(x=>x.homeAway==='away')?.team),time=Date.parse(e.date||c?.date||'');if(!e.id||!Number.isFinite(time)||!(h.k===k||v.k===k))return [];return [{id:String(e.id),time,home:h,away:v,league:league(e.league||e.leagues?.[0]||e.season?.name),zone:venueZone(c?.venue),finished:s.completed===true||s.state==='post',started:s.state==='in',cancelled:/postpon|cancel|abandon/i.test(s.name||''),tbd:e.timeValid===false||c?.timeValid===false}];});}
function read(k){try{return $storage.getJSON(k)||{};}catch(e){return {};}}
function write(k,v){try{$storage.setJSON(k,v);}catch(e){}}
async function json(url){
 const r=await fetch(url);
 if(typeof r!=='string')throw Error('ESPN response was not text');
 const body=r.replace(/^\uFEFF/,'').trim();
 if(!body)throw Error('ESPN returned an empty response');
 if(body.startsWith('<'))throw Error('ESPN returned HTML, not JSON');
 try{return JSON.parse(body);}catch(e){throw Error('ESPN returned invalid JSON');}
}
async function loadPart(k,future,now){const key='schedule-'+k+'-'+(future?'future':'past'),old=read(key);if(Array.isArray(old.matches)&&now-old.at<45*60000)return {matches:old.matches};try{const j=await json(API+'teams/'+TEAMS[k].id+'/schedule'+(future?'?fixture=true':''));if(j.team?.id&&String(j.team.id)!==String(TEAMS[k].id))throw Error('Wrong team');const matches=parse(j,k);if(j.events.length&&!matches.length)throw Error('No matching events');write(key,{at:now,matches});return {matches};}catch(e){const detail=String(e.message||e);console.log('ESPN '+k+': '+detail);return Array.isArray(old.matches)&&now-old.at<7*864e5?{matches:old.matches,stale:true}:{matches:[],failed:true,detail};}}
function merge(groups){const map=new Map();for(const g of groups)for(const m of g.matches){const old=map.get(m.id);if(!old||m.finished||m.started||m.cancelled)map.set(m.id,m);}return [...map.values()].sort((a,b)=>a.time-b.time);}
async function ensureZone(m,now){if(m.zone&&validZone(m.zone))return m;const key='zone-'+m.id,old=read(key);if(old.time===m.time&&now-old.at<7*864e5&&validZone(old.zone))return {...m,zone:old.zone};let z=null;try{const j=await json(API+'summary?event='+encodeURIComponent(m.id));z=venueZone(j.gameInfo?.venue)||venueZone(j.header?.venue)||venueZone(j.header?.competitions?.[0]?.venue)||venueZone(j.venue);}catch(e){} // Preserve Egern's match-specific fallback, not a guess based on nationality.
 if(!z&&m.id==='401936104'&&m.time===Date.parse('2027-03-25T19:45:00Z'))z='Europe/Madrid';
 if(z&&validZone(z)){write(key,{zone:z,time:m.time,at:now});return {...m,zone:z};}return m;}
function monthOf(now,z,offset){const p=parts(now,z);const n=offset==='1'?1:0,d=new Date(Date.UTC(p.y,p.m-1+n,1));return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1};}
function countdown(m,now){const mins=Math.max(0,Math.ceil((m.time-now)/60000)),days=Math.floor(mins/1440),hrs=Math.floor(mins%1440/60);return days?`${days}d ${hrs}h`:hrs?`${hrs}h ${mins%60}m`:`${mins}m`;}
function palette(theme){let dark=false;try{dark=$device.isdarkmode();}catch(e){}if(theme==='DARK')dark=true;if(theme==='LIGHT')dark=false;return dark?{dark,bg:'#101827',fg:'#F7F9FF',muted:'#9EADC3',card:'#202D42',today:'#30445E'}:{dark,bg:'#F5F7FB',fg:'#142033',muted:'#5F6D80',card:'#E7EDF7',today:'#D9E9FF'};}
const color=(k,p)=>TEAMS[k]?(p.dark?TEAMS[k].color:TEAMS[k].light):p.muted;
function matchTeams(m,k){return k==='ALL'?KEYS.filter(t=>m.home.k===t||m.away.k===t):[k];}
function T(s,p,font='caption2',weight='medium',c=p.fg){return <text font={font} fontWeight={weight} color={c}>{String(s)}</text>;}
// Request an already downsized source bitmap: the Android painter may clip
// a full-resolution remote image instead of scaling it into its frame.
function crestURL(t,size){
 // Use the exact CDN path tested in Image Check D; do not reuse ESPN's
 // arbitrary logo href (which may itself be a combiner URL or another variant).
 const id=String(t.id||'');
 if(!/^\d+$/.test(id))return '';
 return `https://a.espncdn.com/combiner/i?img=/i/teamlogos/soccer/500/${id}.png&scale=crop&cquality=100&location=origin&w=${size}&h=${size}`;
}
function team(t,p,small,away,short){
 const size=small?30:46;
 const square=`${size},${size}`;
 const logo=crestURL(t,size);
 if(logo)console.log("[0.1.5 crest] "+t.abbr+" "+logo);
 return <vstack spacing="2" alignment="center">
  <vstack frame={square} spacing="0" alignment="center" clip="rect">
   {logo?<image url={logo} frame={square} mode="fit"/>:T(t.abbr,p,'title3','bold')}
  </vstack>
  {T(small||short?t.abbr:t.name,p,'caption2','bold')}
  {!small?T(away?'AWAY':'HOME',p,'caption2','regular',p.muted):null}
 </vstack>;
}
function timeBlock(m,c,p,small){const primaryLocal=c.TIME==='LOCAL',primary=primaryLocal?(m.zone?stamp(m,m.zone):null):stamp(m,c.TZ),secondary=c.TIME==='BOTH'?(m.zone?stamp(m,m.zone):null):null;return <vstack spacing={0} alignment="center">{primary?T(primary.date,p,'caption2','semibold',p.muted):null}{T(primary?primary.time:m.tbd?'TBD':'N/A',p,small?'title3':'title','bold')}{T(primaryLocal?'VENUE TIME':'MY TIME',p,'caption2','medium',p.muted)}{c.TIME==='BOTH'?<vstack spacing={0}>{secondary?T(secondary.date,p,'caption2','medium',p.muted):null}{T(secondary?secondary.time:m.tbd?'TBD':'N/A',p,small?'caption':'subheadline','medium',p.muted)}{T('VENUE TIME',p,'caption2','medium',p.muted)}</vstack>:null}</vstack>;}
function compactTimes(m,c,p){const mine=stamp(m,c.TZ),venue=m.zone?stamp(m,m.zone):null;return <vstack spacing={0}>{c.TIME!=='LOCAL'?T(`${mine.date} · ${mine.time}`,p,'headline','bold'):null}{c.TIME==='LOCAL'?T(venue?`${venue.date} · ${venue.time}`:m.tbd?'TBD':'Venue N/A',p,'headline','bold'):null}{c.TIME==='BOTH'?T(venue?`${venue.date} · ${venue.time} VENUE`:m.tbd?'TBD VENUE':'VENUE N/A',p,'caption2','medium',p.muted):null}</vstack>;}
function nextView(m,c,p,small,now,note){if(!m)return <vstack frame="max" background={p.bg} padding={10} spacing={4}>{T(c.TEAM+' · NEXT MATCH',p,'caption','bold')}{T((note==='Unavailable'||note==='ESPN returned HTML'||note==='Partial')?'Data unavailable':'No scheduled match',p,'headline','bold')}{T(note,p,'caption2','regular',p.muted)}</vstack>;
return <vstack frame="max" background={p.bg} padding={small?"6":"8"} spacing="2" alignment="center">{T(m.league+' · 0.1.5',p,'caption2','semibold',p.muted)}{small?<vstack spacing={1}><hstack spacing={8}>{team(m.home,p,true,false,true)}{T('v',p)}{team(m.away,p,true,true,true)}</hstack>{compactTimes(m,c,p)}</vstack>:<hstack spacing="3" alignment="center">{team(m.home,p,false,false,c.NAME==='SHORT')}<spacer minLength={0}/>{timeBlock(m,c,p,false)}<spacer minLength={0}/>{team(m.away,p,false,true,c.NAME==='SHORT')}</hstack>}{!small?<hstack>{T(c.TIME==='BOTH'?'MY + VENUE':c.TIME==='LOCAL'?'VENUE TIME':'MY TIME',p,'caption2','regular',p.muted)}<spacer minLength={0}/>{T(c.COUNTDOWN==='ON'&&!m.tbd?countdown(m,now):'NEXT MATCH',p,'caption2','medium',p.muted)}<spacer minLength={0}/>{T(note||'NEXT MATCH',p,'caption2','regular',p.muted)}</hstack>:null}</vstack>;}
function calendarView(all,c,p,small,large,now,note){const mo=monthOf(now,c.TZ,c.MONTH),first=(new Date(Date.UTC(mo.y,mo.m-1,1)).getUTCDay()+6)%7,days=new Date(Date.UTC(mo.y,mo.m,0)).getUTCDate(),weeks=Math.ceil((first+days)/7),today=dayKey(parts(now,c.TZ)),by={};let missing=0;for(const m of all){if(m.cancelled)continue;const z=c.TIME==='LOCAL'?m.zone:c.TZ;if(!z){missing++;continue;}const t=parts(m.time,z);if(t.y===mo.y&&t.m===mo.m)(by[t.d]||(by[t.d]=[])).push(m);}const n=Object.values(by).flat().length;
 const width=small?15:large?36:35;
 function cell(day){const valid=day>=1&&day<=days,a=valid?(by[day]||[]):[],ks=[...new Set(a.flatMap(m=>matchTeams(m,c.TEAM)))],isToday=valid&&dayKey({y:mo.y,m:mo.m,d:day})===today;let label='';if(a.length&&large){const m=a[0];label=c.TEAM==='ALL'?m.home.abbr+'–'+m.away.abbr:(m.home.k===c.TEAM?m.away.abbr:m.home.abbr);if(a.length>1)label+='+';}return <vstack spacing={0} background={isToday?p.today:a.length?p.card:p.bg} corner={3}>{T(valid?day:' ',p,'caption2',a.length||isToday?'bold':'regular',ks.length?color(ks[0],p):p.fg)}{ks.length?<hstack spacing={1}>{ks.map(k=><rect color={color(k,p)} frame="5,2"/>)}</hstack>:<rect color={p.bg} frame="5,2"/>}{large?T(label||' ',p,'caption2','regular',p.muted):null}{large?T(a.length?stamp(a[0],c.TIME==='LOCAL'?a[0].zone:c.TZ).time:' ',p,'caption2','regular',p.muted):null}</vstack>;}
 const header='MTWTFSS'.split('').map(d=><vstack frame={`${width},12`}>{T(d,p,'caption2','medium',p.muted)}</vstack>);
 const rows=Array.from({length:weeks},(_,w)=><hstack spacing={2}>{Array.from({length:7},(_,j)=><vstack frame={`${width},${large?42:small?15:16}`} spacing={0}>{cell(w*7+j-first+1)}</vstack>)}</hstack>);
 const legend=c.TEAM==='ALL'&&!small?<hstack spacing={7}>{KEYS.map(k=><hstack spacing={2}><rect color={color(k,p)} frame="8,3"/>{T(k,p,'caption2','medium',p.muted)}</hstack>)}</hstack>:null;
 const games=Object.values(by).flat().filter(m=>m.time>=now&&!m.finished&&!m.started).sort((a,b)=>a.time-b.time).slice(0,Math.max(0,6-weeks));
 return <vstack frame="max" background={p.bg} padding={small?5:8} spacing={1}><hstack>{T(c.TEAM,p,'caption','bold',color(c.TEAM,p))}<spacer minLength={0}/>{T(`${MONTHS[mo.m-1]} ${mo.y}`,p,'caption','semibold',p.muted)}</hstack>{<hstack spacing={2}>{header}</hstack>}{rows}{legend}{large?games.map(m=><hstack>{T(dateLabel(parts(m.time,c.TIME==='LOCAL'?m.zone:c.TZ)),p)}{T(m.home.abbr+' v '+m.away.abbr,p,'caption','bold')}<spacer/>{T(stamp(m,c.TIME==='LOCAL'?m.zone:c.TZ).time,p,'caption','semibold')}</hstack>):null}<spacer minLength={0}/>{T(`${n} games · ${c.TIME==='LOCAL'?'VENUE':'MY'}${missing?' · Venue N/A':''}${note?' · '+note:''}`,p,'caption2','regular',p.muted)}</vstack>;}
async function run(){const c=config($getenv('widget-param')),f=String($getenv('widget-size')||'medium').toLowerCase(),small=f.includes('small'),large=f.includes('large'),now=Date.now(),p=palette(c.THEME),keys=c.TEAM==='ALL'?KEYS:[c.TEAM];const groups=[];for(const k of keys){groups.push(await loadPart(k,true,now));if(c.MODE==='CALENDAR')groups.push(await loadPart(k,false,now));}const note=groups.every(g=>g.failed)?(groups.some(g=>String(g.detail).includes('returned HTML'))?'ESPN returned HTML':'Unavailable'):groups.some(g=>g.failed)?'Partial':groups.some(g=>g.stale)?'Cached':'';let all=merge(groups);if(c.MODE==='CALENDAR'){if(c.TIME==='LOCAL'){const mo=monthOf(now,c.TZ,c.MONTH),lo=Date.UTC(mo.y,mo.m-1,1)-864e5,hi=Date.UTC(mo.y,mo.m,1)+864e5;all=all.filter(m=>m.time>=lo&&m.time<hi);const pending=all.filter(m=>!m.zone).slice(0,12),resolved=[];for(const m of pending){resolved.push(await ensureZone(m,now));}const map=new Map(resolved.map(m=>[m.id,m]));all=all.map(m=>map.get(m.id)||m);}return calendarView(all,c,p,small,large,now,note);}let next=all.find(m=>m.time>=now&&!m.cancelled&&!m.finished&&!m.started);if(next&&c.TIME!=='MY')next=await ensureZone(next,now);return nextView(next,c,p,small,now,note);}
try{$render(await run());}catch(e){console.log(String(e));$render(<vstack frame="max" padding={12}><text font="headline">Football Calendar</text><text font="caption">{String(e).slice(0,180)}</text></vstack>);}
