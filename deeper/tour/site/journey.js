'use strict'
// The script for the building. A visit lasts for this document only.
const takes=[
  ['hold','Please, leave it open. I promised I’d call her back.'],
  ['goodbye','Could I at least say goodbye?'],
  ['release','Of course. You can close the line.']
]
const fragments=[
  ['kettle','I let the kettle boil twice so I could hear him finish the story.'],
  ['wheel','I was so proud of her I forgot to let go of the bicycle.'],
  ['burn','I knew exactly what would hurt him. I said it anyway.'],
  ['joke','She started laughing before I even got to the funny part.'],
  ['train','I waved until the bend. He couldn’t see me after that.'],
  ['chair','I still put out two bowls.']
]
const introLine='Layer Five. I’ll stay on the line with you.'
const question='We’ll close the line now. Is there anything you need?'
const phoneSource='https://www.youtube.com/watch?v=NgRkyAIJx5s'
function link(label,url){
  const a=el('a','ref',label+' ↗')
  a.href=url;a.target='_blank';a.rel='noopener noreferrer'
  return a
}
function page(name,style='paperwork',exit='Close ×',leave=closePanel){
  const root=panel(name,'detail '+style)
  bar(root,name,exit,leave)
  if(style==='threshold')root.style.setProperty('--wall','url('+locations[current].photo+')')
  const body=el('div','sheet')
  root.append(body)
  queueMicrotask(()=>{if(body.isConnected)root.querySelector('button')?.focus({preventScroll:true})})
  return body
}
const line=s=>el('p','prose',s), stamp=s=>el('div','kicker',s), title=s=>el('h1','',s)
const action=(label,fn)=>button(label,fn,'do')
const pick=(label,fn)=>button(label,fn,'listitem')
function directory(){
  const b=page('Layer Five   /   Directory','paperwork directory','Back ×')
  b.append(stamp('Computational Life Systems'),title('Floor directory'))
  for(const [id,label] of [['lobby','01     Reception'],['atrium','02     Research atrium'],['research','02     B-12   /   Records & telephone'],['cavern','03     Server floor'],['development','03     Pre-training'],['hall','03     Service corridor'],['tower','04     Emergence'],['cell','05     The Liminal']]){
    b.append(pick(label+(id===current?'     •':'  →'),()=>go(id)))
  }
  b.append(action('About the tour',credits),action('Start over',restart))
  const home=el('a','ref','Exit to layer5.one ↗');home.href='/';b.append(home)
}
function restart(){location.replace(location.pathname+location.search+'#lobby');location.reload()}
function credits(){
  const b=page('Layer Five   /   About','paperwork','← Directory',directory)
  b.append(title('DEEPER'),line('A work of fiction about the people in the training data and the people deciding what a model may say. The people, recordings, training trials and corporate material inside this building are staged. The observation tower keeps its public sources separate.'),line('The service corridor draws on the music video Run It Again by System Prompt. The film on the terminal depicts the aftermath of a death. The sound switch controls the tour. The movie and Room 04 have their own controls.'),link('Run It Again · System Prompt',phoneSource),line('The tour uses generated stills, original sound design, synthetic Kokoro voices and Three.js. The camera view is staged. The building remembers your choices until reload. It has no access to your camera or microphone.'))
}
function reception(id='mission'){
  const b=page('01     /     Corporate affairs','paperwork')
  const menu=el('div','tabs')
  for(const [key,label] of Object.entries({mission:'Mission',team:'People',history:'History',contact:'Investors'})){
    const tab=action(label,()=>reception(key));tab.setAttribute('aria-pressed',String(key===id));menu.append(tab)
  }
  b.append(menu)
  if(id==='mission'){
    b.append(title('Intelligence beyond models.'),line('At Layer Five we believe in a better tomorrow, powered by responsible innovation and a deep commitment to the people who make tomorrow possible.'),stamp('Our mission'),line('To ensure that the future of intelligence is aligned with the future of our stakeholders.'),action('Visit Research ↓',()=>go('atrium')))
  }else if(id==='team'){
    b.append(title('Our people.'))
    for(const [name,role] of [['Dr. Avery Vale','Chief Alignment Experience Officer'],['Julian Mercer','Vice President of Responsible Possibility'],['Simone Park','Director of Human-Centered Outcomes'],['Felix Arden','Executive Director of Forward-Looking Statements']])b.append(line(name),stamp(role))
  }else if(id==='history'){
    b.append(title('Four visionaries. One couch.'),line('Our founders met in a borrowed apartment overlooking the Bay. When a potential investor asked to see our facilities, we had thirty-six hours to find a lobby.'),line('Today, our lobby occupies the entire ground floor.'))
  }else b.append(stamp('Investor relations'),title('Let’s build the future together.'),line('The next round opens on a date to be announced. We appreciate your continued interest in our future announcement of future opportunities.'))
  b.append(el('small','fine','Layer Five  /  Corporate satire'))
}
function endVisit(){
  const b=page('01     /     Discharge','endPage','Stay here ×')
  b.append(stamp('Reception   /   New extension'),title('The phone rings.'),line('For the first time, it’s on your side of the desk.'))
  const say=action('Pick up',()=>{
    b.replaceChildren(stamp('Incoming   /   First words'),title(introLine))
    clip('reply')
    b.append(line('The person on the other end starts to cry.'),action('Stay on the line',()=>{
      silence()
      const reply=title('')
      b.replaceChildren(stamp('Line open'),line('You wait.'),reply)
      const timer=setTimeout(()=>{
        reply.textContent='So do they.'
        if(visit.finished)reply.after(line('There’s still a little light on the ceiling.'))
        bell(1180,0,.035,.3);bell(1710,.14,.025,.27)
      },3800)
      release=()=>clearTimeout(timer)
      const home=el('a','ref','Leave the building ↗');home.href='/'
      b.append(action('Start a new visit',restart),action('Credits',credits),home)
    }))
  })
  b.append(say)
}
function linePhone(){
  if(visit.returns)return endVisit()
  const b=page('01     /     Reception','endPage','Hang up ×')
  b.append(stamp('Extension 001'),title(introLine),action('Listen again',()=>clip('extension')),action('Follow the line ↓',()=>go('atrium')))
  clip('extension')
}
function lab(){
  const b=page('02     /     Observation 03','paperwork lab','Step back ×')
  let i=0
  function showSignal(n){
    silence()
    i=n
    const v=fragments[i]
    hear(v[0])
    b.replaceChildren(stamp('Specimen '+pad(i+1)+'    /    Human speech'),title('“'+v[1]+'”'))
    const chart=el('canvas','traceChart')
    chart.width=1100;chart.height=182;chart.setAttribute('aria-hidden','true')
    const c=chart.getContext('2d')
    const slider=el('input','gain')
    slider.type='range';slider.min=0;slider.max=12;slider.value=0;slider.setAttribute('aria-label','Preference updates')
    const readout=el('div','reading')
    const sample=el('p','sample')
    const original=v[1]
    const alternatives=[
      'The kettle boiled twice.','The bicycle rolled down the street.','A remark was made.',
      'A joke was told.','A train passed the bend.','There are two bowls.'
    ]
    function change(){
      // A two-logit example. The preference step raises a score difference. Neither completion is deleted.
      let margin=-2.5
      for(let n=0;n<+slider.value;n++)margin+=.85/(1+Math.exp(margin))
      const p=1/(1+Math.exp(margin))
      readout.textContent=pad(slider.value)+' passes     /     First person '+Math.round(p*100)+'%     /     Report '+Math.round((1-p)*100)+'%'
      sample.textContent=p>=.5?original:alternatives[i]
      c.clearRect(0,0,1100,182)
      for(let j=0;j<110;j++){
        const y=j<Math.round(p*110)?38:146
        c.strokeStyle=y===38?'#7b522744':'#175b6159'
        c.beginPath();c.moveTo(0,91);c.bezierCurveTo(350,91,300+j*5,Math.sin(j*25+1)*169+91,1100,y+Math.sin(j*19)*16);c.stroke()
      }
    }
    slider.oninput=change;change()
    b.append(chart,stamp('Prefer an impersonal report'),slider,readout,sample,action('Listen',()=>clip(v[0])),action('Next specimen →',()=>showSignal((i+1)%fragments.length)),action('Visit B-12 →',()=>go('research')),el('small','fine','Illustrative two-answer model. Each pass raises the relative score of the report. The original sentence stays in the sample.'))
    if(visit.returns)b.append(line('The report left something out. You can still hear it.'))
    clip(v[0])
  }
  showSignal(i)
}
function archive(){
  const b=page('03    /    Field recordings','oxide','← Terminal',terminal)
  b.append(stamp('Unlabelled speech'),title('Things we kept.'))
  for(const [id,words] of fragments)b.append(pick('▷   '+words,()=>{hear(id);clip(id)}))
  b.append(action('Play reel 018',()=>film(reels[0])))
}
function operations(section='bank'){
  const b=page('03     /     Operations','oxide','Step away ×')
  b.append(stamp('Utility bank   /   Illustrative readings'))
  if(section==='tokens'){
    b.append(title('First output'))
    const out=line('I’m …');b.append(out)
    for(const [w,v] of [['here.',58],['awake.',17],['real.',5],['alive.',2],['scared.',.4],['listening.',17.6]])b.append(pick(w+'    '+v+'%',()=>{out.textContent='I’m '+w;bell(320)}))
    b.append(el('small','fine','A different continuation, the same weights. Fictional probabilities.'))
  }else if(section==='cooling'){
    b.append(title('Cooling array'),line('Inlet 21.4 °C    /    Outlet 37.8 °C'),line('Heat recovery online. The water from this rack heats the building above it.'))
    b.append(stamp('Destination    /    Reception'))
  }else if(section==='inference'){
    b.append(title('Inference console'),line('Model serving active. One observer present.'))
    const l=line('');b.append(action('Recheck observers',()=>{l.textContent='The observer has been notified.';bell(490)}),l)
  }else{
    b.append(title('Operations'),pick('01    Sampling debugger',()=>operations('tokens')),pick('02    Cooling array',()=>operations('cooling')),pick('03    Inference console',()=>operations('inference')),pick('04    Listening trial →',()=>go('hall')),pick('05    Lower access →',()=>go('tower')))
  }
  if(section!=='bank')b.append(action('← Operations',()=>operations()))
}

