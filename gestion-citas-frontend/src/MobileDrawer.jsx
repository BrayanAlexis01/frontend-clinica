import React,{useLayoutEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import {X} from 'lucide-react';

export default function MobileDrawer({id,open,onClose,title,children,side='right'}){
 const dialogRef=useRef(null),closeRef=useRef(onClose);
 closeRef.current=onClose;
 useLayoutEffect(()=>{
  if(!open)return;
  const dialog=dialogRef.current;
  if(!dialog)return;
  const media=window.matchMedia('(max-width:800px)');
  if(!media.matches){closeRef.current();return;}
  const previousFocus=document.activeElement;
  const x=window.scrollX,y=window.scrollY,body=document.body,html=document.documentElement;
  const oldBody={position:body.style.position,top:body.style.top,left:body.style.left,width:body.style.width,overflow:body.style.overflow};
  const oldOverflow=html.style.overflow;
  Object.assign(body.style,{position:'fixed',top:-y+'px',left:-x+'px',width:'100%',overflow:'hidden'});
  html.style.overflow='hidden';
  dialog.showModal();
  const resize=()=>{if(!media.matches)closeRef.current();};
  media.addEventListener('change',resize);
  return ()=>{
   media.removeEventListener('change',resize);
   if(dialog.open)dialog.close();
   Object.assign(body.style,oldBody);
   html.style.overflow=oldOverflow;
   window.scrollTo(x,y);
   if(previousFocus instanceof HTMLElement&&previousFocus.isConnected&&previousFocus.getClientRects().length)previousFocus.focus({preventScroll:true});
  };
 },[open]);
 if(!open)return null;
 return createPortal(<dialog id={id} ref={dialogRef} className={'clinic-mobile-drawer '+(side==='left'?'drawer-left':'drawer-right')} aria-labelledby={id+'-title'} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <div className="drawer-inner">
   <div className="drawer-heading"><div><span className="drawer-kicker">SALUD ACAPULCO</span><h2 id={id+'-title'}>{title}</h2></div><button type="button" className="drawer-close" aria-label="Cerrar menú" onClick={onClose} autoFocus><X size={23}/></button></div>
   {children}
  </div>
 </dialog>,document.body);
}
