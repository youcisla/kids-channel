// Nora and Slick: toon 3D rigs. Every pose is a pure function of its inputs (safe for frame seeking).
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), INK=0x1a1230;
const grad=new THREE.DataTexture(new Uint8Array([120,190,255]),3,1,THREE.RedFormat);
grad.minFilter=grad.magFilter=THREE.NearestFilter; grad.needsUpdate=true;
const mats=new Map();
const toon=c=>mats.get(c)||mats.set(c,new THREE.MeshToonMaterial({color:c,gradientMap:grad,side:THREE.DoubleSide})).get(c);
const flat=c=>new THREE.MeshBasicMaterial({color:c});
const inkMat=w=>{const m=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n transformed+=normalize(normal)*${w.toFixed(4)};`)};
  m.customProgramCacheKey=()=>'ink'+w; return m;};
function mesh(g,color,p,parent,{ink=0.03,mat}={}){const m=new THREE.Mesh(g,mat||toon(color));if(p)m.position.set(...p);
  if(ink)m.add(new THREE.Mesh(g,inkMat(ink)));parent&&parent.add(m);return m;}
const ball=(r,sx=1,sy=1,sz=1)=>new THREE.SphereGeometry(r,40,28).scale(sx,sy,sz);
// noodle limb: tube along a curve, rebuilt per pose
function limb(parent,color,r,ink=0.03){const g=new THREE.Group();parent.add(g);
  return (a,b,c)=>{g.children.slice().forEach(o=>{o.geometry.dispose();g.remove(o)});
    const curve=new THREE.QuadraticBezierCurve3(a,b,c);
    mesh(new THREE.TubeGeometry(curve,28,r,14),color,null,g,{ink});
    [a,c].forEach(p=>mesh(ball(r),color,[p.x,p.y,p.z],g,{ink}));};}
function stroke(parent,pts,r,color){const c=new THREE.CatmullRomCurve3(pts);
  const m=mesh(new THREE.TubeGeometry(c,24,r,8),color,null,parent,{ink:0,mat:flat(color)});
  [pts[0],pts.at(-1)].forEach(p=>mesh(ball(r),color,[p.x,p.y,p.z],m,{ink:0,mat:flat(color)}));return m;}
// point on the front of an ellipsoid head
const onHead=(x,y,rx,ry,rz,lift=0.01)=>V(x,y,rz*Math.sqrt(Math.max(0,1-(x/rx)**2-(y/ry)**2))+lift);
const clear=g=>g.children.slice().forEach(o=>{o.traverse(n=>n.geometry&&n.geometry.dispose());g.remove(o)});

function face(head,dim,{skin,eyeX,eyeY,eyeR}){
  const eyes=[-1,1].map(s=>{const e=new THREE.Group();e.position.copy(onHead(s*eyeX,eyeY,...dim,-0.05));head.add(e);
    mesh(ball(eyeR,1,1.12,.55),0xffffff,null,e,{ink:.02});
    const pupil=new THREE.Group();pupil.position.z=eyeR*.56;e.add(pupil);
    mesh(ball(eyeR*.46,1,1.1,.4),INK,null,pupil,{ink:0});
    mesh(ball(eyeR*.13),0xffffff,[eyeR*.14,eyeR*.17,eyeR*.2],pupil,{ink:0,mat:flat(0xffffff)});
    const lid=mesh(new THREE.SphereGeometry(eyeR*1.09,32,16,0,Math.PI*2,0,Math.PI/2).scale(1,1.12,.68),skin,null,e,{ink:0});
    return {e,pupil,lid,s};});
  const brows=new THREE.Group(),mouth=new THREE.Group();head.add(brows,mouth);
  return ({lidL=0,lidR=lidL,lookX=0,lookY=0,brow=0,tilt=0,smile=0.3,open=0,mouthY})=>{
    [lidL,lidR].forEach((l,i)=>{const {pupil,lid}=eyes[i];
      lid.rotation.x=-0.75+THREE.MathUtils.clamp(l,0,1)*2.3;pupil.position.x=lookX*eyeR*.35;pupil.position.y=lookY*eyeR*.35;});
    clear(brows);
    eyes.forEach(({s})=>{const y=eyeY+eyeR*1.55+brow*.07;
      stroke(brows,[-1,0,1].map(k=>{const x=s*eyeX+k*eyeR*.85;
        return onHead(x,y+(k===0?.035:0)+k*s*tilt*.09,...dim,.07)}),.028,INK);});
    clear(mouth);
    const w=.2+Math.max(0,smile)*.07;
    const top=[-1,-.5,0,.5,1].map(k=>onHead(k*w,mouthY+smile*.11*(k*k-.5),...dim,.02));
    if(open>.55&&smile<0){const z=onHead(0,mouthY-.02,...dim,.03).z;
      const o=mesh(new THREE.CircleGeometry(.12,32).scale(.85,open*1.15,1),0,[0,mouthY-.03,z],mouth,{ink:0,mat:flat(0x5a1830)});
      stroke(o,Array.from({length:17},(_,i)=>{const a=i/16*Math.PI*2;return V(Math.cos(a)*.102,Math.sin(a)*.12*open*1.15,.004)}),.022,INK);return;}
    stroke(mouth,top,.024,INK);
    if(open>.03){const s=new THREE.Shape();s.moveTo(-w*.8,0);s.quadraticCurveTo(0,-open*.42,w*.8,0);s.lineTo(-w*.8,0);
      const p=onHead(0,mouthY-.1,...dim,.035);
      const m=mesh(new THREE.ShapeGeometry(s),0,[0,mouthY-smile*.04,p.z],mouth,{ink:0,mat:flat(0x5a1830)});
      mesh(new THREE.CircleGeometry(w*.3,24).scale(1,.45,1),0,[0,-open*.15,.004],m,{ink:0,mat:flat(0xff7b73)});}
  };
}

export function makeNora(){
  const root=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(body);
  const SKIN=0xf4b95b,HAIR=0x2f2344,TEAL=0x238a8e,CORAL=0xff5d47,GOLD=0xf5b942;
  const coat=[[0,.02],[.66,.04],[.7,.14],[.6,.55],[.46,.98],[.34,1.2],[.12,1.3],[0,1.3]].map(p=>new THREE.Vector2(...p));
  mesh(new THREE.LatheGeometry(coat,48),TEAL,[0,.62,0],body);
  stroke(body,[V(0,.72,.69),V(0,1.2,.59),V(0,1.66,.43)],.016,0xbfeae6);
  const nLegs=[-1,1].map(s=>{const draw=limb(body,HAIR,.105);draw(V(s*.24,.75,0),V(s*.27,.45,.02),V(s*.27,.17,.02));
    const shoe=mesh(ball(.21,1,.62,1.4),0x4a3a68,[s*.29,.13,.12],root);return {draw,shoe,s};});
  mesh(new THREE.TorusGeometry(.33,.12,16,40).rotateX(Math.PI/2),GOLD,[0,1.87,0],body);
  const tail=mesh(new THREE.CapsuleGeometry(.11,.42,6,16).scale(1,1,.6),GOLD,[.2,1.55,.5],body);tail.rotation.set(-.3,0,.16);
  body.add(head);head.position.set(0,2.68,0);
  const dim=[.86,.82,.78];
  mesh(ball(1,...dim),SKIN,null,head);
  [-1,1].forEach(s=>mesh(ball(.15,.8,1,.6),SKIN,[s*.87,-.08,0],head));
  const cap=mesh(new THREE.SphereGeometry(1,48,28,0,Math.PI*2,0,Math.PI*.46).scale(.91,.88,.84),HAIR,[0,.015,-.015],head);
  cap.rotation.x=-.5;
  const fringe=new THREE.CatmullRomCurve3([V(-.74,.3,.42),V(-.38,.56,.66),V(.08,.63,.68),V(.44,.53,.63),V(.76,.25,.38)]);
  mesh(new THREE.TubeGeometry(fringe,32,.14,14),HAIR,null,head);
  [fringe.getPoint(0),fringe.getPoint(1)].forEach(p=>mesh(ball(.14),HAIR,[p.x,p.y,p.z],head));
  mesh(ball(.36,1,.92,1),HAIR,[.1,1.02,-.16],head);
  [-.75,.75].forEach((a,i)=>{const pin=mesh(new THREE.CapsuleGeometry(.028,.7,4,10),GOLD,[.1,1.17,-.02],head,{ink:.02});
    pin.rotation.z=a;mesh(ball(.07),GOLD,[.1+(i?-1:1)*.27,1.45,-.02],head,{ink:.02});});
  [-1,1].forEach(s=>{mesh(new THREE.TorusGeometry(.265,.033,12,48),0x17706d,[s*.31,-.02,.86],head,{ink:.016});
    stroke(head,[V(s*.57,0,.86),V(s*.8,.02,.5),V(s*.89,-.02,.08)],.028,0x17706d);
    mesh(ball(.1,1.3,.7,.3),0xff8a63,[s*.52,-.33,.6],head,{ink:0,mat:new THREE.MeshBasicMaterial({color:0xff8a63,transparent:true,opacity:.75})});});
  stroke(head,[V(-.06,.03,.88),V(0,.07,.9),V(.06,.03,.88)],.025,0x17706d);
  mesh(ball(.075,1,.85,.8),0xe9a247,[0,-.2,.79],head,{ink:0});
  const setFace=face(head,dim,{skin:SKIN,eyeX:.31,eyeY:-.01,eyeR:.17});
  const arms=[-1,1].map(s=>{const draw=limb(body,TEAL,.125),hand=new THREE.Group();body.add(hand);
    mesh(ball(.15,1,1.05,.85),SKIN,null,hand);mesh(ball(.065),SKIN,[-s*.12,.07,.05],hand,{ink:.02});return {draw,hand,s};});
  const tote=new THREE.Group();body.add(tote);
  mesh(new THREE.BoxGeometry(.52,.52,.24,8,8,4),CORAL,null,tote,{ink:0});
  tote.children[0].add(new THREE.LineSegments(new THREE.EdgesGeometry(tote.children[0].geometry,40),new THREE.LineBasicMaterial({color:INK})));
  mesh(new THREE.TorusGeometry(.17,.032,10,32,Math.PI),CORAL,[0,.26,0],tote,{ink:.02});
  root.pose=({t=0,handL=[-.95,1.0,.25],handR=[.95,1.0,.25],lean=0,headTilt=0,headTurn=0,squash=0,walk=null,...f}={})=>{
    const breathe=Math.sin(t*2.4)*.012;
    body.scale.set(1+squash*.12-breathe*.5,1-squash*.14+breathe,1+squash*.12);body.rotation.z=lean;
    head.rotation.set(0,headTurn,headTilt);
    nLegs.forEach(({draw,shoe,s})=>{const ph=(walk??0)+(s>0?0:Math.PI),sw=walk==null?0:Math.sin(ph),lift=walk==null?0:Math.max(0,Math.cos(ph))*.12;
      draw(V(s*.24,.75,0),V(s*.27,.45,.02+sw*.12),V(s*.27+s*sw*.13,.17+lift,.02+sw*.24));shoe.position.set(s*.29+s*sw*.13,.13+lift,.12+sw*.24);shoe.rotation.x=sw*.25;shoe.rotation.z=s*sw*.12;});
    [handL,handR].forEach((h,i)=>{const {draw,hand,s}=arms[i],a=V(s*.36,1.68,0),c=V(...h);
      draw(a,a.clone().lerp(c,.5).add(V(s*.28,-.16,.05)),c);hand.position.copy(c);});
    tote.position.set(handL[0],handL[1]-.44,handL[2]);
    setFace({mouthY:-.43,...f});};
  root.pose();return root;
}

export function makeSlick(){
  const root=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(body);
  const VIOLET=0x7a4cd8,DEEP=0x4d2c9c,CREAM=0xfff1d8,RED=0xe5483b,CORAL=0xff5d47,GOLD=0xf5b942;
  const torsoP=[[0,0],[.25,.05],[.2,.55],[.36,1.1],[.3,1.3],[.1,1.4],[0,1.4]].map(p=>new THREE.Vector2(...p));
  mesh(new THREE.LatheGeometry(torsoP,40),VIOLET,[0,1.35,0],body);
  const sLegs=[-1,1].map(s=>{const draw=limb(body,DEEP,.095);draw(V(s*.14,1.45,0),V(s*.52,.85,.1),V(s*.34,.16,0));
    const shoe=mesh(ball(.19,1.05,.5,1.9),INK,[s*.38,.1,.18],root);return {draw,shoe,s};});
  body.add(head);head.position.set(0,3.4,0);
  const dim=[.6,.7,.58];
  mesh(ball(1,...dim),VIOLET,null,head);
  const curl=new THREE.CatmullRomCurve3([V(0,.62,0),V(.05,1.02,0),V(.36,1.12,0),V(.48,.88,0),V(.3,.82,.02)]);
  mesh(new THREE.TubeGeometry(curl,40,.085,12),VIOLET,null,head);mesh(ball(.085),VIOLET,[.3,.82,.02],head);
  const setFace=face(head,dim,{skin:DEEP,eyeX:.22,eyeY:.1,eyeR:.14});
  const mask=new THREE.Group();head.add(mask);
  mesh(ball(1,.55,.66,.16),CREAM,[0,0,.66],mask);
  const M=(x,y)=>V(x,y,.66+.16*Math.sqrt(Math.max(0,1-(x/.55)**2-(y/.66)**2))+.012);
  [-1,1].forEach(s=>{stroke(mask,[M(s*.33,.1),M(s*.22,.21),M(s*.11,.1)],.028,INK);
    const c=M(s*.33,-.1);mesh(new THREE.CircleGeometry(.09,24).scale(1,.65,1),0,[c.x,c.y,c.z+.02],mask,{ink:0,mat:flat(0xffaf9c)});});
  stroke(mask,[M(-.28,-.2),M(-.15,-.34),M(0,-.38),M(.15,-.34),M(.28,-.2)],.03,INK);
  [-1,1].forEach(s=>stroke(mask,[V(s*.5,.2,.66),V(s*.66,.25,.3),V(s*.56,.3,-.3)],.038,RED));
  stroke(mask,[V(.55,.2,.62),V(.78,-.02,.45),V(.7,-.3,.45),V(.84,-.48,.4)],.032,RED);
  [-1,1].forEach(s=>{const w=mesh(new THREE.ConeGeometry(.17,.34,24).scale(1,1,.55),CORAL,[s*.19,2.66,.34],body);w.rotation.z=s*Math.PI/2;});
  mesh(ball(.085),GOLD,[0,2.66,.39],body);
  const star=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.05:.12;star[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
  mesh(new THREE.ExtrudeGeometry(star,{depth:.04,bevelEnabled:false}),GOLD,[.19,2.34,.34],body,{ink:0,mat:flat(GOLD)});
  const arms=[-1,1].map(s=>{const draw=limb(body,VIOLET,.085),hand=new THREE.Group();body.add(hand);
    mesh(ball(.17,1,1,.8),CREAM,null,hand);[-.09,.02,.13].forEach((x,i)=>mesh(new THREE.CapsuleGeometry(.047,.12,4,10),CREAM,[x*s,.17-i*.012,0],hand,{ink:.022}));
    return {draw,hand,s};});
  root.pose=({t=0,handL=[-1.25,2.3,.2],handR=[1.25,2.3,.2],bendL=.35,bendR=-.35,lean=0,headTilt=0,headTurn=0,maskSlip=0,squash=0,walk=null,...f}={})=>{
    body.scale.set(1+squash*.1,1-squash*.12,1+squash*.1);body.rotation.z=lean;head.rotation.set(0,headTurn,headTilt);
    sLegs.forEach(({draw,shoe,s})=>{const ph=(walk??0)+(s>0?0:Math.PI),sw=walk==null?0:Math.sin(ph),lift=walk==null?0:Math.max(0,Math.cos(ph))*.16;
      draw(V(s*.14,1.45,0),V(s*.45,.82,.1+sw*.12),V(s*.34+s*sw*.12,.16+lift,sw*.28));shoe.position.set(s*.38+s*sw*.12,.1+lift,.18+sw*.28);shoe.rotation.x=sw*.25;shoe.rotation.z=s*sw*.10;});
    [handL,handR].forEach((h,i)=>{const {draw,hand,s}=arms[i],a=V(s*.3,2.48,0),c=V(...h),bend=i?bendR:bendL;
      const wob=Math.sin(t*5+i*2)*.05;draw(a,a.clone().lerp(c,.5).add(V(0,bend+wob,.1)),c);hand.position.copy(c);hand.rotation.z=-s*.5;});
    mask.position.set(maskSlip*.5,-maskSlip*.85,maskSlip*.3);mask.rotation.z=-maskSlip*.7;
    setFace({lidL:.5,lidR:.42,smile:.55,tilt:.5,mouthY:-.3,...f});};
  root.pose();return root;
}
