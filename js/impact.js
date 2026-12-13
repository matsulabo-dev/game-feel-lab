(() => {
  'use strict';
  const action = [{key:'action', label:['Strike / replay', '打撃・再生']}];
  const pair = (en,ja) => [en,ja];
  const slider = (key, en, ja, min, max, step, value, unit, why) =>
    ({key,label:pair(en,ja),min,max,step,value,unit,why});
  const lab = (id, name, tagline, note, test, params, snippet) =>
    ({id,name,tagline,note,test,params,snippet,controls:action,create:() => arena(id)});
  const registry = window.FEEL.labs;
  registry.push(
    lab('impact-stop',pair('Hitstop','ヒットストップ'),
      pair('Give contact a beat of its own.','当たった瞬間に、ひと呼吸。'),
      pair('World motion freezes at contact, while the reaction overlay and the clock keep moving. The gap gives the eye time to register the hit. A long pause on every weak hit starts to feel like dropped input.',
        '接触時だけ世界の時間を止め、反応の表示と時計は動かします。止まる一瞬が当たりを伝えますが、弱い攻撃まで長く止めると入力が詰まったように感じます。'),
      pair('Strike and watch the WORLD bar lag behind REAL. Replay with feel off to see the same strike without a pause.',
        '打撃後に WORLD のバーが REAL より遅れるのを確認。OFF で同じ打撃を再生すると止まりません。'),
      [slider('stopMs','World freeze','世界の停止',0,220,5,80,'ms',
        pair('80 ms is about five frames at 60 Hz: visible on a solid hit without swallowing the recovery. Start at 60–120 ms for pronounced contacts.',
             '80 ms は 60 Hz で約5フレーム。強打は読めて、戻り動作も潰れにくい値です。強い接触なら 60〜120 ms を起点に。'))],
      p => 'const hitstopSeconds = '+p.stopMs+' / 1000;\nlet freezeLeft = 0;\n\nfunction onContact() {\n  freezeLeft = Math.max(freezeLeft, hitstopSeconds);\n}\n\n// Call once per frame with real elapsed seconds.\nfunction frame(dt, updateWorld, updateFX, render) {\n  const blocked = Math.min(dt, freezeLeft);\n  freezeLeft -= blocked;\n  if (dt > blocked) updateWorld(dt - blocked);\n  updateFX(dt); // UI, particles and input collection use real time.\n  render();\n}\n// Hook onContact into a confirmed hit. Collect inputs outside updateWorld.'),
    lab('trauma-shake',pair('Trauma shake','トラウマ式シェイク'),
      pair('A sharp jolt, then a quiet landing.','鋭く揺れて、すっと収まる。'),
      pair('A hit adds trauma to one bounded meter. Camera offset follows trauma squared, and continuous waves drift back toward zero. Keep the HUD still; repeated high trauma can make motion hard to follow.',
        'ヒットで加えたトラウマ量を上限付きで管理し、二乗に応じてカメラを揺らします。波形は滑らかに変化します。HUD を固定し、連続した強い揺れで視認性を落とさないようにします。'),
      pair('Strike twice to compare a fresh jolt with accumulated trauma. The rail and stars move, but the trauma readout stays pinned.',
        '続けて打撃すると揺れが蓄積します。レールや星は揺れますが、トラウマ表示は動きません。'),
      [slider('trauma','Trauma per hit','一撃で加わる量',0,1,.05,.65,'',
         pair('0.65 yields 42% of the maximum travel before another hit. This leaves room for larger impacts.',
              '0.65 の二乗で、単発は最大振幅の約42%。より大きな衝撃との差が残ります。')),
       slider('decay','Trauma decay','減衰速度',.5,6,.1,2.5,'/s',
         pair('At 2.5/s, a single default hit settles in roughly a quarter second. The squared curve fades sooner than the meter.',
              '2.5/s なら初期値の一撃で約0.26秒でゼロに。二乗カーブによって見た目の揺れはそれより早く収まります。')),
       slider('maxOffset','Maximum travel','最大振幅',0,36,1,18,'px',
         pair('18 px is an upper bound in this 640 px-wide world, not the single-hit offset. Scale down for smaller projected worlds.',
              '18 px は幅640 px の世界での上限で、通常の一撃の移動量ではありません。表示世界が狭い場合は縮めます。'))],
      p => 'const shake = { trauma: 0, time: 0 };\nconst perHit = '+p.trauma+', decay = '+p.decay+', maxOffset = '+p.maxOffset+';\n\nfunction addTrauma() {\n  shake.trauma = Math.min(1, shake.trauma + perHit);\n}\n\nfunction shakeOffset(dt, reduceMotion = false) {\n  shake.trauma = Math.max(0, shake.trauma - decay * dt);\n  shake.time += dt;\n  const a = reduceMotion ? 0 : maxOffset * shake.trauma ** 2;\n  const t = shake.time;\n  return { x: Math.sin(61*t) * a, y: Math.sin(73*t + 1) * a * .7 };\n}\n// Tick with seconds; move only the rendered world, never collision geometry or HUD.'),
    lab('knockback',pair('Knockback','ノックバック'),
      pair('Show direction and weight through displacement.','動く方向と距離で、打撃の重さを見せる。'),
      pair('An impulse gives the target a short, readable arc. It continues under gravity even after the strike has ended. Too much lateral travel repeatedly takes targets out of range and breaks follow-ups.',
        '瞬間的に速度を与え、重力で短い弧を描きます。打撃が終わっても相手の移動が続くので、力の向きを読み取れます。横移動が長すぎると追撃が届きません。'),
      pair('Watch the remaining trail and compare the target’s landing point with feel off. Replay starts at the same position.',
        '移動の軌跡と着地点を OFF のときと比較します。再生のたびに同じ位置から始まります。'),
      [slider('push','Horizontal impulse','横方向の初速',0,600,10,290,'px/s',
         pair('290 px/s with this damping gives a visible shove without sending the target across the entire stage.',
              'この減衰で 290 px/s なら押された方向が見え、ステージ全体を横切るほどには飛びません。')),
       slider('lift','Vertical impulse','上方向の初速',0,420,10,190,'px/s',
         pair('190 px/s against 1,080 px/s² of gravity gives a compact, readable rise of about 17 px.',
              '重力 1,080 px/s² に対して 190 px/s なら約17 px 上がり、短い弧になります。'))],
      p => 'function applyKnockback(body, direction) {\n  body.vx = direction * '+p.push+';\n  body.vy = -'+p.lift+'; // Canvas y increases downward.\n}\n\nfunction stepKnockback(body, dt, floorY) {\n  body.x += body.vx * dt;\n  body.vx *= Math.exp(-5 * dt);\n  body.vy += 1080 * dt;\n  body.y += body.vy * dt;\n  if (body.y >= floorY) {\n    body.y = floorY;\n    body.vy = 0;\n  }\n}\n// Initialize {x,y,vx,vy}; use a collision resolver for walls and use dt in seconds.'),
    lab('damage-flash',pair('Damage flash','ダメージフラッシュ'),
      pair('A clean hit signal, contained to the target.','命中の合図を、対象だけに灯す。'),
      pair('Tint only the damaged target, then fade to its rest color. This demo merges repeated hits during the pulse instead of stacking flashes. Long or strong tints hide the silhouette that players need to read.',
        'ダメージを受けた対象だけを着色し、徐々に元の色へ戻します。点灯中の連続ヒットは明滅を重ねません。長すぎたり強すぎたりすると、対象の形が読みにくくなります。'),
      pair('Strike and look at the drone’s armor, not the background. Reduced motion replaces the pulse with a steady, short hit marker.',
        '打撃時に背景ではなく機体の装甲を見ます。動きを抑える設定では、代わりに短い固定マーカーを表示します。'),
      [slider('tintMs','Tint duration','着色時間',30,300,5,110,'ms',
         pair('110 ms keeps the cue readable after the impact while leaving most of the recovery in the original color.',
              '110 ms なら命中直後の合図は見えつつ、硬直の大部分では元の色へ戻れます。')),
       slider('tintMix','Tint strength','着色の強さ',0,70,5,55,'%',
         pair('55% leaves room for plate shading and outlines. Use a colored tint, not a full-white blink.',
              '55% なら装甲の陰影や輪郭を残せます。真っ白に点滅させず、色で伝えます。'))],
      p => 'const cue = { remaining: 0, cooldown: 0 };\nconst tintSeconds = '+p.tintMs+' / 1000;\n\nfunction confirmDamage() {\n  if (cue.cooldown > 0) return;\n  cue.remaining = tintSeconds;\n  cue.cooldown = Math.max(.34, tintSeconds);\n}\n\nfunction damageCue(dt, reduceMotion = false) {\n  cue.remaining = Math.max(0, cue.remaining - dt);\n  cue.cooldown = Math.max(0, cue.cooldown - dt);\n  const ratio = cue.remaining / tintSeconds;\n  return { tintAlpha: reduceMotion ? 0 : '+(p.tintMix/100)+' * ratio ** .7,\n           showMarker: reduceMotion && ratio > 0 };\n}\n// Blend a colored tint inside the sprite mask. Never flash the whole screen.')
  );

  const STAGE_Y = 273;
  const TARGET = 385;
  const PALETTE = {
    'impact-stop':['#fa9a55','#412a35','01 / IMPULSE RAIL'],
    'trauma-shake':['#a59aff','#2b2752','02 / SEISMIC RAIL'],
    'knockback':['#78ecd0','#164044','03 / KINETIC RAIL'],
    'damage-flash':['#ff8bab','#432342','04 / SIGNAL RAIL']
  };
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  function trace(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const pt of points.slice(1)) ctx.lineTo(...pt);
    ctx.closePath();
  }
  function poly(ctx, points, fill, stroke) {
    trace(ctx,points);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle=stroke; ctx.stroke(); }
  }
  function line(ctx, x1,y1,x2,y2, color) {
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.stroke();
  }

  // Static scene is baked once per lab, not rebuilt every physics tick.
  function backdrop(id,w=640,h=352) {
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    const ctx=c.getContext('2d');
    const [accent,muted]=PALETTE[id];
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#090e21'); sky.addColorStop(.72,muted); sky.addColorStop(1,'#0c1325');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    // Ink-like color grain, fixed to the world to make camera motion visible.
    let seed=38727;
    const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<170;i++){
      const x=rnd()*w,y=52+rnd()*174;
      ctx.fillStyle=i%13===0?accent:'rgba(220,230,255,.27)';
      ctx.fillRect(x,y, i%13===0?2:1, i%13===0?2:1);
    }
    ctx.save();
    ctx.globalAlpha=.27;
    ctx.beginPath();ctx.arc(458,115,46,0,Math.PI*2);ctx.strokeStyle=accent;ctx.stroke();
    for(let i=0;i<8;i++)line(ctx,423+i*2,117+i*4,493-i*2,117+i*4,accent);
    ctx.restore();
    poly(ctx,[[0,228],[0,194],[57,168],[100,191],[158,150],[193,182],[233,174],[275,217],[331,198],[389,206],[438,187],[482,196],[535,159],[586,178],[640,149],[640,228]],'#161934');
    poly(ctx,[[0,250],[0,221],[73,204],[118,217],[159,207],[202,224],[235,212],[268,226],[330,211],[410,222],[480,204],[524,226],[573,197],[640,214],[640,250]],'#10192c');
    // Steel galleries and diagonal braces.
    ctx.fillStyle='#101827';ctx.fillRect(0,240,w,112);
    for(let x=-10;x<w;x+=57){
      ctx.fillStyle='#1a2639'; ctx.fillRect(x,232,8,30);
      poly(ctx,[[x,253],[x+39,237],[x+47,237],[x+8,253]],'#1d2c40');
      ctx.fillStyle=x%3===0?accent:'#355575';ctx.fillRect(x+13,245,3,2);
    }
    ctx.fillStyle='#29354a';ctx.fillRect(0,STAGE_Y,w,3);
    ctx.fillStyle='#151e31';ctx.fillRect(0,STAGE_Y+3,w,14);
    ctx.fillStyle='#0a1020';ctx.fillRect(0,STAGE_Y+17,w,62);
    for(let x=0;x<=w;x+=28){
      line(ctx,x,STAGE_Y+4,x+9,STAGE_Y+13,'#384057');
      if(x%56===0){ctx.fillStyle=accent;ctx.globalAlpha=.42;ctx.fillRect(x+11,STAGE_Y-2,5,2);ctx.globalAlpha=1;}
    }
    for(let x=16;x<w;x+=60){
      ctx.fillStyle='#1b2537';ctx.fillRect(x,STAGE_Y+26,42,32);
      ctx.fillStyle='#0c1528';ctx.fillRect(x+4,STAGE_Y+29,34,23);
      line(ctx,x+7,STAGE_Y+33,x+35,STAGE_Y+33,'#222f46');
    }
    return c;
  }

  function unit(ctx,x,y,phase,accent,tint=0) {
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    const points=[[-29,-23],[-28,-45],[-14,-57],[12,-57],[30,-44],[31,-23],[16,-9],[-12,-9]];
    ctx.fillStyle='#080e18';ctx.beginPath();ctx.ellipse(1,3,34,5,0,0,Math.PI*2);ctx.fill();
    poly(ctx,[[-21,-22],[-12,-23],[-14,-3],[-26,0],[-28,-3]],'#283956','#5b6a84');
    poly(ctx,[[18,-22],[27,-23],[27,-5],[14,0],[11,-3]],'#273553','#596b87');
    poly(ctx,points,'#223454','#7985a6');
    poly(ctx,[[-27,-44],[-14,-55],[13,-55],[28,-44],[14,-43],[-12,-43]],'#3a5274');
    poly(ctx,[[29,-43],[30,-24],[17,-11],[17,-38]],'#132440');
    ctx.fillStyle='#0a1327';ctx.fillRect(-19,-37,35,17);
    ctx.fillStyle=accent;ctx.fillRect(-14,-33,24,4);
    ctx.fillStyle='#d4ecfa';ctx.fillRect(2,-33,6,4);
    ctx.fillStyle='#6585a4';ctx.fillRect(-16,-18,28,3);
    line(ctx,-16,-56,-23,-66,'#60799c');ctx.fillStyle=accent;ctx.fillRect(-25,-68,4,3);
    ctx.globalAlpha=.38+.23*Math.sin(phase*3);ctx.fillRect(21,-29,5,3);ctx.globalAlpha=1;
    if(tint>0){
      trace(ctx,points);
      ctx.clip();ctx.fillStyle='#e75586';ctx.globalAlpha=tint;
      ctx.fillRect(-35,-65,70,60);
      ctx.fillStyle='#ffb5cb';ctx.globalAlpha=tint*.36;
      ctx.fillRect(-27,-53,53,9);
    }
    ctx.restore();
  }
  function ram(ctx,x,y,accent) {
    ctx.save();ctx.translate(Math.round(x),y);
    poly(ctx,[[-70,-3],[-62,-13],[-19,-13],[-13,-1]],'#16283b','#354d66');
    poly(ctx,[[-65,-12],[-65,-37],[-54,-50],[-28,-50],[-17,-40],[-17,-13]],'#314663','#6a819c');
    ctx.fillStyle='#131e31';ctx.fillRect(-57,-37,35,16);
    for(let x=-54;x<-26;x+=8){ctx.fillStyle='#365574';ctx.fillRect(x,-34,3,11);}
    poly(ctx,[[-19,-34],[-9,-40],[24,-40],[28,-34],[23,-23],[-17,-23]],'#4a6381','#90a5bb');
    poly(ctx,[[23,-42],[35,-41],[40,-36],[40,-23],[29,-20],[24,-24]],'#243953','#9ab2c7');
    ctx.fillStyle=accent;ctx.fillRect(32,-37,4,12);
    ctx.restore();
  }

  function arena(id) {
    const still=backdrop(id);
    const [accent,muted,station]=PALETTE[id];
    let real=0,world=0,pending=false,contact=false,rel=0,freeze=0,fx=-1;
    let x=TARGET,y=STAGE_Y,vx=0,vy=0,trauma=0,tint=0,cooldown=0,reduced=false;
    let tracePts=[], trailTick=0, readTimer=0, readOn=true;
    const isStop=id==='impact-stop', isShake=id==='trauma-shake';
    const isKnock=id==='knockback', isFlash=id==='damage-flash';
    function hit(p,on) {
      fx=0;
      if(!on) return;
      if(isStop)freeze=p.stopMs/1000;
      if(isShake)trauma=clamp(trauma+p.trauma,0,1);
      if(isKnock){vx=p.push;vy=-p.lift;trailTick=0;}
      if(isFlash && cooldown<=0){ tint=p.tintMs/1000;cooldown=Math.max(.34,tint); }
    }
    function step(dt,input,p,on) {
      reduced=Boolean(input.reduced);
      readOn=on;
      readTimer=Math.max(0,readTimer-dt);
      if(!on){freeze=0;trauma=0;tint=0;}
      if(input.pressed.has('action') && (!pending || (isShake && contact))){
        pending=true;contact=false;rel=0;real=0;world=0;freeze=0;fx=-1;readTimer=1.55;
        if(isKnock){x=TARGET;y=STAGE_Y;vx=0;vy=0;tracePts=[];}
      }
      cooldown=Math.max(0,cooldown-dt);
      tint=Math.max(0,tint-dt);
      trauma=Math.max(0,trauma-(p.decay||0)*dt);
      if(fx>=0)fx+=dt;
      if(pending) {
        real+=dt;
        const notFrozen=dt-Math.min(dt,freeze);
        freeze=Math.max(0,freeze-dt);
        world+=notFrozen;
        rel+=notFrozen;
        if(!contact && rel>=.22){contact=true;hit(p,on);}
        if(isKnock && contact && on) {
          x+=vx*notFrozen;vx*=Math.exp(-5*notFrozen);
          vy+=1080*notFrozen;y=Math.min(STAGE_Y,y+vy*notFrozen);
          if(y===STAGE_Y)vy=0;
          trailTick+=dt;
          if(trailTick>=.035 && (Math.abs(vx)>5 || y<STAGE_Y)) {
            trailTick=0;tracePts.push([x,y]);
            if(tracePts.length>18)tracePts.shift();
          }
        }
        if(real>=1.35)pending=false;
      }
    }
    function draw(ctx,w,h,p,on) {
      const a=on&&isShake&&!reduced ? p.maxOffset*trauma**2 : 0;
      ctx.drawImage(still,0,0,w,h);
      ctx.save();
      ctx.translate(Math.sin(real*61)*a,Math.sin(real*73+1)*a*.7);
      ctx.drawImage(still,0,0,w,h);
      const advance=contact
        ? 152*(1-clamp((rel-.22)/.31,0,1)**.73)
        : 152*clamp(rel/.22,0,1)**2;
      ram(ctx,164+advance,STAGE_Y,accent);
      if(tracePts.length && on) {
        ctx.save();
        tracePts.forEach(([tx,ty],i)=>{
          ctx.globalAlpha=.14+.35*i/tracePts.length;
          ctx.fillStyle=accent;ctx.fillRect(tx,ty-39,5,3);
        });
        ctx.restore();
      }
      const tintRatio=on&&isFlash&&tint>0 ? clamp(tint/(p.tintMs/1000),0,1):0;
      unit(ctx,x,y,world,accent,reduced?0:p.tintMix/100*tintRatio**.7 || 0);
      if(reduced && tintRatio>0) {
        ctx.fillStyle='#e75586';ctx.fillRect(x-3,y-76,6,6);
        ctx.fillStyle='#ffcada';ctx.fillRect(x-1,y-75,2,2);
      }
      if(fx>=0&&fx<.24&&!reduced) {
        const f=fx/.24;
        ctx.save();ctx.translate(TARGET-28,STAGE_Y-34);
        ctx.globalAlpha=(1-f)*.64;
        for(let j=0;j<8;j++){
          const theta=j*Math.PI*.25+.27;
          const u=6+24*f+(j%3)*3*f, v=u+7*(1-f);
          line(ctx,Math.cos(theta)*u,Math.sin(theta)*u,Math.cos(theta)*v,Math.sin(theta)*v,accent);
        }
        ctx.restore();
      }
      ctx.restore();
      ctx.textAlign='left';
      ctx.font='11px ui-monospace, monospace';
      ctx.fillStyle=accent;ctx.fillText(station,28,37);
      ctx.strokeStyle='#5c688a';ctx.strokeRect(27.5,48.5,185,31);
      if(isStop) {
        for(const [i,[label,t]] of [['REAL',real],['WORLD',world]].entries()){
          ctx.fillStyle='#b2bfd9';ctx.fillText(label,35,61+i*11);
          ctx.fillStyle='#252d48';ctx.fillRect(79,55+i*11,86,5);
          ctx.fillStyle=i?accent:'#91a2c8';ctx.fillRect(79,55+i*11,86*clamp(t/1.55,0,1),5);
          ctx.fillStyle='#b2bfd9';ctx.fillText(String(Math.round(t*1000)).padStart(4,'0'),173,61+i*11);
        }
      } else {
        let label,ratio,v;
        if(isShake){label='TRAUMA';ratio=trauma;v=trauma.toFixed(2);}
        else if(isKnock){label='TRAVEL';ratio=clamp((x-TARGET)/120,0,1);v=Math.round(x-TARGET)+' px';}
        else {label='TINT';ratio=tint>0?clamp(tint/(p.tintMs/1000),0,1):0;v=Math.round(tint*1000)+' ms';}
        ctx.fillStyle='#b2bfd9';ctx.fillText(label,35,68);
        ctx.fillStyle='#252d48';ctx.fillRect(80,61,70,6);
        ctx.fillStyle=accent;ctx.fillRect(80,61,70*ratio,6);
        ctx.fillStyle='#b2bfd9';ctx.fillText(v,155,68);
      }
      ctx.textAlign='right';ctx.fillStyle='#a4b3d0';ctx.fillText(
        on?'FX / ON':'FX / OFF',w-29,37
      );
      ctx.textAlign='left';
    }
    function status(lang) {
      if(!readTimer) return pair('Ready to replay','再生できます')[lang];
      if(!contact) return pair('Strike approaching','接近中')[lang];
      if(!readOn) return pair('Control strike: effect bypassed','比較用の打撃：効果なし')[lang];
      if(isStop) return pair('World delay: ','世界の遅れ：')[lang]+Math.round((real-world)*1000)+' ms';
      if(isKnock) return pair('Target displaced: ','対象の移動：')[lang]+Math.round(x-TARGET)+' px';
      if(isShake) return pair('Trauma added at contact','接触でトラウマを加算')[lang];
      return pair('Target-only hit cue','対象だけに命中を表示')[lang];
    }
    return {step,draw,status};
  }
})();

