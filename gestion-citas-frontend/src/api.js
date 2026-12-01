export const API_BASE = (import.meta.env.VITE_API_URL || 'https://sistema-gestion-citas.onrender.com').replace(/\/$/, '');
const KEY = 'acapulco_session_v2';
let session;
try { session = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch { session = null; }
let renewal;
export const getSession = () => session;
export function saveSession(value) {
  session = value;
  if (value) sessionStorage.setItem(KEY, JSON.stringify(value));
  else sessionStorage.removeItem(KEY);
  sessionStorage.removeItem('acapulco_access_token');
  window.dispatchEvent(new Event('clinic-session'));
}
export class ApiError extends Error {
  constructor(status, payload) {
    super(payload?.mensaje || payload?.message || (status === 0 ? 'No se pudo conectar con el servidor. Intenta nuevamente.' : 'No se pudo completar la solicitud (' + status + ').'));
    this.status = status; this.code = payload?.codigo; this.fields = payload?.errores || {};
  }
}
async function raw(path, {method='GET', body, token, signal} = {}) {
  let response;
  try {
    response = await fetch(API_BASE + path, {method, signal, cache:'no-store', headers:{Accept:'application/json', ...(body===undefined?{}:{'Content-Type':'application/json'}), ...(token?{Authorization:'Bearer '+token}:{})}, ...(body===undefined?{}:{body:JSON.stringify(body)})});
  } catch (e) { if(e.name==='AbortError') throw e; throw new ApiError(0); }
  const data = await response.json().catch(()=>null);
  if (!response.ok || data?.success === false) throw new ApiError(response.status,data);
  if (data === null && response.status !== 204) throw new ApiError(502,{mensaje:'El servidor devolvió una respuesta no válida. Vuelve a intentar.'});
  return data && Object.prototype.hasOwnProperty.call(data,'data') ? data.data : data;
}
async function renew() {
  if (!renewal) {
    const previous = session;
    renewal = (async()=>{
      try {
        if (!previous?.refreshToken) throw new ApiError(401);
        const next = await raw('/api/auth/refresh',{method:'POST',body:{refreshToken:previous.refreshToken}});
        if(session!==previous || !next?.accessToken || !next?.refreshToken) throw new ApiError(401);
        saveSession(next); return next.accessToken;
      } catch(e) { if(session===previous&&[401,403].includes(e.status)) saveSession(null); throw e; }
      finally { renewal=undefined; }
    })();
  }
  return renewal;
}
export async function request(path, options={}) {
  const {auth=true,...rest}=options;
  const token=auth?session?.accessToken:undefined;
  try { return await raw(path,{...rest,token}); }
  catch(e) {
    if (!auth || e.status!==401) throw e;
    if(e.code==='TOKEN_EXPIRADO' && session) {
      const next = session.accessToken!==token ? session.accessToken : await renew();
      return raw(path,{...rest,token:next});
    }
    if(session?.accessToken===token && ['TOKEN_INVALIDO','TOKEN_REVOCADO','NO_AUTENTICADO'].includes(e.code)) saveSession(null);
    throw e;
  }
}
export async function signIn(body, register=false) {
  const data=await request('/api/auth/'+(register?'register':'login'),{method:'POST',body,auth:false});
  if(!data?.accessToken || !data?.refreshToken || !['ADMIN','MEDICO','PACIENTE'].includes(data.usuario?.rol)) throw new Error('Respuesta de sesión incompleta.');
  saveSession(data); return data;
}
export async function signOut() {
  try { if(renewal) await renewal; if(session?.refreshToken) await raw('/api/auth/logout',{method:'POST',body:{refreshToken:session.refreshToken},token:session.accessToken}); }
  finally { saveSession(null); }
}
export const list = data => Array.isArray(data)?data:Array.isArray(data?.contenido)?data.contenido:[];
export const query = (path,params={}) => {
  const search = new URLSearchParams(Object.entries(params).filter(([,v])=>v!==''&&v!==undefined&&v!==null));
  return path+(search.size?'?'+search:'');
};
export const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const nowLima = () => {
  const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(new Date());
  return parts.replace(' ','T');
};
export const dateLabel = value => !value?'—':new Intl.DateTimeFormat('es-PE',{day:'numeric',month:'short',year:'numeric',timeZone:'America/Lima'}).format(new Date(String(value).length===10?value+'T12:00:00-05:00':String(value).endsWith('Z')?value:value+'-05:00'));
