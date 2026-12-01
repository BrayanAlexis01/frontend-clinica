import React,{useEffect,useState} from 'react';
import {ArrowRight, CalendarDays, HeartPulse, Stethoscope, ClipboardList, Menu, X, ChevronLeft, ChevronRight, ShieldCheck, MapPin, Pause, Play, Search, ArrowUp, UserRound, Clock3, Eye, EyeOff, ArrowLeft, CheckCircle2, LockKeyhole, Mail, LoaderCircle} from 'lucide-react';
import {getSession,signIn,signOut,request,today,saveSession,API_BASE} from './api';
import Portal from './Portal';
import MobileDrawer from './MobileDrawer';
import './clinic.css';

const photo=(id,width=1440)=>'https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w='+width;
const slides=[
 {title:'Reserva tu cita médica en línea',description:'Elige la especialidad, el profesional y el horario de atención que necesitas.',label:'Reservar cita',icon:CalendarDays,theme:'schedule',image:5214997,alt:'Consulta entre una médica y una paciente',destination:'booking',kicker:'CITAS EN LÍNEA'},
 {title:'Encuentra a tu médico',description:'Consulta nuestro directorio y las especialidades registradas en el centro de salud.',label:'Buscar un médico',icon:Stethoscope,theme:'care',image:4266936,alt:'Profesional de salud conversando con un paciente',destination:'directory',kicker:'DIRECTORIO MÉDICO'},
 {title:'Gestiona tus citas en línea',description:'Accede a tu cuenta para revisar, confirmar, reprogramar o cancelar tus reservas.',label:'Ingresar a mis citas',icon:ClipboardList,theme:'records',image:7088834,alt:'Profesional de salud revisando un formulario de consulta',destination:'appointments',kicker:'PORTAL DEL PACIENTE'}
];
const faqs=[
 ['¿Cómo solicito una cita?','Ingresa a tu cuenta o regístrate como paciente. Selecciona la especialidad, el médico, la fecha y un turno libre. Confirma la reserva desde el portal.'],
 ['¿Puedo cambiar la fecha de mi cita?','Sí. Ingresa a Mis citas, abre el detalle de una cita programada o confirmada y selecciona Reprogramar. Podrás elegir otro turno del mismo médico.'],
 ['¿Con cuánta anticipación puedo cancelar?','En general, los pacientes pueden cancelar con al menos 24 horas de anticipación. El portal indicará si la cita puede cancelarse.'],
 ['¿Qué debo llevar el día de mi cita?','Ten a la mano tu documento de identidad y verifica la fecha y hora de tu reserva antes de acudir al centro de salud.']
];
function Home({enter}) {
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [hovered,setHovered]=useState(false),[focused,setFocused]=useState(false),[visible,setVisible]=useState(!document.hidden),[search,setSearch]=useState('');
 const gesture=React.useRef(null),suppressClick=React.useRef(0);
 const [touching,setTouching]=useState(false),[gestureVersion,setGestureVersion]=useState(0);
 const rotating=!paused&&!hovered&&!focused&&!touching&&visible;
 const slide=slides[index];
 useEffect(()=>{const update=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update);},[]);
 useEffect(()=>{if(!rotating)return;const timer=window.setTimeout(()=>setIndex(i=>(i+1)%slides.length),6000);return()=>window.clearTimeout(timer);},[rotating,index,gestureVersion]);
 useEffect(()=>{
   if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('section-arrived');observer.unobserve(entry.target);}});},{threshold:.12});
   document.querySelectorAll('.public-home .reveal-section').forEach(node=>observer.observe(node));
   return()=>observer.disconnect();
 },[]);
 function move(offset){setIndex(i=>(i+offset+slides.length)%slides.length);setGestureVersion(v=>v+1);}
 function touchStart(e){if(e.touches.length!==1||e.target.closest('.slide-controls'))return;const t=e.touches[0];gesture.current={x:t.clientX,y:t.clientY};setTouching(true);}
 function touchEnd(e){const start=gesture.current,t=e.changedTouches[0];gesture.current=null;setTouching(false);if(!start||!t)return;const dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)>=48&&Math.abs(dx)>Math.abs(dy)*1.4){suppressClick.current=Date.now()+400;move(dx<0?1:-1);}}
 function touchCancel(){gesture.current=null;setTouching(false);}
 return <main className="public-home">
  <section className={'clinic-hero hero-'+slide.theme} aria-roledescription="carrusel" aria-label="Servicios de citas" onTouchStart={touchStart} onTouchEnd={touchEnd} onTouchCancel={touchCancel} onClickCapture={e=>{if(Date.now()<suppressClick.current){e.preventDefault();e.stopPropagation();}}} onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(true);}} onPointerLeave={e=>{if(e.pointerType==='mouse')setHovered(false);}} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}}}>
    <div className="hero-photo">{slides.map((s,i)=><img key={s.image} className={i===index?'is-current':''} src={photo(s.image)} alt={i===index?s.alt:''} aria-hidden={i!==index} referrerPolicy="no-referrer" fetchPriority={i===0?'high':'low'} width="1440" height="900"/>)}</div>
    <div className="clinic-width hero-content"><div className="hero-editorial" key={slide.theme}><span className="hero-service-label">{slide.kicker}</span><h1>{slide.title}</h1><p>{slide.description}</p><button className="clinic-primary" onClick={()=>enter(slide.destination)}>{slide.label}<ArrowRight size={20}/></button></div></div>
    <div className="clinic-width slide-controls"><div className="slide-dots">{slides.map((s,i)=><button key={s.theme} className={i===index?'current':''} aria-label={'Mostrar '+s.label} aria-pressed={i===index} onClick={()=>setIndex(i)}><span/></button>)}</div><span className="slide-counter" aria-live={rotating?'off':'polite'}>0{index+1} / 03</span><button className="slide-arrow" aria-label="Diapositiva anterior" onClick={()=>move(-1)}><ChevronLeft size={20}/></button><button className="slide-arrow" aria-label="Diapositiva siguiente" onClick={()=>move(1)}><ChevronRight size={20}/></button><button className="slide-playback" aria-label={paused?'Reproducir carrusel':'Pausar carrusel'} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={17}/>:<Pause size={17}/>}</button></div>
  </section>
  <section className="clinic-width access-strip" aria-label="Accesos principales">
   <button onClick={()=>enter('booking')}><CalendarDays size={29}/><span><strong>Reserva una cita</strong><small>Consulta los turnos disponibles</small></span><ArrowRight size={19}/></button>
   <button onClick={()=>enter('directory')}><Stethoscope size={29}/><span><strong>Directorio médico</strong><small>Consulta profesionales y especialidades</small></span><ArrowRight size={19}/></button>
   <button onClick={()=>enter('appointments')}><ClipboardList size={29}/><span><strong>Mis citas</strong><small>Consulta o modifica tus reservas</small></span><ArrowRight size={19}/></button>
  </section>
  <section className="clinic-width finder-section reveal-section" aria-labelledby="finder-title"><div className="finder-heading"><span className="finder-icon"><Search size={25}/></span><div><p className="eyebrow">DIRECTORIO MÉDICO</p><h2 id="finder-title">Encuentra una atención para ti</h2><p>Busca un profesional registrado en el sistema.</p></div></div><form className="finder-form" onSubmit={e=>{e.preventDefault();enter('directory',search.trim());}}><label className="finder-input"><Search size={20}/><input type="search" aria-label="Nombre del médico" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Escribe el nombre del médico" maxLength={100}/></label><button className="clinic-primary" type="submit">Buscar médico <ArrowRight size={18}/></button><button type="button" className="plain-button" onClick={()=>enter('directory')}>Explorar directorio</button></form><small>Continúa al directorio para consultar tu búsqueda.</small></section>
  <section className="clinic-width patient-section reveal-section" id="orientacion">
   <div className="patient-photo"><img src={photo(3992806,960)} alt="Imagen referencial de una consulta médica" loading="lazy" referrerPolicy="no-referrer" width="960" height="640"/><span>Imagen referencial</span></div>
   <div className="patient-copy"><p className="eyebrow">PORTAL DEL PACIENTE</p><h2>Organiza tu atención antes de llegar al centro de salud</h2><p>Si es la primera vez que utilizas el portal, crea una cuenta con tus datos personales. Si ya tienes una, puedes consultar tus citas y elegir un nuevo horario desde tu perfil.</p><ol className="patient-steps"><li><b>1</b><div><strong>Ingresa al portal</strong><small>Utiliza tu correo y contraseña.</small></div></li><li><b>2</b><div><strong>Selecciona tu atención</strong><small>Elige especialidad, médico, fecha y turno.</small></div></li><li><b>3</b><div><strong>Revisa tu reserva</strong><small>Comprueba la información de tu cita.</small></div></li></ol><button className="clinic-primary" onClick={()=>enter('booking')}>Comenzar reserva <ArrowRight size={18}/></button></div>
  </section>
  <section className="clinic-width appointment-band reveal-section"><div><span className="band-icon"><CalendarDays size={28}/></span><div><h2>¿Ya tienes una cita?</h2><p>Revisa la fecha, confirma tu atención o solicita un cambio de horario desde tu cuenta.</p></div></div><button onClick={()=>enter('appointments')}>Consultar mis citas <ArrowRight size={19}/></button></section>
  <section className="public-faq reveal-section" id="preguntas"><div className="clinic-width faq-layout"><div><p className="eyebrow">INFORMACIÓN ÚTIL</p><h2>Preguntas frecuentes</h2><p>Resuelve las dudas más comunes sobre el sistema de citas del Centro de Salud Acapulco.</p></div><div className="faq-items">{faqs.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></div></section>
  <div className="clinic-width public-notice"><ShieldCheck size={20}/><p>Este portal forma parte de un proyecto académico de gestión de citas. Las fotografías son referenciales; no representan al personal ni las instalaciones del centro de salud.</p></div>
 </main>;
}
function PublicDirectory({initialSearch,onSearch,authenticate,goHome,book}){
 const [search,setSearch]=useState(initialSearch);
 return <main className="service-page">
  <div className="service-heading directory-heading"><div className="clinic-width service-heading-grid"><div><button className="service-back" onClick={goHome}><ArrowLeft size={16}/> Inicio</button><p className="eyebrow">DIRECTORIO MÉDICO</p><h1>Encuentra a tu médico</h1><p>Consulta los profesionales y las especialidades disponibles en el Centro de Salud Acapulco.</p></div><img src={photo(4266936,900)} alt="Imagen referencial de una atención médica" referrerPolicy="no-referrer" width="900" height="600"/></div></div>
  <div className="clinic-width directory-content"><section className="directory-search-panel"><h2>Buscar un profesional</h2><p>Ingresa un nombre para buscar en el directorio del centro de salud.</p><form className="directory-search-form" onSubmit={e=>{e.preventDefault();onSearch(search.trim());authenticate('directory',search.trim());}}><label className="finder-input"><Search size={20}/><input type="search" aria-label="Nombre del médico" placeholder="Nombre o apellido del médico" value={search} maxLength={100} onChange={e=>setSearch(e.target.value)}/></label><button className="clinic-primary" type="submit">Consultar directorio <ArrowRight size={18}/></button></form><div className="directory-access-note"><LockKeyhole size={18}/><p>El directorio actual requiere una cuenta. Inicia sesión para ver los resultados, consultar especialidades y revisar las fichas profesionales. Conservaremos tu búsqueda.</p></div><button className="plain-button" onClick={()=>authenticate('directory','')}>Consultar todos los médicos y especialidades <ArrowRight size={16}/></button></section>
   <aside className="directory-help"><Stethoscope size={32}/><h2>¿Buscas una cita?</h2><p>Si ya sabes qué atención necesitas, comienza el proceso de reserva y elige un profesional según su disponibilidad.</p><button className="clinic-primary" onClick={book}>Ir a reserva de citas <ArrowRight size={17}/></button></aside></div>
  <section className="clinic-width service-footnote"><h2>Información del directorio</h2><div className="service-info-grid"><article><Stethoscope size={24}/><h3>Especialidades</h3><p>Filtra los profesionales por el área de atención registrada.</p></article><article><UserRound size={24}/><h3>Ficha profesional</h3><p>Consulta el nombre, CMP y los datos disponibles del médico.</p></article><article><Clock3 size={24}/><h3>Disponibilidad</h3><p>Al reservar, el sistema muestra los turnos habilitados para la fecha seleccionada.</p></article></div></section>
 </main>;
}
function PublicBooking({goHome,authenticate,directory}){
 const steps=[{icon:UserRound,title:'Accede a tu cuenta',text:'Inicia sesión o regístrate si eres un paciente nuevo.'},{icon:Stethoscope,title:'Elige tu atención',text:'Selecciona una especialidad y el profesional que te atenderá.'},{icon:CalendarDays,title:'Selecciona fecha y hora',text:'Consulta la disponibilidad y elige un turno libre.'},{icon:CheckCircle2,title:'Confirma la cita',text:'Revisa tu reserva y consúltala desde tu portal.'}];
 return <main className="service-page booking-public">
  <div className="service-heading booking-heading"><div className="clinic-width service-heading-grid"><div><button className="service-back" onClick={goHome}><ArrowLeft size={16}/> Inicio</button><p className="eyebrow">CITAS EN LÍNEA</p><h1>Reserva tu cita médica</h1><p>Organiza tu visita seleccionando un horario disponible. El sistema registra tu reserva en tu cuenta personal.</p><button className="clinic-primary" onClick={()=>authenticate('booking')}>Comenzar reserva <ArrowRight size={18}/></button></div><img src={photo(7088834,900)} alt="Imagen referencial de una consulta médica" referrerPolicy="no-referrer" width="900" height="600"/></div></div>
  <section className="clinic-width reservation-guide"><p className="eyebrow">PASO A PASO</p><h2>Agenda tu cita en cuatro pasos</h2><div className="reservation-steps">{steps.map(({icon:Icon,title,text},i)=><article key={title}><div className="reservation-step-top"><Icon size={26}/><span>0{i+1}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>
  <div className="clinic-width booking-bottom"><section><h2>Antes de reservar</h2><ul><li><CheckCircle2 size={18}/> Ten a mano tu documento de identidad y correo electrónico.</li><li><CheckCircle2 size={18}/> Revisa la especialidad y el horario antes de confirmar.</li><li><CheckCircle2 size={18}/> Puedes revisar o modificar tus citas desde tu cuenta, según las reglas del sistema.</li></ul></section><aside><h2>¿No sabes qué médico elegir?</h2><p>Explora el directorio antes de continuar con la reserva.</p><button className="plain-button" onClick={directory}>Ir al directorio médico <ArrowRight size={17}/></button></aside></div>
 </main>;
}
const initial={email:'',password:'',nombres:'',apellidoPaterno:'',apellidoMaterno:'',dni:'',fechaNacimiento:'',sexo:'',telefono:''};
function Auth({onSuccess,back,destination,returnLabel='Volver al inicio'}) {
 const [register,setRegister]=useState(false),[form,setForm]=useState(initial),[error,setError]=useState(null),[busy,setBusy]=useState(false),[showPassword,setShowPassword]=useState(false);
 const [switching,setSwitching]=useState(false);
 const panelRef=React.useRef(null),timer=React.useRef(null);
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 useEffect(()=>()=>window.clearTimeout(timer.current),[]);
 function changeMode(next){
  if(next===register||busy||switching)return;
  const change=()=>{setRegister(next);setError(null);setShowPassword(false);setForm(prev=>({...initial,email:prev.email}));setSwitching(false);};
  if(reduced()){change();return;}
  setSwitching(true);timer.current=window.setTimeout(change,155);
 }
 function update(name,value){setForm(prev=>({...prev,[name]:value}));setError(prev=>prev?.fields?.[name]?{message:prev.message,code:prev.code,fields:{...prev.fields,[name]:undefined}}:prev);}
 const field=(name,label,props={})=><label className="clinic-field auth-field" key={name}><span>{label}{props.required&&register&&<span className="required-mark"> *</span>}</span><input {...props} value={form[name]} onChange={e=>update(name,e.target.value)} aria-invalid={!!error?.fields?.[name]}/>{error?.fields?.[name]&&<small className="field-error">{error.fields[name].join(' · ')}</small>}</label>;
 async function submit(e){
  e.preventDefault();if(busy||switching)return;setBusy(true);setError(null);
  try{const data=await signIn(register?Object.fromEntries(Object.entries(form).filter(([,v])=>v!=='')):{email:form.email,password:form.password},register);onSuccess(data);}
  catch(e){setError(e);}finally{setBusy(false);}
 }
 const context=destination==='booking'?'Reserva de citas':destination==='directory'?'Directorio médico':'Pacientes y personal de salud';
 return <main className="auth-page"><div className="clinic-width auth-wrapper">
  <button className="auth-back" onClick={back}><ArrowLeft size={17}/> {returnLabel}</button>
  <div className={'auth-shell auth-v3 '+(register?'register-mode':'login-mode')}>
   <aside className="auth-story">
    <div className="auth-photo"><img src={photo(5214997,1200)} alt="" width="1200" height="900" fetchPriority="high" referrerPolicy="no-referrer"/></div>
    <div className="auth-story-content">
     <div className="auth-brand"><HeartPulse size={29}/><span>Salud Acapulco<small>Centro de salud · Callao</small></span></div>
     <div className="auth-story-copy" key={register?'new':'return'}><p className="auth-kicker">ATENCIÓN EN LÍNEA</p><h1>{register?'Tu próxima cita empieza aquí':'Tu atención, en un solo lugar'}</h1><p>{register?'Crea tu cuenta para acceder al sistema de citas médicas.':'Consulta y organiza tus citas desde tu cuenta personal.'}</p>
      <ul><li><CalendarDays size={19}/> Reserva según la disponibilidad real</li><li><Stethoscope size={19}/> Consulta el directorio médico</li><li><ClipboardList size={19}/> Gestiona tus reservas</li></ul>
     </div><span className="auth-photo-credit">Fotografía referencial · Pexels</span>
    </div>
   </aside>
   <section className="auth-form-panel" ref={panelRef}>
    <div className="auth-context"><span><LockKeyhole size={15}/> Acceso al sistema</span><span>{context}</span></div>
    <div className="auth-switch" role="group" aria-label="Tipo de acceso"><span className={'auth-switch-indicator '+(register?'right':'')}/><button type="button" aria-pressed={!register} disabled={busy||switching} onClick={()=>changeMode(false)}>Iniciar sesión</button><button type="button" aria-pressed={register} disabled={busy||switching} onClick={()=>changeMode(true)}>Registro de paciente</button></div>
    <div className={'auth-mode-body '+(switching?'is-leaving':'')} key={register?'register':'login'}>
     <div className="auth-intro"><h2>{register?'Crea tu cuenta':'Acceso al sistema de citas'}</h2><p>{register?'Completa tus datos para reservar tu primera cita.':'Pacientes, médicos y personal de admisión pueden ingresar con su cuenta. El sistema reconoce automáticamente su rol.'}</p></div>
     <form onSubmit={submit} className="clinic-form auth-form">
      {register&&<><div className="auth-form-caption"><span>01</span> Datos personales</div><div className="form-grid">
      {field('nombres','Nombres',{required:true,maxLength:100,autoComplete:'given-name',placeholder:'Ej. María'})}
      {field('apellidoPaterno','Apellido paterno',{required:true,maxLength:60,autoComplete:'family-name',placeholder:'Apellido paterno'})}
      {field('apellidoMaterno','Apellido materno (opcional)',{maxLength:60,placeholder:'Apellido materno'})}
      {field('dni','DNI',{required:true,pattern:'[0-9]{8}',maxLength:8,inputMode:'numeric',placeholder:'8 dígitos'})}
      {field('fechaNacimiento','Fecha de nacimiento',{required:true,type:'date',max:today(),autoComplete:'bday'})}
      <label className="clinic-field auth-field"><span>Sexo <span className="required-mark">*</span></span><select required value={form.sexo} onChange={e=>update('sexo',e.target.value)} aria-invalid={!!error?.fields?.sexo}><option value="">Seleccionar</option><option value="FEMENINO">Femenino</option><option value="MASCULINO">Masculino</option></select>{error?.fields?.sexo&&<small className="field-error">{error.fields.sexo.join(' · ')}</small>}</label>
      {field('telefono','Teléfono (opcional)',{type:'tel',maxLength:20,autoComplete:'tel',placeholder:'Ej. 999 999 999'})}
      </div><div className="auth-form-caption"><span>02</span> Datos de acceso</div></>}
      <label className="clinic-field auth-field"><span>Correo electrónico{register&&<span className="required-mark"> *</span>}</span><div className="auth-input-icon"><Mail size={18}/><input required type="email" maxLength={150} autoComplete="email" placeholder="nombre@correo.com" value={form.email} onChange={e=>update('email',e.target.value)} aria-invalid={!!error?.fields?.email}/></div>{error?.fields?.email&&<small className="field-error">{error.fields.email.join(' · ')}</small>}</label>
      <label className="clinic-field auth-field"><span>Contraseña{register&&<span className="required-mark"> *</span>}</span><div className="auth-input-icon"><LockKeyhole size={18}/><input required type={showPassword?'text':'password'} minLength={register?8:1} maxLength={72} autoComplete={register?'new-password':'current-password'} placeholder={register?'Mínimo 8 caracteres':'Ingresa tu contraseña'} value={form.password} onChange={e=>update('password',e.target.value)} aria-invalid={!!error?.fields?.password}/><button type="button" className="password-toggle" aria-label={showPassword?'Ocultar contraseña':'Mostrar contraseña'} aria-pressed={showPassword} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>{error?.fields?.password&&<small className="field-error">{error.fields.password.join(' · ')}</small>}</label>
      {register&&<p className="auth-hint">Los campos con * son obligatorios.</p>}
      {error&&<p role="alert" className="clinic-error">{error.code==='USUARIO_BLOQUEADO'?'Cuenta bloqueada. Contacta con administración.':error.message}</p>}
      <button className="clinic-primary auth-submit" disabled={busy||switching}>{busy?<><LoaderCircle className="auth-spinner" size={19}/> Conectando con el servidor…</>:<>{register?'Crear mi cuenta':'Ingresar al portal'}<ArrowRight size={18}/></>}</button>
     </form>
     <p className="auth-mode-link">{register?'¿Ya tienes una cuenta?':'¿Es tu primera visita?'} <button type="button" disabled={busy||switching} onClick={()=>changeMode(!register)}>{register?'Inicia sesión':'Crea tu cuenta'}</button></p>
    </div>
    <div className="auth-bottom"><ShieldCheck size={16}/><span>Sistema académico de gestión de citas · Usa datos de prueba.</span></div>
   </section>
  </div>
 </div></main>;
}
export default function App(){
 const [session,setSession]=useState(getSession),[view,setView]=useState('home'),[destination,setDestination]=useState('appointments'),[mobile,setMobile]=useState(false),[checking,setChecking]=useState(!!getSession()),[status,setStatus]=useState('Comprobando servidor'),[logoutError,setLogoutError]=useState(''),[directorySearch,setDirectorySearch]=useState(''),[showTop,setShowTop]=useState(false),[returnView,setReturnView]=useState('home');
 useEffect(()=>{const change=()=>{setSession(getSession());if(getSession())setMobile(false);};window.addEventListener('clinic-session',change);return()=>window.removeEventListener('clinic-session',change);},[]);
 useEffect(()=>{let active=true;fetch(API_BASE+'/actuator/health',{cache:'no-store'}).then(r=>{if(active)setStatus(r.ok?'Servidor disponible':'Servidor no verificado');}).catch(()=>{if(active)setStatus('Servidor no verificado');});return()=>{active=false;};},[]);
 useEffect(()=>{let active=true;if(getSession())request('/api/usuarios/me').then(user=>{if(active&&getSession()&&user?.rol)saveSession({...getSession(),usuario:user});}).catch(e=>{if(e.status===401||e.status===403)saveSession(null);}).finally(()=>{if(active)setChecking(false);});return()=>{active=false;};},[]);
 useEffect(()=>{const check=()=>setShowTop(window.scrollY>550);window.addEventListener('scroll',check,{passive:true});check();return()=>window.removeEventListener('scroll',check);},[]);
 function navigate(next){setView(next);setMobile(false);requestAnimationFrame(()=>window.scrollTo(0,0));}
 function authenticate(page,search=''){setDirectorySearch(page==='directory'?search:'');setDestination(page);setReturnView(view==='directory'||view==='booking'?view:'home');navigate('auth');}
 function enter(page,search=''){if(page==='directory'){setDirectorySearch(search);navigate('directory');}else if(page==='booking'){navigate('booking');}else{authenticate('appointments');}}
 async function exit(){try{await signOut();}catch(e){setLogoutError('Sesión local cerrada. No se pudo confirmar el cierre en el servidor.');}setView('home');}
 const navItems=<> <button aria-current={view==='home'?'page':undefined} onClick={()=>navigate('home')}>Inicio</button><button aria-current={view==='directory'?'page':undefined} onClick={()=>enter('directory')}>Directorio médico</button><button onClick={()=>{setView('home');setMobile(false);setTimeout(()=>document.getElementById('preguntas')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}),50);}}>Preguntas frecuentes</button><button className="clinic-primary" aria-current={view==='booking'?'page':undefined} onClick={()=>enter('booking')}><CalendarDays size={18}/> Reserva tu cita</button><button className="header-signin" aria-current={view==='auth'&&destination==='appointments'?'page':undefined} onClick={()=>authenticate('appointments')}><UserRound size={17}/> Acceso al sistema</button> </>;
 if(checking)return <main className="clinic-width loading-screen" role="status">Recuperando sesión…</main>;
 if(session)return <Portal key={session.usuario.id} user={session.usuario} initialPage={destination} initialSearch={directorySearch} logout={exit}/>;
 return <div className="clinic-app"><div className="clinic-top"><div className="clinic-width"><span><MapPin size={14}/> Callao, Perú</span><span>Centro de Salud Acapulco · Atención al paciente</span></div></div><header className="clinic-header"><div className="clinic-width"><button className="clinic-brand" onClick={()=>{setView('home');setMobile(false);window.scrollTo(0,0);}}><span className="brand-emblem"><HeartPulse size={28}/></span><span>Salud Acapulco<small>Centro de salud · Callao</small></span></button><button className="mobile-toggle" aria-label="Abrir menú" aria-expanded={mobile} aria-controls={mobile?'public-mobile-menu':undefined} aria-haspopup="dialog" onClick={()=>setMobile(true)}><Menu size={24}/></button><nav className="public-desktop-nav" aria-label="Navegación principal">{navItems}</nav></div></header><MobileDrawer id="public-mobile-menu" open={mobile&&!session} onClose={()=>setMobile(false)} title="Navegación"><nav className="drawer-public-links" aria-label="Navegación principal">{navItems}</nav><div className="drawer-footer-note">Centro de Salud Acapulco · Callao</div></MobileDrawer>{logoutError&&<p role="alert" className="clinic-error">{logoutError}</p>}<div className="view-arrival" key={view}>{view==='home'?<Home enter={enter}/>:view==='directory'?<PublicDirectory initialSearch={directorySearch} onSearch={setDirectorySearch} authenticate={authenticate} goHome={()=>navigate('home')} book={()=>enter('booking')}/>:view==='booking'?<PublicBooking goHome={()=>navigate('home')} authenticate={authenticate} directory={()=>enter('directory')}/>:<Auth key={destination} destination={destination} returnLabel={returnView==='directory'?'Volver al directorio':returnView==='booking'?'Volver a reserva de citas':'Volver al inicio'} back={()=>navigate(returnView)} onSuccess={()=>setView('home')}/>}</div><footer className="clinic-footer"><div className="clinic-width footer-columns"><div><strong className="footer-logo"><HeartPulse size={27}/> Salud Acapulco</strong><p>Centro de Salud Acapulco<br/>Callao, Perú</p></div><div><strong>Servicios en línea</strong><button onClick={()=>enter('booking')}>Reserva de citas</button><button onClick={()=>enter('directory')}>Directorio médico</button><button onClick={()=>enter('appointments')}>Portal del paciente</button></div><div><strong>Información del sistema</strong><p>Proyecto académico de gestión de citas.</p><span><ShieldCheck size={16}/> {status}</span><a href="https://www.pexels.com/" target="_blank" rel="noreferrer">Fotografías referenciales: Pexels</a></div></div><div className="clinic-width footer-legal">© {new Date().getFullYear()} Salud Acapulco · Proyecto académico</div></footer>{showTop&&<button className="back-to-top" aria-label="Volver arriba" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}><ArrowUp size={21}/></button>}</div>;
}
