(() => {
  'use strict';
  const labs = window.FEEL.labs;
  const mint = '#79ffd6', gold = '#ffc478', dim = '#527481', dark = '#0b1826';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b));
  const knob = (key, en, ja, min, max, step, value, unit, reason, reasonJa) =>
    ({key, label:[en, ja], min, max, step, value, unit, why:[reason, reasonJa]});
  const action = (en, ja) => [{key:'action', label:[en, ja]}];
  function rect(c, x, y, w, h, color, r = 0) {
    c.fillStyle = color;
    if (!r) return c.fillRect(x, y, w, h);
    c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
  }
  function line(c, x, y, X, Y, color, width = 1) {
    c.beginPath(); c.strokeStyle = color; c.lineWidth = width;
    c.moveTo(x,y); c.lineTo(X,Y); c.stroke();
  }
  function label(c, s, x, y, color = dim, size = 14, align = 'left') {
    c.font = '600 ' + size + 'px ui-monospace,monospace';
    c.textAlign = align; c.fillStyle = color; c.fillText(s,x,y);
  }
  function dot(c, x, y, r, color) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle = color; c.fill();
  }
  function shadow(c, x, y, w, h) {
    c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2); c.fillStyle = '#030912'; c.fill();
  }
  function machine(c, x, y, sx = 1, sy = 1, color = mint) {
    c.save(); c.translate(x,y); c.scale(sx,sy);
    rect(c,-27,-39,54,39,'#294754',11);
    rect(c,-27,-42,54,34,color,10);
    rect(c,-18,-34,36,17,'#101e36',5);
    rect(c,-12,-30,5,7,'#f5fff9',2);
    rect(c,7,-30,5,7,'#f5fff9',2);
    rect(c,-20,-9,11,9,color,2); rect(c,9,-9,11,9,color,2);
    line(c,0,-43,4,-51,dim,2); dot(c,4,-51,3,gold);
    c.restore();
  }
  function stage(c, w, h, n, title, on, subtitle) {
    const bg = c.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#0b1829'); bg.addColorStop(1,'#13283a');
    rect(c,0,0,w,h,bg);
    for (let x=24; x<w; x+=24) line(c,x,70,x,h-40,'#14283a');
    for (let y=82; y<h-38; y+=24) line(c,0,y,w,y,'#172e40');
    rect(c,14,14,w-28,50,'#091223',7);
    rect(c,24,25,33,27,'#203348',5);
    label(c,n,40,44,mint,14,'center');
    label(c,title,68,46,'#e2fff9',17);
    dot(c,w-91,39,4,on?mint:gold);
    label(c,on?'FX ON':'FX OFF',w-79,45,on?mint:gold,14);
    rect(c,14,h-39,w-28,24,'#091223',4);
    label(c,subtitle,24,h-22,'#a3c1c9',12);
  }
  function floor(c, w, y) {
    rect(c,15,y,w-30,17,'#0b1523',4);
    line(c,20,y,w-20,y,'#42627a',2);
    for (let x=21;x<w-22;x+=21) line(c,x,y+14,x+10,y+4,'#27384d',2);
  }
  function springDeform(t, durationMs = 180, amount = 26) {
    // t is elapsed seconds; preserve approximate silhouette area.
    const u = Math.max(0, Math.min(1, t * 1000 / Math.max(1, durationMs)));
    const y = 1 - amount / 100 * (1 - u) * Math.cos(u * Math.PI * 2);
    return {x: 1 / y, y};
  }
  labs.push({
    id:'squash-stretch', name:['Squash & stretch','つぶしと伸ばし'],
    tagline:['Let the shape absorb the landing.','着地の重さを形で伝える。'],
    note:['A short deformation turns a rigid collision into a visible transfer of weight. Pivot at the feet and deform only the render, never the collider. Excess squash makes a heavy character look rubbery.',
          '一瞬つぶすと、硬い衝突に重さが出ます。足元を支点にして見た目だけ変え、当たり判定は変えません。つぶしすぎると重いキャラまでゴムのように見えます。'],
    test:['Drop repeatedly with FX on and off. Watch the feet stay planted at impact.',
          'ONとOFFで繰り返し落とし、着地時に足元がずれないことを見比べてください。'],
    params:[
      knob('amount','Compression','圧縮率',0,60,1,26,'%','26% reads at small sprite sizes without swallowing the face.','26%なら小さい絵でも変化が読め、顔がつぶれすぎません。'),
      knob('recoveryMs','Recovery','復元時間',50,420,5,180,'ms','180 ms leaves time to see a quick rebound without delaying gameplay.','180 msなら素早い反動を読め、操作を待たせません。')
    ],
    controls:action('Drop unit','機体を落とす'),
    snippet:p=>springDeform.toString()+'\n\n// Render at the foot pivot after landing:\nconst scale = springDeform(secondsSinceLanding, '+p.recoveryMs+', '+p.amount+');\nctx.save(); ctx.translate(feetX, feetY); ctx.scale(scale.x, scale.y);\ndrawSpriteAtFootOrigin(ctx); ctx.restore();',
    create() {
      let t = Infinity, reduced=false;
      return {
        step(dt,input) { reduced=input.reduced; if(input.pressed.has('action')) t=0; t+=dt; },
        draw(c,w,h,p,on) {
          const falling=t<0.45, impact=t-0.45;
          const y=falling?105+143*(t/0.45)**2:248;
          const scale=on&&!reduced&&impact>=0?springDeform(impact,p.recoveryMs,p.amount):{x:1,y:1};
          stage(c,w,h,'06','DEFORMATION RIG',on,'DROP TEST   /   RENDER PIVOT AT FEET');
          floor(c,w,248);
          line(c,111,105,111,246,dim,2);
          for(let k=0;k<8;k++)line(c,106,105+k*20,k%2?115:122,105+k*20,dim);
          for(let x of [234,406]) {
            rect(c,x-8,94,16,151,'#20364a',3);
            for(let j=108;j<233;j+=18) rect(c,x-3,j,6,6,'#406078',2);
          }
          line(c,234,94,406,94,'#385777',3);
          shadow(c,320,246,34,6);
          machine(c,320,y,scale.x,scale.y);
          dot(c,320,y,3,gold);
          label(c,falling?'DROP':impact>=0&&impact<p.recoveryMs/1000?'CONTACT':'READY',478,172,gold);
          label(c,'Y '+scale.y.toFixed(2),478,196);
        }
      };
    }
  });
  function cubicOut(t) {
    t = Math.max(0, Math.min(1,t));
    return 1 - (1 - t)**3;
  }
  labs.push({
    id:'easing', name:['Easing comparison','イージング比較'],
    tagline:['Same endpoint, different arrival.','同じ終点でも、到着の感触が変わる。'],
    note:['Easing remaps progress, not distance. Ease-out gives a quick response and a soft arrival; ease-in leaves more weight at departure. Long tails can make a menu feel slow even at the same total duration.',
          'イージングは距離ではなく進行率を変えます。アウトはすぐ動き始めて穏やかに止まり、インは出発に重さが出ます。終盤の減速が長いと、同じ所要時間でもメニューが遅く感じられます。'],
    test:['Run three carriers together. The mint, gold and gray routes cover the same distance.',
          '3台を同時に走らせます。青緑・金・灰色の経路はすべて同じ距離です。'],
    controls:action('Run carriers','3台を走らせる'),
    params:[knob('durationMs','Travel duration','移動時間',120,1800,10,580,'ms','580 ms separates the carriers clearly enough to study their timing. Use shorter timing for routine UI.','研究用の580 msなら差を目で追えます。頻繁なUI操作では短くします。')],
    snippet:p=>cubicOut.toString()+'\n\n// elapsedMs resets at the start of each motion.\nconst t = Math.min(1, elapsedMs / '+p.durationMs+');\nconst x = startX + (endX - startX) * cubicOut(t);',
    create() {
      let elapsed=0, started=false, reduced=false;
      return {
        step(dt,input) {
          reduced=input.reduced;
          if(input.pressed.has('action')) {elapsed=0; started=true;}
          if(started)elapsed+=dt;
        },
        draw(c,w,h,p,on) {
          const t=started ? (reduced?1:clamp(elapsed*1000/p.durationMs)) : 0;
          stage(c,w,h,'07','TIMING TRACK',on,'IDENTICAL DISTANCE   /   IDENTICAL DURATION');
          const rows=[['LINEAR',t,'#b5c3d4'],['EASE OUT',on?cubicOut(t):t,mint],['EASE IN',on?t**3:t,gold]];
          rows.forEach(([name,u,col],i)=>{
            const y=119+i*62,x=163+399*u;
            label(c,name,33,y+5,col,13);
            rect(c,163,y-5,399,10,'#244052',5);
            for(let j=0;j<9;j++) line(c,163+j*49.875,y-9,163+j*49.875,y+12,'#3a586b',1);
            line(c,163,y,x,y,col,2);
            rect(c,x-19,y-13,38,22,col,7);
            rect(c,x-11,y-9,20,9,'#14273b',3);
            dot(c,x+8,y+7,4,'#0c1527');dot(c,x-8,y+7,4,'#0c1527');
          });
          label(c,Math.round(t*100)+'%  TIME',560,287,'#abc9d2',13,'right');
        }
      };
    }
  });
  function emitBurst(x,y,count,speed,lifeMs,random=Math.random) {
    return Array.from({length:count},() => {
      const direction=random()*Math.PI*2, rate=speed*(0.45+0.55*random());
      return {x,y,vx:Math.cos(direction)*rate,vy:Math.sin(direction)*rate,age:0,life:lifeMs/1000*(0.55+0.45*random())};
    });
  }
  function pulse(c,x,y,r,color) {c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();}
  labs.push({
    id:'particles', name:['Particle burst','パーティクルバースト'],
    tagline:['A tiny aftermath tells you where the action landed.','一瞬残る粒子で、当たった場所を伝える。'],
    note:['Emit once from the point of contact, not every frame. Vary launch speed and lifetime, then fade each particle out. Too many long-lived particles bury the action or inflate frame cost.',
          '接触点から一度だけ放出します。速度と寿命に差をつけ、粒ごとに消します。多すぎたり長く残りすぎたりすると、アクションが見えづらくなり処理も重くなります。'],
    test:['Pulse the chamber, then vary count and lifetime. OFF keeps the center reaction without debris.',
          'チャンバーを起動し、個数と寿命を変えてみてください。OFFでも中心は反応しますが粒子は出ません。'],
    controls:action('Pulse chamber','チャンバーを起動'),
    params:[
      knob('count','Particles per burst','放出数',1,80,1,24,'','24 sparks read as a burst without hiding a small target.','24個なら小さい対象を覆い隠さずバーストとわかります。'),
      knob('speed','Launch speed','初速',30,350,5,155,'px/s','155 px/s keeps the default burst near its source.','155 px/sなら初期設定では粒子が発生点の近くに収まります。'),
      knob('lifeMs','Maximum life','最大寿命',100,1250,10,460,'ms','460 ms clears the stage before a slow follow-up action.','460 msなら次の操作をする頃には粒子が消えています。')
    ],
    snippet:p=>emitBurst.toString()+'\n\n// When an impact happens:\nlet particles = emitBurst(hitX, hitY, '+p.count+', '+p.speed+', '+p.lifeMs+');\n// Each update (dt in seconds); draw at opacity 1 - age/life.\nparticles = particles.filter(v => {\n  v.age += dt; v.vy += 85 * dt; v.x += v.vx * dt; v.y += v.vy * dt;\n  return v.age < v.life;\n});',
    create() {
      let particles=[], age=Infinity, k=0;
      return {
        step(dt,input,p,on) {
          age+=dt;
          if(input.pressed.has('action')) {
            age=0; ++k;
            let seed=54091;
            const rand=()=> ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
            particles=on&&!input.reduced?emitBurst(320,177,p.count,p.speed,p.lifeMs,rand):[];
          }
          if(!on || input.reduced)particles=[];
          particles=particles.filter(v=>{v.age+=dt;v.vy+=85*dt;v.x+=v.vx*dt;v.y+=v.vy*dt;return v.age<v.life;});
        },
        draw(c,w,h,p,on) {
          stage(c,w,h,'08','SPARK CHAMBER',on,'DETERMINISTIC BURST   /   ONE EMISSION PER PRESS');
          for(let r of [48,73,109])pulse(c,320,177,r,'#29475e');
          for(let i=0;i<24;i++) {
            const a=i*Math.PI/12;
            line(c,320+Math.cos(a)*111,177+Math.sin(a)*111,320+Math.cos(a)*119,177+Math.sin(a)*119,dim,2);
          }
          c.save();c.translate(320,177);c.rotate(Math.PI/4);
          rect(c,-23,-23,46,46,age<0.16?'#ffbe77':'#21404c',5);
          rect(c,-14,-14,28,28,age<0.16?'#ffe3a8':'#71caad',4);
          line(c,-8,-1,8,-1,'#173744',3);line(c,0,-9,0,8,'#173744',3);c.restore();
          particles.forEach((v,i)=>{
            c.globalAlpha=1-v.age/v.life;
            line(c,v.x,v.y,v.x-v.vx*0.035,v.y-v.vy*0.035,i%3?mint:gold,i%4?3:5);
          });
          c.globalAlpha=1;
          label(c,'ACTIVE '+particles.length,26,101,mint);
          label(c,'PULSE '+k,614,100,dim,14,'right');
        }
      };
    }
  });
  function launchOffset(seconds, windupMs=115, recoilPx=28, dashPx=206, travelMs=240) {
    const ms=Math.max(0,seconds*1000);
    if(ms<windupMs) return -recoilPx*(ms/windupMs)**2;
    const t=Math.min(1,(ms-windupMs)/Math.max(travelMs,1));
    return -recoilPx+(recoilPx+dashPx)*(1-(1-t)**3);
  }
  labs.push({
    id:'anticipation', name:['Anticipation','予備動作'],
    tagline:['Show the load before releasing the force.','力を解放する前に、ためを見せる。'],
    note:['A quick movement in the opposite direction makes the main motion legible and deliberate. Telegraph the windup immediately or it feels like lag. Keep longer windups for moves the player can plan around.',
          '逆向きの小さな動きが、本動作の向きと意図を伝えます。押した瞬間に予備動作を見せないと入力遅延に感じられます。長い予備動作は先読みして使う技に向いています。'],
    test:['Compare the sled reversing and accelerating with FX on, then the direct launch with FX off.',
          'ONのときの引いてから加速する動きと、OFFでいきなり発進する動きを比べます。'],
    controls:action('Launch sled','台車を発進'),
    params:[
      knob('windupMs','Windup time','予備動作時間',0,450,5,115,'ms','115 ms is perceptible yet short enough to stay responsive on a committed move.','115 msなら見える長さがあり、出し切るタイプの技でも待ちすぎません。'),
      knob('recoilPx','Pullback distance','引き距離',0,70,1,28,'px','28 px stands out against a 54 px sled without moving it off the pad.','台車の幅54 pxに対して28 pxなら、台座を外れず動きが伝わります。')
    ],
    snippet:p=>launchOffset.toString()+'\n\n// Start elapsedSeconds at zero on the input frame.\nconst renderX = startX + launchOffset(elapsedSeconds, '+p.windupMs+', '+p.recoilPx+', 206, 240);\n// In a game, resolve damage or apply velocity at the windup boundary, once.',
    create() {
      let t=-1, reduced=false;
      return {
        step(dt,input) { reduced=input.reduced; if(input.pressed.has('action'))t=0; if(t>=0)t+=dt; },
        draw(c,w,h,p,on) {
          const active=on&&!reduced, windup=active?p.windupMs:0;
          const dash=t<0?0:reduced?206:launchOffset(t,windup,active?p.recoilPx:0);
          const phase=t<0?'READY':t*1000<windup?'LOAD':t*1000<windup+240?'DASH':'ARRIVED';
          stage(c,w,h,'11','LAUNCH RAIL',on,'REVERSE TO LOAD   /   FORWARD TO RELEASE');
          floor(c,w,242);
          for(let x=69;x<533;x+=24) {
            line(c,x,231,x,242,'#42637a');dot(c,x,239,2,'#67838f');
          }
          rect(c,116,211,90,28,'#24425a',7);
          rect(c,353,221,37,20,'#24425a',5);
          line(c,165,124,165,211,'#375e72',1);
          line(c,371,124,371,220,'#375e72',1);
          label(c,'PAD',165,116,mint,14,'center');
          label(c,'TARGET',371,116,gold,14,'center');
          const x=165+dash;
          shadow(c,x,240,33,5);
          if(phase==='DASH'&&active){
            for(let i=1;i<=4;i++)line(c,x-42-i*17,210+i*4,x-22-i*12,210+i*4,'#3d807e',2);
          }
          if(phase==='LOAD') {
            line(c,x+18,218,183,218,gold,3);
            for(let z=x+20;z<180;z+=6)line(c,z,214,z,222,gold,1);
          }
          machine(c,x,238,1,phase==='LOAD'?.88:1,phase==='LOAD'?gold:mint);
          rect(c,493,132,104,76,'#0e2133',6);
          label(c,'STATE',545,155,dim,12,'center');
          label(c,phase,545,184,phase==='LOAD'?gold:mint,15,'center');
        }
      };
    }
  });
  function popScale(t, amount=12) {
    // Ease to the peak at 68% of the duration, then settle with zero terminal speed.
    t=Math.max(0,Math.min(1,t));
    const peak=1+amount/100;
    if(t<0.68)return 0.72+(peak-0.72)*(1-(1-t/0.68)**3);
    const u=(t-0.68)/0.32;
    return peak+(1-peak)*(u*u*(3-2*u));
  }
  labs.push({
    id:'ui-pop', name:['UI pop & overshoot','UIポップとオーバーシュート'],
    tagline:['Make a reward land, then give it room to rest.','獲得を弾ませ、すぐ読みやすい位置に戻す。'],
    note:['Pop around the visual center without changing layout or hitboxes. A small overshoot highlights a reward; repeated or oversized pops make ordinary UI tiring. Respect reduced-motion settings.',
          '見た目の中心を軸に拡縮し、レイアウトや当たり判定は動かしません。小さな行き過ぎは報酬を強調できますが、大きすぎたり毎回使ったりすると疲れます。動きの軽減設定も尊重します。'],
    test:['Reveal the token with the effect off, then on. Compare the moving edge with the fixed size guide.',
          'OFFとONでトークンを表示し、輪郭と固定のサイズガイドを見比べてください。'],
    controls:action('Reveal token','トークンを表示'),
    params:[
      knob('amount','Overshoot','拡大の行き過ぎ',0,50,1,12,'%','12% is visible beside a guide while the label remains easy to follow.','12%ならガイドとの差が読め、文字も追いやすくなります。'),
      knob('durationMs','Pop duration','演出時間',90,850,10,280,'ms','280 ms allows one readable overshoot and settle.','280 msなら1回の弾みと収束を読み取れます。')
    ],
    snippet:p=>popScale.toString()+'\n\n// Compute each frame; apply only to the inner visual element.\nconst motionOff = matchMedia("(prefers-reduced-motion: reduce)").matches;\nconst s = motionOff ? 1 : popScale(elapsedMs / '+p.durationMs+', '+p.amount+');\ninnerElement.style.transform = "scale(" + s + ")";',
    create() {
      let age=-1, reduced=false;
      return {
        step(dt,input) { reduced=input.reduced; if(input.pressed.has('action'))age=0; if(age>=0)age+=dt; },
        draw(c,w,h,p,on) {
          const t=clamp(age*1000/p.durationMs);
          const s=on&&!reduced?popScale(t,p.amount):1;
          stage(c,w,h,'12','REWARD TERMINAL',on,'VISUAL TRANSFORM ONLY   /   FIXED SIZE GUIDE');
          rect(c,177,102,286,151,'#0e1c2f',14);
          c.save(); c.setLineDash([4,6]);c.strokeStyle='#4f788c';c.lineWidth=2;
          c.strokeRect(250,118,140,116);c.restore();
          if(age>=0) {
            c.save();c.translate(320,176);c.scale(s,s);
            rect(c,-65,-55,130,109,'#152c3b',17);
            rect(c,-63,-54,126,103,'#387466',15);
            rect(c,-60,-52,120,99,'#142c37',14);
            c.save();c.translate(0,-12);c.rotate(Math.PI/4);
            rect(c,-21,-21,42,42,'#b97750',7);rect(c,-19,-23,38,38,gold,6);
            rect(c,-13,-17,26,26,'#f3a64f',5);
            line(c,-6,-10,6,-10,'#ffe5b2',2);
            line(c,3,-5,3,3,'#ffe5b2',2);c.restore();
            label(c,'TOKEN +1',0,38,mint,13,'center');
            c.restore();
          } else label(c,'PRESS TO REVEAL',320,181,dim,13,'center');
          label(c,'SCALE '+(age<0?'—':s.toFixed(2))+'×',320,284,age>=0?mint:dim,14,'center');
        }
      };
    }
  });
})();
