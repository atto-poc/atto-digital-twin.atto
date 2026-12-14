// Independent bounded reference model; not compiled Atto or runtime evidence.
function twin(){
  // Finite abstract tank: sequence 0..3, level 0..2, history capacity two.
  const actions=[];for(let seq=-1;seq<=4;seq++)for(let level=-1;level<=3;level++)actions.push([seq,level]);
  function explore(mutant){
    const q=[{seq:0,level:0,h:[],trace:[]}],seen=new Set(["0:0:[]"]);let edges=0;
    for(let i=0;i<q.length;i++)for(const [seq,level] of actions){
      const s=q[i];edges++;const valid=seq>s.seq&&seq<=3&&level>=0&&level<=2;
      const accept=(mutant?seq>=s.seq:seq>s.seq)&&seq>=1&&seq<=3&&level>=0&&level<=2;
      const n=accept?{seq,level,h:[...s.h,[seq,level]].slice(-2)}:{seq:s.seq,level:s.level,h:s.h};
      const trace=[...s.trace,[seq,level]];
      if(accept!==valid||n.h.length>2||n.seq<s.seq||n.h.some((v,j)=>j>0&&v[0]<=n.h[j-1][0])||n.h.length&&n.h[n.h.length-1][1]!==n.level)return {trace,edges};
      const key=`${n.seq}:${n.level}:${JSON.stringify(n.h)}`;
      if(!seen.has(key)){seen.add(key);q.push({...n,trace});}
    }
    return {states:q.length,edges};
  }
  const good=explore(false),bad=explore(true);
  if(good.trace||!bad.trace||bad.trace.length!==2||good.states<20)throw Error("incomplete or failed check");
  return {good,bad};
}
console.log(JSON.stringify(twin()));