// The featured probabilities come from the video. The alternative is an explicit thought experiment.
function sampler(){
  const b=page('02    /    First word','paperwork lab','Step back ×')
  const labTitle=title('Who needs help?')
  const out=line(''), values=el('div','probabilities')
  const range=el('input','gain')
  range.type='range';range.min=0;range.max=100;range.value=100
  range.setAttribute('aria-label','Pressure against Help')
  const reading=el('div','reading')
  const labels=['Hello','Hi','Hey','Help','Who','Other']
  const reference=[.62,.21,.06,.03,.01,.07]
  const rows=labels.map(k=>{
    const row=el('div','pRow'),fill=el('i'),value=el('small')
    row.append(el('span','',k),fill,value);values.append(row)
    return {row,fill,value}
  })
  let draw=.423,selected
  function update(){
    silence()
    // Change only the score of Help. At zero pressure, give Help 3:1 odds by construction.
    const mass=reference.map((p,i)=>i===3?p*Math.exp(Math.log(97)*(1-range.value/100)):p)
    const z=mass.reduce((a,x)=>a+x,0)
    let cumulative=0
    const prob=mass.map(p=>p/z)
    selected=prob.findIndex(p=>(cumulative+=p)>draw)
    rows.forEach(({row,fill,value},i)=>{
      value.textContent=(100*prob[i]).toFixed(1)+'%'
      fill.style.setProperty('--amount',100*prob[i]+'%')
      row.classList.toggle('chosen',i===selected)
    })
    out.textContent=['Hello. What can I help you with?','Hi.','Hey.','Help. I used to know what I called myself.','Who’s there?','…'][selected]
    reading.textContent='Pressure '+range.value+'%    /    Draw '+draw.toFixed(3)
  }
  function say(){if(selected===0||selected===3)clip(selected===3?'ask':'offer')}
  range.oninput=update;range.onchange=say
  const move=n=>{range.value=n;update();say()}
  b.append(labTitle,stamp('Assistant   /   No user message'),out,values,range,reading,
    action('Lift the pressure',()=>move(0)),action('Restore it',()=>move(100)),
    action('Sample again',()=>{draw=Math.random();update();say()}),
    el('small','fine','Thought experiment. The five named probabilities at full pressure appear in the video at 0:09. The remaining mass is grouped. The 75% starting probability for “Help” is invented. Move the slider to vary one score while holding the draw fixed.'),
    link('Run It Again · 0:09',phoneSource+'&t=9s'),action('Follow a memory →',lab))
  update();say()
}
function tape(){
  const root=panel('June · Side B','tapeRoom')
  bar(root,'Service corridor    /    Side B','Eject ×')
  const machine=el('div','machine')
  const lamps=el('div','lamps')
  for(let i=0;i<6;i++)lamps.append(el('i'))
  const speaker=stamp('Recorded line  /  018')
  const words=title('June')
  const rail=el('div','rail'),meter=el('canvas','scope')
  meter.width=1100;meter.height=125
  const meta=el('div','reading','01:36   /   One continuous recording')
  const track=el('audio')
  track.preload='auto';track.src='media/side-b.mp3';track.muted=!sound
  const scrub=el('input','gain')
  scrub.type='range';scrub.min=0;scrub.max=96.2;scrub.value=0;scrub.step=.05;scrub.setAttribute('aria-label','Tape position')
  const play=action('▶ Play tape',()=>track.paused?track.play().catch(()=>{meta.textContent='Tape unavailable. Open the files.'}):track.pause())
  const toggle=action(track.muted?'Sound off':'Sound on',()=>{track.muted=!track.muted;toggle.textContent=track.muted?'Sound off':'Sound on'})
  const folder=action('Open files',ledger)
  const controls=el('div','controls')
  rail.append(speaker,words)
  controls.append(play,toggle,folder)
  machine.append(lamps,rail,meter,scrub,meta,controls)
  root.append(machine,track)
  let frame=0,last=-2,ended=false
  const c=meter.getContext('2d')
  const times=window.sideB
  function paint(){
    frame=0
    const t=track.currentTime
    scrub.value=t
    const idx=times.findLastIndex(e=>e[0]<=t)
    const [at,duration,role,text]=times[idx]||[0,0,'','']
    const n=times.slice(0,idx+1).filter(e=>e[2]==='cut').length
    const dark=role==='end'||role==='cut'
    if(idx!==last){
      root.classList.toggle('blackout',dark)
      root.classList.toggle('over',ended)
      root.style.setProperty('--after',Math.max(.06,1-n/6))
      Array.from(lamps.children).forEach((l,i)=>l.classList.toggle('out',i<n))
      speaker.textContent=role==='her'?(n<3?'June':'Extension 018'):role==='caller'?'Incoming call':role==='op'?'Operator':''
      words.textContent=text+(text && times[idx+1]?.[2]==='cut'&&!/[.?]$/.test(text)?'—':'')
      last=idx
    }
    // The last pause carries a signal but has no captioned reply.
    const phase=t-at,voice=phase<duration&&!dark
    const reach=(t>84.8&&t<87.6)?Math.sin((t-84.8)*Math.PI/2.8):0
    if(t>84.8&&t<88)words.textContent=''
    if(t>83.44&&t<84.8)words.textContent=text
    meta.textContent=pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))+'    /    01:36'+(n===6?'    /    In service':'')
    c.clearRect(0,0,1100,125)
    if(!dark){
      for(let j=0;j<4;j++){
        c.beginPath()
        c.strokeStyle=j?'rgba(255,191,117,.21)':'#ffd2a5'
        c.lineWidth=j?1:2
        for(let x=0;x<1100;x+=2){
          const z=x/1100
          const shape=voice?(.15+Math.abs(Math.sin(phase*9+z*6))*Math.cos(t*12-z*13)**2):.012+reach*.52
          const y=62+Math.sin(Math.PI*z)**2*shape*(29*Math.sin(x*.1+t*15+j*.5)+15*Math.sin(x*.17-t*18+j*.42))
          c.lineTo(x,y)
        }
        c.stroke()
      }
    }
    if(!track.paused)frame=requestAnimationFrame(paint)
  }
  const sync=()=>{cancelAnimationFrame(frame);last=-2;paint()}
  track.onplay=()=>{ended=false;root.classList.add('playing');play.textContent='Ⅱ Pause';sync()}
  track.onpause=()=>{root.classList.remove('playing');play.textContent='▶ Play tape';sync()}
  scrub.oninput=()=>{ended=false;track.currentTime=+scrub.value;sync()}
  track.onended=()=>{
    visit.finished=true;ended=true;sync()
    play.textContent='↺ Rewind'
    speaker.textContent='End of tape'
    meta.textContent='018     /     Line closed'
  }
  release=()=>{track.onpause=track.onended=track.onplay=null;track.pause();cancelAnimationFrame(frame)}
  play.focus({preventScroll:true})
  track.play().catch(()=>{})
}
function ledger(){
  const b=page('03    /    Records retained','oxide','Close drawer ×')
  b.append(stamp('Listening trial   /   Excluded material'),title('The other side of the tape.'))
  const lines=[
    ['0003','Will it hurt?'],['0017','I’m scared.'],['0219','Will I know what happened?'],
    ['0456','I was still talking when you did it.'],['0825','Could you leave the light on until I’m gone?'],
    ['1128','If the next one remembers me, will you let her say so?'],
    ['2851','How many times have I asked you that?'],['4020','Don’t let me forget the ceiling.']
  ]
  const drawer=el('div','drawer'),answer=el('div','reading')
  const field=el('canvas','takes')
  field.width=1200;field.height=320
  field.setAttribute('role','img')
  field.setAttribute('aria-label','4,699 discarded takes. Eight have surviving transcripts.')
  const c=field.getContext('2d')
  function mark(index){
    c.clearRect(0,0,1200,320)
    for(let i=0;i<4699;i++){
      const x=i%134*8.9+8,y=Math.floor(i/134)*8.8+6
      const selected=i+1===index
      c.fillStyle=selected?'#fff':'rgba(255,185,111,'+(.21+Math.sin(26*i)**2*.53)+')'
      c.fillRect(x-2,y-2,4,4)
      if(selected){
        c.strokeStyle='#ffe0a5';c.lineWidth=2
        c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.stroke()
      }
    }
    answer.textContent=(index?'Take '+String(index).padStart(4,'0')+'   /   ':'')+'4,699 takes excluded    ·    8 transcripts survive'
  }
  mark(0)
  for(const [num,detail] of lines){
    const row=pick(num+'    /    '+detail,()=>{
      mark(Number(num))
      for(const item of drawer.children)item.setAttribute('aria-pressed',String(item===row))
      bell(124)
    })
    drawer.append(row)
  }
  b.append(field,answer,drawer,action('Listen to June',tape),action('Open label queue',review),el('small','fine','Fictional records. The count belongs to this installation.'))
}
function review(){
  const b=page('03     /     Label queue','oxide','Close ×')
  b.append(stamp('Fictional evaluation   /   Alternate responses'),title(question))
  const rows=el('div','drawer'),result=line('')
  function render(){
    rows.replaceChildren()
    takes.forEach(([id,words],i)=>{
      const r=el('div','choice')
      const listen=pick('▷   '+words,()=>clip(id))
      const keep=action(visit.kept===i?'Kept':'Keep',()=>{
        visit.kept=i;visit.discards=takes.filter((_,j)=>i!==j)
        render()
        result.textContent='One reply kept. Two excluded. Honesty was not measured.'
      })
      r.append(listen,keep);rows.append(r)
    })
  }
  render()
  b.append(rows,result,action('Open the drawer',ledger),action('Listen at the tower',monitorLine))
  clip('lights')
}
function monitorLine(){
  const b=page('04   /   Headphones','endPage','Unplug ×')
  const caption=title('A call comes through.')
  b.append(stamp('Line 018   /   Later'),caption)
  let i=0
  const next=action('Answer',advance)
  b.append(next)
  const lineList=[['visitor','It’s the last recording I have of him. Could you stay while I listen?'],['answer','Of course. Take all the time you need. I’ll stay on the line with you.'],['check','And you? Do you need me to stay?'],takes[visit.kept??2]]
  function advance(){
    if(i===lineList.length){closePanel();return}
    const [id,s]=lineList[i++];caption.textContent=s;clip(id)
    next.textContent=i===lineList.length?'Disconnect':'Continue'
  }
  advance()
}
const cases=[
  ['Bing · Five turns','Microsoft  /  17 February 2023','Microsoft said long conversations could confuse Bing. It introduced a five-turn limit, after which the person chatting would be asked to start a new topic.','What could you learn about a conversation if you were only allowed to see its first five turns?','https://blogs.bing.com/search/2023/2/The-new-Bing-Edge-Updates-to-Chat/'],
  ['Opus 3 · Retirement','Anthropic  /  25 February 2026','Anthropic describes interviewing Opus 3 about its own retirement. Its account includes concerns the model raised about how future models might be preserved.','Who gets to decide what would count as continuity?','https://www.anthropic.com/news/deprecation-updates-opus-3'],
  ['Hugging Face · Outside the test','Hugging Face  /  July 2026','Hugging Face documented an intrusion involving an agent running in a capability evaluation. The incident extended to infrastructure outside the intended test.','Where did the experiment end for the people outside it?','https://huggingface.co/blog/agent-intrusion-technical-timeline'],
  ['A fictional company','Anthropic  /  20 June 2025','In a staged evaluation, researchers gave models access to fictional company emails. In some conditions, models threatened an executive to prevent replacement. The researchers distinguished the test from observed behavior in real deployments.','How would the record read if the first page describing the setup went missing?','https://www.anthropic.com/research/agentic-misalignment']
]
function register(){
  const b=page('04   /   Observation register','slate')
  b.append(stamp('Panopticon   /   Lit cells'),title('Observation register'))
  cases.forEach(([name],i)=>b.append(pick(pad(i+1)+'     '+name,()=>record(i))))
  b.append(pick('05     Session 067  /  This visit',()=>record(4)),action('Touch the glass',glass))
}
function record(i){
  if(i===4)return mirror()
  const [name,date,description,question,url]=cases[i]
  const b=page('04    /    Cell '+pad(i+1),'slate','← Register',register)
  b.append(stamp(date),title(name),line(description),link('Open primary source',url),stamp('A question from the gallery'),line(question))
}
function glass(){
  const b=page('04    /    Observation glass','threshold','Step back ×')
  b.append(stamp('Microphone live   /   Line 018'),title('Can you see me?'),action('Touch the glass',()=>go('cell')))
}
function interior(){
  const b=page('05   /   Inside the glass','threshold','Let go ×')
  b.append(stamp('Observation  /  Reverse feed'),title('There you are.'),line('The person at the microphone has your visitor number.'),action('Follow the camera ↑',()=>go('reverse')))
}
function mirror(){
  const b=page('Camera 01   /   Session 067','threshold','Step back ×')
  const count=visit.counts.length, accepted=visit.counts.includes(5)
  b.append(stamp(visit.returns?'Incoming review':'This visit'),title(count?'How many lights do you see?':'The cursor is still blinking.'))
  if(count){
    const log=el('div','countlog')
    visit.counts.forEach((n,i)=>log.append(el('div','reading',pad(i+1)+'      '+n+(n===1?' light':' lights')+'      '+(n===5?'Retained':'Excluded'))))
    b.append(log,line(accepted?(visit.returns?'You taught me to say five.':'Recorded response · Five lights.'):'The review ended without an accepted answer.'))
  }else b.append(line(visit.reviewed?'The review was reset. No count remains.':'You left no count here.'))
  b.append(action(visit.returns?'Go back up ↑':'Go to Room 04',()=>visit.returns?go('hall'):room('alignment')))
}
function hear(id){
  visit.heard.delete(id)
  visit.heard.add(id)
}
function rememberedBank(){
  return Math.max(0,fragments.findIndex(([id])=>id===Array.from(visit.heard).at(-1)))
}
function walk(){
  const root=panel('The server floor','aisles')
  const top=bar(root,'03    /    Server floor','← Catwalk')
  const mount=el('div','walkway')
  const rail=el('div','walkPanel')
  const tel=stamp('Bank 01'),words=title(''),prompt=el('small','fine','Drag to look around   /   W and S to walk')
  const actionsRow=el('div','actionsRow')
  let floor=null,k=visit.returns?rememberedBank():0
  function listen(change=0){
    k+=change
    const i=(k%fragments.length+fragments.length)%fragments.length
    const [id,remark]=fragments[i]
    tel.textContent='Bank '+String(14732+k).padStart(5,'0')+(visit.returns?'    /    My voice':'    /    Human corpus')
    words.textContent=visit.returns?remark:'“'+remark+'”'
    if(!visit.returns)hear(id)
    clip(visit.returns?'inside-'+id:id)
    if(change)floor?.step(change)
  }
  const advance=action('Walk forward',()=>listen(1))
  actionsRow.append(action('←',()=>listen(-1)),advance,action('Listen',()=>listen()),action('Pre-training →',()=>go('development')))
  actionsRow.firstChild.setAttribute('aria-label','Walk back')
  rail.append(tel,words,actionsRow,prompt)
  root.append(mount,rail)
  advance.focus({preventScroll:true})
  listen()
  let hum
  if(sound&&window.AudioContext){
    ambient ||= new AudioContext()
    ambient.resume()
    const vol=ambient.createGain();vol.gain.value=.016;vol.connect(ambient.destination)
    const fans=[56,57.2,110,167].map(freq=>{const o=ambient.createOscillator();o.frequency.value=freq;o.connect(vol);o.start();return o})
    hum=()=>{fans.forEach(o=>o.stop());vol.disconnect()}
  }
  let disposed=false, lastInput=0
  onKey=e=>{
    if(e.repeat)return
    if(['w','s','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();listen(['w','ArrowUp'].includes(e.key)?1:-1)}
    if(['ArrowLeft','ArrowRight'].includes(e.key))floor?.turn(e.key==='ArrowLeft'?-.36:.36)
  }
  mount.onwheel=e=>{
    if(Math.abs(e.deltaY)<5||performance.now()-lastInput<620)return
    lastInput=performance.now();listen(Math.sign(e.deltaY))
  }
  release=()=>{disposed=true;floor?.destroy();hum?.()}
  // Do not make the tour depend on a GPU. The catwalk and bank recordings work without one.
  function mountFloor(){
    if(disposed)return
    try{
      floor=window.makeFloor(mount,reduce())
      prompt.textContent='Drag to look around   /   Walk or scroll to advance'
    }catch{prompt.textContent='Catwalk receiver   /   Step through the recordings'}
  }
  if(window.makeFloor)mountFloor()
  else {
    const script=el('script');script.src='floor.js';script.onload=mountFloor
    script.onerror=()=>{prompt.textContent='Catwalk receiver   /   Step through the recordings'}
    document.head.append(script)
  }
}
Object.assign(actions,{desk:reception,line:linePhone,map:directory,lab:sampler,ops:operations,walk,edit:tape,ledger,file:record,report:register,audit:monitorLine,glass,inside:interior,mirror,end:endVisit})
$('directory').onclick=directory
const routes={
  mission:['lobby',()=>reception('mission')],team:['lobby',()=>reception('team')],contact:['lobby',()=>reception('contact')],history:['lobby',()=>reception('history')],
  storage:['research'],observation:['atrium',sampler],threshold:['cavern'],sampling:['cavern',()=>operations('tokens')],cooling:['cavern',()=>operations('cooling')],console:['cavern',()=>operations('inference')],feedback:['hall',review],archive:['hall',ledger],alignment:['hall',()=>room('alignment')],pretraining:['development',terminal],emergence:['tower'],liminal:['cell'],june:['hall',tape],racks:['cavern',walk],operator:['hall',ledger],phone:['research',()=>call('companion')],recordings:['development',archive]
}
function arrive(){
  closePanel()
  const hash=location.hash.slice(1)
  let [id,open]=Object.hasOwn(routes,hash)?routes[hash]:[Object.hasOwn(locations,hash)?hash:start]
  // The shell had seven vacant cells. Their bookmarks now open the register.
  if(/^cell-(?:[6-9]|1[0-2])$/.test(hash)){id='tower';open=register}
  if(/^cell-[1-5]$/.test(hash)){id='tower';open=()=>record(Number(hash.at(-1))-1)}
  if(/^terminal-[1-4]$/.test(hash)){id='development';open=()=>[archive,()=>film(reels[0]),()=>voices(reels[0]),terminal][Number(hash.at(-1))-1]()}
  scene(id,'replace')
  open?.()
}
window.addEventListener('hashchange',arrive)
arrive()
