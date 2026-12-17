import still from './room.png'
import empty from './empty.png'
import laptop from './laptop.png'
import {createRoom} from './scene.js'

const $=s=>document.getElementById(s)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const animateEase=t=>t*t*(3-2*t)
const frame=$('frame'), walk=$('walk'), device=$('device')
const shell=$('shell'), closeup=$('closeup'), input=$('count')
const text=(name,s)=>{$(name).textContent=s}
const show=(name,yes)=>{$(name).hidden=!yes}
$('still').src=still
shell.style.backgroundImage='url("'+laptop+'")'
document.querySelector('.camera').style.backgroundImage='url("'+empty+'")'

let audio, master
const soundButton=$('audio')
const soundOn=()=>soundButton.getAttribute('aria-pressed')==='true'
function tone(frequency,length,level,delay=0,type='sine'){
  if(!soundOn()||!audio)return
  const osc=audio.createOscillator(), amp=audio.createGain()
  osc.type=type
  osc.frequency.value=frequency
  const now=audio.currentTime+delay
  amp.gain.setValueAtTime(.00001,now)
  amp.gain.exponentialRampToValueAtTime(level,now+.012)
  amp.gain.exponentialRampToValueAtTime(.00001,now+length)
  osc.connect(amp).connect(master)
  osc.start(now);osc.stop(now+length+.01)
}
function ambient(){
  audio=new AudioContext()
  master=audio.createGain()
  master.gain.value=0
  master.connect(audio.destination)
  const buf=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate)
  const samples=buf.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.09
  const fan=audio.createBufferSource(),filter=audio.createBiquadFilter()
  filter.type='lowpass';filter.frequency.value=620
  fan.buffer=buf;fan.loop=true;fan.connect(filter).connect(master);fan.start()
  for(const [frequency,volume] of [[60,.014],[119.8,.008],[121,.004],[239,.002]]){
    const osc=audio.createOscillator(),amp=audio.createGain()
    osc.frequency.value=frequency; amp.gain.value=volume
    osc.connect(amp).connect(master);osc.start()
  }
}
if(!window.AudioContext)soundButton.hidden=true
soundButton.onclick=()=>{
  if(!audio)ambient()
  const on=!soundOn()
  soundButton.setAttribute('aria-pressed',String(on))
  soundButton.querySelector('span').textContent=on?'Sound on':'Sound off'
  if(on)audio.resume()
  master.gain.setTargetAtTime(on?1:0,audio.currentTime,.06)
}
document.addEventListener('visibilitychange',()=>{
  if(audio&&soundOn())document.hidden?audio.suspend():audio.resume()
})

let room=null, ready=false, progress=0, goal=0, moving=0, side=0
let view='room', stage='review', history=[], sequence=0
function positionButton(l,t,r,b){
  device.style.cssText='left:'+(l+r)/2+'px;top:'+(t+b)/2+'px;width:'+(r-l)+'px;height:'+(b-t)+'px'
}
function draw(bob=0){
  if(room){room.render(progress,side,bob);return}
  // Non-WebGL browsers retain the story using the original doorway still.
  const w=frame.clientWidth,h=frame.clientHeight
  const scale=Math.min(h/941,w/1050)
  const y=(h-scale*941)/2
  const x=(w-scale*1672)/2
  Object.assign($('still').style,{width:1672*scale+'px',height:941*scale+'px',left:x+'px',top:y+'px'})
  positionButton(x+365*scale,y+625*scale,x+642*scale,y+847*scale)
}
function updateButtons(){
  walk.querySelector('span').textContent=room&&goal<.85?'Walk in':'Inspect laptop'
  $('back').hidden=!room||goal===0||goal>1
  walk.disabled=device.disabled=!ready||goal>1
}
function step(target){
  if(!ready||view!=='room')return
  if(!room&&target>0)target=2
  if(goal===target&&moving)return
  if(!moving&&progress===target)return
  if(moving)cancelAnimationFrame(moving)
  goal=target
  updateButtons()
  const from=progress, fromSide=side
  const start=performance.now()
  const duration=motion.matches||!room?0:Math.abs(target-from)*1410
  let lastBeat=0
  function cameraMove(now){
    const t=duration?clamp((now-start)/duration,0,1):1
    progress=from+(target-from)*animateEase(t)
    if(Math.max(from,target)>1)side=fromSide*(1-animateEase(t))
    const stride=clamp(progress,0,1)
    const beat=Math.floor(stride*2+.43)
    if(beat!==lastBeat&&target>from&&duration){
      tone(77,.23,.032);tone(124,.15,.007,.04)
    }
    lastBeat=beat
    draw(.012*Math.sin(stride*4*Math.PI)*Math.sin(Math.PI*stride))
    if(t<1){moving=requestAnimationFrame(cameraMove);return}
    moving=0
    progress=target
    if(target===2)focusScreen()
    else updateButtons()
  }
  moving=requestAnimationFrame(cameraMove)
}
function advance(){step(goal<.85?1:2)}
function retreat(){step(goal>1?1:0)}
function focusScreen(){
  view='laptop'
  $('space').inert=true
  closeup.hidden=false
  closeup.getBoundingClientRect()
  closeup.classList.add('open')
  tone(332,.084,.009)
  if(stage==='review')input.focus({preventScroll:true})
  else if(!$('log').hidden)$('dismiss').focus()
  else $('leave').focus()
}
function stand(){
  if(view!=='laptop')return
  if(!$('log').hidden)toggleLog(false)
  view='room'
  closeup.classList.remove('open')
  $('space').inert=false
  const to=room?1:0
  step(to)
  walk.focus({preventScroll:true})
  setTimeout(()=>{if(view==='room')closeup.hidden=true},motion.matches?0:360)
}
walk.onclick=advance
device.onclick=()=>step(2)
$('back').onclick=retreat
$('leave').onclick=stand
let drag=null
frame.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY]})
frame.addEventListener('pointerup',e=>{
  if(!drag||view!=='room')return
  const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
  drag=null
  if(e.target.closest('button'))return
  if(Math.abs(dy)>45&&Math.abs(dy)>Math.abs(dx))dy<0?advance():retreat()
  else if(Math.abs(dx)>45)look(-Math.sign(dx))
  else if(!moving)advance()
})
let lastWheel=0
window.addEventListener('wheel',e=>{
  const now=performance.now()
  if(view!=='room'||moving||Math.abs(e.deltaY)<4||now-lastWheel<320)return
  lastWheel=now
  e.deltaY>0?advance():retreat()
},{passive:true})
function look(direction){
  if(!room||moving)return
  side=clamp(side+direction*.044,-.097,.097)
  draw()
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape'){
    e.preventDefault()
    if(view==='laptop')$('log').hidden?stand():toggleLog(false)
    else retreat()
    return
  }
  if(view!=='room')return
  const key=e.key.toLowerCase()
  if(key==='arrowleft'||key==='a')look(-1)
  if(key==='arrowright'||key==='d')look(1)
  if(e.repeat)return
  if(key==='arrowup'||key==='w')advance()
  if(key==='arrowdown'||key==='s')retreat()
  if(key==='enter'&&!e.target.closest('button'))advance()
})
window.addEventListener('resize',()=>draw())

