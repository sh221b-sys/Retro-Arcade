(() => {
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const P={
    gravity:190,dt:1/120,muzzle:33,hitRadius:19,shellRadius:4,maxAge:30,
    // Screen coordinates: y increases downwards. Gravity is always positive.
    launch(origin,direction,angle,speed,owner){
      const a=angle*Math.PI/180,dx=direction*Math.cos(a),dy=-Math.sin(a);
      return {x:origin.x+dx*this.muzzle,y:origin.y+dy*this.muzzle,
        vx:dx*speed,vy:dy*speed,owner,age:0,trail:[]};
    },
    step(p,dt,g=this.gravity){
      p.x+=p.vx*dt;p.y+=p.vy*dt+.5*g*dt*dt;p.vy+=g*dt;p.age+=dt;
    },
    // The same continuous orbits are used for rendering, bot predictions,
    // and swept projectile collision detection.
    rockAt(rock,t){
      return {x:rock.cx+rock.ax*Math.sin(rock.phase+rock.rate*t),
        y:rock.cy+rock.ay*Math.sin(rock.phase*.67+rock.rate*.61*t),r:rock.r};
    },
    circleEntry(ax,ay,bx,by,cx,cy,r){
      const x=ax-cx,y=ay-cy,dx=bx-ax,dy=by-ay,c=x*x+y*y-r*r;
      if(c<=0)return 0;
      const a=dx*dx+dy*dy;if(a<1e-12)return Infinity;
      const b=2*(x*dx+y*dy),disc=b*b-4*a*c;if(disc<0)return Infinity;
      const t=(-b-Math.sqrt(disc))/(2*a);return t>=0&&t<=1?t:Infinity;
    },
    distanceToSegment(px,py,ax,ay,bx,by){
      const dx=bx-ax,dy=by-ay,t=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1),0,1);
      return Math.hypot(px-ax-t*dx,py-ay-t*dy);
    },
    // Find contact with the actual terrain rather than the landscape art.
    groundEntry(a,b,groundY,width){
      const f=t=>{const x=a.x+(b.x-a.x)*t;return a.y+(b.y-a.y)*t-groundY(clamp(x,0,width))};
      if(f(0)>=0)return 0;
      if(f(1)<0)return Infinity;
      let lo=0,hi=1;
      for(let j=0;j<12;j++){const m=(lo+hi)/2;if(f(m)>=0)hi=m;else lo=m}
      return hi;
    },
    sweep(a,b,target,rocks,t0,t1,groundY,width){
      let first={kind:null,t:Infinity};
      const check=(kind,t)=>{if(t<first.t)first={kind,t}};
      check("tank",this.circleEntry(a.x,a.y,b.x,b.y,target.x,target.y,this.hitRadius));
      for(const rock of rocks){
        const r0=this.rockAt(rock,t0),r1=this.rockAt(rock,t1);
        check("rock",this.circleEntry(a.x-r0.x,a.y-r0.y,b.x-r1.x,b.y-r1.y,0,0,rock.r+this.shellRadius));
      }
      check("ground",this.groundEntry(a,b,groundY,width));
      return first;
    },
    trace({origin,target,direction,angle,speed,gravity,groundY,width,height,rocks=[],startTime=0}){
      const p=this.launch(origin,direction,angle,speed,1);
      let nearest=Infinity;
      for(let n=0;n<this.maxAge/this.dt;n++){
        const prev={x:p.x,y:p.y},t0=startTime+p.age;
        this.step(p,this.dt,gravity);
        const hit=this.sweep(prev,p,target,rocks,t0,startTime+p.age,groundY,width);
        const f=hit.kind?hit.t:1,x=prev.x+(p.x-prev.x)*f,y=prev.y+(p.y-prev.y)*f;
        nearest=Math.min(nearest,this.distanceToSegment(target.x,target.y,prev.x,prev.y,x,y));
        if(hit.kind)return {hit:hit.kind==="tank",miss:hit.kind==="tank"?0:nearest,blocked:hit.kind};
        if(p.x<0||p.x>width||p.y>height||(p.x-target.x)*direction>50)break;
      }
      return {hit:false,miss:nearest,blocked:null};
    }
  };
  window.ArtilleryPhysics=P;
})();
