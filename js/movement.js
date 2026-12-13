/* Original motion experiments. Physics uses seconds; tuning knobs expose milliseconds. */
(function () {
'use strict';
const labs = window.FEEL.labs;
const FLOOR = 265, EDGE = 252, GAP_END = 350, RUN = 175;
const themes = {
  coyote: {main:'#63f0c8', soft:'#1d8b82', label:'EDGE TRANSIT', code:'M-01', rgb:'99,240,200'},
  buffer: {main:'#f8ad70', soft:'#aa6040', label:'LANDING RELAY', code:'M-02', rgb:'248,173,112'},
  'variable-jump': {main:'#aeb9ff', soft:'#6059a9', label:'THRUST RANGE', code:'M-03', rgb:'174,185,255'}
};
const rgba = (t,a) => 'rgba('+t.rgb+','+a+')';
function line(ctx, x, y, x2, y2, color, width) {
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x2,y2); ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke();
}
function label(ctx, x,y,message,color,size=10) {
  ctx.font = size+'px ui-monospace, monospace'; ctx.fillStyle=color; ctx.fillText(message,x,y);
}
function round(ctx,x,y,w,h,r) {
  ctx.beginPath(); ctx.roundRect(x,y,w,h,r);
}
function block(ctx, x1, x2, y, color, number) {
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x1,y); ctx.lineTo(x2,y); ctx.lineTo(x2,y+31);ctx.lineTo(x2-10,y+41);
  ctx.lineTo(x1+12,y+41);ctx.lineTo(x1,y+29);ctx.closePath();
  ctx.fillStyle='#142536';ctx.fill();ctx.clip();
  const g=ctx.createLinearGradient(0,y,0,y+41);g.addColorStop(0,'#2c4255');g.addColorStop(1,'#111c2b');ctx.fillStyle=g;ctx.fillRect(x1,y,x2-x1,42);
  for(let x=x1+8; x<x2+20; x+=32){line(ctx,x,y+5,x-18,y+30,'#384857',1);ctx.fillStyle='#446276';ctx.fillRect(x,y+12,3,3);}
  ctx.fillStyle='#0e202e';ctx.fillRect(x1,y+26,x2-x1,13);
  ctx.restore();
  line(ctx,x1,y+.5,x2,y+.5,color,1.5);
  label(ctx,x1+12,y+37,number,'#8197a9',9);
}
function scenery(ctx, theme, kind, time) {
  const bg=ctx.createLinearGradient(0,0,0,352);
  bg.addColorStop(0,'#0b1523');bg.addColorStop(.72,'#192b3c');bg.addColorStop(1,'#111e2d');
  ctx.fillStyle=bg;ctx.fillRect(0,0,640,352);
  const halo=ctx.createRadialGradient(477,133,10,477,133,210);
  halo.addColorStop(0,rgba(theme,.23));halo.addColorStop(1,rgba(theme,0));
  ctx.fillStyle=halo;ctx.fillRect(0,0,640,352);
  for(let i=0;i<45;i++){
    const x=(i*157+13)%640,y=(i*53+24)%187;
    ctx.fillStyle=rgba(theme,.13+.28*(.5+.5*Math.sin(time*1.1+i)));ctx.fillRect(x,y,i%9?1:2,i%9?1:2);
  }
  ctx.save();ctx.translate(477,121);
  ctx.strokeStyle=rgba(theme,.25);ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,54,0,Math.PI*2);ctx.stroke();
  const moon=ctx.createLinearGradient(0,-44,30,43);moon.addColorStop(0,rgba(theme,.58));moon.addColorStop(1,rgba(theme,.07));
  ctx.fillStyle=moon;ctx.beginPath();ctx.arc(0,0,44,0,Math.PI*2);ctx.fill();ctx.clip();
  for(let j=-40;j<44;j+=7)line(ctx,-52,j,50,j,rgba(theme,.18),1);
  ctx.restore();
  const peaks=[[0,229],[53,205],[80,215],[137,176],[170,170],[218,208],[293,224],[358,191],[389,202],[445,169],[469,165],[525,202],[574,164],[604,205],[640,186]];
  for(let pass=0;pass<2;pass++){
    ctx.beginPath();ctx.moveTo(0,352);
    peaks.forEach(([x,y],i)=>ctx.lineTo(x,y+pass*(18+i%3*11)));
    ctx.lineTo(640,352);ctx.closePath();ctx.fillStyle=pass?'#172b3b':'#1d3546';ctx.fill();
    ctx.beginPath();peaks.forEach(([x,y],i)=>i?ctx.lineTo(x,y+pass*(18+i%3*11)):ctx.moveTo(x,y+pass*18));ctx.strokeStyle=pass?'#263e52':'#304b5d';ctx.lineWidth=1;ctx.stroke();
  }
  for(let x=24;x<632;x+=31)line(ctx,x,247,320+(x-320)*1.4,352,'#30495d',.4);
  for(let y=248;y<352;y+=12)line(ctx,0,y,640,y,'#30495d',.4);
  line(ctx,24,47,616,47,'#314658',1);
  label(ctx,25,33,theme.code+' / '+theme.label,theme.main,12);
  if(kind==='coyote'){
    block(ctx,25,EDGE,FLOOR,theme.main,'LAB / A');
    block(ctx,GAP_END,610,FLOOR,theme.main,'LAB / B');
    line(ctx,EDGE,126,EDGE,FLOOR,rgba(theme,.45),1);
    label(ctx,EDGE+8,141,'EDGE',theme.main,10);
    line(ctx,EDGE+9,288,GAP_END-9,288,'#49667a',1);
    label(ctx,EDGE+22,286,'TRANSIT','#a0b2be',9);
    line(ctx,518,225,518,FLOOR,'#526d7d',2);
    line(ctx,518,225,552,234,theme.main,2);line(ctx,552,234,518,245,theme.main,2);
  } else if(kind==='buffer'){
    ctx.fillStyle=rgba(theme,.05);ctx.fillRect(274,78,100,FLOOR-78);
    for(const x of [274,374]){
      line(ctx,x,78,x,FLOOR,'#58707e',2);
      for(let y=87;y<FLOOR;y+=19)line(ctx,x+(x<300?-10:0),y,x+(x<300?0:10),y,'#58707e',1);
    }
    block(ctx,25,610,FLOOR,theme.main,'RELAY / CONTACT PLATE');
    ctx.fillStyle=rgba(theme,.2);ctx.fillRect(274,FLOOR-4,100,4);
    line(ctx,273,130,163,130,rgba(theme,.46),1);
    label(ctx,92,134,'RELEASE',theme.main,10);
  } else {
    block(ctx,25,610,FLOOR,theme.main,'THRUST TEST / FLAT DECK');
    const levels=[107,154,207];
    levels.forEach((y,i)=>{
      ctx.save();ctx.setLineDash([4,6]);line(ctx,114,y,516,y,rgba(theme,.33),1);ctx.restore();
      label(ctx,529,y+3,'H'+(3-i),'#8b9ebd',10);
    });
    line(ctx,519,103,519,235,'#657399',1);
    for(let i=0;i<12;i++)line(ctx,519,108+i*11,524,108+i*11,'#657399',1);
  }
}
function rover(ctx, x, y, vy, theme, time) {
  ctx.save();ctx.translate(x,y);
  const rot=Math.max(-.21,Math.min(.22,vy/860));ctx.rotate(rot);
  const eye=5+Math.sin(time*5);
  line(ctx,-7,-23,-12,-31,'#a7bfd0',1.5);ctx.fillStyle=theme.main;ctx.fillRect(-14,-33,4,4);
  ctx.fillStyle='#38566c';round(ctx,-15,-19,29,16,5);ctx.fill();ctx.strokeStyle='#9db7c8';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='#d4e3e7';round(ctx,-8,-26,24,16,5);ctx.fill();
  ctx.fillStyle='#0b1e2d';round(ctx,-4,-24,17,11,3);ctx.fill();
  ctx.fillStyle=theme.main;ctx.fillRect(eye,-21,4,5);
  ctx.fillStyle=theme.soft;ctx.fillRect(-14,-15,5,6);
  for(const xx of [-10,8]){
    ctx.fillStyle='#0a1422';ctx.beginPath();ctx.arc(xx,-4,4.5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#94acbd';ctx.stroke();
    line(ctx,xx-2.5,-4,xx+2.5,-4,theme.main,1);
  }
  ctx.restore();
}
function experiment(kind) {
  const theme=themes[kind];
  const timeLabel = (ms) => (Math.round(ms/5)*5)+' ms';
  let state;
  function reset(active,sample) {
    state={active,sample,time:0,flight:0,lastEdge:null,pending:null,pendingMs:null,elapsedMs:null,trail:[],emitted:false,pulse:0,jump:false,
      x: kind==='buffer'?324:74, y:kind==='buffer'?128:FLOOR,vy:0,ground:kind!=='buffer', done:null, peak:0,
      frame:0,waiting:0};
    if(kind==='variable-jump' && active) launch();
  }
  function launch() {
    state.vy=kind==='variable-jump'?-425:kind==='coyote'?-320:-357;
    state.ground=false;state.jump=true;state.lastEdge=null;state.flight=0;state.pulse=.24;
  }
  reset(false,false);
  return {
    step(dt,input,p,on) {
      const {pressed,released,held}=input;
      if(pressed.has('left')){reset(false,false);return;}
      let starting=false;
      if(pressed.has('right')){reset(true,true);starting=true;}
      else if(pressed.has('action') && (!state.active || state.done)){reset(true,false);starting=true;}
      state.time+=dt;
      if(!state.active || state.done)return;
      state.waiting+=dt; state.flight+=dt;
      state.pulse=Math.max(0,state.pulse-dt);
      let press=pressed.has('action') && !starting;
      if(kind==='coyote'){
        const wasGround=state.ground;
        state.x+=RUN*dt;
        if(state.x>EDGE && state.x<GAP_END && wasGround){
          state.ground=false;state.lastEdge=state.time;
        }
        const since=state.lastEdge===null?null:1000*(state.time-state.lastEdge);
        if(state.sample && since!==null && since>=58 && !state.emitted)press=true;
        if(press && !state.emitted){
          if(since!==null)state.elapsedMs=since;
          if(state.ground || (on && since!==null && since<=p.graceMs+1e-6))launch();
          state.emitted=true;
        }
        if(!state.ground){
          const old=state.y;state.vy+=784*dt;state.y+=state.vy*dt;
          if(state.vy>=0 && old<=FLOOR && state.y>=FLOOR && (state.x<=EDGE || state.x>=GAP_END)){
            state.y=FLOOR;state.ground=true;state.vy=0;
            if(state.x>=GAP_END)state.done='made';
          }
        }
        if(state.y>365)state.done='missed';
      } else if(kind==='buffer'){
        const g=920;
        const eta=state.vy>=0?1000*(Math.sqrt(state.vy*state.vy+2*g*Math.max(0,FLOOR-state.y))-state.vy)/g:Infinity;
        if(state.sample && !state.emitted && eta<=86 && eta>0)press=true;
        if(press && !state.jump){
          if(state.ground)launch();
          else{
            state.pending=state.time;state.emitted=true;
          }
        }
        if(!state.ground){
          const prev=state.y;state.vy+=g*dt;state.y+=state.vy*dt;
          if(state.vy>=0 && prev<=FLOOR && state.y>=FLOOR){
            state.y=FLOOR;state.ground=true;state.vy=0;
            if(state.jump)state.done='rebounded';
            else if(state.pending!==null){
              const age=1000*(state.time-state.pending);state.pendingMs=age;
              if(on && age<=p.bufferMs+1e-6)launch();
              else {state.pending=null;if(state.sample)state.done='expired';}
            }else if(state.sample)state.done='expired';
          }
        }
      } else {
        const isSampleRelease=state.sample && state.flight>=.05 && !state.emitted;
        if((released.has('action') || isSampleRelease || (state.flight>dt && !state.sample && !held.has('action') && !state.emitted)) && state.vy<0){
          if(on)state.vy*=p.cutPercent/100;
          state.emitted=true;state.elapsedMs=state.flight*1000;state.pulse=.16;
        }
        state.x+=325*dt;
        state.vy+=600*dt;state.y+=state.vy*dt;
        if(state.y>=FLOOR && state.vy>0){state.y=FLOOR;state.vy=0;state.done='measured';}
      }
      state.peak=Math.max(state.peak,FLOOR-state.y);
      if(++state.frame%6===0 && state.y<344){
        state.trail.push([state.x,state.y-11]);
        if(state.trail.length>54)state.trail.shift();
      }
    },
    draw(ctx,w,h,p,on) {
      ctx.save();ctx.scale(w/640,h/352);
      scenery(ctx,theme,kind,state.time);
      if(state.trail.length>1){
        ctx.beginPath();state.trail.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        ctx.setLineDash([3,5]);ctx.strokeStyle=rgba(theme,.6);ctx.lineWidth=1.3;ctx.stroke();ctx.setLineDash([]);
      }
      if(kind==='coyote' && state.elapsedMs!==null){label(ctx,EDGE+8,156,'+'+timeLabel(state.elapsedMs),theme.main,12);}
      if(kind==='buffer' && (state.emitted || state.pendingMs!==null)){
        label(ctx,386,228,state.pendingMs===null?'INPUT REGISTERED':'INPUT −'+timeLabel(state.pendingMs),theme.main,11);
      }
      if(kind==='variable-jump' && state.peak>0){
        const peakY=FLOOR-state.peak;
        line(ctx,112,peakY,509,peakY,rgba(theme,.38),1);
        label(ctx,504,Math.min(FLOOR-10,peakY-6),Math.round(state.peak)+' px',theme.main,11);
      }
      if(state.pulse>0) {
        ctx.beginPath();ctx.arc(state.x,state.y-9,39-state.pulse*95,0,Math.PI*2);
        ctx.strokeStyle=rgba(theme,state.pulse*2.4);ctx.lineWidth=1.6;ctx.stroke();
      }
      if(state.y<365)rover(ctx,state.x,state.y,state.vy,theme,state.time);
      ctx.fillStyle='#0b1825';ctx.fillRect(24,318,592,21);
      label(ctx,32,332,on?'FEEL / ON':'FEEL / OFF',on?theme.main:'#9cafbd',11);
      label(ctx,166,332,state.active?(state.sample?'REPLAY / MATCHED INPUT':'MANUAL INPUT'):'STANDBY / READY','#a7bac8',10);
      ctx.restore();
    },
    status(lang) {
      const j=lang===1 || lang==='ja';
      if(state.done==='made')return j?'対岸に着地。':'Reached the far deck.';
      if(state.done==='missed')return j?'着地できず落下。リプレイで比較できます。':'Missed the deck. Replay to compare.';
      if(state.done==='rebounded')return j?'着地で入力が発火。再ジャンプ成功。':'The queued input fired on touchdown.';
      if(state.done==='expired')return j?'着地前の入力は発火せず、そのまま着地。':'The pre-landing input did not fire.';
      if(state.done==='measured')return (j?'ジャンプ高度：':'Apex: ')+Math.round(state.peak)+' px';
      return state.active?(j?'計測中…':'Measuring…'):(j?'入力またはリプレイで開始。':'Use a control or replay to start.');
    }
  };
}
const resetButton={key:'left',label:['Reset','リセット']};
const replayButton={key:'right',label:['Replay','リプレイ']};
const control=label=>[resetButton,replayButton,{key:'action',label}];
labs.push({
 id:'coyote',name:['Coyote time','コヨーテタイム'],
 tagline:['Let the ledge forgive you.','足場を離れた直後のジャンプを救う。'],
 note:['Allow a jump briefly after walking off a ledge. This forgives a late press at the exact moment the player expects to jump; too large a window makes air jumps look accidental.','足場を離れてから短時間だけジャンプを許可します。「まだ飛べる」と思った瞬間の押し遅れを救います。長すぎると空中ジャンプに見えます。'],
 test:['Replay presses 60 ms after the rover leaves the ledge. Try it once with each setting. For manual timing, tap Jump to start rolling, then tap again at the edge.','リプレイは足場を離れて約60ms後に押します。ON/OFFで比較してください。手動ではジャンプを押して走り出し、足場の端でもう一度押します。'],
 params:[{key:'graceMs',label:['Ledge grace','足場を離れた後の猶予'],min:0,max:240,step:10,value:100,unit:'ms',why:['100 ms forgives roughly six frames at 60 Hz without giving a long midair window.','100msは60Hzで約6フレーム。長い空中猶予を与えず、わずかな押し遅れを救います。']}],
 controls:control(['Jump / Start','ジャンプ／開始']),
 snippet:p=>'const graceMs = '+p.graceMs+';\nlet lastGroundMs = -Infinity;\n\n// Call once per physics step after checking ground contact.\n// jumpPressed must be a one-tick press event. jump() applies vertical velocity.\nfunction updateCoyote(nowMs, grounded, jumpPressed, jump) {\n  if (grounded) lastGroundMs = nowMs;\n  if (!jumpPressed || (!grounded && nowMs - lastGroundMs > graceMs)) return false;\n  lastGroundMs = -Infinity; // consume; clear ground contact before the next tick\n  jump();\n  return true;\n}',
 create:()=>experiment('coyote')
},{
 id:'buffer',name:['Jump input buffer','ジャンプ入力バッファ'],
 tagline:['Catch the input before your feet catch up.','足が着く前の入力を受け止める。'],
 note:['Remember one jump press during the approach to landing, then spend it on contact. Short queues feel responsive; long queues turn an abandoned press into a surprise jump.','着地前のジャンプ入力を一つだけ記憶し、接地した瞬間に使います。短い受付は先行入力を助け、長すぎる受付は意図しない再ジャンプを起こします。'],
 test:['Replay drops the rover and presses around 80 ms before touchdown. For manual timing, Jump starts the drop; tap again just above the plate.','リプレイでは着地の約80ms前に押します。手動ではジャンプを押して落下を開始し、着地直前にもう一度押します。'],
 params:[{key:'bufferMs',label:['Input memory','先行入力の保持時間'],min:0,max:260,step:10,value:120,unit:'ms',why:['120 ms catches a deliberate early press while limiting stale input to about seven 60 Hz frames.','120msなら着地を先読みした入力を拾いつつ、60Hzで約7フレーム前までに抑えられます。']}],
 controls:control(['Jump / Drop','ジャンプ／落下']),
 snippet:p=>'const bufferMs = '+p.bufferMs+';\nlet lastPressMs = -Infinity;\n\n// Call after processing collisions, using a monotonic millisecond clock.\nfunction updateJumpBuffer(nowMs, grounded, jumpPressed, jump) {\n  if (jumpPressed) lastPressMs = nowMs;\n  if (!grounded || nowMs - lastPressMs > bufferMs) return false;\n  lastPressMs = -Infinity; // spend once, even if still in contact next tick\n  jump();\n  return true;\n}',
 create:()=>experiment('buffer')
},{
 id:'variable-jump',name:['Variable jump height','可変ジャンプ'],
 tagline:['Give one button a whole range.','一つのボタンで飛び方を作り分ける。'],
 note:['Release jump early to cut upward speed; keep holding for the full arc. A strong cut makes short hops precise, but a nearly instant halt can look or feel jerky.','早く離すと上昇速度を落とし、長押しで高く飛びます。強い減速は小ジャンプを作りやすい一方、急停止に近づくと動きがぎこちなくなります。'],
 test:['Tap Jump, then try holding it through the ascent. Replay uses a fixed 50 ms press, so you can compare its trail and measured apex.','短押しと、頂点までの長押しを比べてください。リプレイは50msの短押しで、軌跡と最高点を比較できます。'],
 params:[{key:'cutPercent',label:['Upward speed kept','離した際に残す上昇速度'],min:10,max:100,step:5,value:45,unit:'%',why:['45% retains a little lift after release while making a short tap visibly different from a hold.','45%なら離した後も少し浮きつつ、短押しと長押しの高さがはっきり分かれます。']}],
 controls:control(['Hold to jump high','長押しで高く飛ぶ']),
 snippet:p=>'const cutMultiplier = '+p.cutPercent/100+';\n\n// Positive Y points down. Call on release, after reading jump input.\n// vx is unaffected; gravity continues to run during the ascent.\nfunction cutJump(vy, jumpReleased, inPlayerJump) {\n  if (jumpReleased && inPlayerJump && vy < 0) return vy * cutMultiplier;\n  return vy;\n}',
 create:()=>experiment('variable-jump')
});
})();

