import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const dir=resolve('public/photos');
await mkdir(dir,{recursive:true});
const ids=[5214997,4266936,7088834,3992806];
async function download(id){
 const base='https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg';
 for(const url of [base+'?auto=compress&cs=tinysrgb&w=1440',base+'?w=1280']){
  try{
   const response=await fetch(url,{signal:AbortSignal.timeout(12000),headers:{'User-Agent':'Mozilla/5.0 (compatible; SaludAcapulcoBuild/1.0)','Accept':'image/jpeg,image/*'}});
   if(!response.ok)throw Error('HTTP '+response.status);
   const bytes=new Uint8Array(await response.arrayBuffer());
   if(bytes.length<1024||bytes.length>8*1024*1024||bytes[0]!==255||bytes[1]!==216)throw Error('Respuesta sin JPEG válido');
   await writeFile(resolve(dir,id+'.jpg'),bytes);
   console.log('Foto '+id+' incluida en el despliegue.');
   return;
  }catch(error){console.warn('Foto '+id+': '+error.message);}
 }
 console.warn('Foto '+id+' no descargada; se usará la alternativa del componente.');
}
await Promise.all(ids.map(download));
