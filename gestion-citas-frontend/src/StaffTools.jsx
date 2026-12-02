import React,{useEffect,useState,useMemo,useRef} from 'react';
import {createPortal} from 'react-dom';
import {CalendarDays,ChevronLeft,ChevronRight,RefreshCw,X,Clock3,ArrowRight,CalendarPlus} from 'lucide-react';
import {request,query,list,today,nowLima,dateLabel} from './api';

const iso=d=>d.toISOString().slice(0,10);
const dateObject=d=>new Date(d+'T12:00:00Z');
export function addDays(d,n){const x=dateObject(d);x.setUTCDate(x.getUTCDate()+n);return iso(x);}
export function monthStart(d){return d.slice(0,7)+'-01';}
export function shiftMonth(d,n){const x=dateObject(monthStart(d));x.setUTCMonth(x.getUTCMonth()+n);return iso(x);}
export function weekStart(d){return addDays(d,-((dateObject(d).getUTCDay()+6)%7));}
export function datesBetween(a,b){const out=[];for(let d=a;d<=b;d=addDays(d,1))out.push(d);return out;}
const shortDay=d=>new Intl.DateTimeFormat('es-PE',{weekday:'short',day:'numeric',timeZone:'UTC'}).format(dateObject(d));
const monthLabel=d=>new Intl.DateTimeFormat('es-PE',{month:'long',year:'numeric',timeZone:'UTC'}).format(dateObject(d));
const labels={PROGRAMADA:'Programada',CONFIRMADA:'Confirmada',COMPLETADA:'Atendida',CANCELADA:'Cancelada',NO_ASISTIO:'No asistió',REPROGRAMADA:'Reprogramada'};
const colors={PROGRAMADA:'#3976b1',CONFIRMADA:'#087a83',COMPLETADA:'#398451',CANCELADA:'#ad5b57',NO_ASISTIO:'#a36b20',REPROGRAMADA:'#775aa6'};

