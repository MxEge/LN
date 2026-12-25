(()=>{const T=THREE,B=window.MeshBVHLib,asli=T.Mesh.prototype.raycast,cache=new WeakMap();
T.Mesh.prototype.raycast=function(r,out){const g=this.geometry,p=g.attributes.position;
 if(this.isSkinnedMesh||this.isInstancedMesh||g.morphAttributes.position||!p||p.count<600||g.drawRange.count!==Infinity)return asli.call(this,r,out);
 let c=cache.get(g);
 if(!c||c.p!==p||c.v!==p.version){const h=new T.BufferGeometry();for(const n in g.attributes)h.setAttribute(n,g.attributes[n]);
  if(g.index)h.setIndex(g.index.clone());for(const q of g.groups)h.addGroup(q.start,q.count,q.materialIndex);
  h.boundsTree=new B.MeshBVH(h);c={h,p,v:p.version};cache.set(g,c)}
 this.geometry=c.h;try{B.acceleratedRaycast.call(this,r,out)}finally{this.geometry=g}};})();