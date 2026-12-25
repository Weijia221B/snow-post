const $=id=>document.getElementById(id)
const words=[
'雪夜邮局|选一位小邮差|雪人|树上小猫|小天使|雪镇|收信人|写下祝福|署名|复制贺卡链接|预览贺卡|给你一封圣诞来信|开启 AR|点按体验|下一步|再读一次|摊开手掌|拇指和食指捏住一秒，打开礼盒|松开后轻捏，展开卷轴|轻捏手指，帮小猫开信|向麦克风吹一口气|再吹一口|摇一摇手机，让雪镇下雪|向右倾斜手机，取出信件|已复制|请手动复制链接|请用 HTTPS 打开并允许摄像头，或点按体验|请点按继续|愿你冬日有暖光，圣诞快乐！',
'雪夜郵局|選一位小郵差|雪人|樹上小貓|小天使|雪鎮|收信人|寫下祝福|署名|複製賀卡連結|預覽賀卡|給你一封聖誕來信|開啟 AR|點按體驗|下一步|再讀一次|攤開手掌|拇指和食指捏住一秒，打開禮盒|鬆開後輕捏，展開卷軸|輕捏手指，幫小貓開信|向麥克風吹一口氣|再吹一口|搖一搖手機，讓雪鎮下雪|向右傾斜手機，取出信件|已複製|請手動複製連結|請用 HTTPS 開啟並允許攝影機，或點按體驗|請點按繼續|願你冬日有暖光，聖誕快樂！',
'Snow Post|Choose a messenger|Snowman|Kitten|Angel|Snow globe|To|Your wish|From|Copy card link|Preview|A Christmas letter for you|Start AR|Tap to play|Next|Read again|Open your palm|Pinch for one second to open the gift|Release and pinch again to unroll|Pinch to help the kitten|Blow into the microphone|Blow again|Shake your phone for snow|Tilt right to slide out the letter|Copied|Copy the link manually|Use HTTPS and allow camera access or tap to play|Tap to continue|May your winter be warm and bright. Merry Christmas!'
].map(line=>line.split('|'))
let data=null
try{
 const value=JSON.parse(decodeURIComponent(location.hash.slice(1)))
 if(Number.isInteger(value[0])&&value[0]>=0&&value[0]<4&&words[value[1]]&&value.slice(2).every(v=>typeof v==='string'))data=value
}catch{}
let choice=data?.[0]??0,w
$('lang').selectedIndex=data?.[1]??0
function art(id,n){$(id).style.backgroundPosition=(n%2*100)+'% '+(n>1?100:0)+'%'}
function render(){
 w=words[$('lang').selectedIndex]
 document.documentElement.lang=['zh-CN','zh-TW','en'][$('lang').selectedIndex]
 ;['title','label','share','preview','greet','start','demo','tap','again'].forEach((id,i)=>$(id).textContent=w[i<2?i:i+7])
 ;['to','msg','from'].forEach((id,i)=>$(id).placeholder=w[6+i])
 $('choices').replaceChildren()
 for(let n=0;n<4;n++){
  const button=document.createElement('button'),picture=document.createElement('div')
  picture.className='art'
  button.append(picture,w[2+n])
  $('choices').append(button)
  button.classList.toggle('selected',n===choice)
  button.onclick=()=>{choice=n;render()}
  artFor(picture,n)
 }
 art('cover',choice)
 $('link').hidden=true
 $('status').textContent=''
}
function artFor(el,n){el.style.backgroundPosition=(n%2*100)+'% '+(n>1?100:0)+'%'}
$('lang').onchange=render
render()
function compose(){return [choice,$('lang').selectedIndex,$('to').value,$('msg').value.trim()||w[28],$('from').value]}
$('share').onclick=async()=>{
 const link=$('link')
 link.value=location.href.split('#')[0]+'#'+encodeURIComponent(JSON.stringify(compose()))
 link.hidden=false
 link.select()
 try{await navigator.clipboard.writeText(link.value);$('status').textContent=w[24]}catch{$('status').textContent=w[25]}
}
$('editor').oninput=()=>{$('link').hidden=true;$('status').textContent=''}
function intro(show){
 $('editor').hidden=show
 $('intro').hidden=!show
 $('preview').hidden=show&&!!data
 $('preview').textContent=show?'‹':w[10]
 $('notice').textContent=''
}
intro(!!data)
$('preview').onclick=()=>intro($('intro').hidden)
let step,session=0,stream,mic,context,frame,tracker,held,release,active,ready,blowing,tilt
const stages=[[16,17,18],[19],[20,21],[22,23]]
function stop(){
 session++
 cancelAnimationFrame(frame)
 stream?.getTracks().forEach(t=>t.stop())
 mic?.getTracks().forEach(t=>t.stop())
 context?.close()
 context=null
 $('camera').srcObject=null
 window.ondevicemotion=window.ondeviceorientation=null
}
function flakes(count){
 $('snow').replaceChildren()
 for(let i=0;i<count;i++){
  const flake=document.createElement('i')
  flake.textContent=i%3?'•':'✦'
  flake.style.cssText='left:'+Math.random()*100+'%;animation-duration:'+(2+Math.random()*4)+'s;animation-delay:-'+Math.random()*4+'s'
  $('snow').append(flake)
 }
}
function update(){
 const action=stages[choice][step]
 $('hint').textContent=w[action]
 $('gift').textContent=choice===0?(step===1?'🎁':step===2?'📜':''):choice===1?'💌':choice===2&&step?'✨':choice===3&&step?'✉️':''
 $('gift').style.transform=choice===3?'translateX(40%)':''
 if(step)flakes(choice===3?100:22)
 if(!action){
  stop()
  $('hint').hidden=$('tap').hidden=$('sprite').hidden=$('camera').hidden=true
  $('letter').hidden=false
  const [, ,to,message,from]=data||compose()
  $('recipient').textContent=to
  $('body').textContent=message
  $('signature').textContent=from?'— '+from:''
 }
}
function advance(){if(!$('letter').hidden)return;step++;update()}
$('tap').onclick=advance
$('back').onclick=$('again').onclick=()=>{
 stop()
 $('stage').hidden=true
 $('home').hidden=false
}
function begin(ar){
 stop()
 step=0
 held=0
 release=blowing=ready=false
 tilt=null
 active=ar
 $('home').hidden=$('letter').hidden=true
 $('stage').hidden=$('hint').hidden=$('tap').hidden=$('sprite').hidden=false
 $('camera').hidden=!ar
 $('sprite').style.left='50%'
 $('sprite').style.top='52%'
 art('actor',choice)
 flakes(ar?0:24)
 update()
 return session
}
$('demo').onclick=()=>begin(false)
function hand(points,time){
 if(!points){held=0;return}
 const dist=(a,b)=>Math.hypot((points[a].x-points[b].x)*$('camera').videoWidth,(points[a].y-points[b].y)*$('camera').videoHeight)
 const scale=dist(0,9)
 const factor=Math.max(innerWidth/$('camera').videoWidth,innerHeight/$('camera').videoHeight)
 const x=innerWidth/2+(points[9].x-.5)*$('camera').videoWidth*factor
 const y=innerHeight/2+(points[9].y-.5)*$('camera').videoHeight*factor
 $('sprite').style.left=Math.max(innerWidth*.23,Math.min(innerWidth*.77,x))+'px'
 $('sprite').style.top=Math.max(innerHeight*.31,Math.min(innerHeight*.74,y))+'px'
 if(choice===0&&!step){
  if([8,12,16,20].every(i=>dist(0,i)>dist(0,i-2)))advance()
  return
 }
 const pinch=dist(4,8)<scale*.39
 if(!pinch){held=0;release=false;return}
 if(release)return
 if(choice===0&&step===1){
  held=held||time
  if(time-held<1000)return
 }
 release=true
 advance()
}
async function sensors(token){
 if(choice===3){
  for(const sensor of [window.DeviceMotionEvent,window.DeviceOrientationEvent]){
   if(sensor?.requestPermission&&await sensor.requestPermission()!=='granted')throw Error()
  }
  if(token!==session)return
  window.ondevicemotion=e=>{
   const a=e.acceleration
   if(!step&&a&&Math.hypot(a.x,a.y,a.z)>13)advance()
  }
  window.ondeviceorientation=e=>{
   if(e.gamma==null)return
   if(!step||tilt===null)tilt=e.gamma
   else if(e.gamma-tilt>18)advance()
  }
 }
 if(choice===2){
  context=new AudioContext()
  await context.resume()
  const audio=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false}})
  if(token!==session){audio.getTracks().forEach(t=>t.stop());return}
  mic=audio
  const analyser=context.createAnalyser()
  context.createMediaStreamSource(mic).connect(analyser)
  const bins=new Uint8Array(analyser.frequencyBinCount)
  function listen(){
   analyser.getByteFrequencyData(bins)
   const level=bins.slice(30,160).reduce((a,b)=>a+b,0)/130
   if(level<32)blowing=false
   if(level>65&&!blowing){blowing=true;advance()}
   if(token===session)frame=requestAnimationFrame(listen)
  }
  listen()
 }
}
$('start').onclick=async()=>{
 const token=begin(true)
 const inputs=sensors(token).catch(()=>{if(token===session)$('tap').textContent=w[27]})
 try{
  const video=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
  if(token!==session){video.getTracks().forEach(t=>t.stop());return}
  stream=video
  $('camera').srcObject=stream
  await $('camera').play()
  if(choice>=2)return
  const {FilesetResolver,HandLandmarker}=await import('./package/vision_bundle.mjs')
  tracker??=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('./package/wasm'),{baseOptions:{modelAssetPath:'./package/hand.task'},runningMode:'VIDEO'})
  let last=0
  function scan(time){
   if(token!==session)return
   if(time-last>70){
    last=time
    hand(tracker.detectForVideo($('camera'),time).landmarks[0],time)
   }
   if(token===session)frame=requestAnimationFrame(scan)
  }
  frame=requestAnimationFrame(scan)
 }catch{
  if(token!==session)return
  stop()
  $('stage').hidden=true
  $('home').hidden=false
  $('notice').textContent=w[26]
 }
}
