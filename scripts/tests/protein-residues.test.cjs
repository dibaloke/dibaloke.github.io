const test=require('node:test');
const assert=require('node:assert/strict');
const G=require('../../advent/protein-geometry-core.js');
const expected={ALA:1,ARG:7,ASN:4,ASP:4,CYS:2,GLN:5,GLU:5,GLY:0,HIS:6,ILE:4,LEU:4,LYS:5,MET:4,PHE:7,PRO:3,SER:2,THR:3,TRP:10,TYR:8,VAL:3};
test('all 20 identities have complete, connected side-chain topologies',()=>{
 assert.deepEqual(Object.keys(G.residueTypes).sort(),Object.keys(expected).sort());
 for(const [type,count] of Object.entries(expected)){
  const m=G.build([{...G.presets.alpha,type}]),r=m.residues[0];assert.equal(r.sidechain.length,count,type);assert.equal(new Set(m.atoms.map(a=>a.name)).size,m.atoms.length,type);
  assert.ok(m.atoms.every(a=>a.p.every(Number.isFinite)),type);
  const seen=new Set([0]);for(let pass=0;pass<m.atoms.length;pass++)for(const [a,b] of m.bonds){if(seen.has(a))seen.add(b);if(seen.has(b))seen.add(a);}
  assert.equal(seen.size,m.atoms.length,type);
  for(const [a,b] of m.bonds){const d=G.distance(m.atoms[a].p,m.atoms[b].p);assert.ok(d>1.1&&d<2.1,type+': '+m.atoms[a].name+'–'+m.atoms[b].name+' '+d);}
  const cycles=m.bonds.length-m.atoms.length+1;assert.equal(cycles,type==='TRP'?2:['HIS','PHE','PRO','TYR'].includes(type)?1:0,type+' rings');
 }
 assert.throws(()=>G.build([{...G.presets.alpha,type:'XXX'}]),/Unknown residue/);
});
test('L chirality survives backbone transforms, including Cys, Ile and Thr',()=>{
 for(const type of Object.keys(expected).filter(t=>t!=='GLY'))for(const preset of [G.presets.alpha,G.presets.beta]){
  const m=G.build(Array.from({length:3},()=>({...preset,type})));
  for(const r of m.residues){const v=G.dot(G.cross(G.sub(r.n.p,r.ca.p),G.sub(r.c.p,r.ca.p)),G.sub(r.cb.p,r.ca.p));assert.ok(v>0,type+' alpha chirality');}
  assert.equal(G.residueTypes[type].cip['2'],type==='CYS'?'R':'S');
 }
 assert.equal(G.residueTypes.ILE.cip['6'],'S');assert.equal(G.residueTypes.THR.cip['6'],'R');
});
test('glycine omits Cβ; proline closes to nitrogen and has no backbone donor',()=>{
 const types=['ALA','GLY','PRO','TRP','CYS','MET'],m=G.build(types.map(type=>({...G.presets.alpha,type})));
 assert.equal(m.residues[1].cb,undefined);assert.equal(m.residues[1].sidechain.length,0);assert.equal(m.residues[2].h,undefined);
 const pro=m.residues[2],ends=[pro.n.index,pro.byName.CD.index];assert.ok(m.bonds.some(b=>b.includes(ends[0])&&b.includes(ends[1])));assert.ok(G.distance(pro.n.p,pro.byName.CD.p)<1.6);
 assert.equal(G.build(Array.from({length:18},()=>({...G.presets.alpha,type:'PRO'}))).hydrogenBonds.length,0);
 const lines=G.pdb(m).split('\n').filter(l=>l.startsWith('ATOM'));assert.deepEqual([...new Set(lines.map(l=>l.slice(17,20)))],types);
 assert.equal(m.atoms.filter(a=>a.elem==='S').length,2);
});
test('mixed-side-chain clash distances use finite sulfur-aware cutoffs',()=>{
 const m=G.build(['CYS','TRP','MET','LYS','ASP'].map(type=>({phi:0,psi:0,omega:180,type}))),radii={C:1.70,N:1.55,O:1.52,S:1.80};
 assert.ok(m.clashes.length>0);for(const pair of m.clashes){assert.ok(Number.isFinite(pair.distance));assert.ok(pair.distance<.75*(radii[m.atoms[pair.a].elem]+radii[m.atoms[pair.b].elem]));}
});
