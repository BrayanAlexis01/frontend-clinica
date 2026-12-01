import React,{useEffect,useState} from 'react';
import {ArrowRight, CalendarDays, HeartPulse, Stethoscope, ClipboardList, Menu, X, ChevronLeft, ChevronRight, ShieldCheck, MapPin} from 'lucide-react';
import {getSession,signIn,signOut,request,today,saveSession,API_BASE} from './api';
import Portal from './Portal';
import './clinic.css';

const photo=(id,width=1440)=>'https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w='+width;
const slides=[
 {title:'Reserva tu cita médica por internet',description:'Elige la especialidad, el profesional y el horario de atención que necesitas.',label:'Reservar cita',icon:CalendarDays,theme:'schedule',image:5214997,alt:'Consulta entre una médica y una paciente',destination:'booking',kicker:'CITAS EN LÍNEA'},
 {title:'Encuentra al profesional que necesitas',description:'Consulta nuestro directorio y las especialidades registradas en el centro de salud.',label:'Buscar un médico',icon:Stethoscope,theme:'care',image:4266936,alt:'Profesional de salud conversando con un paciente',destination:'directory',kicker:'DIRECTORIO MÉDICO'},
 {title:'Consulta y organiza tus próximas citas',description:'Accede a tu cuenta para revisar, confirmar, reprogramar o cancelar tus reservas.',label:'Ingresar a mis citas',icon:ClipboardList,theme:'records',image:7088834,alt:'Profesional de salud revisando un formulario de consulta',destination:'appointments',kicker:'PORTAL DEL PACIENTE'}
];
const faqs=[
 ['¿Cómo solicito una cita?','Ingresa a tu cuenta o regístrate como paciente. Selecciona la especialidad, el médico, la fecha y un turno libre. Confirma la reserva desde el portal.'],
 ['¿Puedo cambiar la fecha de mi cita?','Sí. Ingresa a Mis citas, abre el detalle de una cita programada o confirmada y selecciona Reprogramar. Podrás elegir otro turno del mismo médico.'],
 ['¿Con cuánta anticipación puedo cancelar?','En general, los pacientes pueden cancelar con al menos 24 horas de anticipación. El portal indicará si la cita puede cancelarse.'],
 ['¿Qué debo llevar el día de mi cita?','Ten a la mano tu documento de identidad y verifica la fecha y hora de tu reserva antes de acudir al centro de salud.']
];
function Home({enter}) {
 const [index,setIndex]=useState(0);
 const slide=slides[index];
 function move(offset){setIndex(i=>(i+offset+slides.length)%slides.length);}
 return <main className="public-home">
  <section className="clinic-hero" aria-roledescription="carrusel" aria-label="Servicios de citas">
    <div className="hero-photo" key={slide.image}><img src={photo(slide.image)} alt={slide.alt} referrerPolicy="no-referrer" fetchPriority={index===0?'high':'auto'} width="1440" height="900"/></div>
    <div className="clinic-width hero-content"><div className="hero-editorial"><span className="hero-service-label">{slide.kicker}</span><h1>{slide.title}</h1><p>{slide.description}</p><button className="clinic-primary" onClick={()=>enter(slide.destination)}>{slide.label}<ArrowRight size={20}/></button></div></div>
    <div className="clinic-width slide-controls"><div>{slides.map((s,i)=><button key={s.theme} className={i===index?'current':''} aria-label={'Mostrar '+s.label} aria-pressed={i===index} onClick={()=>setIndex(i)}/>)}</div><span aria-live="polite">0{index+1} / 03</span><button aria-label="Anterior" onClick={()=>move(-1)}><ChevronLeft/></button><button aria-label="Siguiente" onClick={()=>move(1)}><ChevronRight/></button></div>
  </section>
  <section className="clinic-width access-strip" aria-label="Accesos principales">
   <button onClick={()=>enter('booking')}><CalendarDays size={29}/><span><strong>Reserva una cita</strong><small>Consulta los turnos disponibles</small></span><ArrowRight size={19}/></button>
   <button onClick={()=>enter('directory')}><Stethoscope size={29}/><span><strong>Directorio médico</strong><small>Busca por especialidad o médico</small></span><ArrowRight size={19}/></button>
   <button onClick={()=>enter('appointments')}><ClipboardList size={29}/><span><strong>Mis citas</strong><small>Consulta o modifica tus reservas</small></span><ArrowRight size={19}/></button>
  </section>
  <section className="clinic-width patient-section" id="orientacion">
   <div className="patient-photo"><img src={photo(3992806,960)} alt="Imagen referencial de una consulta médica" loading="lazy" referrerPolicy="no-referrer" width="960" height="640"/><span>Imagen referencial</span></div>
   <div className="patient-copy"><p className="eyebrow">PORTAL DEL PACIENTE</p><h2>Organiza tu atención antes de llegar al centro de salud</h2><p>Si es la primera vez que utilizas el portal, crea una cuenta con tus datos personales. Si ya tienes una, puedes consultar tus citas y elegir un nuevo horario desde tu perfil.</p><ol className="patient-steps"><li><b>1</b><div><strong>Ingresa al portal</strong><small>Utiliza tu correo y contraseña.</small></div></li><li><b>2</b><div><strong>Selecciona tu atención</strong><small>Elige especialidad, médico, fecha y turno.</small></div></li><li><b>3</b><div><strong>Revisa tu reserva</strong><small>Comprueba la información de tu cita.</small></div></li></ol><button className="clinic-primary" onClick={()=>enter('booking')}>Comenzar reserva <ArrowRight size={18}/></button></div>
  </section>
  <section className="public-faq" id="preguntas"><div className="clinic-width faq-layout"><div><p className="eyebrow">INFORMACIÓN ÚTIL</p><h2>Preguntas frecuentes</h2><p>Resuelve las dudas más comunes sobre el sistema de citas del Centro de Salud Acapulco.</p></div><div className="faq-items">{faqs.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></div></section>
  <div className="clinic-width public-notice"><ShieldCheck size={20}/><p>Este portal forma parte de un proyecto académico de gestión de citas. Las fotografías son referenciales; no representan al personal ni las instalaciones del centro de salud.</p></div>
 </main>;
}
const initial={email:'',password:'',nombres:'',apellidoPaterno:'',apellidoMaterno:'',dni:'',fechaNacimiento:'',sexo:'',telefono:''};
function Auth({onSuccess,back}) {
 const [register,setRegister]=useState(false),[form,setForm]=useState(initial),[error,setError]=useState(null),[busy,setBusy]=useState(false);
 const field=(name,label,props={})=><label className="clinic-field" key={name}>{label}<input {...props} value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})} aria-invalid={!!error?.fields?.[name]}/>{error?.fields?.[name]&&<small className="field-error">{error.fields[name].join(' · ')}</small>}</label>;
 async function submit(e){e.preventDefault();setBusy(true);setError(null);try{const data=await signIn(register?Object.fromEntries(Object.entries(form).filter(([,v])=>v!=='')):{email:form.email,password:form.password},register);onSuccess(data);}catch(e){setError(e);}finally{setBusy(false);}}
 return <main className="clinic-width auth-shell"><aside><HeartPulse size={37}/><p className="auth-kicker">PORTAL DEL PACIENTE</p><h1>Centro de Salud Acapulco</h1><p>Ingresa para consultar y gestionar tus citas médicas.</p><button className="plain-button" onClick={back}>Volver al inicio</button></aside><section><h2>{register?'Registro de paciente':'Iniciar sesión'}</h2><p>{register?'Completa tus datos personales.':'Ingresa con tu correo y contraseña.'}</p><form onSubmit={submit} className="clinic-form">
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
 return <div className="clinic-app"><div className="clinic-top"><div className="clinic-width"><span><MapPin size={14}/> Callao, Perú</span><span>Centro de Salud Acapulco · Atención al paciente</span></div></div><header className="clinic-header"><div className="clinic-width"><button className="clinic-brand" onClick={()=>setView('home')}><span className="brand-emblem"><HeartPulse size={28}/></span><span>Salud Acapulco<small>Centro de salud · Callao</small></span></button><button className="mobile-toggle" aria-label="Menú" aria-expanded={mobile} onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button><nav className={mobile?'is-open':''}><button onClick={()=>{setView('home');setMobile(false);}}>Inicio</button><button onClick={()=>enter('directory')}>Directorio médico</button><button onClick={()=>{setView('home');setMobile(false);setTimeout(()=>document.getElementById('preguntas')?.scrollIntoView({behavior:'smooth'}),50);}}>Preguntas frecuentes</button><button onClick={()=>enter('appointments')}>Mis citas</button><button className="clinic-primary" onClick={()=>enter('booking')}><CalendarDays size={18}/> Reserva tu cita</button><button className="header-signin" onClick={()=>enter('appointments')}>Ingresar</button></nav></div></header>{logoutError&&<p role="alert" className="clinic-error">{logoutError}</p>}{view==='home'?<Home enter={enter}/>:<Auth back={()=>setView('home')} onSuccess={()=>setView('home')}/>}<footer className="clinic-footer"><div className="clinic-width footer-columns"><div><strong className="footer-logo"><HeartPulse size={27}/> Salud Acapulco</strong><p>Centro de Salud Acapulco<br/>Callao, Perú</p></div><div><strong>Servicios en línea</strong><button onClick={()=>enter('booking')}>Reserva de citas</button><button onClick={()=>enter('directory')}>Directorio médico</button><button onClick={()=>enter('appointments')}>Portal del paciente</button></div><div><strong>Información del sistema</strong><p>Proyecto académico de gestión de citas.</p><span><ShieldCheck size={16}/> {status}</span><a href="https://www.pexels.com/" target="_blank" rel="noreferrer">Fotografías referenciales: Pexels</a></div></div><div className="clinic-width footer-legal">© {new Date().getFullYear()} Salud Acapulco · Proyecto académico</div></footer></div>;
}
