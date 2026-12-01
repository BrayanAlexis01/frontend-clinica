import React,{useEffect,useState} from 'react';
import {ArrowRight, CalendarDays, HeartPulse, Stethoscope, ClipboardList, Menu, X, ChevronLeft, ChevronRight, ShieldCheck, MapPin} from 'lucide-react';
import {getSession,signIn,signOut,request,today,saveSession,API_BASE} from './api';
import Portal from './Portal';
import './clinic.css';

const slides=[
 {title:'Tu salud tiene su tiempo.',description:'Reserva una atención según los horarios disponibles del personal médico.',label:'Agendar una cita',icon:CalendarDays,theme:'schedule'},
 {title:'Conoce al profesional que te atenderá.',description:'Consulta las especialidades y los médicos registrados en nuestro centro de salud.',label:'Consultar médicos',icon:Stethoscope,theme:'care'},
 {title:'Tus citas, siempre a mano.',description:'Revisa el estado de tus reservas, confirma o solicita un cambio de horario.',label:'Ver mis citas',icon:ClipboardList,theme:'records'}
];
function Home({enter}) {
 const [index,setIndex]=useState(0);
 const slide=slides[index], Icon=slide.icon;
 return <main className="public-home">
  <section className={'clinic-hero '+slide.theme} aria-roledescription="carrusel" aria-label="Servicios de citas">
   <div className="clinic-width hero-content"><div className="hero-editorial"><p className="eyebrow">CENTRO DE SALUD ACAPULCO / CALLAO</p><h1>{slide.title}</h1><p>{slide.description}</p><button className="clinic-primary" onClick={()=>enter(index===0?'booking':index===1?'directory':'appointments')}>{slide.label}<ArrowRight size={19}/></button></div>
    <div className="hero-illustration" aria-hidden="true"><div className="medical-mark"><Icon size={105} strokeWidth={1.1}/><span>ACAPULCO<br/>ATENCIÓN DIGITAL</span></div><div className="hero-date">01 — 03 / SERVICIOS</div></div>
   </div>
   <div className="clinic-width slide-controls"><div>{slides.map((s,i)=><button key={s.theme} className={i===index?'current':''} aria-label={'Mostrar '+s.label} aria-pressed={i===index} onClick={()=>setIndex(i)}/>)}</div><span aria-live="polite">0{index+1} / 03</span><button aria-label="Anterior" onClick={()=>setIndex((index+2)%3)}><ChevronLeft/></button><button aria-label="Siguiente" onClick={()=>setIndex((index+1)%3)}><ChevronRight/></button></div>
  </section>
  <section className="clinic-width public-services"><p className="eyebrow">ATENCIÓN AL PACIENTE</p><h2>¿Qué necesitas hacer?</h2><div className="service-lines">{slides.map((s,i)=><button key={s.theme} onClick={()=>enter(['booking','directory','appointments'][i])}><s.icon size={30}/><span><strong>{s.label}</strong><small>{s.description}</small></span><ArrowRight size={20}/></button>)}</div></section>
  <section className="public-guide"><div className="clinic-width"><h2>Antes de acudir al centro de salud</h2><div><p><b>01.</b> Ten a la mano tu documento de identidad.</p><p><b>02.</b> Comprueba la fecha y hora de tu cita.</p><p><b>03.</b> Si necesitas cambiarla, revisa los turnos disponibles.</p></div></div></section>
 </main>;
}
const initial={email:'',password:'',nombres:'',apellidoPaterno:'',apellidoMaterno:'',dni:'',fechaNacimiento:'',sexo:'',telefono:''};
function Auth({onSuccess,back}) {
 const [register,setRegister]=useState(false),[form,setForm]=useState(initial),[error,setError]=useState(null),[busy,setBusy]=useState(false);
 const field=(name,label,props={})=><label className="clinic-field" key={name}>{label}<input {...props} value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})} aria-invalid={!!error?.fields?.[name]}/>{error?.fields?.[name]&&<small className="field-error">{error.fields[name].join(' · ')}</small>}</label>;
 async function submit(e){e.preventDefault();setBusy(true);setError(null);try{const data=await signIn(register?Object.fromEntries(Object.entries(form).filter(([,v])=>v!=='')):{email:form.email,password:form.password},register);onSuccess(data);}catch(e){setError(e);}finally{setBusy(false);}}
 return <main className="clinic-width auth-shell"><aside><HeartPulse size={45}/><h1>Tu atención empieza aquí.</h1><p>Accede al sistema de citas del Centro de Salud Acapulco.</p><button className="plain-button" onClick={back}>Volver al inicio</button></aside><section><h2>{register?'Registro de paciente':'Iniciar sesión'}</h2><p>{register?'Completa tus datos personales.':'Ingresa con tu correo y contraseña.'}</p><form onSubmit={submit} className="clinic-form">
 {register&&<div className="form-grid">{field('nombres','Nombres',{required:true,maxLength:100})}{field('apellidoPaterno','Apellido paterno',{required:true,maxLength:60})}{field('apellidoMaterno','Apellido materno',{maxLength:60})}{field('dni','DNI',{required:true,pattern:'[0-9]{8}',maxLength:8,inputMode:'numeric'})}{field('fechaNacimiento','Fecha de nacimiento',{required:true,type:'date',max:today()})}<label className="clinic-field">Sexo<select required value={form.sexo} onChange={e=>setForm({...form,sexo:e.target.value})}><option value="">Seleccionar</option><option value="FEMENINO">Femenino</option><option value="MASCULINO">Masculino</option></select></label>{field('telefono','Teléfono (opcional)',{type:'tel',maxLength:20})}</div>}
 {field('email','Correo electrónico',{required:true,type:'email',maxLength:150,autoComplete:'email'})}{field('password','Contraseña',{required:true,type:'password',minLength:register?8:1,maxLength:72,autoComplete:register?'new-password':'current-password'})}
 {error&&<p role="alert" className="clinic-error">{error.code==='USUARIO_BLOQUEADO'?'Cuenta bloqueada. Contacta con administración.':error.message}</p>}
 <button className="clinic-primary" disabled={busy}>{busy?'Conectando con el servidor…':register?'Crear cuenta':'Ingresar'}<ArrowRight size={18}/></button>
 </form><button className="plain-button" onClick={()=>{setRegister(!register);setError(null);setForm(initial);}}>{register?'Ya tengo una cuenta':'Registrarme como paciente'}</button></section></main>;
}
export default function App(){
 const [session,setSession]=useState(getSession),[view,setView]=useState('home'),[destination,setDestination]=useState('appointments'),[mobile,setMobile]=useState(false),[checking,setChecking]=useState(!!getSession()),[status,setStatus]=useState('Comprobando servidor'),[logoutError,setLogoutError]=useState('');
 useEffect(()=>{const change=()=>setSession(getSession());window.addEventListener('clinic-session',change);return()=>window.removeEventListener('clinic-session',change);},[]);
 useEffect(()=>{let active=true;fetch(API_BASE+'/actuator/health',{cache:'no-store'}).then(r=>{if(active)setStatus(r.ok?'Servidor disponible':'Servidor no verificado');}).catch(()=>{if(active)setStatus('Servidor no verificado');});return()=>{active=false;};},[]);
 useEffect(()=>{let active=true;if(getSession())request('/api/usuarios/me').then(user=>{if(active&&getSession()&&user?.rol)saveSession({...getSession(),usuario:user});}).catch(e=>{if(e.status===401||e.status===403)saveSession(null);}).finally(()=>{if(active)setChecking(false);});return()=>{active=false;};},[]);
 function enter(page){setDestination(page);setView('auth');setMobile(false);window.scrollTo(0,0);}
 async function exit(){try{await signOut();}catch(e){setLogoutError('Sesión local cerrada. No se pudo confirmar el cierre en el servidor.');}setView('home');}
 if(checking)return <main className="clinic-width loading-screen" role="status">Recuperando sesión…</main>;
 if(session)return <Portal key={session.usuario.id} user={session.usuario} initialPage={destination} logout={exit}/>;
 return <div className="clinic-app"><div className="clinic-top"><div className="clinic-width"><span><MapPin size={14}/> Callao, Perú</span><span>Proyecto académico · Atención digital</span></div></div><header className="clinic-header"><div className="clinic-width"><button className="clinic-brand" onClick={()=>setView('home')}><HeartPulse size={30}/><span>Salud Acapulco<small>Gestión de citas médicas</small></span></button><button className="mobile-toggle" aria-label="Menú" aria-expanded={mobile} onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button><nav className={mobile?'is-open':''}><button onClick={()=>{setView('home');setMobile(false);}}>Inicio</button><button onClick={()=>enter('directory')}>Especialidades y médicos</button><button onClick={()=>enter('appointments')}>Mis citas</button><button className="clinic-primary" onClick={()=>enter('appointments')}>Iniciar sesión</button></nav></div></header>{logoutError&&<p role="alert" className="clinic-error">{logoutError}</p>}{view==='home'?<Home enter={enter}/>:<Auth back={()=>setView('home')} onSuccess={()=>setView('home')}/>}<footer className="clinic-footer"><div className="clinic-width"><strong>Salud Acapulco</strong><span><ShieldCheck size={16}/> Sistema académico de citas · {status}</span></div></footer></div>;
}
