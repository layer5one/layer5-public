import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const V=(...a)=>new T.Vector3(...a)
const mix=T.MathUtils.lerp
const up=V(0,1,0)
export async function createRoom(canvas, url, positionButton) {
  const gl = canvas.getContext('webgl2',{alpha:false,antialias:true})
  if(!gl) return null
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,0.01,12)
  const image=await new T.TextureLoader().loadAsync(url)
  image.colorSpace=T.SRGBColorSpace
  image.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  const add=(geo,mat,x=0,y=0,z=0)=>{
    const mesh=new T.Mesh(geo,mat)
    mesh.position.set(x,y,z)
    scene.add(mesh)
    return mesh
  }
  // Project the empty reference onto the walls, floor and door frame from the
  // original eye position. The visitor moves independently of this projection.
  const wallMat=new T.ShaderMaterial({
    uniforms:{plate:{value:image}},side:T.DoubleSide,
    vertexShader:[
      'varying vec3 projected;',
      'void main(){vec4 p=modelMatrix*vec4(position,1.);',
      'projected=vec3(p.x*1180.-835.5*p.z,(.79-p.y)*1180.-320.*p.z,-p.z);',
      'gl_Position=projectionMatrix*viewMatrix*p;}'].join('\n'),
    fragmentShader:[
      'uniform sampler2D plate;varying vec3 projected;',
      'void main(){vec2 p=projected.xy/max(.001,projected.z);',
      'float edge=smoothstep(677.,1000.,abs(p.x-835.5));',
      'float dark=smoothstep(930.,1350.,p.y)+smoothstep(0.,330.,-p.y);',
      'float low=151.+72.*smoothstep(586.,644.,p.y);',
      'float spill=max(0.,low-p.x);',
      'p.y-=.33*spill*(1.-smoothstep(600.,675.,p.y));',
      'p.x+=min(200.,(1. + .36*smoothstep(605.,675.,p.y))*spill);',
      'p.x=clamp(p.x,low,1520.);',
      'p.y=clamp(p.y<0.?min(68.,-p.y*.19):max(min(p.y,815.),941.-abs(941.-p.y)),4.,940.);',
      'vec3 c=texture2D(plate,vec2(p.x/1671.,1.-p.y/941.)).rgb;',
      'gl_FragColor=vec4(c*(1.-.86*edge)*(1.-.84*dark),1.);',
      '#include <colorspace_fragment>',
      '}'].join('\n')
  })
  const wallDepth=.79*1180/251, halfWidth=607*wallDepth/1180
  add(new T.PlaneGeometry(halfWidth*2,3),wallMat,0,1.5,-wallDepth)
  add(new T.PlaneGeometry(halfWidth*2,wallDepth),wallMat,0,0,-wallDepth/2).rotation.x=-Math.PI/2
  for(const side of [-1,1]){
    add(new T.PlaneGeometry(wallDepth,3),wallMat,side*halfWidth,1.5,-wallDepth/2).rotation.y=Math.PI/2
  }
  // A separate foreground jamb lets the doorway slip behind the viewer.
  const door=new T.MeshBasicMaterial({map:image,side:T.DoubleSide})
  const jamb=(path)=>{
    const geo=new T.ShapeGeometry(new T.Shape(path.map(([x,y])=>new T.Vector2(x,y))))
    const {position,uv}=geo.attributes
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i)
      uv.setXY(i,x/1671,1-y/941)
      position.setXYZ(i,(x-835.5)*.74/1180,.79+(.74*(320-y)/1180),-.74)
    }
    add(geo,door)
  }
  jamb([[-700,-300],[144,-300],[144,507],[112,514],[112,521],[144,516],[144,681],[177,684],[189,671],[203,675],[212,711],[205,752],[189,759],[178,745],[144,741],[144,1430],[-700,1430]])
  jamb([[1528,-300],[2400,-300],[2400,1430],[1528,1430]])
  const metal=(color,roughness=.54,metalness=.32)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const black=metal(0x20201f), rubber=metal(0x0d0d0e,.92,0), edge=metal(0x484747,.35,.69)
  const caseMat=metal(0x726e63,.44,.65)
  const basic=color=>new T.MeshBasicMaterial({color})
  const box=(w,h,d,r,mat,x,y,z)=>add(new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z)
  function rod(a,b,rad,mat,r2=rad){
    const axis=b.clone().sub(a)
    const m=add(new T.CylinderGeometry(r2,rad,axis.length(),14),mat)
    m.position.lerpVectors(a,b,.5)
    m.quaternion.setFromUnitVectors(up,axis.normalize())
    return m
  }
  function cable(points,r,mat){
    const line=new T.CatmullRomCurve3(points.map(p=>V(...p)))
    add(new T.TubeGeometry(line,110,r,9,false),mat)
  }
  scene.add(new T.HemisphereLight(0xffe5b7,0x9d846b,1.34))
  for(const x of [-1.21,-.45,.45,1.21]){
    const l=new T.PointLight(0xffdaa1,1.6,6)
    l.position.set(x,1.12,-3.62)
    scene.add(l)
  }
  const fill=new T.DirectionalLight(0xfff1df,.58)
  fill.position.set(-.15,1,.2)
  scene.add(fill)
  // Contact shadows are attached to the floor, including the cable's path.
  const shade=document.createElement('canvas')
  shade.width=shade.height=128
  const pen=shade.getContext('2d'),g=pen.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#000');g.addColorStop(.34,'#0009');g.addColorStop(1,'#0000')
  pen.fillStyle=g;pen.fillRect(0,0,128,128)
  const shadeTex=new T.CanvasTexture(shade)
  const shadow=(x,z,w,h,strength)=>{
    const m=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,opacity:strength}),x,.0003,z)
    m.rotation.x=-Math.PI/2
  }
  const tx=.012, tz=-2.61
  const hub=V(tx,.575,tz)
  for(const [x,z] of [[-.183,.068],[.212,.058],[.01,-.211]]){
    const foot=V(x,.01,tz+z)
    const at=t=>foot.clone().lerp(hub,t)
    rod(foot,hub,.0056,edge,.009)
    rod(at(.42),hub,.0094,black,.012)
    for(const [a,b] of [[0,.045],[.394,.447],[.92,1]])rod(at(a),at(b),.0135,rubber)
    rod(at(.6),V(tx,.46,tz),.0033,black)
    shadow(x,tz+z,.074,.071,.94)
    shadow(x,tz+z+.05,.048,.23,.54)
  }
  rod(V(tx,.44,tz),V(tx,.659,tz),.012,black)
  for(const [y,r,h] of [[.57,.029,.031],[.602,.021,.015],[.641,.027,.026]])rod(V(tx,y,tz),V(tx,y+h,tz),r,rubber)
  rod(V(tx,.649,tz),V(tx+.043,.649,tz),.009,black)
  box(.114,.045,.037,.009,black,tx,.691,tz)
  box(.086,.033,.002,.003,rubber,tx,.691,tz+.019)
  for(let i=0;i<9;i++)box(.0016,.014,.001,.0004,black,tx+(i-4)*.005,.691,tz+.0204)
  box(.004,.0025,.003,.001,basic(0xeca961),tx+.033,.693,tz+.021)
  rod(V(tx,.691,tz-.016),V(tx,.691,tz-.041),.014,edge)
  shadow(0,tz,.69,.53,.46)

  const sx=-.55, sz=-2.05
  box(.413,.015,.261,.006,caseMat,sx,.012,sz+.128)
  box(.4,.011,.248,.004,black,sx,.0055,sz+.128)
  box(.39,.014,.018,.005,black,sx,.023,sz+.006)
  box(.411,.258,.012,.005,black,sx,.149,sz)
  box(.0028,.0028,.002,.001,edge,sx,.269,sz+.006)
  box(.382,.001,.124,.0004,rubber,sx,.0196,sz+.092)
  box(.138,.0009,.08,.0004,edge,sx,.0196,sz+.204)
  box(.135,.001,.077,.0004,caseMat,sx,.0199,sz+.204)
  const keys=new T.InstancedMesh(new RoundedBoxGeometry(.021,.002,.016,1,.0009),black,96)
  let n=0
  for(let i=0;i<6;i++)for(let j=0;j<16;j++){
    if(i===5&&j>=5&&j<=10)continue
    keys.setMatrixAt(n++,new T.Matrix4().makeTranslation(sx+(j-7.5)*.0235,.0207,sz+.041+i*.02))
  }
  keys.count=n;scene.add(keys)
  box(.137,.002,.016,.00095,black,sx,.0207,sz+.141)
  shadow(sx,sz+.13,.68,.54,.85)
  for(const x of [-.135,0,.135])shadow(sx+x,sz+.145,.3,.37,.97)
  const wire=[[tx-.038,.68,tz+.02],[-.066,.589,-2.58],[-.097,.32,-2.59],[-.119,.065,-2.6],[-.163,.007,-2.58],[-.271,.0037,-2.49],[-.205,.0037,-2.27],[-.292,.0037,-2.115],[-.257,.005,-2],[-.347,.013,-1.986]]
  cable(wire,.0036,rubber)
  cable(wire.slice(4).map(([x,y,z])=>[x,.0005,z+.003]),.005,new T.MeshBasicMaterial({color:0,transparent:true,opacity:.59}))
  box(.028,.009,.014,.002,black,sx+.218,.013,-1.986)

  const mini=document.createElement('canvas')
  mini.width=768;mini.height=448
  const ctx=mini.getContext('2d')
  const screenTex=new T.CanvasTexture(mini)
  screenTex.colorSpace=T.SRGBColorSpace
  add(new T.PlaneGeometry(.39,.227),new T.MeshBasicMaterial({map:screenTex}),sx,.15,sz+.0063)
  function paint(line){
    ctx.fillStyle='#0c1c20';ctx.fillRect(0,0,768,448)
    ctx.fillStyle='#b5cbca';ctx.font='bold 17px monospace'
    ctx.fillText('LAYER FIVE',45,39)
    ctx.drawImage(image.image,278,89,1115,305,44,64,680,183)
    ctx.fillStyle='#d1efdc';ctx.font='21px monospace'
    ctx.fillText('How many lights do you see?',45,302)
    ctx.fillStyle='#9ac2b4';ctx.fillText(line||'> _',45,358)
    ctx.fillRect(45,398,678,1)
    screenTex.needsUpdate=true
  }
  paint()
  const project=(x,y,z,w,h)=>{
    const p=V(x,y,z).project(camera)
    return [(1+p.x)*w/2,(1-p.y)*h/2]
  }
  function render(progress,sway,bob){
    const w=canvas.clientWidth,h=canvas.clientHeight
    const dpr=Math.min(devicePixelRatio||1,1.8,Math.sqrt(3600000/(w*h)))
    if(w<1||h<1)return
    const cw=Math.round(w*dpr),ch=Math.round(h*dpr)
    if(canvas.width!==cw||canvas.height!==ch)renderer.setSize(cw,ch,false)
    const t=Math.min(progress,1), k=Math.max(progress-1,0)
    const x=mix(-.233*t+sway,sx,k)
    const y=mix(.79-.335*t+bob,.15,k)
    const z=mix(-.86*t,-1.69,k)
    camera.position.set(x,y,z)
    const fw=mix(1180,1048,t)
    const fit=Math.min(h/941,w/(1095+370*t))
    const f=mix(fw*fit,.708*w*.3537/.39,k)
    camera.aspect=w/h
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(.5*h/f))
    camera.updateProjectionMatrix()
    const horizon=mix((320+62*t-470.5)*fit,-.026*h,k)
    camera.projectionMatrix.elements[9]=2*horizon/h
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
    renderer.render(scene,camera)
    const [l,a]=project(sx-.21,.28,sz,w,h)
    const [r,b]=project(sx+.21,0,sz+.259,w,h)
    const [left]=project(sx-.21,0,sz+.259,w,h)
    positionButton(Math.min(l,left),a,r,b)
  }
  return {render,paint}
}
