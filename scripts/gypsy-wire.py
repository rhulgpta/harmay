"""Turn the Gypsy GLB into a small line drawing: feature edges, plus a light mesh that hides lines behind the body.

Model: "Suzuki Gypsy" by Nieve5677, CC BY 4.0
https://sketchfab.com/3d-models/suzuki-gypsy-90c46d6c3f6344d782191663b67f7a92

  pip install numpy fast_simplification
  python scripts/gypsy-wire.py suzuki_gypsy.glb public/models/gypsy.wire

Output, gzipped: u32 line vertex, line index, mesh vertex and mesh index counts; f32 min xyz, max xyz (cm);
u16 line vertices, mesh vertices (scaled to min..max); u16 line indices, mesh indices.
Axes: x to the vehicle's left, y up from the ground, z towards the front.
"""
import json,struct,sys,gzip,numpy as np,fast_simplification as fs
src,out=sys.argv[1:3]
f=open(src,'rb');f.read(12);n,_=struct.unpack('<II',f.read(8));j=json.loads(f.read(n));n,_=struct.unpack('<II',f.read(8));B=f.read(n)
T={5126:np.float32,5125:np.uint32,5123:np.uint16};N={'SCALAR':1,'VEC3':3}
def acc(i):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);t=np.dtype(T[a['componentType']]);k=N[a['type']];s=v.get('byteStride',t.itemsize*k)
  return np.ndarray((a['count'],k),t,B,o,(s,t.itemsize)).copy()
def weld(V,F,eps):
  _,ix,inv=np.unique(np.round(V/eps).astype(np.int64),axis=0,return_index=True,return_inverse=True);F=inv.reshape(-1)[F];V=V[ix]
  F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];F=F[np.unique(np.sort(F,1),axis=0,return_index=True)[1]];return V,F
def simp(V,F,n):
  if len(F)<=n:return V,F
  v,f=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=int(n),agg=5);return v.astype(float),f
def feat(V,F,ang):
  t=V[F];nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12
  E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);fi=np.tile(np.arange(len(F)),3);o=np.lexsort((E[:,1],E[:,0]));E,fi=E[o],fi[o]
  new=np.r_[True,(E[1:]!=E[:-1]).any(1)];st=np.flatnonzero(new);c=np.diff(np.r_[st,len(E)]);keep=c!=2;two=c==2
  d=np.einsum('ij,ij->i',nn[fi[st[two]]],nn[fi[st[two]+1]]);keep[np.flatnonzero(two)]=d<np.cos(np.radians(ang));return E[st[keep]]
mats=[m['name'] for m in j['materials']]
skip=set(range(41,55))|{4,5,6,7,21,22,24,27,55,56,57,58,62,63,64,65,74,75,76,77,67,69,71,73,2,12}   # badge lettering, plates, wheel nuts, duplicate tyre layers
ratio={'carpaint':.45,'carpaint_second':.3,'tire':.3,'chrome':.12,'interior':.12,'windowglass':.2,'black':.25}
ang={'tire':38,'interior':40,'carpaint':24,'carpaint_second':26}
P=[];D=[];off=0;DV=[]
for i,m in enumerate(j['meshes']):
  if i in skip:continue
  p=m['primitives'][0];name=mats[p['material']];V=acc(p['attributes']['POSITION']).astype(float)*[1,-1,-1];F=acc(p['indices']).reshape(-1,3).astype(np.int64)
  V,F=weld(V,F,.08);n0=len(F);A,G=simp(V,F,max(300,n0*ratio.get(name,.25)));A,G=weld(A,G,.12);E=feat(A,G,ang.get(name,32));S=A[E]
  L=np.linalg.norm(S[:,0]-S[:,1],axis=1);S=S[L>.7];P.append(S);print(i,name,n0,len(G),'segs',len(S))
  if name in('carpaint','carpaint_second','tire','interior') or i in(13,15,16,28,59,11):
    v,g=simp(*weld(V,F,.3),max(200,n0*.07));v,g=weld(v,g,.4);DV.append(v);D.append(g+off);off+=len(v)
S=np.concatenate(P).reshape(-1,3);V=np.concatenate(DV);D=np.concatenate(D)
lo=np.minimum(S.min(0),V.min(0));hi=np.maximum(S.max(0),V.max(0));q=lambda a:np.round((a-lo)/(hi-lo)*65535).astype('<u2')
u,inv=np.unique(q(S),axis=0,return_inverse=True);inv=inv.reshape(-1);print('line verts',len(u),'segs',len(S)//2,'mesh verts',len(V),'tris',len(D))
assert max(len(u),len(V))<65536
b=struct.pack('<4I6f',len(u),len(S),len(V),D.size,*lo,*hi)+u.tobytes()+q(V).tobytes()+inv.astype('<u2').tobytes()+D.astype('<u2').tobytes()
open(out,'wb').write(gzip.compress(b,9,mtime=0));print('bytes',len(b),'gz',len(gzip.compress(b,9)),lo,hi)
