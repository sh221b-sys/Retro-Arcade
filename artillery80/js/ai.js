(() => {
  const P=window.ArtilleryPhysics;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=v=>(v%360+360)%360;
  window.ArtilleryBot={
    chooseShot({origin,target,groundY,gravity,width,height,level,rocks=[],startTime=0}){
      const candidates=[];
      // Analytic solution for the muzzle-offset ballistic path, followed by
      // exact terrain/asteroid collision checks. Prefer a reasonably short arc.
      for(let angle=-25;angle<=88;angle++){
        const a=angle*Math.PI/180,cos=Math.cos(a),sin=Math.sin(a);
        for(let speed=80;speed<=420;speed+=5){
          const t=(origin.x-target.x-P.muzzle*cos)/(speed*cos);
          if(t<=0||t>P.maxAge)continue;
          const y=origin.y-P.muzzle*sin-speed*sin*t+.5*gravity*t*t;
          const miss=Math.abs(y-target.y);
          if(miss<=22)candidates.push({angle,speed,miss,t});
        }
      }
      candidates.sort((a,b)=>(a.miss+a.t*.8)-(b.miss+b.t*.8));
      let best={angle:45,speed:300,miss:Infinity};
      const clear=[];
      for(const c of candidates.slice(0,240)){
        const result=P.trace({origin,target,direction:-1,angle:c.angle,speed:c.speed,gravity,groundY,width,height,rocks,startTime});
        if(result.miss<best.miss)best={...c,miss:result.miss};
        if(result.hit){clear.push(c);if(clear.length===4)break}
      }
      if(clear.length)best=clear[Math.floor(Math.random()*clear.length)];
      // Difficulty changes accuracy, not the gravity or the rules. Even the
      // final boss retains a small amount of aim/power error.
      const spreadA=6.8*Math.pow(.87,level-1)+.6,spreadV=26*Math.pow(.87,level-1)+2;
      return {angle:wrap(Math.round((best.angle+(Math.random()*2-1)*spreadA)*10)/10),
        speed:Math.round(clamp(best.speed+(Math.random()*2-1)*spreadV,80,420))};
    }
  };
})();
