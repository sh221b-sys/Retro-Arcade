(() => {
  "use strict";
  const $=id=>document.getElementById(id),canvas=$("battlefield"),ctx=canvas.getContext("2d");
  const W=canvas.width,H=canvas.height,EDGE=42,MOVE_RANGE=W/4,STEP=18,MAX_LEVEL=15,MAX_POINTS=MAX_LEVEL*1000,EARTH_G=190,SCORE_KEY="artillery80.projectile15.highScore";
  const P=window.ArtilleryPhysics,B=window.ArtilleryBot,G=window.ArtilleryGraphics;
  const groundY=x=>window.ArtilleryTerrain.groundY(x,W),clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const skins=G.skins,paints=["#b85c4d","#db914a","#829950","#987fcf","#c36191","#599da6","#e0c16b"];
  const gravityFor=l=>l<=5?EARTH_G:l<=10?EARTH_G/2:EARTH_G/6;
  let level=1,phase="human",scores=[0,0],guns=[],rocks=[],projectile=null,effects=[],delay=0,winner=null,lastFrame=0,clock=0,accumulator=0,uiAge=0,rockClock=0;
  let totalPoints=0,lastAward=0,stats=freshStats(),highScore=0,saveSupported=true,practice=false;
  let repeatAge=0,gamepadDirection=0,padFire=false;
  const heldDirections=new Set();
  let humanSkin="santa",humanColor="#479baf",musicEnabled=true,soundEnabled=true,interacted=false;
  try{highScore=Math.max(0,Math.min(MAX_POINTS,Number(localStorage.getItem(SCORE_KEY))||0));localStorage.setItem(SCORE_KEY,String(highScore))}catch{saveSupported=false}
  const music=new Audio("assets/synthwave.ogg");music.loop=true;music.volume=.30;music.preload="auto";
  const sfx={};for(const name of ["fire","hit","explosion","victory"]){sfx[name]=new Audio("assets/"+name+".ogg");sfx[name].preload="auto";sfx[name].volume=name==="victory"?.65:.7}
  function gesture(){interacted=true;if(musicEnabled&&music.paused)music.play().catch(()=>{})}
  function play(name){if(!soundEnabled||!interacted)return;const a=sfx[name];a.currentTime=0;a.play().catch(()=>{})}
  document.addEventListener("pointerdown",gesture,{passive:true});document.addEventListener("keydown",gesture);
  function musicUI(){$("music").disabled=false;$("music").setAttribute("aria-pressed",musicEnabled);$("music").textContent=musicEnabled?"♫ Music on":"♫ Music off"}
  $("music").onclick=()=>{musicEnabled=!musicEnabled;musicUI();if(musicEnabled)gesture();else music.pause()};
  music.onerror=()=>{musicEnabled=false;musicUI();$("music-label").textContent="Synthwave soundtrack could not be played. Check that the assets folder is beside index.html."};
  $("sound").onclick=()=>{soundEnabled=!soundEnabled;$("sound").setAttribute("aria-pressed",soundEnabled);$("sound").textContent=soundEnabled?"◖)) Effects on":"◖)) Effects off";if(!soundEnabled)Object.values(sfx).forEach(a=>a.pause())};

  const dif=()=>level<=2?"EASY":level<=5?"MEDIUM":level<=8?"HARD":level<=11?"EXPERT":level===MAX_LEVEL?"FINAL":"MASTER";
  const feature=()=>level<=5?"EARTH · 1 g":level<=10?"PURPLE PLANET · ½ g":"MOON · ⅙ g · "+rocks.length+" MOVING "+(rocks.length===1?"ASTEROID":"ASTEROIDS");
  function freshStats(){return {humanShots:0,humanHits:0,botShots:0,botHits:0}}
  function accuracy(){return stats.humanShots?stats.humanHits/stats.humanShots:null}
  function evasion(){return stats.botShots?1-stats.botHits/stats.botShots:null}
  function levelPoints(){return Math.round(500*(accuracy()??0)+500*(evasion()??1))}
  function scoreText(n){return String(Math.round(n)).padStart(5,"0")}
  function saveHigh(){if(practice||totalPoints<=highScore)return;highScore=totalPoints;if(saveSupported){try{localStorage.setItem(SCORE_KEY,String(highScore))}catch{saveSupported=false}}}

  function bounds(i){
    // Each tank owns a fixed travel zone equal to one quarter of the
    // battlefield width. The zone never moves or resets between turns.
    return i
      ? {minX:W-EDGE-MOVE_RANGE,maxX:W-EDGE}
      : {minX:EDGE,maxX:EDGE+MOVE_RANGE};
  }
  const origin=i=>({x:guns[i].x,y:groundY(guns[i].x)-15});
  const settled=i=>Math.abs(guns[i].pendingX)<.01;
  const canAim=()=>phase==="human",canFire=()=>canAim()&&settled(0);
  const idle=()=>phase==="human"||phase==="result";
  const complete=()=>!practice&&phase==="result"&&winner===0&&level===MAX_LEVEL;
  function status(s){$("status").textContent=s}
  function dotsUI(prefix,i){
    const dots=$(prefix+"-dots");if(dots.dataset.hits===String(scores[i]))return;
    dots.dataset.hits=String(scores[i]);dots.replaceChildren(...Array.from({length:3},(_,j)=>{const s=document.createElement("span");s.className="dot"+(j<scores[i]?" filled":"");s.setAttribute("aria-hidden","true");return s}));
    dots.setAttribute("aria-label",scores[i]+" hits out of 3");
  }
  function ui(){
    for(let i=0;i<2;i++){
      const prefix=i?"bot":"human",g=guns[i],p=origin(i);
      $(prefix+"-angle").textContent=(Math.round(g.angle*10)/10)+"°";
      $(prefix+"-velocity").textContent=g.speed;
      $(prefix+"-position").textContent=Math.round(p.x);
      $(prefix+"-score").textContent=scores[i];dotsUI(prefix,i);
    }
    $("level").textContent=String(level).padStart(2,"0");$("max-level").textContent=MAX_LEVEL;$("difficulty").textContent=dif();
    $("gravity").innerHTML=Number(P.gravity.toFixed(2))+' <small>px/s²</small>';$("level-feature").textContent=feature();$("gravity-label").textContent="GRAVITY · "+(level<=5?"9.81":level<=10?"4.905":"1.635")+" m/s²";
    $("arcade-score").textContent=scoreText(totalPoints);$("high-score").textContent=scoreText(highScore);$("best-label").textContent=saveSupported?"HIGH SCORE":"SESSION BEST";
    $("accuracy").textContent=accuracy()===null?"—":Math.round(100*accuracy())+"%";$("evasion").textContent=evasion()===null?"—":Math.round(100*evasion())+"%";
    $("human-panel").classList.toggle("active",phase==="human");$("bot-panel").classList.toggle("active",phase.startsWith("bot-"));
    $("human-turn").textContent=phase==="human"?"YOUR TURN":phase==="human-flight"?"FIRING":"STANDBY";
    $("bot-turn").textContent=phase==="bot-flight"?"FIRING":phase.startsWith("bot-")?"THINKING":"STANDBY";
    $("fire").disabled=!canFire();$("new-game").disabled=!idle();$("new-game").textContent=phase==="result"?(winner===0?(practice?"Replay level":level===MAX_LEVEL?"Play again":"Next level"):"Retry match"):"Restart match";$("new-campaign").disabled=!idle();
    $("separation").textContent=Math.round(guns[1].x-guns[0].x)+" px";
    document.querySelectorAll("[data-angle],[data-velocity]").forEach(b=>b.disabled=!canAim());
    document.querySelectorAll("[data-move]").forEach(b=>b.disabled=!canAim()||Math.abs(movementDelta(0,Number(b.dataset.move)))<.001);
  }
  function makeGun(x,dir,skin,color){
    return{x,dir,skin,color,angle:45,speed:230,pendingX:0};
  }
  function makeRocks(){
    if(level<11)return [];
    // Three different flight bands. Their sweeps stay above the terrain
    // and increase in speed and count across the lunar campaign.
    const n=level-11,count=1+Math.floor((n+1)/2);
    return Array.from({length:count},(_,i)=>({
      cx:W/2,cy:[105,181,55][i],ax:[280,245,305][i],ay:[28,19,12][i],
      rate:(.29+n*.07)*(1+i*.16),phase:Math.random()*Math.PI*2+i*2.1,
      r:[25,20,16][i]+Math.floor(n/2)
    }));
  }
  function startMatch(advance=false,newCampaign=false){
    if(newCampaign){practice=false;level=1;totalPoints=0;stats=freshStats()}
    else if(practice){totalPoints=0;stats=freshStats()}
    else if(advance&&level<MAX_LEVEL){level++;stats=freshStats()}
    $("mode-label").textContent=practice?"PRACTICE · LEVEL "+level:"CAMPAIGN";
    $("mode-hint").textContent=practice?"Practice scores do not affect the high score.":"Play from level 1 to earn a high score.";
    $("score-label").textContent=practice?"PRACTICE SCORE":"CAMPAIGN SCORE";
    $("level-select").value=String(level);
    P.gravity=gravityFor(level);
    const botSkin=skins[Math.floor(Math.random()*skins.length)].id,botColor=paints[Math.floor(Math.random()*paints.length)];
    guns=[makeGun(78,1,humanSkin,humanColor),makeGun(822,-1,botSkin,botColor)];
    rocks=makeRocks();rockClock=0;scores=[0,0];phase="human";projectile=null;effects=[];delay=0;winner=null;lastAward=0;heldDirections.clear();gamepadDirection=0;repeatAge=0;
    $("result").hidden=true;$("bot-skin").textContent=skins.find(s=>s.id===botSkin).name;
    preview($("bot-preview"),botSkin,botColor,-1);ui();
    status(level>=11?"Lunar gravity: time your shot around moving asteroids. Move within your quarter-screen zone, aim, and fire.":"Your turn — move within your quarter-screen zone, aim, and fire.");
  }
  function nextMatch(){
    if(phase==="result"){
      if(practice)startMatch();else if(complete())startMatch(false,true);else startMatch(winner===0);
    }else if(phase==="human")startMatch(false);
  }
  function movementDelta(i,direction,distance=STEP){
    const a=guns[i],b=bounds(i),p=a.x+a.pendingX;
    return clamp(p+direction*distance,b.minX,b.maxX)-p;
  }
  function move(i,direction,distance=STEP){
    if(i===0?phase!=="human":phase!=="bot-moving")return;
    const g=guns[i],delta=movementDelta(i,direction,distance);
    if(Math.abs(delta)<.001){
      if(i===0)status("Travel limit reached — reverse direction or take your shot.");
      return;
    }
    // Keep repeated movement responsive while respecting the fixed zone.
    if(i===0&&Math.abs(g.pendingX)>STEP*1.5&&g.pendingX*delta>0)return;
    g.pendingX+=delta;ui();
    if(i===0)status("Your turn — move within your quarter-screen zone, aim, and fire.");
  }
  function updateTanks(dt){
    if(phase!=="human"&&phase!=="bot-moving")return;
    const i=phase==="human"?0:1,g=guns[i],b=bounds(i);
    if(Math.abs(g.pendingX)<.01){g.pendingX=0;return}
    const target=clamp(g.x+g.pendingX,b.minX,b.maxX);
    const d=target-g.x,step=Math.sign(d)*Math.min(Math.abs(d),180*dt);
    g.x+=step;g.pendingX=target-g.x;
  }
  function adjustAngle(d){if(!canAim())return;guns[0].angle=(guns[0].angle+d+360)%360;ui()}
  function adjustSpeed(d){if(!canAim())return;guns[0].speed=clamp(guns[0].speed+d,80,420);ui()}
  function fire(i){
    if(i===0&&!canFire()||i===1&&phase!=="bot-aim")return;
    const gun=guns[i];projectile=P.launch(origin(i),gun.dir,gun.angle,gun.speed,i);
    if(i===0){stats.humanShots++;heldDirections.clear()}else stats.botShots++;
    phase=i?"bot-flight":"human-flight";play("fire");ui();status(i?"Computer fired!":"Projectile in flight…");
  }
  function burst(x,y,big,impact=false){
    const particles=Array.from({length:big?100:impact?12:24},()=>{const a=Math.random()*Math.PI*2,s=(big?140:45)*(0.4+Math.random());return{vx:Math.cos(a)*s,vy:Math.sin(a)*s,size:big?2+Math.random()*4:2+Math.random()*2,color:["#f6ce77","#e77650","#f2ede0","#253849"][Math.floor(Math.random()*4)]}});
    effects.push({x,y,big,time:0,duration:big?1.55:impact?.28:.46,particles,gravity:P.gravity});
  }
  function endShot(hit,impact=false,rock=false){
    const shooter=projectile.owner,target=origin(1-shooter);
    if(hit){scores[shooter]++;if(shooter===0)stats.humanHits++;else stats.botHits++;
      const won=scores[shooter]>=3;burst(target.x,target.y,won);play(won?"explosion":"hit");
      if(won){
        winner=shooter;phase="final-explosion";delay=1.55;
        if(shooter===0){lastAward=levelPoints();totalPoints+=lastAward;saveHigh()}
        status(shooter?"Your tank has been destroyed!":"Direct hit three! Computer tank destroyed!")
      }else{phase=shooter===0?"bot-wait":"human";delay=.75;status(shooter===0?"Direct hit! Computer's turn.":"Computer hit your tank. Your turn.")}
    }else{
      if(impact){burst(projectile.x,Math.min(projectile.y,groundY(projectile.x)),false,true);play("hit")}
      phase=shooter===0?"bot-wait":"human";delay=.75;status(rock?(shooter===0?"Your shell struck an asteroid — computer's turn.":"Asteroid blocked the computer's shell — your turn."):(shooter===0?"Miss — computer's turn.":"Computer missed — your turn."))
    }
    projectile=null;ui();
  }
  function botMove(){
    phase="bot-moving";const gap=guns[1].x-guns[0].x;
    // Higher levels reposition more often and by greater distances.
    // Movement happens before aiming, never in the middle of a shot.
    const distance=18+level*3;
    if(gap>630)move(1,-1,distance);
    else if(gap<320)move(1,1,distance);
    else if(Math.random()<.27+level*.035)move(1,Math.random()<.5?-1:1,distance);
    ui();status("Computer is repositioning…");
  }
  function botAim(){
    delay=.36;const p=origin(1),target=origin(0);
    const shot=B.chooseShot({origin:p,target,groundY,gravity:P.gravity,width:W,height:H,level,rocks,startTime:rockClock+delay});
    guns[1].angle=shot.angle;guns[1].speed=shot.speed;phase="bot-aim";ui();status(level>=11?"Computer is timing its shot around asteroids…":"Computer is aiming…");
  }
  function results(){
    phase="result";ui();const won=winner===0,final=!practice&&won&&level===MAX_LEVEL;
    $("result-heading").textContent=final?"CAMPAIGN COMPLETE!":won?"YOU WIN!":"COMPUTER WINS";
    const summary="Accuracy "+Math.round(100*(accuracy()??0))+"% · Evasion "+Math.round(100*(evasion()??1))+"%";
    if(practice){
      $("result-detail").textContent=summary+(won?" · "+lastAward+" practice points.":" · Try again.")+" No high-score credit.";
      $("continue").textContent="Replay level";$("result").hidden=false;
      status(won?"Practice victory! Three direct hits.":"Practice defeat — try again.");
      if(won)play("victory");
      return;
    }
    $("result-detail").textContent=won?summary+" · +"+lastAward+" points. "+(final?"Final score: "+totalPoints+" / "+(MAX_LEVEL*1000)+".":"Next: level "+(level+1)+" / "+MAX_LEVEL+"."):summary+". Retry at the same level; your level statistics carry over.";
    $("continue").textContent=final?"Play again":won?"Next battle →":"Try again →";$("result").hidden=false;
    status(final?"Congratulations! You completed all "+MAX_LEVEL+" levels.":won?"Victory! Three direct hits.":"Defeat — the computer landed three hits.");
    if(won)play("victory");
  }
  function pollInputs(dt){
    let padDir=0,firePressed=false;
    try{
      const pad=Array.from(navigator.getGamepads?.()||[]).find(a=>a&&a.connected);
      if(pad){
        const key=i=>!!pad.buttons[i]?.pressed,ax=pad.axes[0]||0;
        if(key(14)||ax<-.45)padDir=-1;
        if(key(15)||ax>.45)padDir=padDir===-1?0:1;
        firePressed=key(0);
      }
    }catch{}
    if(firePressed&&!padFire&&canFire())fire(0);padFire=firePressed;
    if(!canAim()){repeatAge=0;gamepadDirection=padDir;return}
    if(padDir&&padDir!==gamepadDirection)move(0,padDir);
    gamepadDirection=padDir;
    const left=heldDirections.has(-1)||padDir===-1,right=heldDirections.has(1)||padDir===1;
    repeatAge+=dt;
    if(left===right){repeatAge=0;return}
    if(repeatAge>=.1){repeatAge=0;move(0,left?-1:1)}
  }
  function physicsStep(dt){
    const t0=rockClock;
    if(phase!=="result"&&phase!=="final-explosion")rockClock+=dt;
    pollInputs(dt);updateTanks(dt);
    for(const e of effects)e.time+=dt;effects=effects.filter(e=>e.time<e.duration);
    if(phase==="bot-wait"){delay-=dt;if(delay<=0)botMove()}
    else if(phase==="bot-moving"&&settled(1))botAim();
    else if(phase==="bot-aim"){delay-=dt;if(delay<=0){fire(1);return}}
    else if(phase==="final-explosion"){delay-=dt;if(delay<=0)results()}
    if(!projectile)return;
    const p=projectile,a={x:p.x,y:p.y};P.step(p,dt);
    if(p.trail.length===0||p.age-(p.trail.at(-1)?.t||0)>.035){p.trail.push({x:p.x,y:p.y,t:p.age});if(p.trail.length>21)p.trail.shift()}
    const target=origin(1-p.owner),hit=P.sweep(a,p,target,rocks,t0,rockClock,groundY,W);
    if(hit.kind){
      p.x=a.x+(p.x-a.x)*hit.t;p.y=a.y+(p.y-a.y)*hit.t;
      endShot(hit.kind==="tank",hit.kind!=="tank",hit.kind==="rock");return;
    }
    const out=p.x<0||p.x>W||p.y>H||p.age>P.maxAge;
    if(out)endShot(false);
  }
  function advance(dt){
    clock+=dt;accumulator+=dt;uiAge+=dt;
    while(accumulator>=P.dt){physicsStep(P.dt);accumulator-=P.dt}
    if(uiAge>=.1){uiAge=0;ui()}
  }

  function drawRock(rock,i){
    const pos=P.rockAt(rock,rockClock);ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(rockClock*(i%2?-.32:.25));
    const r=rock.r;ctx.fillStyle="#172737";ctx.strokeStyle="#a8b8bb";ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    const grad=ctx.createRadialGradient(-r*.3,-r*.4,2,0,0,r);grad.addColorStop(0,"#7e8381");grad.addColorStop(.7,"#4d5862");grad.addColorStop(1,"#273746");
    ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(-r*.82,-r*.32);for(let j=0;j<9;j++){const a=j*Math.PI*2/9,rr=r*(.77+.15*Math.sin(j*2.3+i));ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fill();
    for(const [cx,cy,cr] of [[-.29,-.3,.16],[.35,.18,.23],[-.14,.42,.11]]){ctx.fillStyle="#26343d";ctx.beginPath();ctx.arc(r*cx,r*cy,r*cr,0,Math.PI*2);ctx.fill()}
    ctx.restore();
  }
  function draw(){
    G.scenery(ctx,W,H,P.gravity,groundY,clock,level);
    rocks.forEach(drawRock);
    guns.forEach((g,i)=>{
      const p=origin(i);if(winner!==null&&i===1-winner)return;
      G.tank(ctx,p.x,p.y,g.dir,g.angle,g.color,g.skin,1,scores[1-i]);
      ctx.font="bold 12px monospace";ctx.textAlign="center";ctx.fillStyle="#081b2a";ctx.fillRect(p.x-24,p.y+20,48,16);ctx.fillStyle=i?"#ffac96":"#88e4f0";ctx.fillText(i?"BOT":"YOU",p.x,p.y+32);
    });
    if(projectile){
      const p=projectile;p.trail.forEach((pt,i)=>{if(pt.y>=0){ctx.fillStyle="rgba(255,215,137,"+(.15+i/p.trail.length*.65)+")";ctx.fillRect(pt.x-1,pt.y-1,2.5,2.5)}});
      if(p.y>=0){ctx.fillStyle="#f9df9b";ctx.fillRect(p.x-4,p.y-4,8,8);ctx.fillStyle="#283640";ctx.fillRect(p.x-2.5,p.y-2.5,5,5)}
      else{ctx.fillStyle="#ffe5a4";ctx.beginPath();ctx.moveTo(p.x,5);ctx.lineTo(p.x-6,14);ctx.lineTo(p.x+6,14);ctx.closePath();ctx.fill();ctx.textAlign="center";ctx.font="bold 10px monospace";ctx.fillText("SHELL",clamp(p.x,25,W-25),26)}
    }
    effects.forEach(e=>G.explosion(ctx,e));
  }
  function frame(ts){const dt=lastFrame?Math.min((ts-lastFrame)/1000,.05):0;lastFrame=ts;advance(dt);draw();requestAnimationFrame(frame)}
  function preview(c,skin,color,dir=1){const x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);G.tank(x,c.width/2,c.height*.67,dir,30,color,skin,1.3)}
  function updateSkins(){
    document.querySelectorAll(".skin").forEach(b=>{b.setAttribute("aria-pressed",b.dataset.skin===humanSkin);preview(b.querySelector("canvas"),b.dataset.skin,humanColor)});
    if(guns[0]){guns[0].skin=humanSkin;guns[0].color=humanColor}
  }
  for(const s of skins){const b=document.createElement("button");b.type="button";b.className="skin";b.dataset.skin=s.id;b.setAttribute("aria-pressed",s.id===humanSkin);const c=document.createElement("canvas");c.width=128;c.height=88;c.setAttribute("aria-hidden","true");const span=document.createElement("span");span.textContent=s.name;b.append(c,span);b.onclick=()=>{humanSkin=s.id;updateSkins()};$("skins").append(b)}
  $("tank-color").oninput=e=>{humanColor=e.target.value;updateSkins()};
  document.querySelectorAll("[data-angle]").forEach(b=>b.onclick=()=>adjustAngle(Number(b.dataset.angle)));
  document.querySelectorAll("[data-velocity]").forEach(b=>b.onclick=()=>adjustSpeed(Number(b.dataset.velocity)));
  document.querySelectorAll("[data-move]").forEach(b=>{
    const dir=Number(b.dataset.move);
    b.onpointerdown=e=>{if(!canAim())return;e.preventDefault();b.setPointerCapture?.(e.pointerId);if(!heldDirections.has(dir)){heldDirections.add(dir);repeatAge=0;move(0,dir)}};
    const release=()=>heldDirections.delete(dir);
    b.onpointerup=release;b.onpointercancel=release;b.onlostpointercapture=release;
    b.onclick=e=>{if(!e||e.detail===0)move(0,dir)};
  });
  $("fire").onclick=()=>fire(0);$("new-game").onclick=nextMatch;$("continue").onclick=()=>{if(phase==="result")nextMatch()};
  // All 15 levels are selectable. A selected level is an independent
  // practice match, never a shortcut into the ranked campaign.
  for(const [label,first,last] of [["Winter Earth",1,5],["Purple planet",6,10],["Lunar surface",11,MAX_LEVEL]]){
    const group=document.createElement("optgroup");group.label=label;
    for(let n=first;n<=last;n++){const option=document.createElement("option");option.value=String(n);option.textContent="Level "+String(n).padStart(2,"0");group.append(option)}
    $("level-select").append(group);
  }
  $("play-level").onclick=()=>{
    const chosen=Number($("level-select").value);
    if(!Number.isInteger(chosen)||chosen<1||chosen>MAX_LEVEL)return;
    if(!practice&&(level!==1||stats.humanShots!==0||totalPoints!==0)&&!window.confirm("Switch to practice? Your current campaign will end, but your high score will be kept."))return;
    practice=true;level=chosen;startMatch();$("play-level").blur();
  };
  $("new-campaign").onclick=()=>{if(idle()&&(practice||(level===1&&stats.humanShots===0)||window.confirm("Start over at level 1? Your high score will be kept.")))startMatch(false,true)};
  document.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||["INPUT","SELECT","TEXTAREA"].includes(e.target.tagName))return;
    if(e.target.id==="play-level"&&e.code==="Space")return;
    const dir={KeyA:-1,KeyD:1}[e.code];
    if(dir){e.preventDefault();if(canAim()&&!heldDirections.has(dir)){heldDirections.add(dir);repeatAge=0;move(0,dir)}return}
    const actions={ArrowLeft:()=>adjustAngle(-1),ArrowRight:()=>adjustAngle(1),ArrowUp:()=>adjustSpeed(10),ArrowDown:()=>adjustSpeed(-10),Space:()=>fire(0)};
    if(actions[e.code]){e.preventDefault();actions[e.code]()}
  });
  document.addEventListener("keyup",e=>{const dir={KeyA:-1,KeyD:1}[e.code];if(dir)heldDirections.delete(dir)});
  window.addEventListener("blur",()=>heldDirections.clear());
  startMatch();updateSkins();musicUI();requestAnimationFrame(frame);
})();
