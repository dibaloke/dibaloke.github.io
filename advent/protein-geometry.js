(function () {
  'use strict';
  const G = window.ProteinGeometry, $ = id => document.getElementById(id);
  const palette = {N:'#37639d', O:'#bd514b', C:'#657589', H:'#cbd2df', S:'#b49a43', selection:'#ae7b2b', clash:'#c43c38', hbond:'#71938f'};
  const state = {angles:Array.from({length:18},()=>({...G.presets.alpha})), selected:8, all:true, preset:'alpha', style:'cartoon', atomColors:'residue', hbonds:true, backbone:false, sidechains:false, clashes:true, rotate:false, diffuse:false, noise:8, trail:[], animation:null};
  let dirty=true, model=null, last=0, lastGeometry=0, modelKey='', viewKey='';
  const angleColor = a => a.phi < -25 && a.phi > -110 && a.psi < 5 && a.psi > -100 ? '#42647d' : a.phi < -60 && (a.psi > 50 || a.psi < -145) ? '#4c7774' : '#77838c';
  const residueColors={ALA:'#6b7789',ARG:'#315caa',ASN:'#238698',ASP:'#c14545',CYS:'#a68a16',GLN:'#3879a6',GLU:'#ad4930',GLY:'#8d8c83',HIS:'#78549e',ILE:'#39823f',LEU:'#386b50',LYS:'#4b5ec0',MET:'#8d7629',PHE:'#54458f',PRO:'#94654d',SER:'#b16c2d',THR:'#a55075',TRP:'#794e76',TYR:'#3c6488',VAL:'#44776a'};
  const atomColor=a=>state.atomColors==='residue'?residueColors[a.resName||state.angles[a.resi-1]?.type||'ALA']:palette[a.elem]||palette.C;
  function colorLegend(){
    $('atom-color-control').hidden=state.style!=='atoms';
    const entries=state.style==='atoms'||state.backbone||state.sidechains
      ?state.atomColors==='residue'?[...new Set(state.angles.map(a=>a.type||'ALA'))].map(type=>[type,residueColors[type],G.residueDefinition(type).name]):[['Nitrogen',palette.N],['Oxygen',palette.O],['Carbon',palette.C],['Sulfur',palette.S]]
      :[['Helix','#42647d'],['Strand','#4c7774'],['Other','#77838c']];
    entries.push(['Selection',palette.selection]);
    $('color-legend').replaceChildren(...entries.map(([name,color,title])=>{const span=document.createElement('span'),dot=document.createElement('i');dot.style.setProperty('--c',color);span.append(dot,document.createTextNode(name));if(title)span.title=title;return span;}));
  }
  const degrees = n => (Math.abs(n)<.05?'0':n.toFixed(0).replace('-','−'))+'°';
  function angleControls() {
    const a=state.angles[state.selected];
    ['phi','psi','omega'].forEach(k=>{$(k).value=a[k];$(k).setAttribute('aria-valuetext',degrees(a[k]));$(k).style.setProperty('--range-progress',((a[k]+180)/360*100)+'%');$(k+'-value').textContent=degrees(a[k]);});
  }
  function controls() {
    const a=state.angles[state.selected];
    $('residue-type').value=a.type||'ALA';
    const definition=G.residueDefinition(a.type);$('residue-type-note').textContent=definition.name+(a.type==='GLY'?' · no Cβ':a.type==='PRO'?' · ring-closed; no backbone N–H · φ usually near −65°':' · fixed side-chain conformer');
    $('residue-type').setAttribute('aria-label','Type of residue '+(state.selected+1));
    angleControls();colorLegend();
    $('scope-note').textContent=state.all?'Applied to all residues':'Applied to residue '+(state.selected+1);
    $('selected-residue').value=state.selected+1;$('selected-residue').max=state.angles.length;
    $('apply-all').checked=state.all;$('residues').value=state.angles.length;
    document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.preset===state.preset));
    document.querySelectorAll('#residue-strip button').forEach((b,i)=>b.setAttribute('aria-pressed',i===state.selected));
  }
  function strip() {
    $('residue-strip').replaceChildren(...state.angles.map((_,i)=>{
      const b=document.createElement('button');const definition=G.residueDefinition(state.angles[i].type);b.textContent=(i+1)+' '+definition.letter;b.title='Residue '+(i+1)+': '+definition.name;b.setAttribute('aria-label','Select residue '+(i+1)+' '+definition.name);b.setAttribute('aria-pressed',i===state.selected);
      b.onclick=()=>selectResidue(i);return b;
    }));
  }
  function selectResidue(i) {state.selected=i;state.all=false;state.preset=null;state.animation=null;controls();dirty=true;}
  function change(values, manual=true) {
    if(manual){state.preset=null;state.animation=null;}
    state.angles.forEach((a,i)=>{if(state.all||i===state.selected) ['phi','psi','omega'].filter(k=>Number.isFinite(values[k])).forEach(k=>a[k]=Math.max(-180,Math.min(180,values[k])));});
    controls();dirty=true;
  }
  function remember() {
    const a=state.angles[state.selected],prev=state.trail[state.trail.length-1];
    if(!prev||Math.abs(G.delta(prev.phi,a.phi))+Math.abs(G.delta(prev.psi,a.psi))>.8){state.trail.push({phi:a.phi,psi:a.psi});if(state.trail.length>160)state.trail.shift();}
  }

  const ramaReferences=[
    {name:'Antiparallel β strand',phi:-139,psi:135,badge:[-157,164],note:'Typical strand angles; sheet alignment requires neighboring strands.'},
    {name:'Parallel β strand',phi:-119,psi:113,badge:[-105,84],note:'A representative pair within the overlapping β region.'},
    {name:'PPII / collagen-like',phi:-75,psi:145,badge:[-43,165],note:'PPII-like single-chain angles. Collagen also needs three chains and its characteristic sequence.'},
    {name:'Right-handed α helix',phi:-57,psi:-47,badge:[-90,-82],note:'Repeated angles near this pair produce a right-handed α helix.'},
    {name:'Left-handed α helix',phi:57,psi:47,badge:[92,72],note:'Positive-φ helical region; less common for typical L-amino acids.'},
    {name:'3₁₀ helix',phi:-49,psi:-26,badge:[-15,11],note:'A distinct helical reference close to the α region.'}
  ];
  // D3 plot: periodic schematic density, with one exact point per residue.
  function makePlot() {
    const svg=d3.select('#rama'), x=d3.scaleLinear().domain([-180,180]).range([46,338]), y=d3.scaleLinear().domain([-180,180]).range([316,24]);
    const background=svg.append('rect').attr('x',46).attr('y',24).attr('width',292).attr('height',292).attr('rx',2).attr('fill','#f9fafc');
    const size=72, fields=[{p:-62,q:-43,sp:21,sq:24,color:'#8994df'},{p:-130,q:132,sp:31,sq:28,color:'#72bfb2'},{p:-76,q:146,sp:18,sq:23,color:'#72bfb2'},{p:58,q:42,sp:17,sq:22,color:'#acacd6'}];
    const compactRegions=svg.append('g').attr('class','rama-compact-regions');
    fields.forEach(f=>{
      const values=Array.from({length:size*size},(_,i)=>Math.exp(-.5*((G.delta(f.p,-180+(i%size+.5)*360/size)/f.sp)**2+(G.delta(f.q,180-(Math.floor(i/size)+.5)*360/size)/f.sq)**2)));
      const path=d3.geoPath(d3.geoIdentity().scale(292/size).translate([46,24]));
      compactRegions.append('g').selectAll('path').data(d3.contours().size([size,size]).thresholds([.09,.3,.65])(values)).join('path').attr('d',path).attr('fill',f.color).attr('fill-opacity',(_,i)=>[.12,.16,.24][i]).attr('stroke',f.color).attr('stroke-opacity',.17).attr('stroke-width',.7);
    });
    const detailedRegions=svg.append('g').attr('class','rama-detailed-regions').attr('display','none').attr('pointer-events','none');
    const mixture=Array.from({length:size*size},(_,i)=>Math.max(...fields.map(f=>Math.exp(-.5*((G.delta(f.p,-180+(i%size+.5)*360/size)/f.sp)**2+(G.delta(f.q,180-(Math.floor(i/size)+.5)*360/size)/f.sq)**2)))));
    detailedRegions.selectAll('path').data(d3.contours().size([size,size]).thresholds([.015,.32])(mixture)).join('path').attr('d',d3.geoPath(d3.geoIdentity().scale(292/size).translate([46,24]))).attr('fill',(_,i)=>i?'#397f9e':'#b9d6e2').attr('stroke',(_,i)=>i?'#28627d':'#6898ae').attr('stroke-width',.8);
    const ticks=[-180,-90,0,90,180];
    const tickFormat=d=>String(d).replace('-','−')+'°';
    const horizontal=svg.append('g').attr('class','rama-axis').attr('transform','translate(0,316)');horizontal.call(d3.axisBottom(x).tickValues(ticks).tickSize(-292).tickFormat(tickFormat)).selectAll('.tick text').attr('dy','1.1em');
    const vertical=svg.append('g').attr('class','rama-axis').attr('transform','translate(46,0)').call(d3.axisLeft(y).tickValues(ticks).tickSize(-292).tickFormat(tickFormat));
    vertical.select('.tick:first-of-type text').attr('dy','-.4em');
    const phiLabel=svg.append('text').attr('class','rama-axis-label').attr('x',192).attr('y',355).attr('text-anchor','middle').attr('fill','#5564d8');
    phiLabel.append('tspan').attr('class','rama-math').text('φ');phiLabel.append('tspan').attr('dx',6).text('Phi');
    const psiLabel=svg.append('text').attr('class','rama-axis-label').attr('transform','translate(13,170) rotate(-90)').attr('text-anchor','middle').attr('fill','#278b81');
    psiLabel.append('tspan').attr('class','rama-math').text('ψ');psiLabel.append('tspan').attr('dx',6).text('Psi');
    [['β',' / PPII',-133,78],['α',' helix',-65,-7],['α',' left',60,87]].forEach(([symbol,text,p,q])=>{const label=svg.append('text').attr('class','rama-region-label').attr('x',x(p)).attr('y',y(q)).attr('text-anchor','middle');label.append('tspan').attr('class','rama-math').text(symbol);label.append('tspan').text(text);});
    const referenceMarkers=svg.append('g').attr('class','rama-reference-markers').attr('display','none').attr('pointer-events','none').attr('aria-hidden','true');
    ramaReferences.forEach((r,i)=>{referenceMarkers.append('line').attr('x1',x(r.phi)).attr('y1',y(r.psi)).attr('x2',x(r.badge[0])).attr('y2',y(r.badge[1])).attr('stroke','#24465c').attr('stroke-width',.8);referenceMarkers.append('circle').attr('cx',x(r.phi)).attr('cy',y(r.psi)).attr('r',2.4).attr('fill','#183f57').attr('stroke','white').attr('stroke-width',.8);referenceMarkers.append('circle').attr('cx',x(r.badge[0])).attr('cy',y(r.badge[1])).attr('r',8).attr('fill','#244e67').attr('stroke','white').attr('stroke-width',1);referenceMarkers.append('text').attr('x',x(r.badge[0])).attr('y',y(r.badge[1])+3).attr('text-anchor','middle').attr('fill','white').attr('font-size',9).attr('font-family','Geometry Sans, sans-serif').text(i+1);});
    const trail=svg.append('path').attr('fill','none').attr('stroke','#b43f90').attr('stroke-opacity',.24).attr('stroke-width',1.5), dots=svg.append('g');
    const guides=svg.append('g').attr('stroke','#b43f90').attr('stroke-opacity',.25).attr('stroke-dasharray','3 4');guides.append('line');guides.append('line');
    const cursor=svg.append('g').attr('class','rama-point').attr('tabindex',0).attr('role','slider').attr('aria-label','Phi and psi angle point. Use arrow keys to adjust the angles.');
    cursor.append('circle').attr('r',12).attr('fill','#b43f90').attr('fill-opacity',.1);
    cursor.append('circle').attr('r',5.5).attr('fill','#b43f90').attr('stroke','white').attr('stroke-width',2);
    const value=svg.append('text').attr('class','rama-values').attr('x',338).attr('y',369).attr('text-anchor','end');
    value.append('tspan').attr('class','rama-math').text('φ');const phiValue=value.append('tspan').attr('dx',4);
    value.append('tspan').attr('class','rama-math').attr('dx',12).text('ψ');const psiValue=value.append('tspan').attr('dx',4);
    const update=(px,py)=>change({phi:x.invert(Math.max(46,Math.min(338,px))),psi:y.invert(Math.max(24,Math.min(316,py)))});
    svg.call(d3.drag().container(()=>svg.node()).on('start drag',event=>update(event.x,event.y)));
    cursor.on('keydown',event=>{
      const a=state.angles[state.selected],step=event.shiftKey?15:3,changes={};
      if(event.key==='ArrowLeft')changes.phi=G.wrap(a.phi-step);if(event.key==='ArrowRight')changes.phi=G.wrap(a.phi+step);
      if(event.key==='ArrowUp')changes.psi=G.wrap(a.psi+step);if(event.key==='ArrowDown')changes.psi=G.wrap(a.psi-step);
      if(Object.keys(changes).length){event.preventDefault();change(changes);}
    });
    return {setDetailed(on){
      compactRegions.attr('display',on?'none':null);detailedRegions.attr('display',on?null:'none');referenceMarkers.attr('display',on?null:'none');background.attr('fill',on?'#fff8e6':'#f9fafc');svg.selectAll('.rama-region-label').attr('display',on?'none':null);
      const values=on?[-180,-120,-60,0,60,120,180]:ticks;
      horizontal.call(d3.axisBottom(x).tickValues(values).tickSize(-292).tickFormat(tickFormat)).selectAll('.tick text').attr('dy','1.1em');vertical.call(d3.axisLeft(y).tickValues(values).tickSize(-292).tickFormat(tickFormat));vertical.select('.tick:first-of-type text').attr('dy','-.4em');
    },update(){
      const a=state.angles[state.selected];
      const type=a.type||'ALA',residueNote='Residue '+(state.selected+1)+' · '+G.residueDefinition(type).name+'. '+(type==='GLY'?'Glycine has a broader conformational range.':type==='PRO'?'Proline’s ring restricts its preferred conformations.':'These guides illustrate common L-residue backbone regions.')+' The shading does not adapt to residue identity.';if($('rama-residue-note').textContent!==residueNote)$('rama-residue-note').textContent=residueNote;
      dots.selectAll('circle').data(state.angles).join('circle').attr('cx',d=>x(d.phi)).attr('cy',d=>y(d.psi)).attr('r',3).attr('fill',(_,i)=>i===state.selected?'#b43f90':'#a6aec4').attr('opacity',.6);
      cursor.attr('transform',`translate(${x(a.phi)},${y(a.psi)})`).attr('aria-valuetext',`Phi ${degrees(a.phi)}, psi ${degrees(a.psi)}`);
      guides.selectAll('line').data([[46,y(a.psi),x(a.phi),y(a.psi)],[x(a.phi),316,x(a.phi),y(a.psi)]]).attr('x1',d=>d[0]).attr('y1',d=>d[1]).attr('x2',d=>d[2]).attr('y2',d=>d[3]);
      const points=[];state.trail.forEach((p,i)=>{const prev=state.trail[i-1];points.push((!prev||Math.abs(prev.phi-p.phi)>180||Math.abs(prev.psi-p.psi)>180?'M':'L')+x(p.phi)+','+y(p.psi));});trail.attr('d',points.join(' '));
      phiValue.text(degrees(a.phi));psiValue.text(degrees(a.psi));
    }};
  }

  // A shared orthographic camera keeps the CPU projection and Three.js view in sync.
  class Camera {
    constructor(el,radius=3.4){this.el=el;this.center=[0,0,0];this.radius=radius;this.zoom=1;this.yaw=-.55;this.pitch=.43;this.resize();}
    resize(){this.w=this.el.clientWidth;this.h=this.el.clientHeight;this.scale=Math.min(this.w,this.h)*.4/this.radius*this.zoom;}
    project(p){const d=G.sub(p,this.center),cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),cp=Math.cos(this.pitch),sp=Math.sin(this.pitch),x=d[0]*cy+d[2]*sy,z=d[2]*cy-d[0]*sy;return {x:this.w/2+x*this.scale,y:this.h/2-(d[1]*cp-z*sp)*this.scale,z:d[1]*sp+z*cp};}
  }
  function canvasSurface(el,camera){
    const canvas=document.createElement('canvas');canvas.setAttribute('role','img');canvas.setAttribute('aria-label',el.getAttribute('aria-label'));el.replaceChildren(canvas);
    const ctx=canvas.getContext('2d');
    return {canvas,ctx,clear(){camera.resize();const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(camera.w*dpr),h=Math.round(camera.h*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,camera.w,camera.h);}};
  }
  function orbitInput(canvas,camera,onPick){
    let drag=null;
    canvas.style.cursor='grab';
    canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,distance:0};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';});
    canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.distance+=Math.abs(dx)+Math.abs(dy);camera.yaw+=dx*.009;camera.pitch+=dy*.009;drag.x=e.clientX;drag.y=e.clientY;dirty=true;});
    canvas.addEventListener('pointerup',e=>{if(drag&&drag.distance<5&&onPick)onPick(e);drag=null;canvas.style.cursor='grab';});
    canvas.addEventListener('pointercancel',()=>{drag=null;canvas.style.cursor='grab';});
    canvas.addEventListener('wheel',e=>{e.preventDefault();camera.zoom=Math.max(.3,Math.min(7,camera.zoom*Math.exp(-Math.max(-100,Math.min(100,e.deltaY))*.002)));dirty=true;},{passive:false});
  }
  function makeProteinCanvas(el){
    const camera=new Camera(el),surface=canvasSurface(el,camera),ctx=surface.ctx;
    camera.yaw=.35;camera.pitch=-.25;
    orbitInput(surface.canvas,camera,event=>{
      if(!model)return;const rect=surface.canvas.getBoundingClientRect(),p=[event.clientX-rect.left,event.clientY-rect.top];let nearest=null,distance=16;
      model.residues.forEach((r,i)=>{const q=camera.project(r.ca.p),d=Math.hypot(q.x-p[0],q.y-p[1]);if(d<distance){distance=d;nearest=i;}});if(nearest!==null)selectResidue(nearest);
    });
    el.dataset.renderer='canvas';$('renderer-status').textContent='Canvas fallback';$('retry-viewer').hidden=false;$('renderer-status').title=el.dataset.rendererReason||'The WebGL viewer could not initialize.';$('view-note').textContent='Drag to rotate · scroll to zoom';
    let fitted=false;
    function fit(){if(!model)return;camera.center=model.center;camera.radius=Math.max(5,...model.atoms.map(a=>G.distance(a.p,model.center)));camera.zoom=1;fitted=true;}
    return {fit,update(refit){if(refit||!fitted)fit();},draw(dt){
      if(!model)return;if(!fitted)fit();if(state.rotate)camera.yaw+=dt*.3;surface.clear();
      const commands=[],points=model.atoms.map(a=>camera.project(a.p));
      const segment=(a,b,color,width,dashed=false)=>commands.push({type:'line',a:camera.project(a),b:camera.project(b),color,width,dashed,z:(camera.project(a).z+camera.project(b).z)/2});
      if(state.style==='cartoon'){
        // Sweep a thin elliptical ribbon through a smooth Cα path. Parallel
        // transport avoids arbitrary frame flips near straight conformations.
        const ca=model.residues.map(r=>r.ca.p),samples=[];
        for(let i=0;i<ca.length-1;i++)for(let j=0;j<16;j++){
          const p0=ca[Math.max(0,i-1)],p1=ca[i],p2=ca[i+1],p3=ca[Math.min(ca.length-1,i+2)],t=j/16,t2=t*t,t3=t2*t;
          samples.push({p:p1.map((_,k)=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)),residue:i});
        }
        samples.push({p:ca[ca.length-1],residue:ca.length-1});let lateral=null,previous=null;
        samples.forEach((sample,i)=>{
          const tangent=G.unit(G.sub(samples[Math.min(samples.length-1,i+1)].p,samples[Math.max(0,i-1)].p));
          if(!lateral)lateral=G.unit(G.cross(tangent,Math.abs(tangent[2])<.9?[0,0,1]:[0,1,0]));
          lateral=G.unit(G.sub(lateral,G.mul(tangent,G.dot(lateral,tangent))));const normal=G.unit(G.cross(tangent,lateral));
          const taper=Math.min(1,.35+i/9,.35+(samples.length-1-i)/9),ring=Array.from({length:12},(_,j)=>{const a=j/12*Math.PI*2;return G.add(sample.p,G.add(G.mul(lateral,.70*taper*Math.cos(a)),G.mul(normal,.14*taper*Math.sin(a))));});
          if(previous)ring.forEach((p,j)=>{const k=(j+1)%ring.length,quad=[previous[j],previous[k],ring[k],p],q=quad.map(v=>camera.project(v)),n=G.unit(G.cross(G.sub(quad[1],quad[0]),G.sub(quad[3],quad[0])));commands.push({type:'face',q,normal:n,color:angleColor(state.angles[sample.residue]),z:q.reduce((sum,v)=>sum+v.z,0)/4});});
          previous=ring;
        });
      }
      const visible=a=>a.elem!=='H'&&((state.style==='atoms'||state.backbone)&&!a.sidechain||state.sidechains&&(a.sidechain||(a.name==='CA'&&model.residues[a.residue].sidechain.length>0)||(a.name==='N'&&a.resName==='PRO')));
      model.bonds.forEach(([i,j])=>{const a=model.atoms[i],b=model.atoms[j];if(visible(a)&&visible(b)){const mid=G.mul(G.add(a.p,b.p),.5);segment(a.p,mid,atomColor(a),Math.max(2,Math.min(5,camera.scale*.19)));segment(mid,b.p,atomColor(b),Math.max(2,Math.min(5,camera.scale*.19)));}});
      model.atoms.forEach((a,i)=>{if(visible(a))commands.push({type:'atom',p:points[i],r:Math.max(3,Math.min(11,camera.scale*.39)),color:atomColor(a),z:points[i].z});});
      if(state.hbonds)model.hydrogenBonds.forEach(h=>segment(model.atoms[h.from].p,model.atoms[h.to].p,palette.hbond,1,true));
      if(state.clashes)model.clashing.forEach(i=>commands.push({type:'atom',p:points[i],r:Math.max(4,Math.min(8,camera.scale*.45)),color:palette.clash,z:points[i].z}));
      commands.sort((a,b)=>a.z-b.z);ctx.lineCap='round';
      const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),tint=(hex,k,white=0)=>'rgb('+rgb(hex).map(v=>Math.round(Math.min(255,v*k+white))).join(',')+')';
      const light=G.unit([-.4,.65,1]),origin=camera.project(camera.center);
      commands.forEach(c=>{
        ctx.setLineDash([]);
        if(c.type==='face'){
          const n=camera.project(G.add(camera.center,c.normal)),v=G.unit([n.x-origin.x,origin.y-n.y,(n.z-origin.z)*camera.scale]),f=v[2]<0?G.mul(v,-1):v,brightness=.47+.53*Math.max(0,G.dot(f,light)),fill=tint(c.color,brightness,8);
          ctx.beginPath();c.q.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.strokeStyle=fill;ctx.lineWidth=.5;ctx.fill();ctx.stroke();
        }else if(c.type==='line'){
          if(c.dashed){ctx.strokeStyle=c.color;ctx.setLineDash([3,5]);ctx.globalAlpha=.65;}
          else{const dx=c.b.x-c.a.x,dy=c.b.y-c.a.y,l=Math.hypot(dx,dy)||1,mx=(c.a.x+c.b.x)/2,my=(c.a.y+c.b.y)/2,nx=-dy/l*c.width/2,ny=dx/l*c.width/2,gradient=ctx.createLinearGradient(mx-nx,my-ny,mx+nx,my+ny);gradient.addColorStop(0,tint(c.color,.58));gradient.addColorStop(.35,tint(c.color,.85,45));gradient.addColorStop(1,tint(c.color,.55));ctx.strokeStyle=gradient;}
          ctx.lineWidth=c.width;ctx.beginPath();ctx.moveTo(c.a.x,c.a.y);ctx.lineTo(c.b.x,c.b.y);ctx.stroke();ctx.globalAlpha=1;
        }else{
          const g=ctx.createRadialGradient(c.p.x-c.r*.35,c.p.y-c.r*.4,c.r*.04,c.p.x,c.p.y,c.r);g.addColorStop(0,tint(c.color,.65,105));g.addColorStop(.35,tint(c.color,.95,20));g.addColorStop(1,tint(c.color,.43));ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.p.x,c.p.y,c.r,0,Math.PI*2);ctx.fill();
        }
      });ctx.setLineDash([]);
      const selected=points[model.residues[state.selected].ca.index],r=Math.max(7,camera.scale*.5);ctx.strokeStyle=palette.selection;ctx.lineWidth=1.4;
      ctx.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/2;ctx.moveTo(selected.x+Math.cos(a)*(r+2),selected.y+Math.sin(a)*(r+2));ctx.lineTo(selected.x+Math.cos(a)*(r+6),selected.y+Math.sin(a)*(r+6));}ctx.stroke();
      ctx.fillStyle='#536477';ctx.font='10px system-ui';ctx.fillText('RESIDUE '+String(state.selected+1).padStart(2,'0')+' / '+(state.angles[state.selected].type||'ALA'),20,24);
      ctx.strokeStyle='#b5bdd0';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(20,camera.h-23);ctx.lineTo(20+5*camera.scale,camera.h-23);ctx.stroke();ctx.fillStyle='#929bb1';ctx.font='9px system-ui';ctx.fillText('5 Å',20,camera.h-31);
    }};
  }
  function makeProtein(){
    const el=$('protein');let viewer;
    try{
      el.replaceChildren();viewer=$3Dmol.createViewerGrid(el,{rows:1,cols:1},{backgroundColor:'#ffffff',antialias:true})[0][0];
      el.dataset.renderer='webgl';delete el.dataset.rendererReason;$('renderer-status').textContent='3Dmol.js · WebGL';$('renderer-status').title='Protein rendered by 3Dmol.js';$('retry-viewer').hidden=true;
    }catch(error){el.dataset.rendererReason=String(error);console.info('Protein view uses canvas coordinates:',String(error));return makeProteinCanvas(el);}
    let fallback=null,viewWidth=0,viewHeight=0;
    el.querySelector('canvas').addEventListener('webglcontextlost',event=>{event.preventDefault();el.dataset.rendererReason='WebGL context was lost.';fallback=makeProteinCanvas(el);dirty=true;});
    return {fit(){if(fallback)return fallback.fit();viewer.zoomTo();viewer.render();},update(refit){
      if(fallback)return fallback.update(refit);
      try{
        viewer.removeAllModels();viewer.removeAllShapes();viewer.addModel(G.pdb(model),'pdb',{keepH:true});
        viewer.setStyle({},{});
        const color=a=>angleColor(state.angles[a.resi-1]);
        if(state.style==='cartoon')viewer.setStyle({},{cartoon:{colorfunc:color}});
        if(state.style==='atoms'||state.backbone)viewer.addStyle({atom:['N','CA','C','O']},{stick:{radius:.12,colorfunc:atomColor},sphere:{scale:.30,colorfunc:atomColor}});
        if(state.sidechains)viewer.addStyle({serial:model.atoms.filter(a=>a.sidechain||(a.name==='CA'&&model.residues[a.residue].sidechain.length>0)||(a.name==='N'&&a.resName==='PRO')).map(a=>a.index+1)},{stick:{radius:.12,colorfunc:atomColor},sphere:{scale:.30,colorfunc:atomColor}});
        viewer.addStyle({resi:state.selected+1,atom:'CA'},{sphere:{color:palette.selection,radius:.32}});
        if(state.hbonds)model.hydrogenBonds.forEach(h=>{const a=model.atoms[h.from].p,b=model.atoms[h.to].p;viewer.addLine({start:{x:a[0],y:a[1],z:a[2]},end:{x:b[0],y:b[1],z:b[2]},color:palette.hbond,dashed:true,linewidth:2});});
        if(state.clashes)model.clashing.forEach(i=>viewer.addStyle({serial:i+1},{sphere:{color:palette.clash,radius:.48,opacity:.8}}));
        viewer.setClickable({},true,a=>selectResidue(a.resi-1));if(refit)viewer.zoomTo();viewer.render();
      }catch(error){console.warn('Switching protein view to canvas:',error);el.dataset.rendererReason=String(error);fallback=makeProteinCanvas(el);fallback.update(true);}
    },draw(dt){if(fallback)return fallback.draw(dt);const w=el.clientWidth,h=el.clientHeight;if(w!==viewWidth||h!==viewHeight){viewWidth=w;viewHeight=h;viewer.resize();}if(state.rotate){viewer.rotate(dt*17,'y');viewer.render();}}};
  }

  function makeTorus(){
    const el=$('torus'),camera=new Camera(el,3.4);camera.pitch=.62;camera.yaw=-.5;
    let renderer=null,scene,threeCamera,group,marker,phiLine,psiLine,trailLine;
    const curves=[];
    for(let u=-180;u<180;u+=30)curves.push(Array.from({length:65},(_,i)=>G.torus(u,-180+i*360/64)));
    for(let v=-180;v<180;v+=30)curves.push(Array.from({length:97},(_,i)=>G.torus(-180+i*360/96,v)));
    try{
      renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));el.replaceChildren(renderer.domElement);
      scene=new THREE.Scene();threeCamera=new THREE.OrthographicCamera(-4,4,4,-4,.1,100);threeCamera.position.z=15;
      group=new THREE.Group();scene.add(group);
      const positions=[],indices=[];
      for(let i=0;i<=64;i++)for(let j=0;j<=32;j++)positions.push(...G.torus(-180+i*360/64,-180+j*360/32));
      for(let i=0;i<64;i++)for(let j=0;j<32;j++){const a=i*33+j,b=(i+1)*33+j;indices.push(a,b,a+1,b,b+1,a+1);}
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
      group.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0x8b9ace,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false})));
      function line(points,color,opacity=1){const geometry=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const obj=new THREE.Line(geometry,new THREE.LineBasicMaterial({color,transparent:true,opacity}));group.add(obj);return obj;}
      curves.forEach(c=>line(c,0xb4bfdc,.45));
      phiLine=line([],0x5564d8);psiLine=line([],0x278b81);trailLine=line([],0xb43f90,.55);
      marker=new THREE.Mesh(new THREE.SphereGeometry(.115,20,12),new THREE.MeshBasicMaterial({color:0xb43f90,depthTest:false}));marker.renderOrder=10;group.add(marker);el.dataset.renderer='webgl';
    }catch(error){console.info('Torus view uses canvas coordinates:',String(error));renderer=null;}
    let surface=renderer?null:canvasSurface(el,camera);if(surface)el.dataset.renderer='canvas';
    function canvasFallback(){renderer=null;surface=canvasSurface(el,camera);el.dataset.renderer='canvas';attach(surface.canvas);dirty=true;}
    const point=()=>G.torus(state.angles[state.selected].phi,state.angles[state.selected].psi);
    function nearest(x,y){
      const current=state.angles[state.selected];let best={score:Infinity,phi:current.phi,psi:current.psi};
      for(let p=-180;p<180;p+=5)for(let q=-180;q<180;q+=5){const a=camera.project(G.torus(p,q)),score=(a.x-x)**2+(a.y-y)**2+.009*(G.delta(current.phi,p)**2+G.delta(current.psi,q)**2);if(score<best.score)best={score,phi:p,psi:q};}
      return best;
    }
    function attach(canvas){
      canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Angular torus. Drag the marker to adjust phi and psi; drag the background to rotate.');canvas.style.cursor='grab';let drag=null;
      canvas.addEventListener('pointerdown',event=>{camera.resize();const rect=canvas.getBoundingClientRect(),p=camera.project(point()),x=event.clientX-rect.left,y=event.clientY-rect.top;drag={x:event.clientX,y:event.clientY,angle:Math.hypot(x-p.x,y-p.y)<24};canvas.setPointerCapture(event.pointerId);canvas.style.cursor='grabbing';});
      canvas.addEventListener('pointermove',event=>{if(!drag)return;if(drag.angle){const rect=canvas.getBoundingClientRect(),next=nearest(event.clientX-rect.left,event.clientY-rect.top);change({phi:next.phi,psi:next.psi});}else{camera.yaw+=(event.clientX-drag.x)*.009;camera.pitch+=(event.clientY-drag.y)*.009;dirty=true;}drag.x=event.clientX;drag.y=event.clientY;});
      ['pointerup','pointercancel'].forEach(type=>canvas.addEventListener(type,()=>{drag=null;canvas.style.cursor='grab';}));
      canvas.addEventListener('wheel',event=>{event.preventDefault();camera.zoom=Math.max(.6,Math.min(2,camera.zoom*Math.exp(-Math.max(-100,Math.min(100,event.deltaY))*.002)));dirty=true;},{passive:false});
    }
    attach(renderer?renderer.domElement:surface.canvas);
    if(renderer)renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();canvasFallback();});
    function threeLine(obj,points){const old=obj.geometry;obj.geometry=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));old.dispose();}
    return {fit(){camera.zoom=1;camera.pitch=.62;camera.yaw=-.5;dirty=true;},draw(dt){
      camera.resize();if(state.rotate)camera.yaw+=dt*.18;
      const a=state.angles[state.selected],phiCurve=Array.from({length:97},(_,i)=>G.torus(-180+i*360/96,a.psi)),psiCurve=Array.from({length:65},(_,i)=>G.torus(a.phi,-180+i*360/64)),trace=state.trail.map(a=>G.torus(a.phi,a.psi));
      if(renderer){
        renderer.setSize(camera.w,camera.h,false);threeCamera.left=-camera.w/(2*camera.scale);threeCamera.right=-threeCamera.left;threeCamera.top=camera.h/(2*camera.scale);threeCamera.bottom=-threeCamera.top;threeCamera.updateProjectionMatrix();
        group.rotation.set(camera.pitch,camera.yaw,0,'XYZ');marker.position.set(...point());threeLine(phiLine,phiCurve);threeLine(psiLine,psiCurve);threeLine(trailLine,trace);renderer.render(scene,threeCamera);return;
      }
      surface.clear();const ctx=surface.ctx,segments=[];
      function addLine(line,color,width,opacity){for(let i=1;i<line.length;i++){const p=camera.project(line[i-1]),q=camera.project(line[i]);segments.push({p,q,z:(p.z+q.z)/2,color,width,opacity});}}
      curves.forEach(c=>addLine(c,'#acb8d5',.8,.45));addLine(phiCurve,'#5564d8',2,.85);addLine(psiCurve,'#278b81',2,.85);addLine(trace,'#b43f90',2,.5);
      segments.sort((a,b)=>a.z-b.z);segments.forEach(s=>{ctx.globalAlpha=s.opacity*(s.z<0?.45:1);ctx.strokeStyle=s.color;ctx.lineWidth=s.width;ctx.beginPath();ctx.moveTo(s.p.x,s.p.y);ctx.lineTo(s.q.x,s.q.y);ctx.stroke();});ctx.globalAlpha=1;
      const p=camera.project(point());ctx.beginPath();ctx.arc(p.x,p.y,11,0,Math.PI*2);ctx.fillStyle='#b43f9018';ctx.fill();ctx.beginPath();ctx.arc(p.x,p.y,5.5,0,Math.PI*2);ctx.fillStyle='#b43f90';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();
    }};
  }

  let plot,protein,torus;
  try{plot=makePlot();}catch(error){$('rama').outerHTML='<p class="panel-note">The angular plot could not load. The angle sliders still control the protein and torus.</p>';console.error(error);plot={update(){}};}
  ramaReferences.forEach((r,i)=>{const button=document.createElement('button');button.type='button';button.className='rama-reference-card';button.setAttribute('aria-label','Apply '+r.name+' reference angles');const number=document.createElement('b');number.textContent=i+1;const body=document.createElement('span'),name=document.createElement('strong'),angles=document.createElement('small');name.textContent=r.name;angles.textContent='φ '+degrees(r.phi)+' · ψ '+degrees(r.psi);body.append(name,angles);button.append(number,body);button.title=r.note;button.onclick=()=>{state.diffuse=false;$('diffuse').checked=false;change({phi:r.phi,psi:r.psi});};$('rama-reference-cards').append(button);});
  $('rama-detail').onclick=()=>{const on=$('rama-detail').getAttribute('aria-pressed')!=='true';$('rama-detail').setAttribute('aria-pressed',on);$('rama-detail').setAttribute('aria-expanded',on);$('rama-reference').hidden=!on;document.querySelector('.panels').classList.toggle('rama-expanded',on);plot.setDetailed?.(on);dirty=true;};
  protein=makeProtein();torus=makeTorus();
  ['phi','psi','omega'].forEach(k=>$(k).addEventListener('input',()=>change({[k]:Number($(k).value)})));
  document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{
    const target=G.presets[b.dataset.preset];state.preset=b.dataset.preset;state.diffuse=false;$('diffuse').checked=false;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){change({phi:target.phi,psi:target.psi,omega:target.omega},false);return;}
    state.animation={start:performance.now(),from:state.angles.map(a=>({...a})),target};dirty=true;controls();
  });
  document.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{state.style=b.dataset.style;if(state.style==='atoms'){state.sidechains=true;$('sidechains').checked=true;}colorLegend();document.querySelectorAll('[data-style]').forEach(x=>x.setAttribute('aria-pressed',x===b));dirty=true;});
  ['hbonds','backbone','sidechains','clashes','rotate','diffuse'].forEach(k=>$(k).onchange=()=>{state[k]=$(k).checked;if(['backbone','sidechains'].includes(k))colorLegend();if(k==='diffuse'){state.preset=null;state.animation=null;controls();}dirty=true;});
  $('atom-colors').onchange=()=>{state.atomColors=$('atom-colors').value;colorLegend();dirty=true;};
  $('noise').oninput=()=>{state.noise=Number($('noise').value);$('noise-number').textContent=state.noise;$('noise').style.setProperty('--range-progress',((state.noise-2)/28*100)+'%');};
  $('info-open').onclick=()=>$('info-dialog').showModal();
  $('info-close').onclick=()=>$('info-dialog').close();
  $('info-dialog').addEventListener('click',event=>{if(event.target!==$('info-dialog'))return;const r=$('info-dialog').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)$('info-dialog').close();});
  $('residue-type').replaceChildren();
  Object.entries(G.residueTypes).forEach(([code,definition])=>{const option=document.createElement('option');option.value=code;option.textContent=code+' · '+definition.name;$('residue-type').append(option);});
  $('residue-type').disabled=false;
  $('residue-type').onchange=()=>{state.angles[state.selected].type=$('residue-type').value;state.animation=null;strip();controls();dirty=true;};
  $('residues').onchange=()=>{
    const n=Math.max(4,Math.min(40,Math.round(Number($('residues').value)||18))),base=state.angles[state.selected];
    while(state.angles.length<n)state.angles.push({...base});state.angles.length=n;state.selected=Math.min(state.selected,n-1);state.animation=null;strip();controls();dirty=true;
  };
  $('selected-residue').onchange=()=>selectResidue(Math.max(0,Math.min(state.angles.length-1,Math.round(Number($('selected-residue').value)||1)-1)));
  $('apply-all').onchange=()=>{state.all=$('apply-all').checked;state.animation=null;if(state.all){const a=state.angles[state.selected];state.angles=state.angles.map(previous=>({...previous,phi:a.phi,psi:a.psi,omega:a.omega}));}controls();dirty=true;};
  window.initializeProteinConcepts({
    getAngles:()=>{const {phi,psi,omega}=state.angles[state.selected];return {phi,psi,omega};},
    getOptions:()=>({noise:state.noise}),
    applyAngles:values=>change(values),
    applyOption:(name,value)=>{const input=$(name);if(name==='noise'){input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));}else{input.checked=value;input.dispatchEvent(new Event('change',{bubbles:true}));}}
  });
  $('retry-viewer').onclick=()=>{protein=makeProtein();modelKey='';viewKey='';dirty=true;};
  $('fit').onclick=()=>{protein.fit();dirty=true;};
  $('reset').onclick=()=>{
    state.angles=Array.from({length:18},()=>({...G.presets.alpha}));state.selected=8;state.all=true;state.preset='alpha';state.animation=null;state.trail=[];state.diffuse=false;state.rotate=false;$('diffuse').checked=false;$('rotate').checked=false;strip();controls();dirty=true;torus.fit();
  };
  function gaussian(){const u=Math.max(Number.MIN_VALUE,Math.random());return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*Math.random());}
  const resize=()=>{dirty=true;};if('ResizeObserver'in window){const observer=new ResizeObserver(resize);observer.observe($('protein'));observer.observe($('torus'));}else addEventListener('resize',resize);
  strip();controls();
  function frame(t){
    requestAnimationFrame(frame);const dt=Math.min(.05,(t-(last||t))/1000);last=t;if(document.hidden||$('concept-dialog').open)return;
    if(state.animation){const an=state.animation,u=Math.min(1,(t-an.start)/900),s=u*u*(3-2*u);state.angles.forEach((a,i)=>{if(state.all||i===state.selected)['phi','psi','omega'].forEach(k=>a[k]=u===1?an.target[k]:G.wrap(an.from[i][k]+G.delta(an.from[i][k],an.target[k])*s));});if(u===1)state.animation=null;dirty=true;angleControls();}
    if(state.diffuse){state.angles.forEach((a,i)=>{if(!state.all&&i!==state.selected)return;a.phi=G.wrap(a.phi+gaussian()*state.noise*Math.sqrt(dt));a.psi=G.wrap(a.psi+gaussian()*state.noise*Math.sqrt(dt));});dirty=true;angleControls();}
    if(t-lastGeometry<33)return;
    if(dirty){
      const nextModelKey=JSON.stringify(state.angles),changed=nextModelKey!==modelKey;
      const nextViewKey=JSON.stringify([nextModelKey,state.selected,state.style,state.atomColors,state.hbonds,state.backbone,state.sidechains,state.clashes]);
      if(changed){model=G.build(state.angles);modelKey=nextModelKey;}
      remember();plot.update();if(nextViewKey!==viewKey){protein.update(changed);viewKey=nextViewKey;}
      $('residue-stat').textContent=state.angles.length;$('hbond-stat').textContent=model.hydrogenBonds.length;$('clash-stat').textContent=model.clashes.length;$('clash-metric').classList.toggle('has-clashes',model.clashes.length>0);
    }
    if(dirty||state.rotate){const step=Math.min(.05,(t-lastGeometry)/1000);protein.draw(step);torus.draw(step);lastGeometry=t;dirty=false;}
  }
  requestAnimationFrame(frame);
})();
