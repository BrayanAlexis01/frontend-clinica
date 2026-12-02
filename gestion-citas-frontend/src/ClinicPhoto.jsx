import React,{useState} from 'react';
const remote=(id,width)=>'https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w='+width;
export default function ClinicPhoto({id,sourceWidth=1440,alt='',...props}){
 const [attempt,setAttempt]=useState(0);
 const sources=[import.meta.env.BASE_URL+'photos/'+id+'.jpg',remote(id,sourceWidth),import.meta.env.BASE_URL+'photos/clinic-fallback.svg'];
 const fallback=attempt===sources.length-1;
 return <img {...props} src={sources[Math.min(attempt,sources.length-1)]} alt={fallback?(alt?'Ilustración referencial de atención médica':''):alt} referrerPolicy="no-referrer" onError={()=>setAttempt(i=>Math.min(i+1,sources.length-1))}/>;
}
