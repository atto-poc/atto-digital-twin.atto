// Independent finite model: exact retention capacity, reduced telemetry alphabet. Not a guest refinement proof.
function historyModel(){
  // Abstract values 0..2, serials 1..4, exact guest retention capacity 3.
  const actions=[];for(let seq=-1;seq<=5;seq++)for(let level=-1;level<=3;level++)actions.push([seq,level]);
  function explore(mutant){
    const init={seq:0,level:0,buffer:[0,0,0],count:0,accepted:[]},q=[{s:init,trace:[]}],seen=new Set([JSON.stringify(init)]);let edges=0;
    for(let i=0;i<q.length;i++)for(const [seq,level] of actions){
      const {s,trace}=q[i],n={...s,buffer:[...s.buffer],accepted:[...s.accepted]};
      const valid=seq>s.seq&&seq<=4&&level>=0&&level<=2;
      const admit=(mutant==="duplicate"?seq>=s.seq&&seq>0:seq>s.seq)&&seq<=4&&level>=0&&level<=2;
      if(admit){
        n.seq=seq;n.level=level;
        if(n.count<3){n.buffer[n.count]=level;n.count++;}
        else if(mutant==="evict-newest"){n.buffer[1]=n.buffer[2];n.buffer[2]=level;}
        else {n.buffer[0]=n.buffer[1];n.buffer[1]=n.buffer[2];n.buffer[2]=level;}
      }
      // Ghost history records what the contract admits, independently of buffer mutations.
      if(valid)n.accepted.push(level);
      const expected=n.accepted.slice(-3);edges++;
      if(admit!==valid||n.count!==expected.length||JSON.stringify(n.buffer.slice(0,n.count))!==JSON.stringify(expected)||n.seq<s.seq||n.level!==(valid?level:s.level)||!valid&&JSON.stringify(n)!==JSON.stringify(s))return {edges,witness:[...trace,[seq,level]]};
      for(let k=-1;k<=3;k++){
        const actual=k<0||k>=n.count?-1:n.buffer[k];
        if(actual!==(k>=0&&k<expected.length?expected[k]:-1))return {edges,witness:[...trace,[seq,level]],index:k};
      }
      const key=JSON.stringify(n);if(!seen.has(key)){seen.add(key);q.push({s:n,trace:[...trace,[seq,level]]});}
    }
    return {states:q.length,edges};
  }
  const good=explore("none"),duplicate=explore("duplicate"),eviction=explore("evict-newest");
  if(good.witness||!duplicate.witness||!eviction.witness||good.states<100||good.edges!==good.states*35)throw Error("coverage");
  return {good,duplicate,eviction};
}
console.log(JSON.stringify(historyModel()));
