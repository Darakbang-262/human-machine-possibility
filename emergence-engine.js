/* Deterministic cellular automata. Version 1 is frozen for historical replay. */
(function(scope){'use strict';
 const SIZE=161, COUNT=SIZE*SIZE, STRIDE=Math.ceil(COUNT/8), LIMIT=1000;
 // All use Moore neighbourhood, fixed dead boundaries, and a single central seed.
 const RULES=[['1357','1357','복제'],['13','23','분화'],['1','1','분기'],['135','135','간섭'],['12','12','군집'],['13','02468','교차'],['1','234','파동']];
 const ruleFor=world=>RULES[(world-1)%RULES.length];
 function calculate(world,steps){
  if(!Number.isSafeInteger(world)||world<1||!Number.isInteger(steps)||steps<0||steps>LIMIT)throw Error('세계 또는 세대 범위 오류');
  const [birth,survive]=ruleFor(world),b=new Uint8Array(9),s=new Uint8Array(9);for(const x of birth)b[+x]=1;for(const x of survive)s[+x]=1;
  // padded border avoids expensive boundary checks in the inner loop.
  const W=SIZE+2, len=W*W;let a=new Uint8Array(len),z=new Uint8Array(len);a[(SIZE+1)/2*W+(SIZE+1)/2]=1;
  const frames=new Uint8Array((steps+1)*STRIDE),stats=new Uint32Array((steps+1)*4);let born=1,dead=0,peak=1;
  const pack=(g,arr)=>{let o=g*STRIDE,k=0;for(let y=1;y<=SIZE;y++){let i=y*W+1;for(let x=0;x<SIZE;x++,k++,i++)if(arr[i])frames[o+(k>>3)]|=1<<(k&7)}};
  pack(0,a);stats.set([1,1,0,1]);
  for(let g=1;g<=steps;g++){
   let active=0;for(let y=1;y<=SIZE;y++){let i=y*W+1;for(let x=0;x<SIZE;x++,i++){
    let n=a[i-W-1]+a[i-W]+a[i-W+1]+a[i-1]+a[i+1]+a[i+W-1]+a[i+W]+a[i+W+1],v=a[i]?s[n]:b[n];z[i]=v;active+=v;if(v&&!a[i])born++;else if(!v&&a[i])dead++;
   }}peak=Math.max(peak,active);stats.set([active,born,dead,peak],g*4);pack(g,z);[a,z]=[z,a];
  }
  return {world,steps,size:SIZE,stride:STRIDE,frames,stats,rule:`B${birth}/S${survive}`,label:ruleFor(world)[2]};
 }
 function cell(data,g,k){return (data.frames[g*data.stride+(k>>3)]>>(k&7))&1}
 scope.EM17Engine={calculate,cell,ruleFor,SIZE,LIMIT};
 if(typeof WorkerGlobalScope!=='undefined'&&scope instanceof WorkerGlobalScope)scope.onmessage=e=>{try{const d=calculate(e.data.world,e.data.steps);scope.postMessage(d,[d.frames.buffer,d.stats.buffer])}catch(err){scope.postMessage({error:err.message})}};
})(typeof self!=='undefined'?self:globalThis);