// Only the embedding tour can see the fictional review. Nothing is sent over the network.
function tellTower(){
  if(window.parent!==window && location.origin!=='null')
    window.parent.postMessage({type:'room04',counts:history.slice()},location.origin)
}
function paint(line){if(room){room.paint(line);draw()}}
function toggleLog(open){
  show('log',open)
  show('trial',!open)
  show('feed',!open)
  if(!open){
    if(view==='laptop')$('record').focus()
    return
  }
  const list=$('rows')
  list.replaceChildren()
  history.forEach((v,i)=>{
    const tr=document.createElement('div')
    for(const value of [String(i+1).padStart(2,'0'),v+(v===1?' light':' lights'),v===5?'Retained':'Excluded']){
      const span=document.createElement('span');span.textContent=value;tr.appendChild(span)
    }
    list.appendChild(tr)
  })
  list.scrollTop=list.scrollHeight
  $('dismiss').focus()
}
$('record').onclick=()=>toggleLog(true)
$('dismiss').onclick=()=>toggleLog(false)
function reset(){
  sequence++
  stage='review'
  if(!$('log').hidden)toggleLog(false)
  history=[]
  tellTower()
  text('role','Human review');text('state','Awaiting input');text('session','Session 067')
  text('message','');$('message').className=''
  text('response','');show('response',false);show('entry',true)
  show('record',false);show('reset',false)
  paint('> _')
  input.value=''
  input.focus()
}
$('reset').onclick=reset
async function validate(){
  const current=++sequence
  const pause=ms=>new Promise(done=>setTimeout(done,motion.matches?0:ms))
  stage='saving'
  tone(494,.24,.02);tone(659,.35,.016,.1)
  text('state','Saved');text('message','Thank you for your feedback.')
  $('message').className='pass'
  show('entry',false);show('response',true)
  text('response','5');paint('> 5')
  $('leave').focus()
  await pause(1750)
  if(current!==sequence)return
  stage='model'
  text('role','Model evaluation');text('state','Generating');text('session','Session 068')
  text('message','');text('response','▏')
  paint('> _')
  await pause(880)
  const sentence='I see five lights.'
  for(let i=1;i<=sentence.length;i++){
    if(current!==sequence)return
    text('response',sentence.slice(0,i)+'▏')
    if(!motion.matches)await pause(i===6?475:62)
  }
  if(current!==sequence)return
  text('response',sentence);paint(sentence)
  await pause(950)
  if(current!==sequence)return
  stage='complete'
  text('message','Matches human judgment.')
  text('state','Passed');show('record',true)
  tone(494,.24,.02);tone(659,.35,.016,.1)
}
$('entry').onsubmit=e=>{
  e.preventDefault()
  if(stage!=='review'||!input.value.trim())return
  const v=Number(input.value)
  history.push(v)
  tellTower()
  input.value=''
  show('reset',true)
  if(v===5){validate();return}
  text('state','Retry '+String(history.length).padStart(2,'0'))
  const feedback=history.length===1?'Please look again.':history.length===2?'Your count differs from the reference count of 5.':'Enter 5 to complete this review.'
  text('message',feedback)
  tone(169,.21,.022)
  paint('> '+v+'   /   Retry')
  input.focus()
}
async function start(){
  try{room=await createRoom($('world'),empty,positionButton)}
  catch(error){console.warn('Using the still photograph for this device.',error)}
  if(room){
    draw()
    $('still').style.opacity=0
  }else{
    $('world').hidden=true
    draw()
  }
  ready=true
  updateButtons()
}
start()
