/* Idealized peptide geometry, using Natural Extension Reference Frames (NeRF).
 * Angles are degrees; coordinates and distances are angstroms. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./protein-residue-data.js'));
  else root.ProteinGeometry = factory(root.ProteinResidues);
})(typeof window === 'undefined' ? globalThis : window, function (residueTypes) {
  'use strict';
  const rad = Math.PI / 180;
  const add = (a, b) => a.map((x, i) => x + b[i]);
  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const mul = (a, k) => a.map(x => x * k);
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const norm = a => Math.hypot(...a);
  const unit = a => mul(a, 1 / (norm(a) || 1));
  const distance = (a, b) => norm(sub(a, b));
  const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
  const delta = (a, b) => wrap(b - a);
  function place(a, b, c, length, angle, torsion) {
    const bc = unit(sub(c, b)), n = unit(cross(sub(b, a), bc)), m = cross(n, bc);
    const t = angle * rad, p = torsion * rad;
    return add(c, mul(add(mul(bc, -Math.cos(t)), add(mul(m, Math.sin(t)*Math.cos(p)), mul(n, Math.sin(t)*Math.sin(p)))), length));
  }
  function dihedral(a, b, c, d) {
    const axis = unit(sub(c, b)), u = sub(a, b), v = sub(d, c);
    const x = sub(u, mul(axis, dot(u, axis))), y = sub(v, mul(axis, dot(v, axis)));
    return Math.atan2(dot(cross(axis, x), y), dot(x, y)) / rad;
  }
  const presets = {
    alpha: {name: 'α helix', phi: -57, psi: -47, omega: 180},
    beta: {name: 'β strand', phi: -135, psi: 135, omega: 180},
    ppii: {name: 'Polyproline II', phi: -75, psi: 145, omega: 180},
    left: {name: 'Left-handed helix', phi: 57, psi: 47, omega: 180},
    extended: {name: 'Fully extended', phi: -180, psi: 180, omega: 180}
  };
  function residueDefinition(type='ALA') {
    const definition=residueTypes[type];if(!definition)throw new RangeError('Unknown residue type: '+type);return definition;
  }
  function build(angles) {
    const definitions=angles.map(a=>residueDefinition(a.type));
    const atoms = [], bonds = [], residues = [];
    function atom(p, name, elem, residue) {
      const a = {p, name, elem, residue, resName:angles[residue].type||'ALA', sidechain:false, index: atoms.length}; atoms.push(a); return a;
    }
    let N = [0, 0, 0], CA = [1.458, 0, 0];
    let C = add(CA, [1.525 * -Math.cos(111.2*rad), 1.525 * Math.sin(111.2*rad), 0]);
    angles.forEach((a, i) => {
      if (i) {
        const prev = residues[i-1], previous = angles[i-1];
        N = place(prev.n.p, prev.ca.p, prev.c.p, 1.329, 116.2, previous.psi);
        CA = place(prev.ca.p, prev.c.p, N, 1.458, 121.7, previous.omega);
        C = place(prev.c.p, N, CA, 1.525, 111.2, a.phi);
      }
      const type=a.type||'ALA',definition=definitions[i];
      const r = {type,sidechain:[],n: atom(N, 'N', 'N', i), ca: atom(CA, 'CA', 'C', i), c: atom(C, 'C', 'C', i)};
      r.o = atom(place(N, CA, C, 1.231, 120.8, a.psi + 180), 'O', 'O', i);
      r.byName={N:r.n,CA:r.ca,C:r.c,O:r.o};
      const x=unit(sub(C,CA)),nv=sub(N,CA),y=unit(sub(nv,mul(x,dot(nv,x)))),z=cross(x,y);
      definition.atoms.forEach(template=>{
        let p=add(CA,add(mul(x,template.p[0]),add(mul(y,template.p[1]),mul(z,template.p[2]))));
        // Preserve the original alanine teaching geometry for backward compatibility.
        if(type==='ALA'&&template.name==='CB'){const b=sub(CA,N),c=sub(C,CA);p=add(CA,mul(unit(add(mul(cross(b,c),-.58273431),add(mul(b,.56802827),mul(c,-.54067466)))),1.53));}
        const side=atom(p,template.name,template.elem,i);side.sidechain=true;r.sidechain.push(side);r.byName[side.name]=side;
      });
      r.cb=r.byName.CB;
      if (i && type!=='PRO') {
        const direction = unit(mul(add(unit(sub(residues[i-1].c.p, N)), unit(sub(CA, N))), -1));
        r.h = atom(add(N, mul(direction, 1.01)), 'H', 'H', i);
      }
      [[r.n,r.ca],[r.ca,r.c],[r.c,r.o]].forEach(pair => bonds.push(pair.map(x=>x.index)));
      definition.bonds.forEach(([a,b])=>bonds.push([r.byName[a].index,r.byName[b].index]));
      if (i) bonds.push([residues[i-1].c.index, r.n.index]);
      if (r.h) bonds.push([r.n.index, r.h.index]);
      residues.push(r);
    });
    const hydrogenBonds = [];
    residues.forEach((acceptor, i) => residues.forEach((donor, j) => {
      if (Math.abs(i-j) < 3 || !donor.h) return;
      const no = distance(donor.n.p, acceptor.o.p), ho = distance(donor.h.p, acceptor.o.p);
      const v1 = unit(sub(donor.n.p, donor.h.p)), v2 = unit(sub(acceptor.o.p, donor.h.p));
      const dha = Math.acos(Math.max(-1, Math.min(1, dot(v1,v2)))) / rad;
      const hao = Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(donor.h.p,acceptor.o.p)), unit(sub(acceptor.c.p,acceptor.o.p)))))) / rad;
      if (no <= 3.5 && ho <= 2.6 && dha >= 120 && hao >= 90) hydrogenBonds.push({from: acceptor.o.index, to: donor.n.index, acceptor: i, donor: j, distance: no});
    }));
    const graph = atoms.map(()=>[]);
    bonds.forEach(([a,b]) => {graph[a].push(b);graph[b].push(a);});
    const excluded = graph.map((_, i) => {
      const seen = new Set([i]); let layer = [i];
      for (let k=0;k<3;k++) {const next=[]; layer.forEach(a=>graph[a].forEach(b=>{if(!seen.has(b)){seen.add(b);next.push(b);}}));layer=next;}
      return seen;
    });
    const vdw = {C:1.70,N:1.55,O:1.52,S:1.80}, clashes = [], clashing = new Set();
    atoms.forEach((a,i)=>{
      if (a.elem==='H') return;
      for(let j=i+1;j<atoms.length;j++) {
        const b=atoms[j]; if(b.elem==='H'||excluded[i].has(j)) continue;
        const d=distance(a.p,b.p), cutoff=.75*(vdw[a.elem]+vdw[b.elem]);
        if(d<cutoff){clashes.push({a:i,b:j,distance:d});clashing.add(i);clashing.add(j);}
      }
    });
    const center = mul(atoms.reduce((sum,a)=>add(sum,a.p),[0,0,0]),1/Math.max(atoms.length,1));
    return {atoms,bonds,residues,hydrogenBonds,clashes,clashing,center};
  }
  function torus(phi,psi,R=2.1,r=.85) {
    const u=phi*rad,v=psi*rad;
    return [(R+r*Math.cos(v))*Math.cos(u), r*Math.sin(v), (R+r*Math.cos(v))*Math.sin(u)];
  }
  function pdb(model,angles) {
    const lines=model.atoms.map((a,i)=>'ATOM  '+String(i+1).padStart(5)+' '+a.name.padStart(4)+' '+a.resName+' A'+String(a.residue+1).padStart(4)+'    '+a.p.map(v=>v.toFixed(3).padStart(8)).join('')+'  1.00 20.00          '+a.elem.padStart(2));
    model.bonds.forEach(([a,b])=>lines.push('CONECT'+String(a+1).padStart(5)+String(b+1).padStart(5)));
    lines.push('END'); return lines.join('\n');
  }
  return {build,residueTypes,residueDefinition,place,dihedral,wrap,delta,torus,presets,pdb,distance,add,sub,mul,dot,cross,unit};
});