export function RecordDialog({children,title,onClose}){
 const ref=useRef(null),previous=useRef(null),close=useRef(onClose);close.current=onClose;
 useEffect(()=>{const el=ref.current;previous.current=document.activeElement;const y=window.scrollY,x=window.scrollX,body=document.body,root=document.documentElement;const old={position:body.style.position,top:body.style.top,left:body.style.left,width:body.style.width,overflow:body.style.overflow},oldRoot=root.style.overflow;Object.assign(body.style,{position:'fixed',top:-y+'px',left:-x+'px',width:'100%',overflow:'hidden'});root.style.overflow='hidden';el.showModal();return()=>{if(el.open)el.close();Object.assign(body.style,old);root.style.overflow=oldRoot;window.scrollTo(x,y);if(previous.current?.isConnected)previous.current.focus({preventScroll:true});};},[]);
 return createPortal(<dialog ref={ref} className="record-dialog" aria-label={title} onCancel={e=>{e.preventDefault();close.current();}}><div className="record-dialog-header"><div><small>SALUD ACAPULCO</small><h2>{title}</h2></div><button aria-label="Cerrar ventana" onClick={onClose}><X size={22}/></button></div><div className="record-dialog-body">{children}</div></dialog>,document.body);
}
function useRead(path,params,version,enabled=true){
 const key=JSON.stringify(params),[state,setState]=useState({data:null,busy:enabled,error:null});
 useEffect(()=>{if(!enabled){setState({data:null,busy:false,error:null});return;}const ctl=new AbortController();setState({data:null,busy:true,error:null});request(query('/api/'+path,JSON.parse(key)),{signal:ctl.signal}).then(data=>{if(!ctl.signal.aborted)setState({data,busy:false,error:null});}).catch(error=>{if(!ctl.signal.aborted)setState({data:null,busy:false,error});});return()=>ctl.abort();},[path,key,version,enabled]);return state;
}
function useRange(params,version){
 const key=JSON.stringify(params),[state,setState]=useState({busy:true,error:null,items:[]});
 useEffect(()=>{const ctl=new AbortController();setState({busy:true,error:null,items:[]});(async()=>{try{let p=0,items=[],pages=1;do{const data=await request(query('/api/citas',{...JSON.parse(key),pagina:p,tamano:50}),{signal:ctl.signal});if(!Array.isArray(data?.contenido)||!Number.isInteger(data?.totalPaginas))throw new Error('La respuesta de citas no contiene una página válida.');items.push(...data.contenido);pages=data.totalPaginas;p++;if(p>=60&&p<pages)throw new Error('El periodo contiene demasiados registros. Selecciona un intervalo más corto.');}while(p<pages&&!ctl.signal.aborted);if(!ctl.signal.aborted)setState({busy:false,error:null,items:Array.from(new Map(items.map(a=>[a.id,a])).values())});}catch(error){if(!ctl.signal.aborted)setState({busy:false,error,items:[]});}})();return()=>ctl.abort();},[key,version]);return state;
}
function ReadStatus({state,children,onRetry}){
 if(state.busy)return <div className="calendar-feedback" role="status"><RefreshCw size={19}/> Consultando registros…</div>;
 if(state.error)return <div className="calendar-feedback" role="alert"><p>{state.error.message}</p><button className="plain-button" onClick={onRetry}>Reintentar</button></div>;
 return children;
}
export function CalendarWorkspace({role,doctorId,onSelect,onBook,refresh=0}){
 const [view,setView]=useState('week'),[date,setDate]=useState(today()),[status,setStatus]=useState(''),[version,setVersion]=useState(0);
 const start=view==='month'?weekStart(monthStart(date)):view==='week'?weekStart(date):date;
 const end=view==='month'?addDays(weekStart(addDays(shiftMonth(date,1),-1)),6):view==='week'?addDays(start,6):date;
 const dates=datesBetween(start,end);
 const range=useRange({medicoId:doctorId,desde:start,hasta:end},version+refresh);
 const availability=useRead('citas/disponibilidad',{medicoId:doctorId,fecha:date},version+refresh,view==='day');
 const items=range.items.filter(a=>String(a.medicoId)===String(doctorId)).sort((a,b)=>String(a.fechaHora).localeCompare(String(b.fechaHora)));
 const visible=items.filter(a=>!status||a.estado===status);
 const byDay=new Map(dates.map(d=>[d,visible.filter(a=>String(a.fechaHora).slice(0,10)===d)]));
 const changePeriod=n=>setDate(d=>view==='month'?shiftMonth(d,n):addDays(d,n*(view==='week'?7:1)));
 const selectDay=d=>{setDate(d);setView('day');};
 const reload=()=>setVersion(v=>v+1);
 const event=a=><button className="calendar-event" style={{'--event-color':colors[a.estado]||'#607883'}} key={a.id} onClick={()=>onSelect(a)}><strong>{a.fechaHora?.slice(11,16)} · {a.pacienteNombre||'Paciente'}</strong><small>{labels[a.estado]||a.estado}</small></button>;
 return <section className="calendar-workspace"><div className="calendar-toolbar"><div><p className="eyebrow">PROGRAMACIÓN</p><h2>{view==='month'?monthLabel(date):view==='week'?dateLabel(start)+' – '+dateLabel(end):dateLabel(date)}</h2></div><div className="calendar-actions"><button aria-label="Periodo anterior" onClick={()=>changePeriod(-1)}><ChevronLeft size={18}/></button><button onClick={()=>setDate(today())}>Hoy</button><button aria-label="Periodo siguiente" onClick={()=>changePeriod(1)}><ChevronRight size={18}/></button><input type="date" aria-label="Ir a fecha" value={date} onChange={e=>{if(e.target.value)setDate(e.target.value);}}/><button aria-label="Actualizar calendario" onClick={reload}><RefreshCw size={17}/></button></div></div><div className="calendar-tools"><div className="calendar-tabs" aria-label="Vista del calendario">{[['day','Día'],['week','Semana'],['month','Mes']].map(([id,label])=><button key={id} aria-pressed={view===id} onClick={()=>setView(id)}>{label}</button>)}</div><label className="calendar-filter">Estado <select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Todos</option>{Object.entries(labels).map(([id,l])=><option key={id} value={id}>{l}</option>)}</select></label></div>
 <div className="calendar-legend">{Object.entries(labels).map(([id,label])=><span key={id}><i style={{background:colors[id]}}/>{label}</span>)}</div>
 <ReadStatus state={range} onRetry={reload}>{view==='day'?<div className="calendar-day-layout"><div><h3>Citas registradas · {visible.length}</h3>{visible.length?<div className="calendar-day-events">{visible.map(event)}</div>:<p className="calendar-empty">No hay citas con este filtro.</p>}</div><div><h3>Turnos del profesional</h3><ReadStatus state={availability} onRetry={reload}>{list(availability.data).length?<div className="calendar-slots">{list(availability.data).map(slot=>{const future=slot.fechaHora>nowLima(),free=slot.disponible&&future;return <div key={slot.fechaHora} className={'calendar-slot '+(free?'free':'unavailable')}><b>{slot.hora?.slice(0,5)||slot.fechaHora?.slice(11,16)}</b><small>{!future?'Vencido':free?'Libre':'Ocupado'}</small></div>;})}</div>:<p className="calendar-empty">No hay turnos disponibles para esta fecha.</p>}</ReadStatus>{onBook&&date>=today()&&<button className="clinic-primary calendar-book" onClick={()=>onBook(date)}><CalendarPlus size={17}/> Nueva cita</button>}</div></div>:<div className="calendar-scroll"><div className={'calendar-grid '+view}>{['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(d=><div className="calendar-weekhead" key={d}>{d}</div>)}{dates.map(d=>{const day=byDay.get(d)||[],max=view==='month'?3:8;return <div key={d} className={'calendar-cell '+(d===today()?'current-day ':'')+(view==='month'&&d.slice(0,7)!==date.slice(0,7)?'outside-month':'')}><button className="calendar-day-number" aria-label={'Ver '+dateLabel(d)} onClick={()=>selectDay(d)}>{view==='month'?Number(d.slice(-2)):shortDay(d)}</button>{day.slice(0,max).map(event)}{day.length>max&&<button className="calendar-more" onClick={()=>selectDay(d)}>+ {day.length-max} citas</button>}{!day.length&&view==='week'&&<span className="calendar-noevents">Sin citas</span>}</div>;})}</div></div>}</ReadStatus>
 <p className="calendar-footnote">Los turnos se verifican con el servidor en la vista diaria. Una cita cancelada no implica que su horario esté disponible hasta consultar la disponibilidad.</p></section>;
}
export function AdminStatistics({refresh=0}){
 const [period,setPeriod]=useState('7'),[version,setVersion]=useState(0);
 const end=today(),start=addDays(end,1-Number(period)),dates=datesBetween(start,end);
 const state=useRange({desde:start,hasta:end},version+refresh);
 const byDay=dates.map(d=>({day:d,n:state.items.filter(a=>String(a.fechaHora).slice(0,10)===d).length}));
 const maximum=Math.max(1,...byDay.map(d=>d.n));
 const counts=Object.entries(labels).map(([id,label])=>({id,label,n:state.items.filter(a=>a.estado===id).length}));
 const total=state.items.length;
 const specialties=Array.from(state.items.reduce((m,a)=>{const k=a.medicoEspecialidad||'Sin especialidad';m.set(k,(m.get(k)||0)+1);return m;},new Map())).sort((a,b)=>b[1]-a[1]);
 return <section className="staff-work-card analytics-card"><div className="staff-section-header"><div><h2>Actividad de citas</h2><p>Datos de citas por fecha programada · {dateLabel(start)} – {dateLabel(end)}</p></div><div className="calendar-tabs">{[['7','7 días'],['30','30 días']].map(([id,label])=><button key={id} aria-pressed={period===id} onClick={()=>setPeriod(id)}>{label}</button>)}</div></div><ReadStatus state={state} onRetry={()=>setVersion(v=>v+1)}>{total===0?<div className="calendar-empty">No hay citas registradas para este periodo.</div>:<div className="analytics-grid"><div><h3>Citas por día</h3><div className="analytics-bar-chart" role="img" aria-label={byDay.map(d=>d.day+': '+d.n+' citas').join('; ')}>{byDay.map((d,i)=><div className="analytics-column" key={d.day} title={dateLabel(d.day)+': '+d.n}><div className="analytics-bar-track"><div style={{height:(d.n/maximum*100)+'%'}}>{period==='7'&&d.n>0&&<span>{d.n}</span>}</div></div><small>{period==='7'||i%5===0||i===byDay.length-1?d.day.slice(-2):''}</small></div>)}</div></div><div><h3>Estado de las citas</h3><div className="analytics-distribution">{counts.map(c=><div key={c.id}><span>{c.label}</span><div><i style={{width:(c.n/total*100)+'%',background:colors[c.id]}}/></div><b>{c.n}</b></div>)}</div><p className="analytics-total">{total} citas · {Math.round((counts.find(c=>c.id==='NO_ASISTIO').n/total)*100)}% de inasistencias sobre todas las citas del periodo</p></div><div><h3>Por especialidad</h3><div className="analytics-distribution">{specialties.map(([name,n])=><div key={name}><span>{name}</span><div><i style={{width:(n/total*100)+'%',background:'#087a83'}}/></div><b>{n}</b></div>)}</div></div></div>}</ReadStatus></section>;
}
