const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../../advent/protein-geometry-core.js');
const close = (actual, expected, tolerance=1e-8) => assert.ok(Math.abs(actual-expected)<tolerance, `${actual} should equal ${expected}`);

test('NeRF preserves the requested torsions and covalent lengths', () => {
  const angles=Array.from({length:30},(_,i)=>({phi:G.wrap(i*47-165),psi:G.wrap(i*71-80),omega:i%3?180:0}));
  const m=G.build(angles), r=m.residues;
  r.forEach((a,i)=>{
    close(G.distance(a.n.p,a.ca.p),1.458);close(G.distance(a.ca.p,a.c.p),1.525);
    close(G.distance(a.c.p,a.o.p),1.231);close(G.distance(a.ca.p,a.cb.p),1.53);
    if(i){close(G.distance(r[i-1].c.p,a.n.p),1.329);close(G.delta(G.dihedral(r[i-1].c.p,a.n.p,a.ca.p,a.c.p),angles[i].phi),0);close(G.delta(G.dihedral(r[i-1].ca.p,r[i-1].c.p,a.n.p,a.ca.p),angles[i-1].omega),0);}
    if(i<r.length-1)close(G.delta(G.dihedral(a.n.p,a.ca.p,a.c.p,r[i+1].n.p),angles[i].psi),0);
    m.atoms.filter(x=>x.residue===i).forEach(a=>a.p.forEach(x=>assert.ok(Number.isFinite(x))));
  });
});

test('the alpha helix makes i to i+4 hydrogen bonds; a single beta strand does not', () => {
  const helix=G.build(Array.from({length:18},()=>({...G.presets.alpha})));
  assert.equal(helix.hydrogenBonds.length,14);
  helix.hydrogenBonds.forEach(h=>{assert.equal(h.donor-h.acceptor,4);assert.ok(h.distance<3.5);});
  assert.equal(helix.clashes.length,0);
  const strand=G.build(Array.from({length:18},()=>({...G.presets.beta})));
  assert.equal(strand.hydrogenBonds.length,0);assert.equal(strand.clashes.length,0);
  assert.ok(G.distance(strand.residues[0].ca.p,strand.residues[17].ca.p)>2*G.distance(helix.residues[0].ca.p,helix.residues[17].ca.p));
});

test('crowded torsions produce nonbonded clashes without counting normal bonds', () => {
  const crowded=G.build(Array.from({length:18},()=>({phi:0,psi:0,omega:180})));
  assert.ok(crowded.clashes.length>20);
  const bonded=new Set(crowded.bonds.flatMap(([a,b])=>[a+','+b,b+','+a]));
  crowded.clashes.forEach(c=>assert.equal(bonded.has(c.a+','+c.b),false));
});

test('periodic angles meet continuously at the torus seam', () => {
  for(const p of [-180,-90,0,90,180]){
    close(G.distance(G.torus(-180,p),G.torus(180,p)),0);
    close(G.distance(G.torus(p,-180),G.torus(p,180)),0);
  }
  close(G.delta(179,-179),2);close(G.delta(-179,179),-2);
  assert.ok(G.distance(G.torus(179,43),G.torus(-179,43))<.11);
});

test('PDB export retains every atom, residue and explicit covalent bond', () => {
  const m=G.build(Array.from({length:8},()=>({...G.presets.alpha}))),pdb=G.pdb(m),lines=pdb.split('\n');
  assert.equal(lines.filter(x=>x.startsWith('ATOM')).length,m.atoms.length);
  assert.equal(lines.filter(x=>x.startsWith('CONECT')).length,m.bonds.length);
  lines.filter(x=>x.startsWith('ATOM')).forEach((line,i)=>{
    assert.equal(Number(line.slice(6,11)),i+1);assert.equal(Number(line.slice(22,26)),m.atoms[i].residue+1);
    close(Number(line.slice(30,38)),m.atoms[i].p[0],.00051);
    close(Number(line.slice(38,46)),m.atoms[i].p[1],.00051);
    close(Number(line.slice(46,54)),m.atoms[i].p[2],.00051);
  });
});
