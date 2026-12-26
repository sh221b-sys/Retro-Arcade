(() => {
  const skins=[{id:"plain",name:"Classic"},{id:"santa",name:"Santa hat"},{id:"shark",name:"Shark face"},{id:"tiger",name:"Tiger face"},{id:"antlers",name:"Reindeer antlers"}];
  function poly(c,points,color){c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.fill()}
  function line(c,pts,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.stroke()}
  function circle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function tank(c,x,y,direction,angle,color,skin,scale=1,damage=0){
    c.save();c.translate(x,y);c.scale(direction*scale,scale);
    const a=angle*Math.PI/180,dx=Math.cos(a),dy=-Math.sin(a);
    // Tracks, wheels and painted armor. Barrel and decoration share the turret center.
    c.fillStyle="#081724";c.fillRect(-26,2,52,13);
    c.fillStyle="#314b5c";c.fillRect(-23,4,46,9);
    for(let i=-18;i<=18;i+=9){circle(c,i,8.5,4,"#839ca2");circle(c,i,8.5,1.5,"#152d39")}
    poly(c,[[-23,-9],[-16,-14],[19,-14],[27,-3],[24,4],[-24,4]],"#091b26");
    poly(c,[[-21,-8],[-15,-12],[18,-12],[24,-3],[22,1],[-22,1]],skin==="tiger"?"#d99041":color);
    c.fillStyle="#ffffff25";c.fillRect(-16,-11,32,2);
    // Faces are part of the hull: teeth, eyes and tiger stripes stay oriented forward.
    if(skin==="shark"){
      poly(c,[[2,-1],[21,-7],[22,0],[9,2]],"#101e26");
      for(let k=0;k<4;k++)poly(c,[[6+k*4,-2-k*.7],[9+k*4,-2.6-k*.7],[8+k*4,0-k*.7]],"#f4fbf7");
      poly(c,[[9,-10],[17,-11],[14,-6]],"#f1f4f3");circle(c,14,-9,1.2,"#081724");
    }else if(skin==="tiger"){
      for(let k=0;k<3;k++)poly(c,[[-18+k*8,-12],[-14+k*8,-12],[-10+k*8,-1]],"#382620");
      poly(c,[[8,-7],[17,-8],[22,0],[10,1]],"#f7e5b2");circle(c,17,-8,1.5,"#14232c");poly(c,[[18,-2],[23,-3],[21,0]],"#272021");
    }else{c.fillStyle="#b8dce055";c.fillRect(-15,-7,10,3)}
    // Barrel launches from the same pivot used in the physics.
    line(c,[[0,0],[dx*29,dy*29]],"#061824",9);
    line(c,[[0,0],[dx*29,dy*29]],"#576e7c",5.8);
    line(c,[[dx*25,dy*25],[dx*30,dy*30]],"#9db4bb",7.1);
    circle(c,0,0,10.5,"#092431");circle(c,0,0,8.4,skin==="tiger"?"#e4a54e":color);
    if(skin==="santa"){
      poly(c,[[-13,-10],[-8,-24],[4,-29],[17,-15],[13,-9]],"#aa2838");
      poly(c,[[-11,-12],[-5,-23],[3,-26],[14,-16],[11,-12]],"#ed4a51");
      line(c,[[-13,-11],[13,-11]],"#f8f5eb",6);circle(c,16,-16,4.5,"#fffdf1");
    }else if(skin==="antlers"){
      for(const s of [-1,1]){
        line(c,[[s*7,-9],[s*13,-22],[s*11,-37]],"#3f2925",4.5);
        line(c,[[s*13,-22],[s*23,-28],[s*24,-36]],"#3f2925",4);
        line(c,[[s*12,-26],[s*4,-31]],"#3f2925",3.8);
        line(c,[[s*7,-9],[s*13,-22],[s*11,-37]],"#bb844f",2.5);
        line(c,[[s*13,-22],[s*23,-28],[s*24,-36]],"#bb844f",2);
        line(c,[[s*12,-26],[s*4,-31]],"#bb844f",1.8);
      }
    }
    if(damage){line(c,[[-14,-5],[-10,-2],[-12,1]],"#122230",1.6);if(damage>1)line(c,[[7,-10],[10,-5],[6,-3]],"#122230",1.5)}
    c.restore();
  }
  const seeded=(i)=>{let v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  function tree(c,x,y,w,h,bulbs=false){
    c.fillStyle="#1a4453";c.fillRect(x-2,y-h*.18,4,h*.18);
    for(let i=0;i<3;i++){const t=i/3,base=y-h*.1-t*h*.25;poly(c,[[x-w*(1-t)/2,base],[x,base-h*.48],[x+w*(1-t)/2,base]],i===0?"#173a48":"#235466");poly(c,[[x-w*(1-t)/2,base],[x,base-h*.46],[x-w*.16,base-h*.02]],"#adcbd0")}
    if(bulbs){circle(c,x-8,y-h*.32,2,"#fbc66c");circle(c,x+7,y-h*.44,2,"#ff817c");circle(c,x,y-h*.64,2,"#9ee0d5")}
  }
  // Background art is purely visual. All three worlds use the original
  // groundY contour, so neither projectile nor tank physics changes.
  function themeForLevel(level){return level>=11?"moon":level>=6?"purple":"winter"}
  const sceneArt={};
  if(typeof Image!=="undefined"){
    for(const [theme,src] of Object.entries({purple:"assets/purple-planet.webp",moon:"assets/lunar-surface.webp"})){
      const img=new Image();img.src=src;sceneArt[theme]=img;
    }
  }
  function worldScenery(c,W,H,groundY,theme){
    const purple=theme==="purple";
    const fallback=c.createLinearGradient(0,0,0,H);
    fallback.addColorStop(0,purple?"#160b35":"#060e20");
    fallback.addColorStop(.65,purple?"#462352":"#192737");
    fallback.addColorStop(1,purple?"#5f3c78":"#364250");
    c.fillStyle=fallback;c.fillRect(0,0,W,H);
    const art=sceneArt[theme];
    if(art&&art.complete&&art.naturalWidth>0){
      const scale=Math.max(W/art.naturalWidth,H/art.naturalHeight),sw=art.naturalWidth*scale,sh=art.naturalHeight*scale;
      c.drawImage(art,(W-sw)/2,(H-sh)/2,sw,sh);
      // Keep the first-person playfield easy to read over the scenic art.
      c.fillStyle=purple?"#140c2a25":"#07132220";c.fillRect(0,0,W,H);
    }else{
      for(let i=0;i<64;i++){let x=seeded(i+603)*W,y=seeded(i+765)*H*.58;circle(c,x,y,i%13===0?1.25:.65,purple?"#d9a4f2bb":"#dfecf0aa")}
      const cx=740,cy=85,r=purple?43:34;
      circle(c,cx,cy,r,purple?"#9470c7":"#71a6d4");
      if(purple){c.save();c.translate(cx,cy);c.rotate(-.30);c.strokeStyle="#e0b1edcc";c.lineWidth=4;c.beginPath();c.ellipse(0,0,71,15,0,0,Math.PI*2);c.stroke();c.restore()}
      else{poly(c,[[720,72],[737,60],[748,67],[745,86],[732,91],[728,103],[717,91]],"#a7c7bd");poly(c,[[753,91],[767,85],[771,99],[762,107]],"#b9d5d2")}
      const points=[[0,260],[0,209],[102,162],[202,221],[315,173],[410,215],[530,162],[648,218],[760,185],[900,210],[900,H],[0,H]];
      poly(c,points,purple?"#4b285d":"#333d4c");
    }
    // The outline is the actual collision surface used by the existing game.
    c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=3)c.lineTo(x,groundY(x));c.lineTo(W,H);c.closePath();
    const ground=c.createLinearGradient(0,235,0,H);
    ground.addColorStop(0,purple?"#8963ac":"#a3aeb6");
    ground.addColorStop(.48,purple?"#5b3b76":"#6f7d8a");
    ground.addColorStop(1,purple?"#392747":"#35434f");
    c.fillStyle=ground;c.fill();
    c.save();c.clip();
    if(purple){
      for(let i=0;i<98;i++){
        const x=seeded(i+2600)*W,y=groundY(x)+8+seeded(i+2900)*(H-groundY(x)-8);
        c.fillStyle=i%4===0?"#d4a6f166":"#301b4c66";
        c.fillRect(x,y,2+seeded(i+3300)*9,1+seeded(i+3450)*2);
      }
      // Embedded crystal seams decorate only the solid foreground.
      for(let i=0;i<12;i++){
        const x=seeded(i+3601)*W,y=groundY(x)+18+seeded(i+3702)*23;
        line(c,[[x,y],[x+6,y+3],[x+13,y+2],[x+18,y+7]],"#b28ac65c",1.5);
      }
    }else{
      for(let i=0;i<24;i++){
        const x=seeded(i+4103)*W,y=groundY(x)+13+seeded(i+4204)*(H-groundY(x)-12);
        const rx=7+seeded(i+4405)*23,ry=2+seeded(i+4506)*6;
        c.fillStyle="#29374652";c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
        c.strokeStyle="#bac7ce65";c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI);c.stroke();
      }
      for(let i=0;i<64;i++){
        const x=seeded(i+4601)*W,y=groundY(x)+8+seeded(i+4701)*(H-groundY(x)-8);
        c.fillStyle=i%4===0?"#c5cdd16a":"#25323c52";c.fillRect(x,y,2+seeded(i+4800)*6,1);
      }
    }
    c.restore();
    c.beginPath();for(let x=0;x<=W;x+=3){const y=groundY(x);if(x===0)c.moveTo(x,y);else c.lineTo(x,y)}
    c.strokeStyle=purple?"#e2b2f7":"#d7e2e8";c.lineWidth=3;c.stroke();
    c.save();c.textAlign="center";c.font="bold 11px monospace";c.fillStyle=purple?"#f0ccff":"#e0ecfa";
    c.fillText(purple?"PURPLE PLANET · ½ g":"LUNAR SURFACE · ⅙ g",W/2,24);c.restore();
  }
  function scenery(c,W,H,g,groundY,time,level=1){
    const theme=themeForLevel(level);
    if(theme!=="winter"){worldScenery(c,W,H,groundY,theme);return}

    let sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#15314a");sky.addColorStop(.68,"#45758a");sky.addColorStop(1,"#b9d4d7");c.fillStyle=sky;c.fillRect(0,0,W,H);
    for(let i=0;i<74;i++){let x=seeded(i+2)*W,y=seeded(i+145)*H*.56;circle(c,x,y,i%11===0?1.5:.65,i%11===0?"#e7f0d7":"#b3cdd1aa")}
    circle(c,745,70,28,"#eee8ca");circle(c,735,63,3,"#dcd9c2");circle(c,755,81,5,"#dcd9c2");
    poly(c,[[0,250],[0,171],[115,100],[228,204],[310,122],[426,210],[542,124],[665,220],[763,135],[900,210],[900,350],[0,350]],"#31566d");
    poly(c,[[0,250],[93,184],[175,224],[292,149],[408,222],[520,185],[615,242],[731,176],[900,238],[900,350],[0,350]],"#3c6b7d");
    poly(c,[[79,124],[115,100],[152,143],[116,131],[102,142]],"#afcbd0");poly(c,[[272,160],[310,122],[350,167],[310,152],[297,168]],"#b4d0d1");poly(c,[[505,157],[542,124],[581,156],[551,146],[536,166]],"#b4d0d1");
    for(let i=0;i<31;i++){let x=i*34-15+seeded(i+60)*10,y=groundY(x)+3;tree(c,x,y,20+seeded(i+100)*24,40+seeded(i+77)*35,i%6===0)}
    c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=3)c.lineTo(x,groundY(x));c.lineTo(W,H);c.closePath();
    let snow=c.createLinearGradient(0,220,0,H);snow.addColorStop(0,"#dae8e7");snow.addColorStop(1,"#7494a5");c.fillStyle=snow;c.fill();
    c.beginPath();for(let x=0;x<=W;x+=3){let y=groundY(x);if(x===0)c.moveTo(x,y);else c.lineTo(x,y)}c.strokeStyle="#eff6f0";c.lineWidth=4;c.stroke();
    for(let i=0;i<112;i++){let x=seeded(i+120)*W,y=groundY(x)+8+seeded(i+200)*(H-groundY(x)-8);c.fillStyle=i%3===0?"#dcecee80":"#537b8f45";c.fillRect(x,y,2+seeded(i+333)*5,1)}
    // Gentle snowfall is visual only.
    for(let i=0;i<44;i++){let x=(seeded(i+1001)*W+time*(4+seeded(i+201)*9))%W,y=(seeded(i+1301)*H+time*(8+seeded(i+400)*11))%H;if(y<groundY(x))circle(c,x,y,0.8+seeded(i+500)*1.1,"#f7fcf2aa")}
    c.save();c.font="bold 11px monospace";c.fillStyle="#c6e9ed";c.textAlign="center";c.fillText("WINTER EARTH · 1 g",W/2,24);c.restore();
  }
  function explosion(c,e){
    const t=e.time/e.duration,age=e.time;
    if(t>=1)return;
    c.save();
    const size=e.big?86:25;
    c.globalAlpha=Math.max(0,1-t);
    const r=size*(.1+.9*Math.min(1,t*2.5));
    const glow=c.createRadialGradient(e.x,e.y,0,e.x,e.y,r);glow.addColorStop(0,"#fffce0");glow.addColorStop(.28,"#fff2a5");glow.addColorStop(.57,"#f3a74b");glow.addColorStop(.83,"#e65d45aa");glow.addColorStop(1,"#e65d4500");circle(c,e.x,e.y,r,glow);
    c.strokeStyle="#fff3c9";c.lineWidth=e.big?4:2;c.beginPath();c.arc(e.x,e.y,size*(.12+t*1.3),0,2*Math.PI);c.stroke();
    for(const p of e.particles){const x=e.x+p.vx*age,y=e.y+p.vy*age+e.gravity*.4*age*age;c.fillStyle=p.color;c.fillRect(x,y,p.size,p.size)}
    c.restore();
  }
  window.ArtilleryGraphics={skins,tank,scenery,explosion,themeForLevel};
})();
