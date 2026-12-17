import * as T from 'three'

// A 16-bay section repeats under the moving camera. Every cabinet is an instance.
// The far edge is in the fog, so walking never reaches an end wall.
window.makeFloor=(host,reduce)=>{
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
  const canvas=renderer.domElement
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.05,105)
  scene.fog=new T.FogExp2(0x213e42,.036)
  scene.background=new T.Color(0x193339)
  const resources=new Set()
  function keep(x){resources.add(x);return x}
  const box=keep(new T.BoxGeometry(1,1,1)), led=keep(new T.PlaneGeometry(1,1))
  let seed=409
  function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function surface(w,h,draw){
    const node=document.createElement('canvas')
    node.width=w;node.height=h
    draw(node.getContext('2d'),w,h)
    const tx=keep(new T.CanvasTexture(node));tx.colorSpace=T.SRGBColorSpace
    tx.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
    return tx
  }
  function glow(c,x,y,r,rgb){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,'rgba('+rgb+',.93)');g.addColorStop(.15,'rgba('+rgb+',.37)');g.addColorStop(1,'rgba('+rgb+',0)')
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function metal(c,w,h,a,b){
    const gradient=c.createLinearGradient(0,0,0,h)
    gradient.addColorStop(0,a);gradient.addColorStop(.45,b);gradient.addColorStop(1,'#05090a')
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    for(let i=0;i<w*h/9;i++){
      c.fillStyle=rand()>.5?'#ffffff0a':'#00000026'
      c.fillRect(rand()*w,rand()*h,1+rand()*3,1)
    }
  }
  const rack=surface(384,1024,(c,w,h)=>{
    metal(c,w,h,'#313333','#121a1b')
    for(let i=0;i<19;i++){
      const y=50+i*49
      c.fillStyle='#020607';c.fillRect(13,y,356,47)
      c.fillStyle=rand()>.5?'#11191b':'#172021';c.fillRect(22,y+3,340,39)
      c.fillStyle='#34403f';c.fillRect(22,y+2,340,2)
      c.fillStyle='#030606'
      for(let k=0;k<38;k++)for(let j=0;j<4;j++)c.fillRect(50+k*6,y+9+7*j,4,5)
      for(let j=0;j<3;j++){
        const x=302+j*18,col=rand()>.35?'255,136,29':'86,218,222'
        if(rand()<.35)continue
        glow(c,x,y+22,19,col)
        c.fillStyle='rgb('+col+')';c.fillRect(x-2,y+20,6,5)
      }
      c.fillStyle='#61625a';c.fillRect(24,y+8,4,4);c.fillRect(24,y+34,4,4)
    }
    c.fillStyle='#777668';c.fillRect(276,16,73,22)
    c.fillStyle='#20211e'
    for(let i=0;i<18;i++)c.fillRect(280+i*3.5,18,rand()*3,13)
    c.fillStyle='#050707';c.fillRect(5,0,6,1024);c.fillRect(370,0,9,1024)
  })
  const walkway=surface(512,1024,(c,w,h)=>{
    metal(c,w,h,'#202a2b','#364344')
    for(let i=0;i<1024;i+=13)for(let j=0;j<512;j+=39){
      c.fillStyle='#070d0e';c.fillRect(j,i,37,10)
      c.fillStyle='#75807b';c.fillRect(j,i+10,37,1)
    }
    for(let j of [5,486]){
      c.fillStyle='#9b612b';c.fillRect(j,0,15,h)
      for(let k=0;k<900;k++){c.fillStyle='#191e20';c.fillRect(j+rand()*15,rand()*h,2,3)}
    }
    glow(c,256,480,380,'148,128,88')
    c.fillStyle='#101919';c.fillRect(0,0,512,6)
  })
  const haze=surface(128,128,c=>glow(c,64,64,64,'255,167,87'))
  const plain=x=>keep(new T.MeshBasicMaterial(typeof x==='string'?{color:x}:{map:x}))
  function repeat(mat,items,geo=box){
    const group=new T.InstancedMesh(geo,mat,items.length)
    const obj=new T.Object3D()
    items.forEach(([x,y,z,w,h,d,ry=0,rx=0],i)=>{
      obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,0);obj.updateMatrix()
      group.setMatrixAt(i,obj.matrix)
    })
    group.frustumCulled=false;scene.add(group);keep(group)
    return group
  }
  const banks=[],fronts=[],posts=[],pipes=[],glints=[],lamp=[],cones=[],floor=[],blink=[]
  const span=17.6
  for(let n=-4;n<=1;n++){
    const base=n*span
    for(let j=0;j<16;j++){
      const z=base+j*1.1
      for(let i=-12;i<12;i++){
        const x=3.76*(i+.5)
        if(j===15)continue
        banks.push([x,1.54,z,1.27,3.08,1.06])
        if(Math.abs(x)<9){
          const dir=Math.sign(x)
          fronts.push([x-dir*.641,1.52,z,1.043,3.027,1,-dir*Math.PI/2])
          for(let k=0;k<6;k++)blink.push([x-dir*.652,.39+rand()*2.5,z+.34*dir,.02,.012,1,-dir*Math.PI/2])
        }
        glints.push([x-.45,3.1,z+.25,.03,.02,.03])
      }
    }
    for(let k=-4;k<=4;k++){
      const x=k*3.76
      floor.push([x,.015,base+8.25,2.65,span,1,0,-Math.PI/2])
      if(k%3===0)posts.push([x+1.8,6,base+16.48,.52,12,.52])
      for(let side of [-1,1]){
        pipes.push([x+1.02*side,3.61,base+8.25,.18,.16,span])
        pipes.push([x+1.2*side,3.4,base+8.25,.05,.05,span])
      }
      for(let j=0;j<4;j++){
        const z=base+j*4.4
        if(k!==0||j%2===0){
          posts.push([x+.82,8.3,z,.024,7.6,.024])
          pipes.push([x+.82,4.54,z,.46,.15,.42])
          lamp.push([x+.82,4.44,z,.36,.043,.32])
          cones.push([x+.82,4.4,z,2.8,2.75,1])
        }
      }
    }
    pipes.push([0,6.72,base,98,.36,.55])
  }
  const faces=plain(rack)
  repeat(plain('#090e0e'),banks)
  repeat(faces,fronts,led)
  repeat(plain('#11191a'),posts)
  repeat(plain('#222d2e'),pipes)
  repeat(plain('#ffaf48'),glints)
  repeat(plain('#ffdc9e'),lamp)
  const lights=plain('#ffee8b');repeat(lights,blink,led)
  repeat(plain(walkway),floor,led)
  repeat(keep(new T.MeshBasicMaterial({map:haze,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.72})),cones,led)
  const baseFloor=new T.Mesh(led,plain('#0d1315'));baseFloor.scale.set(110,150,1);baseFloor.rotation.x=-Math.PI/2;scene.add(baseFloor)
  host.append(canvas)
  let aim=0,distance=0,yaw=0,tilt=0,progress=0,step=0,ptr=null,frame=0,last=0
  const clip=(x,a,b)=>Math.max(a,Math.min(b,x))
  function render(now=performance.now()){
    cancelAnimationFrame(frame)
    const dt=Math.min(.07,Math.max(.016,(now-last)*.001));last=now
    distance+=reduce?aim-distance:(aim-distance)*(1-Math.exp(-dt*4.5))
    progress+=reduce?step-progress:(step-progress)*(1-Math.exp(-dt*3))
    camera.position.set(0,4.02-2.32*progress+Math.sin(distance*4.2)*.022,-((distance%span+span)%span))
    camera.rotation.order='YXZ'
    camera.rotation.set(-.19+progress*.14+tilt,yaw,0)
    lights.color.setScalar(.6+.36*Math.cos(distance*4))
    renderer.render(scene,camera)
    if(Math.abs(aim-distance)>.002||Math.abs(progress-step)>.001)frame=requestAnimationFrame(render)
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight
    camera.aspect=w/h;camera.fov=w<h?78:64;camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,Math.sqrt(2100000/w/h)))
    renderer.setSize(w,h);render()
  }
  canvas.onpointerdown=e=>{ptr=[e.clientX,e.clientY,yaw,tilt];canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
    if(!ptr)return
    yaw=clip(ptr[2]+(e.clientX-ptr[0])*.004,-1.3,1.3)
    tilt=clip(ptr[3]+(e.clientY-ptr[1])*.003,-.57,.35);render()
  }
  canvas.onpointerup=canvas.onpointercancel=()=>{ptr=null}
  resize();window.addEventListener('resize',resize)
  return {
    step(dir){aim+=dir*4.4;step=aim===0?0:1;render()},
    turn(x){yaw=clip(yaw+x,-1.3,1.3);render()},
    destroy(){cancelAnimationFrame(frame);window.removeEventListener('resize',resize);resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss()}
  }
}
