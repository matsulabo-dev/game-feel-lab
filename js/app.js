(() => {
  'use strict';
  const lex = {
    skip:['Skip to experiment','実験へ移動'], introLabel:['THE INTERACTIVE REFERENCE','触って学ぶゲームフィールリファレンス'],
    title:['Make it <em>feel</em> right.','手ざわりを、<em>設計する。</em>'],
    intro:['Play the difference. Tune the numbers. Take the code.','違いを体感。数値を調整。コードを持ち帰る。'],
    index:['Experiment index','実験一覧'], effect:['EFFECT','効果'], live:['LIVE SIMULATION','実行中のシミュレーション'],
    readout:['What to watch for','観察ポイント'], instrument:['INSTRUMENT / A','調整パネル / A'],
    tuning:['Tuning','数値調整'], reset:['Reset values','初期値に戻す'],
    copyJson:['Copy JSON','JSONをコピー'], copyCode:['Copy code','コードをコピー'],
    motion:['Reduce motion','演出の動きを抑える'], extract:['TAKE IT WITH YOU','持ち帰り用'],
    snippet:['Minimal JavaScript snippet','最小JavaScriptスニペット'],
    snippetHelp:['The snippet follows your slider values. Paste it into a prototype and connect it to your own update or rendering loop.','調整した値がコードに反映されます。試作に貼り付け、自分のゲームの更新処理や描画処理につないでください。'],
    manualCopy:['Copy manually','手動コピー'], manualCopyDesc:['Select and copy this text.','このテキストを選択してコピーしてください。'],
    close:['Close','閉じる'], defaults:['Default values ↗','初期値の一覧 ↗'], rules:['Agent rules ↗','AIエージェント用ルール ↗'],
    recommended:['Start at','推奨初期値'], copied:['Copied to clipboard','クリップボードにコピーしました'],
    resetDone:['Recommended values restored','推奨初期値に戻しました'], simError:['This experiment could not render. The snippet is still available.','デモを描画できませんでした。コードは引き続き利用できます。']
  };
  const groups = [
    {name:['Movement','移動'],ids:['coyote','buffer','variable-jump']},
    {name:['Response','反応・演出'],ids:['impact-stop','trauma-shake','squash-stretch','easing','particles','knockback','damage-flash']},
    {name:['Timing','タイミング'],ids:['anticipation','ui-pop']}
  ];
  const available = new Map(window.FEEL.labs.map(x => [x.id,x]));
  const order = groups.flatMap(g => g.ids).filter(id => available.has(id));
  const $ = s => document.querySelector(s);
  const controls = $('#controls'), stage = $('#stage'), status = $('#sim-status'), ctx = stage.getContext('2d');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const get = key => {try {return localStorage.getItem('gfl:'+key)} catch {return null}};
  const set = (key,value) => {try {localStorage.setItem('gfl:'+key,value)} catch {}};
  let language = get('lang') === 'ja' ? 1 : 0;
  let motionPref = get('motion');
  const input = {held:new Set(),pressed:new Set(),released:new Set(),reduced:false};
  const sources = new Map(), stash = new Map(), effects = new Map();
  const physical = {ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'action',KeyZ:'action',ArrowUp:'action'};
  const badges = {left:'← / A', right:'→ / D', action:'Space / Z'};
  let lab, sim, p, enabled, toastTimer, snippetFrame, error = false, dirty = true;
  const t = key => lex[key][language];
  const L = copy => copy?.[language] ?? '';
  const format = (v,u) => typeof v === 'number' ? String(+v.toFixed(3)) + (u === '%' ? '%' : u ? ' '+u : '') : String(v);
  const num = i => String(i+1).padStart(2,'0');
  const node = (tag,className,txt) => {const e = document.createElement(tag); if(className)e.className=className; if(txt)e.textContent=txt; return e};
  const currentHash = () => {
    const raw = location.hash.slice(1);
    return available.has(raw) ? raw : order[0];
  };
  function say(text,show=true) {
    $('#announce').textContent = text;
    if (show) {
      const toast = $('#toast'); toast.textContent=text; toast.hidden=false;
      clearTimeout(toastTimer); toastTimer=setTimeout(()=>{toast.hidden=true},2300);
    }
  }
  function clearInput() {
    for (const key of input.held) input.released.add(key);
    input.held.clear(); input.pressed.clear(); sources.clear();
    controls.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));
  }
  function restart() {
    clearInput(); input.released.clear(); status.textContent=''; status.hidden=!lab;
    error=false; sim=lab?.create(); dirty=true;
  }
  function addInput(key,source) {
    if (sources.has(source)) return;
    sources.set(source,key);
    if (!input.held.has(key)) {
      input.pressed.add(key); input.held.add(key);
      controls.querySelector(`[data-key="${key}"]`)?.classList.add('held');
    }
    dirty=true;
  }
  function endInput(source) {
    const key = sources.get(source); sources.delete(source);
    if (key && ![...sources.values()].includes(key)) {
      input.held.delete(key); input.released.add(key);
      controls.querySelector(`[data-key="${key}"]`)?.classList.remove('held');
    }
    dirty=true;
  }
  function tap(key) {input.pressed.add(key);input.released.add(key);dirty=true;}
  window.addEventListener('keydown', e => {
    if (e.altKey||e.ctrlKey||e.metaKey||e.shiftKey || $('#copy-dialog').open) return;
    if (e.defaultPrevented) return;
    const focusedControl=e.target.closest?.('#controls button');
    if (!focusedControl && e.target.closest?.('input,select,textarea,button,a,summary,[contenteditable],pre')) return;
    const key=physical[e.code]; if (!lab?.controls.some(c=>c.key===key)) return;
    e.preventDefault(); if(!e.repeat)addInput(key,'k:'+e.code);
  });
  window.addEventListener('keyup',e=>endInput('k:'+e.code));
  window.addEventListener('blur',clearInput);
  let last=0,accum=0,wasVisible=true,visible=true;
  document.addEventListener('visibilitychange',()=>{clearInput();last=0;accum=0;dirty=true;});
  if ('IntersectionObserver' in window) new IntersectionObserver(([e])=>{visible=e.isIntersecting;},{rootMargin:'80px'}).observe(stage);

  function buildRoutes() {
    const nav = $('#lab-nav'), selector = $('#lab-select'); nav.replaceChildren(); selector.replaceChildren();
    for (const group of groups) {
      const valid = group.ids.filter(id=>available.has(id));
      if(!valid.length)continue;
      nav.append(node('p','nav-heading',L(group.name)));
      const og=node('optgroup'); og.label=L(group.name);
      for (const id of valid) {
        const info=available.get(id),number=num(order.indexOf(id));
        const link=node('a','nav-link'); link.href='#'+id; link.dataset.route=id;
        link.append(node('span',null,number),node('span',null,L(info.name)));nav.append(link);
        const option=node('option',null,number+' · '+L(info.name));option.value=id;og.append(option);
      }
      selector.append(og);
    }
    nav.setAttribute('aria-label',t('index'));
  }
  function stateUI() {
    $('#off').setAttribute('aria-pressed',String(!enabled));
    $('#on').setAttribute('aria-pressed',String(enabled));
    $('#stage-mode').textContent=language ? (enabled ? '効果あり' : '効果なし') : enabled ? 'FX ON' : 'FX OFF';
    $('.switcher').setAttribute('aria-label',t('effect'));
  }
  function renderControls() {
    controls.replaceChildren();
    for (const def of lab.controls) {
      const b=node('button',null,L(def.label));b.type='button';b.dataset.key=def.key;
      const badge=node('kbd',null,badges[def.key]);badge.setAttribute('aria-hidden','true'); b.append(badge);
      b.addEventListener('pointerdown',e=>{
        if(e.button!==0) return;
        b.setPointerCapture(e.pointerId); addInput(def.key,'p:'+e.pointerId);
      });
      for(const event of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(event,e=>endInput('p:'+e.pointerId));
      b.addEventListener('keydown',e=>{
        if(e.code!=='Space'&&e.code!=='Enter') return;
        e.preventDefault();
        if(!e.repeat)addInput(def.key,'btn:'+e.code);
      });
      b.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();endInput('btn:'+e.code);}});
      b.addEventListener('blur',()=>{endInput('btn:Space');endInput('btn:Enter');});
      b.addEventListener('click',e=>{if(e.detail===0 && !e.pointerType)tap(def.key);});
      controls.append(b);
    }
  }
  function renderSliders() {
    const container=$('#sliders');container.replaceChildren();
    lab.params.forEach((d,i)=>{
      const knob=node('div','knob'), label=node('label',null,L(d.label)), range=node('input'), read=node('output');
      range.type='range';range.id='knob-'+i;range.min=d.min;range.max=d.max;range.step=d.step;range.value=p[d.key];range.dataset.key=d.key;
      label.htmlFor=range.id;read.setAttribute('for',range.id);label.append(read);
      const detail=node('p');detail.id='why-'+i;range.setAttribute('aria-describedby',detail.id);
      detail.append(node('b',null,t('recommended')+' '+format(d.value,d.unit)+'. '),document.createTextNode(L(d.why)));
      const update=()=>{const value=format(p[d.key],d.unit);read.textContent=value;range.setAttribute('aria-valuetext',value);};
      update(); range.addEventListener('input',()=>{
        p[d.key]=range.valueAsNumber;update();dirty=true;cancelAnimationFrame(snippetFrame);snippetFrame=requestAnimationFrame(syncCode);
      });
      knob.append(label,range,detail);container.append(knob);
    });
  }
  function makeCode() {
    if (typeof lab.snippet==='function') return lab.snippet({...p});
    return '// Tuned profile (milliseconds and logical pixels where labeled)\nconst tunedFeel = '+JSON.stringify(p,null,2)+';\n\n'+lab.snippet;
  }
  function syncCode(){if(lab) $('#snippet').textContent=makeCode();}
  function paintText() {
    document.documentElement.lang=language?'ja':'en';
    document.querySelectorAll('[data-t]').forEach(e=>{if(e.dataset.t==='title')e.innerHTML=t('title');else e.textContent=t(e.dataset.t);});
    document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===document.documentElement.lang)));
    buildRoutes(); updateMotion();
  }
  function activate(id, keep=false) {
    const item = available.get(id);
    if(!item)return;
    if(!stash.has(id))stash.set(id,Object.fromEntries(item.params.map(d=>[d.key,d.value])));
    const alreadySame = lab===item;
    lab=item;p=stash.get(id);enabled=effects.get(id)??true;
    const group=groups.find(g=>g.ids.includes(id));
    $('#demo-title').textContent=L(lab.name);
    $('#demo-meta').textContent=num(order.indexOf(id))+' / '+num(order.length-1)+' · '+L(group.name).toUpperCase();
    $('#tagline').textContent=L(lab.tagline);$('#instructions').textContent=L(lab.test);
    $('#note').textContent=L(lab.note);$('#lab-select').value=id;
    for(const a of document.querySelectorAll('[data-route]')) if(a.dataset.route===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    renderControls();renderSliders();stateUI();syncCode();
    if(!keep || !alreadySame)restart();else dirty=true;
  }
  function updateMotion() {
    input.reduced=motionPref===null?media.matches:motionPref==='on';
    $('#motion').setAttribute('aria-pressed',String(input.reduced));dirty=true;
  }
  $('#motion').addEventListener('click',()=>{motionPref=input.reduced?'off':'on';set('motion',motionPref);updateMotion();});
  media.addEventListener?.('change',updateMotion);
  $('#lab-select').addEventListener('change',e=>{location.hash=e.target.value;});
  window.addEventListener('hashchange',()=>activate(currentHash(),true));
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{
    language=b.dataset.lang==='ja'?1:0;set('lang',b.dataset.lang);clearInput();paintText();activate(currentHash(),true);
  }));
  function chooseEffect(v){if(!lab || enabled===v)return;enabled=v;effects.set(lab.id,v);stateUI();restart();}
  $('#off').addEventListener('click',()=>chooseEffect(false));
  $('#on').addEventListener('click',()=>chooseEffect(true));
  $('#reset').addEventListener('click',()=>{
    if(!lab)return; for(const d of lab.params)p[d.key]=d.value;
    renderSliders();syncCode();restart();say(t('resetDone'));
  });
  function exportProfile() {
    return JSON.stringify({experiment:lab.id,effect:enabled,values:p},null,2);
  }
  async function copyText(text) {
    try {await navigator.clipboard.writeText(text);say(t('copied'));return;} catch {}
    const fallback=$('#copy-dialog'), field=$('#copy-text');
    field.value=text; if(!fallback.open)fallback.showModal();field.focus();field.select();
    try {if(document.execCommand('copy')){fallback.close();say(t('copied'));}} catch {}
  }
  $('#copy-json').addEventListener('click',()=>lab&&copyText(exportProfile()));
  for(const id of ['#copy-code','#copy-snippet'])$(id).addEventListener('click',()=>lab&&copyText(makeCode()));

  const step=1/120;
  function fit() {
    if(!ctx) return;
    const box=stage.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
    const width=Math.max(1,Math.round(box.width*dpr)),height=Math.max(1,Math.round(box.height*dpr));
    if(stage.width!==width||stage.height!==height){stage.width=width;stage.height=height;dirty=true;}
  }
  if ('ResizeObserver' in window)new ResizeObserver(fit).observe(stage);
  else window.addEventListener('resize',fit);
  function frame(now) {
    requestAnimationFrame(frame);
    if(!sim||!ctx||error)return;
    if(!visible || document.hidden) {last=0;accum=0;wasVisible=false;return;}
    if(!wasVisible){dirty=true;wasVisible=true;}
    const elapsed=last?Math.min(.05,(now-last)/1000):step;last=now;
    accum+=elapsed;
    try {
      let advanced=false;
      while(accum>=step) {
        sim.step(step,input,p,enabled);input.pressed.clear();input.released.clear();accum-=step;advanced=true;
      }
      if(!advanced&&!dirty)return;
      ctx.setTransform(stage.width/640,0,0,stage.height/352,0,0);
      ctx.clearRect(0,0,640,352);
      ctx.save();try{sim.draw(ctx,640,352,p,enabled);}finally{ctx.restore();}
      const readout=sim.status?.(language) ?? '';
      if(status.textContent!==readout)status.textContent=readout;
      status.hidden=!readout;dirty=false;
    } catch (e) {error=true;console.error(e);status.hidden=false;status.textContent=t('simError');}
  }
  paintText();activate(currentHash());fit();requestAnimationFrame(frame);
})();
