import {$} from './interface.js'

// Resolve the hosted file or decode the offline copy when playback first starts.
function defaultMovieUrl(){
 const element=$('movieData')
 if(element.dataset.src)return new URL(element.dataset.src,document.baseURI).href
 const text=element.textContent.trim()
 const parts=[]
 for(let i=0;i<text.length;i+=262144){
  const portion=text.slice(i,i+262144)
  if(Uint8Array.fromBase64)parts.push(Uint8Array.fromBase64(portion))
  else{
   const str=atob(portion),part=new Uint8Array(str.length)
   for(let j=0;j<str.length;j++)part[j]=str.charCodeAt(j)
   parts.push(part)
  }
 }
 const url=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
 element.remove()
 return url
}
export function theatre(ctx,control){
 const film=$('film'),video=$('video'),button=$('custom'),start=$('startVideo')
 let original=null,custom=null,attempt=0
 function close(){
  ++attempt
  video.pause();film.hidden=true;start.hidden=true
  control.cancel()
 }
 function clearCustom(){
  video.pause();video.removeAttribute('src');video.load()
  if(custom)URL.revokeObjectURL(custom)
  custom=null
  button.textContent='选用自己的本地视频'
  $('pick').value=''
 }
 function failed(){
  if(film.hidden)return
  close()
  if(custom){
   clearCustom()
   ctx.say('所选视频无法播放，已恢复内置视频。')
  }else{
   ctx.say('此浏览器无法播放视频，请用新版 Chrome 或 Edge 打开。')
  }
 }
 async function play(restart){
  const request=++attempt
  start.hidden=true
  try{
   if(!custom&&!original)original=defaultMovieUrl()
   const src=custom||original
   if(video.src!==src)video.src=src
   else if(restart)video.currentTime=0
   await video.play()
  }catch(error){
   if(request!==attempt||film.hidden||error.name==='AbortError')return
   if(error.name==='NotAllowedError')start.hidden=false
   else failed()
  }
 }
 ctx.show=()=>{
  if(!film.hidden)return
  control.cancel();film.hidden=false
  play(true)
 }
 ctx.endFilm=close
 $('exit').onclick=close
 $('again').onclick=()=>play(true)
 start.onclick=()=>play(false)
 video.onplaying=()=>start.hidden=true
 video.onerror=failed
 button.onclick=()=>{
  if(custom){clearCustom();$('guide').close();ctx.say('已恢复内置视频。')}
  else $('pick').click()
 }
 $('pick').onchange=e=>{
  const f=e.target.files[0];if(!f)return
  custom=URL.createObjectURL(f)
  button.textContent='恢复内置视频'
  $('guide').close();ctx.say('本次打开期间，彩蛋会播放你选择的视频。')
 }
}
