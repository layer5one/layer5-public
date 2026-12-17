'use strict'
const {locations,books,phones,reels,rooms,start}=window.tour
const $=id=>document.getElementById(id)
const world=$('world'), view=$('view'), set=$('set'), modal=$('window'), content=$('content')
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const el=(tag,cls='',s='')=>{const z=document.createElement(tag);z.className=cls;z.textContent=s;return z}
const button=(label,fn,cls='')=>{const b=el('button',cls,label);b.onclick=fn;return b}
const txt=(id,s)=>$(id).textContent=s
const pad=n=>String(n).padStart(2,'0')
const pagePath=(book,i)=>'library/'+book.path+'/page-'+pad(i)+'.jpg'
let current, drag, busy=false, offset=0, width=0, lastFocus, release, onKey, stopSound
let ambient, sound=true
const visit={counts:[],kept:null,discards:[],returns:false,home:null,heard:new Set(),reviewed:false,joined:false,finished:false}
function silence(){
  stopSound?.()
  stopSound=null
}
$('sound').onclick=()=>{
  sound=!sound
  if(!sound)silence()
  $('sound').setAttribute('aria-pressed',String(sound))
  txt('sound',sound?'Sound on':'Sound off')
}
// Both decisions and callbacks live only for the current visit.
const releases=new Map(), pending=new Map()
let lastWidth=0
function cueCallback(reel){
  const phone=reel.callback?.phone
  if(phone && releases.has(phone))pending.set(phone,reel)
}
function bell(freq,delay=0,volume=.038,d=.54){
  if(!sound||!window.AudioContext)return
  ambient ||= new AudioContext()
  if(ambient.state==='suspended')ambient.resume()
  const osc=ambient.createOscillator(),g=ambient.createGain(),at=ambient.currentTime+delay
  osc.frequency.value=freq
  g.gain.setValueAtTime(.0001,at)
  g.gain.exponentialRampToValueAtTime(volume,at+.008)
  g.gain.exponentialRampToValueAtTime(.0001,at+d)
  osc.connect(g).connect(ambient.destination);osc.start(at);osc.stop(at+d+.01)
}
function clip(name,whenDone=()=>{}){
  stopSound?.()
  if(!sound){whenDone();return}
  const a=new Audio('media/'+name+'.mp3')
  a.onended=whenDone
  a.play().catch(()=>a.onended?.())
  stopSound=()=>{a.pause();a.onended=null}
}
function cleanup(){
  stopSound?.();stopSound=null
  release?.();release=null;onKey=null
  content.replaceChildren()
}
function panel(label,type){
  cleanup()
  modal.setAttribute('aria-label',label)
  if(!modal.open){lastFocus=document.activeElement;modal.showModal()}
  const wrap=el('section','full '+type)
  content.append(wrap)
  return wrap
}
function closePanel(){
  if(!modal.open)return
  modal.close();cleanup();lastFocus?.focus({preventScroll:true})
}
modal.oncancel=e=>{e.preventDefault();closePanel()}
function bar(parent,label,exitLabel,leave=closePanel){
  const nav=el('div','bar')
  nav.append(el('span','',label),button(exitLabel,leave))
  parent.append(nav)
  return nav
}
function pan(x){
  offset=clamp(x,Math.min(0,innerWidth-width),0)
  set.style.setProperty('--x',offset+'px')
  $('left').disabled=offset>=-1
  $('right').disabled=offset<=innerWidth-width+1
}
function layout(reset=false){
  // All targets are children of the photographed surface. Their position
  // stays attached to the props as the camera pans on a narrow viewport.
  const w=innerWidth,h=innerHeight
  const oldCenter=width?(lastWidth*.5-offset)/width:.5
  lastWidth=w
  width=Math.max(w,Math.min(h*1.42,Math.max(800,w*3)))
  const height=width*941/1672
  set.style.width=width+'px'
  set.style.height=height+'px'
  $('pan').hidden=width<=w+1
  view.classList.toggle('pan',width>w+1)
  const incoming=locations[current].objects.find(o=>o.kind==='phone' && pending.has(o.key))
  const startAt=incoming?(incoming.box[0]+incoming.box[2]/2)/100:locations[current].center
  const center=reset||oldCenter===.5?(startAt??.5):oldCenter
  pan(w*.5-width*center)
}
// Navigation wraps differently with each language, zoom level and destination.
function measureRoute(){
  world.style.setProperty('--route-height',$('route').offsetHeight+'px')
}
new ResizeObserver(measureRoute).observe($('route'))
window.addEventListener('resize',()=>layout())
view.onpointerdown=e=>{
  if(e.button!==0||width<=innerWidth+1)return
  drag={start:e.clientX,old:offset,active:false}
}
view.onpointermove=e=>{
  if(!drag)return
  const dx=e.clientX-drag.start
  if(!drag.active&&Math.abs(dx)>7){
    drag.active=true;view.classList.add('drag');view.setPointerCapture(e.pointerId)
  }
  if(drag.active)pan(drag.old+dx)
}
view.onpointerup=view.onpointercancel=()=>{drag=null;view.classList.remove('drag')}
$('left').onclick=()=>pan(offset+innerWidth*.66)
$('right').onclick=()=>pan(offset-innerWidth*.66)
$('locate').onclick=()=>{
  const active=world.classList.toggle('reveal')
  $('locate').setAttribute('aria-pressed',String(active))
  txt('locate',active?'Hide labels':'Show objects')
}
function locateOnTab(b){
  if(!b.matches(':focus-visible'))return
  const r=b.getBoundingClientRect()
  if(r.left<0||r.right>innerWidth)pan(offset+(innerWidth-r.left-r.right)/2)
}
function scene(id,mode='push'){
  clearTimeout(echoTimer)
  txt('echo','')
  if(id==='cell'||id==='reverse')visit.returns=true
  if(id==='cell' && releases.has('companion'))cueCallback(reels[0])
  const loc=locations[id]
  current=id
  const hash='#'+id
  if(location.hash!==hash)history[mode+'State'](null,'',location.pathname+location.search+hash)
  world.dataset.room=id
  world.classList.toggle('ascent',visit.returns)
  document.title=loc.label+' · DEEPER'
  world.classList.toggle('white',!!loc.light)
  txt('department',loc.number+' / '+loc.label)
  txt('where',(visit.returns?'↑  ':'')+loc.note)
  const photo=el('img','photo')
  photo.fetchPriority='high'
  photo.src=loc.photo;photo.alt=loc.alt;photo.draggable=false
  set.replaceChildren(photo);$('route').replaceChildren()
  drag=null
  for(const item of loc.objects){
    const [x,y,w,h]=item.box
    const ringing=item.kind==='phone' && pending.has(item.key)
    const label=ringing?'Incoming call':item.label||books[item.key].title
    const doIt=()=>{if(!busy)actions[item.kind](item.key)}
    const b=button('',doIt,'obj '+item.kind)
    b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
    b.setAttribute('aria-label',label)
    b.onfocus=()=>locateOnTab(b)
    if(item.kind==='book'){
      const cover=el('span','cover')
      cover.style.backgroundImage='url("'+pagePath(books[item.key],1)+'")'
      cover.style.setProperty('--angle',item.angle+'deg')
      b.append(cover)
    }
    if(item.kind==='phone'){
      b.append(el('i','beacon'))
      b.classList.toggle('ringing',ringing)
    }
    if(item.kind==='console'){
      const t=el('span','terminal')
      t.setAttribute('aria-hidden','true')
      t.innerHTML='<b>PRE-TRAINING</b>\n\nHuman corpus\n'+pad(reels.length)+' online\n\n&gt; <i>▮</i>'
      b.append(t)
      if(item.keyboard){
        const [kx,ky,kw,kh]=item.keyboard
        const wide=button('',doIt,'obj')
        wide.tabIndex=-1;wide.setAttribute('aria-hidden','true')
        wide.style.cssText='left:'+kx+'%;top:'+ky+'%;width:'+kw+'%;height:'+kh+'%'
        set.append(wide)
      }
    }
    if(!['book','console','phone'].includes(item.kind))b.append(el('i','point'))
    b.append(el('span','tag '+(x>80?'end':x<10?'start':''),label))
    set.append(b)
  }
  let path=loc.path
  if(visit.returns){
    path=({
      hall:[['reverse','← Camera'],['@ledger','Rejected takes'],['development','Station ↑']],
      development:[['hall','← Corridor'],['@console','Voices'],['cavern','Server floor ↑']],
      cavern:[['development','← Station'],['@walk','Listen again'],['research','Research ↑']],
      research:[['cavern','↓ Floor'],['@phone','Telephone'],['atrium','Atrium ↑']],
      atrium:[['research','← B-12'],['@lab','Observation'],['lobby','Reception ↑']],
      lobby:[['atrium','← Atrium'],['@line','Answer the phone'],['@end','Leave the building →']]
    })[id]||path
  }
  for(const [target,title] of path){
    let titleText=title
    if(target==='@phone' && pending.has('companion'))titleText='Incoming call'
    const navButton=button(titleText,()=>{if(!busy)go(target)},'direction')
    $('route').append(navButton)
  }
  layout(true)
  if(!reduce())photo.animate([{opacity:.2},{opacity:1}],{duration:440})
  if(id==='research' && pending.has('companion'))clip('ring')
  if(id==='lobby' && visit.returns)clip('ring')
  if(id==='reverse')echo('CAM 01    /    SESSION 067')
  if(id==='cell')echo('Your chair is still warm.')
  if(id==='hall'&&!visit.returns)echo('A tape is still turning.')
  if(visit.returns && id==='development' && visit.joined){
    const [,voice,words]=reels[0].one
    echo(words);clip(voice)
  }
  if(visit.returns && id==='cavern' && visit.heard.size){
    const [voice,words]=fragments[rememberedBank()]
    echo(words);clip('inside-'+voice)
  }
}
let echoTimer
function echo(text){
  clearTimeout(echoTimer)
  txt('echo',text)
  echoTimer=setTimeout(()=>txt('echo',''),4400)
}
function go(target){
  if(busy)return
  if(target.startsWith('@')){
    const kind=target.slice(1)
    return actions[kind](locations[current].objects.find(o=>o.kind===kind)?.key)
  }
  closePanel()
  if(target===current)return
  return descend(target)
}
async function descend(id){
  busy=true
  stopSound?.()
  const d=$('lift'),readout=d.querySelector('span')
  readout.textContent=locations[current].number
  const img=new Image();img.src=locations[id].photo
  const elevator=locations[current].number!==locations[id].number && !['cell','reverse'].includes(id)
  if(!reduce() && elevator){
    d.hidden=false;d.getBoundingClientRect();d.classList.add('locked')
    bell(74,0,.032,.76)
    await wait(660)
  }
  if(!elevator&&!reduce()){
    bell(64,0,.028,.35)
    await set.animate([{opacity:1},{opacity:0}],{duration:230,fill:'forwards'}).finished
  }
  await Promise.race([img.decode().catch(()=>{}),wait(1250)])
  set.getAnimations().forEach(a=>a.cancel())
  scene(id)
  readout.textContent=locations[id].number
  if(!reduce() && elevator){
    bell(790);bell(595,.21)
    await wait(525);d.classList.remove('locked');await wait(550)
  }
  d.hidden=true;d.classList.remove('locked');busy=false
  $('locate').focus({preventScroll:true})

}
const reading={}
function openBook(id){
  const book=books[id]
  const r=panel(book.title,'reader')
  let page=reading[id]||1, finger
  const top=bar(r,book.title,'Put back ×')
  const a=el('a','','PDF ↗')
  a.href='library/'+book.path+'.pdf';a.target='_blank';a.rel='noopener'
  const pages=el('div','pages'),img=el('img')
  img.draggable=false
  img.onerror=()=>{img.alt='This page could not load. Open the PDF above to continue reading.'}
  pages.append(img)
  const zoom=button('Enlarge',()=>{
    const active=pages.classList.toggle('zoom')
    zoom.textContent=active?'Fit page':'Enlarge'
    pages.scrollTop=pages.scrollLeft=0
  })
  top.insertBefore(a,top.lastChild);top.insertBefore(zoom,top.lastChild)
  const foot=el('div','bar pagebar')
  const prev=button('← Prev',()=>display(page-1))
  const next=button('Next →',()=>display(page+1))
  const select=el('select');select.setAttribute('aria-label','Jump to page')
  for(let i=1;i<=book.pages;i++)select.add(new Option(pad(i)+' / '+pad(book.pages),i))
  select.onchange=()=>display(Number(select.value))
  foot.append(prev,select,next);r.append(pages,foot)
  function display(n){
    page=reading[id]=clamp(n,1,book.pages);select.value=page
    prev.disabled=page===1;next.disabled=page===book.pages
    img.src=pagePath(book,page)
    img.alt=book.title+', page '+page+' of '+book.pages
    pages.scrollTop=pages.scrollLeft=0
    if(!reduce())img.animate([{opacity:.38,transform:'perspective(1600px) rotateY(5deg)'},{opacity:1,transform:'none'}],{duration:220})
    if(page<book.pages){const prefetch=new Image();prefetch.src=pagePath(book,page+1)}
  }
  img.onclick=()=>zoom.click()
  img.ontouchstart=e=>{finger=e.touches[0].clientX}
  img.ontouchend=e=>{
    if(pages.classList.contains('zoom'))return
    const dx=e.changedTouches[0].clientX-finger
    if(Math.abs(dx)>50){e.preventDefault();display(page-Math.sign(dx))}
  }
  onKey=e=>{
    if(e.target===select)return
    if(e.key==='ArrowLeft')prev.click()
    if(e.key==='ArrowRight')next.click()
  }
  display(page);(next.disabled?prev:next).focus()
}
function call(id){
  if(!pending.has(id))return listeningTest(id)
  const reel=pending.get(id), take=releases.get(id)
  pending.delete(id)
  const handset=set.querySelector('.phone.ringing')
  if($('route').children[1])$('route').children[1].textContent='Telephone'
  const label=locations[current].objects.find(o=>o.kind==='phone'&&o.key===id).label
  handset.classList.remove('ringing')
  handset.setAttribute('aria-label',label)
  handset.querySelector('.tag').textContent=label
  const p=panel('Incoming call','callback')
  p.style.backgroundImage='url("'+reel.callback.photo+'")'
  bar(p,'B–12   /   Line '+reel.number,'Hang up ×')
  const body=el('div','voicefoot')
  const words=el('h1')
  function say(index){
    words.textContent='“'+phones[id].takes[index][1]+'”'
    clip(reel.callback.audio[index])
  }
  const play=()=>say(take)
  const other=visit.returns&&visit.home!==null&&visit.home!==take
  const replay=button(other?'What I said':'Listen again',play,'amberButton')
  body.append(words,replay)
  if(other)body.append(button('What I wanted to hear',()=>say(visit.home),'amberButton'))
  body.append(
    button('Listening test',()=>listeningTest(id),'amberButton'))
  p.append(body)
  play()
  replay.focus({preventScroll:true})
}
function listeningTest(id){
  const record=phones[id], answers=[]
  const p=panel(record.label,'phonePanel')
  bar(p,'B–12   /   Ext. '+record.extension,'Hang up ×')
  const body=el('section','phoneBody');p.append(body)
  function render(play=true){
    stopSound?.();body.replaceChildren();p.scrollTop=0
    const step=answers.length
    const title=step===0?'Listening test':step===1?'Release review':'Session receipt'
    body.append(el('div','kicker','Layer Five   /   '+title))
    const heading=el('h1','',step===0?record.question:step===1?record.question2:answers[0]===answers[1]?'You kept the same voice.':'You changed the voice.')
    body.append(heading)
    const plays=[]
    const clear=()=>plays.forEach(b=>{b.classList.remove('active');b.textContent='▶'})
    record.takes.forEach(([src,line],i)=>{
      const r=el('div','take')
      const listen=button('▶',()=>{
        const active=listen.classList.contains('active')
        stopSound?.();clear()
        if(!active){listen.classList.add('active');listen.textContent='Ⅱ';clip(src,clear)}
      },'listen')
      listen.setAttribute('aria-label','Listen to take '+(i+1));plays.push(listen)
      r.append(listen,el('p','','“'+line+'”'))
      if(step<2){
        r.append(button(step?'Release':'Choose',()=>{
          if(step===1){visit.home=answers[0];releases.set(id,i)}
          answers.push(i);render(false)
        },'pick'))
      }else{
        const match=answers.map((v,j)=>v===i?['Home','Release'][j]:'').filter(Boolean)
        r.append(el('span','kicker',match.join(' + ')||'—'))
        if(match.length)r.classList.add('chosen')
      }
      body.append(r)
    })
    body.append(el('div','note',step===2?'Same speaker. Same light. Who left it on?':'Two recordings. One synthetic speaker.'))
    body.append(button('Behind this exercise ↗',sources,'textlink'))
    if(step)body.append(button('Start over',()=>{releases.delete(id);answers.length=0;render()},'textlink again'))
    if(play){bell(437,0,.028,.14);plays[0].click()}
    plays[0].focus({preventScroll:true})
  }
  function sources(){
    stopSound?.();body.replaceChildren();p.scrollTop=0
    const back=button('← Return to call',()=>render(false),'textlink')
    body.append(back,el('h1','','Who left the light on?'),el('p','note','The telephone exercise and dialogue are fictional. The publications below are real. Each entry opens its original source.'))
    for(const [date,title,description,url] of record.sources){
      const a=el('a','paper');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
      a.append(el('small','',date),el('strong','',title+' ↗'),el('p','',description))
      body.append(a)
    }
    back.focus({preventScroll:true})
  }
  render()
}
function terminal(){
  const t=panel('Pre-training terminal','terminalView')
  bar(t,'DEV   /   Station 01','Step away ×')
  const box=el('div','phosphor')
  t.append(box)
  box.append(el('div','kicker','L5   /   Pre-training'),el('h1','','Human corpus'))
  for(const reel of reels){
    const tape=el('div','tape'),title=el('div')
    title.append(el('small','','REEL '+reel.number+'   /   '+reel.runtime),el('b','',reel.title))
    tape.append(title,button('▶ Play',()=>film(reel)))
    if(reel.voices?.length)tape.append(button('Voices',()=>voices(reel)))
    box.append(tape)
  }
  const more=el('div','tape')
  more.append(el('small','','RECORDS FROM THE FLOOR'),button('Listen',()=>archive()))
  box.append(more)
  const feet=el('footer','','> ');feet.append(el('span','cursor','▮'));box.append(feet)
  box.querySelector('button')?.focus()
}
function film(reel){
  const root=panel(reel.title,'film')
  bar(root,'Reel '+reel.number+'   /   '+reel.title,'← Terminal',terminal)
  const video=el('video');video.controls=true;video.playsInline=true;video.poster=reel.poster;video.src=reel.src
  video.setAttribute('aria-label',reel.title)
  if(reel.captions){
    const cc=el('track');cc.kind='captions';cc.src=reel.captions;cc.srclang='en';cc.label='English';cc.default=true
    video.append(cc)
  }
  video.muted=!sound
  root.append(video)
  let timeout
  function controls(){
    clearTimeout(timeout);root.classList.remove('dim')
    if(!video.paused)timeout=setTimeout(()=>root.classList.add('dim'),1900)
  }
  root.onpointermove=root.ontouchstart=controls
  video.onplay=video.onpause=controls
  video.onended=()=>{cueCallback(reel);if(reel.voices?.length)voices(reel);else terminal()}
  onKey=e=>{if(e.key==='Escape'&&!document.fullscreenElement){e.preventDefault();terminal()}}
  release=()=>{clearTimeout(timeout);video.onended=video.onpause=null;video.pause()}
  video.focus({preventScroll:true})
  video.play().catch(()=>{if(video.isConnected)controls()})
}
function voices(reel){
  const root=panel('Voices from '+reel.title,'voices')
  bar(root,'Reel '+reel.number+'   /   '+reel.title,'← Terminal',terminal)
  const ch=el('div','channels'),end=el('div','voicefoot'),quote=el('h1','','Whose “I” did you hear?')
  quote.setAttribute('aria-live','polite')
  const list=[]
  for(const [i,[name,img,audio,line,focus=50]] of reel.voices.entries()){
    const pick=button('',()=>{
      list.forEach(b=>b.classList.remove('selected'))
      pick.classList.add('selected');quote.textContent=line;clip(audio)
    },'channel')
    pick.setAttribute('aria-label','Listen · '+name)
    const picture=el('img');picture.src='art/'+img+'.png';picture.alt=''
    picture.style.objectPosition=focus+'% center'
    pick.append(picture,el('span','label',name),el('span','idx',pad(i+1)))
    ch.append(pick);list.push(pick)
  }
  const [img,audio,line]=reel.one
  const together=el('div','channel unison'),picture=el('img')
  picture.src='art/'+img+'.png';picture.alt='';together.append(picture);ch.append(together)
  const heading=el('div','kicker',list.length+' voices')
  const join=button('Bring together',()=>{
    const joined=ch.classList.toggle('joined')
    list.forEach(b=>{b.disabled=joined;b.classList.remove('selected')})
    join.textContent=joined?'Separate':'Bring together'
    heading.textContent=joined?'One voice':list.length+' voices'
    quote.textContent=joined?line:'Whose “I” did you hear?'
    if(joined){visit.joined=true;cueCallback(reel);clip(audio)}else stopSound?.()
  },'amberButton')
  end.append(heading,quote,join,button('Replay film',()=>film(reel),'amberButton'))
  end.append(button('Service corridor →',()=>go('hall'),'amberButton'))
  root.append(ch,end);join.focus({preventScroll:true})
}
function room(id){
  const data=rooms[id]
  const root=panel(data.title,'roomView')
  const f=el('iframe');f.title=data.title;f.src=data.src
  const exit=button('← Corridor',closePanel);exit.id='aisle'
  function log(e){
    if(e.source!==f.contentWindow||e.origin!==location.origin||e.data?.type!=='room04')return
    visit.counts=e.data.counts
    visit.reviewed=true
  }
  window.addEventListener('message',log)
  release=()=>window.removeEventListener('message',log)
  root.append(exit,f)
  f.onload=()=>{if(f.isConnected)f.focus()}
}
const actions={book:openBook,phone:call,lift:descend,room,console:()=>{bell(87,0,.04,.3);terminal()}}
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||busy)return
  if(modal.open){onKey?.(e);return}
  if(e.key==='ArrowLeft')$('left').click()
  if(e.key==='ArrowRight')$('right').click()
})
