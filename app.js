/* CPE Trainer: modelos de examen C2 Proficiency. Sin dependencias. */
(function(){
"use strict";
var D = window.CPE || {};
var L = "ABCDEFGH";

var PARTS = {
  1:{name:"Part 1", es:"Opción múltiple con huecos", task:"Multiple-choice cloze", first:1, n:8, mark:1, min:"10-12",
     instr:"For questions 1-8, read the text below and decide which answer (A, B, C or D) best fits each gap. There is an example at the beginning (0)."},
  2:{name:"Part 2", es:"Huecos abiertos (una palabra)", task:"Open cloze", first:9, n:8, mark:1, min:"10-12",
     instr:"For questions 9-16, read the text below and think of the word which best fits each gap. Use only one word in each gap. There is an example at the beginning (0)."},
  3:{name:"Part 3", es:"Formación de palabras", task:"Word formation", first:17, n:8, mark:1, min:"10-12",
     instr:"For questions 17-24, read the text below. Use the word given in capitals to form a word that fits in the gap. There is an example at the beginning (0)."},
  4:{name:"Part 4", es:"Transformaciones con palabra clave", task:"Key word transformation", first:25, n:6, mark:2, min:"12-15",
     instr:"For questions 25-30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between three and eight words, including the word given."},
  5:{name:"Part 5", es:"Texto largo, opción múltiple", task:"Multiple choice", first:31, n:6, mark:2, min:"15-18",
     instr:"You are going to read an extract from a book or article. For questions 31-36, choose the answer (A, B, C or D) which you think fits best according to the text."},
  6:{name:"Part 6", es:"Texto con párrafos quitados", task:"Gapped text", first:37, n:7, mark:2, min:"15-18",
     instr:"You are going to read an extract from an article. Seven paragraphs have been removed from the extract. Choose from the paragraphs A-H the one which fits each gap (37-43). There is one extra paragraph which you do not need to use."},
  7:{name:"Part 7", es:"Emparejar preguntas y secciones", task:"Multiple matching", first:44, n:10, mark:1, min:"15-18",
     instr:"You are going to read an article. For questions 44-53, choose from the sections. The sections may be chosen more than once."},
  8:{name:"Writing", es:"Writing, partes 1 y 2", task:"Essay + one task", first:1, n:0, mark:0, min:"90",
     instr:"Part 1 is compulsory: read the two texts and write an essay summarising and evaluating the key points (240-280 words). In Part 2, choose one task and write 280-320 words in an appropriate style."}
};

var app = document.getElementById("app");
var st = {}; // respuestas del modelo abierto
var timerId = null;

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function norm(s){return String(s||"").toLowerCase().replace(/[\u2018\u2019`´]/g,"'").replace(/[.,;:!?"]+$/,"").replace(/\s+/g," ").trim()}
function key(p,i){return "cpe:"+p+":"+i}
function getBest(p,i){try{return JSON.parse(localStorage.getItem(key(p,i)))}catch(e){return null}}
function saveBest(p,i,sc,max){var b=getBest(p,i);if(!b||sc>=b.s){localStorage.setItem(key(p,i),JSON.stringify({s:sc,m:max,d:Date.now()}))}}

/* Baraja las opciones de forma fija (siempre el mismo orden para cada pregunta) */
function rng(seed){return function(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648}}
function shuf(opts,ans,seed){var r=rng(seed),idx=opts.map(function(_,k){return k});for(var k=idx.length-1;k>0;k--){var j=Math.floor(r()*(k+1));var x=idx[k];idx[k]=idx[j];idx[j]=x}return {o:idx.map(function(k){return opts[k]}),a:idx.indexOf(ans)}}
function prep(p,m,i){
  if(m._prep) return m;
  if(p===1){m.o=m.o.map(function(q,n){if(n===0)return q;var s=shuf(q.slice(0,4),q[4],(i+1)*1000+n*37+7);return s.o.concat([s.a])})}
  if(p===5){m.q=m.q.map(function(q,n){var s=shuf(q[1],q[2],(i+1)*500+n*53+3);return [q[0],s.o,s.a,q[3]]})}
  m._prep=true;return m;
}
function list(p){return (D[p]||[]).map(function(m,i){return prep(+p,m,i)})}
function maxOf(p){return PARTS[p].n*PARTS[p].mark}
function setNav(r){document.querySelectorAll(".topnav a").forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#/"+r)})}
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null}}
function startTimer(el){stopTimer();var t0=Date.now();timerId=setInterval(function(){var s=Math.floor((Date.now()-t0)/1000);if(!document.body.contains(el)){stopTimer();return}el.textContent=Math.floor(s/60)+":"+("0"+s%60).slice(-2)},1000)}
function top(){window.scrollTo(0,0);app.focus({preventScroll:true})}

/* ---------- Portada ---------- */
function home(){
  setNav("");
  var h='<h1>C2 Proficiency: modelos de examen</h1><p class="lead">Cada modelo es una parte completa, tal cual sale en el examen, con corrección al momento. Elige una parte y haz un modelo, o haz un simulacro entero.</p>'+window.cpeStats()+'<div class="grid">';
  for(var p=1;p<=8;p++){
    var P=PARTS[p],n=list(p).length,done=0;
    for(var i=0;i<n;i++) if(getBest(p,i)) done++;
    h+='<a class="card" href="#/p/'+p+'"><div class="k">'+(p<8?"Reading and Use of English · ":"")+P.name+'</div><div class="t">'+P.es+'</div><p class="d">'+P.task+(P.n?' · '+P.n+' preguntas':'')+' · '+P.min+' min</p><div class="bar"><i style="width:'+(n?Math.round(done/n*100):0)+'%"></i></div><div class="meta">'+done+' de '+n+' modelos hechos</div></a>';
  }
  h+='</div><div class="box" style="margin-top:18px"><h2>Cómo es el examen</h2><p class="note">Reading and Use of English dura 1 h 30 min y tiene 7 partes (72 puntos). Writing dura 1 h 30 min: la parte 1 es obligatoria y en la parte 2 eliges una tarea. Para aprobar con C2 se suele necesitar en torno al 60 % en cada parte.</p><a class="btn" href="#/simulacro">Hacer un simulacro completo</a></div>';
  app.innerHTML=h;
}

/* ---------- Lista de modelos ---------- */
function partList(p){
  setNav("");
  var P=PARTS[p],L2=list(p);
  var h='<div class="crumbs"><a href="#/">Partes</a> / '+P.name+'</div><h1>'+P.name+': '+P.es+'</h1><p class="lead">'+P.task+'. '+(P.n?P.n+' preguntas, '+maxOf(p)+' puntos. ':'')+'Tiempo orientativo: '+P.min+' minutos.</p><div class="instr"><b>Instrucciones del examen</b>'+esc(P.instr)+'</div><div class="list">';
  L2.forEach(function(m,i){
    var b=getBest(p,i),sc="";
    if(b&&b.m){sc='<span class="sc'+(b.s/b.m<.6?' low':'')+'">'+b.s+'/'+b.m+'</span>'}else if(b){sc='<span class="sc">Hecho</span>'}
    h+='<a class="item" href="#/p/'+p+'/'+(i+1)+'"><span><b>Modelo '+(i+1)+'</b><br><small>'+esc(m.t||(m.p1&&m.p1.t)||"")+'</small></span>'+sc+'</a>';
  });
  h+='</div>';
  app.innerHTML=h;
}

/* ---------- Renderizado por parte ---------- */
function gapsIn(text,fn){ // sustituye {n}
  return text.split(/\n\n/).map(function(par){return "<p>"+esc(par).replace(/\{(\d+)\}/g,function(_,n){return fn(+n)})+"</p>"}).join("");
}

function render(p,m,pre){ // pre: prefijo para ids (simulacro)
  var P=PARTS[p],h="",f=P.first;
  pre=pre||"";
  if(p===1){
    h+='<div class="box text"><div class="ttl">'+esc(m.t)+'</div>'+gapsIn(m.text,function(n){
      if(n===0) return '<span class="ex">(0) <u>'+esc(m.o[0][m.o[0][4]])+'</u></span>';
      return '<span class="gap"><span class="n">'+(f+n-1)+'</span><button type="button" class="gapbtn empty" data-jump="'+pre+'q'+n+'" id="'+pre+'g'+n+'">______</button></span>';
    })+'</div><div class="box">';
    h+='<div class="q ex"><div class="qs"><span class="n">0</span>Example</div><div class="opts row">'+m.o[0].slice(0,4).map(function(w,k){return '<span class="opt'+(k===m.o[0][4]?' sel':'')+'"><span class="L">'+L[k]+'</span>'+esc(w)+'</span>'}).join("")+'</div></div>';
    for(var n=1;n<=8;n++){
      h+='<div class="q" id="'+pre+'q'+n+'" data-q="'+n+'"><div class="qs"><span class="n">'+(f+n-1)+'</span></div><div class="opts row">'+m.o[n].slice(0,4).map(function(w,k){return '<button type="button" class="opt" data-pick="'+n+'" data-v="'+k+'"><span class="L">'+L[k]+'</span>'+esc(w)+'</button>'}).join("")+'</div><div class="fb"></div></div>';
    }
    h+='</div>';
  }
  if(p===2||p===3){
    h+='<div class="box text"><div class="ttl">'+esc(m.t)+'</div>'+gapsIn(m.text,function(n){
      var stem=p===3?' <span class="stem">'+esc(m.s[n][0])+'</span>':'';
      if(n===0) return '<span class="ex">(0) <u>'+esc(p===2?m.a[0][0]:m.s[0][1][0])+'</u></span>'+stem;
      return '<span class="gap"><span class="n">'+(f+n-1)+'</span><input class="inl" autocomplete="off" autocapitalize="off" spellcheck="false" data-in="'+n+'" id="'+pre+'i'+n+'" aria-label="Gap '+(f+n-1)+'"></span>'+stem;
    })+'</div>';
  }
  if(p===4){
    h+='<div class="box t4"><div class="q ex"><div class="qs"><span class="n">0</span>Example</div><div class="s1">James would only speak to the head of department alone.</div><div class="kw">ON</div><div>James <u>insisted on speaking</u> to the head of department alone.</div></div>';
    m.items.forEach(function(it,k){var n=k+1;
      h+='<div class="q" data-q="'+n+'"><div class="qs"><span class="n">'+(f+k)+'</span>'+esc(it[0])+'</div><div class="kw">'+esc(it[1])+'</div><div>'+esc(it[2])+'</div><input class="inl" autocomplete="off" autocapitalize="off" spellcheck="false" data-in="'+n+'" id="'+pre+'i'+n+'" aria-label="Question '+(f+k)+'"><div>'+esc(it[3])+'</div><div class="wc" data-wc="'+n+'"></div><div class="fb"></div></div>';
    });
    h+='</div>';
  }
  if(p===5){
    h+='<div class="box text"><div class="ttl">'+esc(m.t)+'</div>'+(m.sub?'<div class="sub">'+esc(m.sub)+'</div>':'')+m.p.map(function(x){return '<p>'+esc(x)+'</p>'}).join("")+'</div><div class="box">';
    m.q.forEach(function(q,k){var n=k+1;
      h+='<div class="q" data-q="'+n+'"><div class="qs"><span class="n">'+(f+k)+'</span>'+esc(q[0])+'</div><div class="opts">'+q[1].map(function(o,j){return '<button type="button" class="opt" data-pick="'+n+'" data-v="'+j+'"><span class="L">'+L[j]+'</span>'+esc(o)+'</button>'}).join("")+'</div><div class="fb"></div></div>';
    });
    h+='</div>';
  }
  if(p===6){
    var g=0;
    h+='<div class="box text"><div class="ttl">'+esc(m.t)+'</div>'+(m.sub?'<div class="sub">'+esc(m.sub)+'</div>':'');
    m.body.forEach(function(x){
      if(x===0){g++;var n=g;
        h+='<div class="slot q" data-q="'+n+'"><div class="lab">'+(f+n-1)+'</div><div class="opts let">'+"ABCDEFGH".split("").map(function(c,j){return '<button type="button" class="opt" data-pick="'+n+'" data-v="'+j+'">'+c+'</button>'}).join("")+'</div><div class="chosen" data-ch="'+n+'"></div><div class="fb"></div></div>';
      } else h+='<p>'+esc(x)+'</p>';
    });
    h+='</div><div class="box paras"><h3>Paragraphs A-H</h3>'+m.paras.map(function(x,j){return '<div class="para" data-para="'+j+'"><b>'+L[j]+'</b>'+esc(x)+'</div>'}).join("")+'</div>';
  }
  if(p===7){
    var ns=m.s.length,letters=L.slice(0,ns);
    h+='<div class="box"><h3>Which section</h3>';
    m.q.forEach(function(q,k){var n=k+1;
      h+='<div class="q" data-q="'+n+'"><div class="qs"><span class="n">'+(f+k)+'</span>'+esc(q[0])+'</div><div class="opts let">'+letters.split("").map(function(c,j){return '<button type="button" class="opt" data-pick="'+n+'" data-v="'+j+'">'+c+'</button>'}).join("")+'</div><div class="fb"></div></div>';
    });
    h+='</div><div class="box secs text"><div class="ttl">'+esc(m.t)+'</div>'+(m.sub?'<div class="sub">'+esc(m.sub)+'</div>':'')+m.s.map(function(s,j){return '<div class="sec"><h3><span class="L">'+L[j]+'</span>'+esc(s[0])+'</h3>'+s[1].split(/\n\n/).map(function(x){return '<p>'+esc(x)+'</p>'}).join("")+'</div>'}).join("")+'</div>';
  }
  if(p===8) h+=renderWriting(m,pre);
  return h;
}

function renderWriting(m,pre){
  var h='<div class="box"><h2>Part 1</h2><p class="note">Read the two texts below. Write an essay summarising and evaluating the key points from both texts. Use your own words throughout as far as possible, and include your own ideas in your answer. Write your answer in 240-280 words.</p>';
  m.p1.texts.forEach(function(t){h+='<div class="sec"><h3>'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p></div>'});
  h+='<textarea class="wr" rows="12" data-w="1" placeholder="Write your essay here"></textarea><div class="wc" data-wcw="1">0 words</div><p><button type="button" class="btn sec2" data-fix>Corregir con Claude</button></p><div class="fixmsg note" aria-live="polite"></div></div>';
  h+='<div class="box"><h2>Part 2</h2><p class="note">Write an answer to one of the questions in this part. Write your answer in 280-320 words in an appropriate style.</p><div class="tabs" role="tablist">'+m.p2.map(function(t,k){return '<button type="button" data-tab="'+k+'"'+(k===0?' class="on"':'')+'>'+(k+2)+'. '+esc(t[0])+'</button>'}).join("")+'</div>';
  m.p2.forEach(function(t,k){h+='<div class="wtask" data-task="'+k+'"'+(k?' hidden':'')+'><p>'+esc(t[1])+'</p></div>'});
  h+='<textarea class="wr" rows="12" data-w="2" placeholder="Write your answer here"></textarea><div class="wc" data-wcw="2">0 words</div><p><button type="button" class="btn sec2" data-fix>Corregir con Claude</button></p><div class="fixmsg note" aria-live="polite"></div></div>';
  h+='<div class="box"><h3>Antes de entregar, revisa</h3><ul class="note"><li>Parte 1: resumes las dos ideas de cada texto, las evalúas y das tu opinión, con tus palabras.</li><li>Registro formal, párrafos claros y conectores variados (whereas, notwithstanding, by the same token).</li><li>Vocabulario C2: colocaciones y expresiones precisas, sin repetir.</li><li>Número de palabras dentro del límite.</li></ul>'+(m.plan?'<details><summary>Ver un plan de respuesta para la parte 1</summary><ol class="note">'+m.plan.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ol></details>':'')+'</div>';
  return h;
}

/* ---------- Interacción y corrección ---------- */
function wire(root,p,m,stt){
  root.addEventListener("click",function(e){
    var b=e.target.closest("[data-pick]");
    if(b&&!stt.done&&root.contains(b)){
      var n=+b.dataset.pick,v=+b.dataset.v;
      stt.a[n]=v;
      b.parentNode.querySelectorAll(".opt").forEach(function(o){o.classList.toggle("sel",o===b)});
      if(p===1){var g=root.querySelector('[id$="g'+n+'"]');if(g){g.textContent=m.o[n][v];g.classList.remove("empty")}}
      if(p===6){var ch=root.querySelector('[data-ch="'+n+'"]');ch.textContent=m.paras[v].slice(0,90)+"...";markUsed(root,stt)}
      return;
    }
    var j=e.target.closest("[data-jump]");
    if(j){var t=document.getElementById(j.dataset.jump);if(t){t.scrollIntoView({behavior:"smooth",block:"center"})}}
    var tb=e.target.closest("[data-tab]");
    if(tb){root.querySelectorAll("[data-tab]").forEach(function(x){x.classList.toggle("on",x===tb)});root.querySelectorAll("[data-task]").forEach(function(x){x.hidden=x.dataset.task!==tb.dataset.tab});stt.task=+tb.dataset.tab}
  });
  root.addEventListener("input",function(e){
    var i=e.target;
    if(i.dataset.in){stt.a[+i.dataset.in]=i.value;
      if(p===4){var w=i.value.trim()?i.value.trim().split(/\s+/).length:0;var el=root.querySelector('[data-wc="'+i.dataset.in+'"]');el.textContent=w?w+" palabras"+(w<3||w>8?" (deben ser entre 3 y 8)":""):""}}
    if(i.dataset.w){var c=i.value.trim()?i.value.trim().split(/\s+/).length:0;var lim=i.dataset.w==="1"?"240-280":"280-320";root.querySelector('[data-wcw="'+i.dataset.w+'"]').textContent=c+" words (target "+lim+")"}
  });
}
function markUsed(root,stt){var used={};Object.keys(stt.a).forEach(function(k){used[stt.a[k]]=1});root.querySelectorAll("[data-para]").forEach(function(x){x.classList.toggle("used",!!used[x.dataset.para])})}

function correctOf(p,m,n){
  if(p===1) return m.o[n][4];
  if(p===2) return m.a[n];
  if(p===3) return m.s[n][1];
  if(p===4) return m.items[n-1][4];
  if(p===5) return m.q[n-1][2];
  if(p===6) return L.indexOf(m.a[n-1]);
  if(p===7) return L.indexOf(m.q[n-1][1]);
}
function whyOf(p,m,n){
  if(p<=3&&m.e) return m.e.length>8?m.e[n]:m.e[n-1];
  if(p===4) return m.items[n-1][5];
  if(p===5&&m.q[n-1][3]) return m.q[n-1][3];
  return "";
}
function check(root,p,m,stt){
  var P=PARTS[p],sc=0;
  if(p===8){stt.done=true;return {s:0,m:0}}
  for(var n=1;n<=P.n;n++){
    var c=correctOf(p,m,n),u=stt.a[n],ok;
    if(p===2||p===3||p===4){var acc=c.map(norm);ok=u!==undefined&&acc.indexOf(norm(u))>-1}
    else ok=u===c;
    if(ok) sc+=P.mark;
    if(u!==undefined&&u!=="") logModel(p,m,n,ok,c);
    var q=root.querySelector('[data-q="'+n+'"]'),fb=q?q.querySelector(".fb"):null,why=whyOf(p,m,n);
    if(p===2||p===3||p===4){
      var inp=root.querySelector('[data-in="'+n+'"]');inp.classList.add(ok?"mk-ok":"mk-ko");inp.readOnly=true;
      if(!ok){var s=document.createElement("span");s.className="fix";s.textContent=c[0];inp.after(s)}
      if(fb&&(why||!ok)) fb.innerHTML='<div class="res '+(ok?'ok':'ko')+'">'+(ok?'Correcto':'Respuesta: '+esc(c.join(" / ")))+'</div>'+(why?'<div class="why">'+esc(why)+'</div>':'');
    } else {
      if(q) q.querySelectorAll(".opt").forEach(function(o){var v=+o.dataset.v;if(v===c)o.classList.add("ok");else if(v===u)o.classList.add("ko")});
      if(p===1){var g=root.querySelector('[id$="g'+n+'"]');if(g){g.classList.add(ok?"mk-ok":"mk-ko");if(!ok)g.textContent=(u!==undefined?m.o[n][u]+" > ":"")+m.o[n][c]}}
      if(fb) fb.innerHTML='<div class="res '+(ok?'ok':'ko')+'">'+(ok?'Correcto':'Respuesta: '+L[c])+'</div>'+(why?'<div class="why">'+esc(why)+'</div>':'');
    }
  }
  root.classList.add("done");stt.done=true;
  return {s:sc,m:maxOf(p)};
}

function logModel(p,m,n,ok,c){
  var i=list(p).indexOf(m),q,ans,why=whyOf(p,m,n);
  if(p<=3){var par=m.text.split(/\n\n/).filter(function(x){return x.indexOf("{"+n+"}")>-1})[0]||"";var s=par.split(/(?<=[.!?])\s+/).filter(function(x){return x.indexOf("{"+n+"}")>-1})[0]||par;q=s.replace("{"+n+"}","_____").replace(/\{\d+\}/g,"...");if(p===3)q+=" ("+m.s[n][0]+")"}
  else if(p===4){var it=m.items[n-1];q=it[0]+" ["+it[1]+"] "+it[2]+" _____ "+it[3]}
  else if(p===5){q=m.q[n-1][0]} else if(p===7){q=m.q[n-1][0]} else q=(m.t||"")+": hueco "+(PARTS[p].first+n-1);
  ans=p===1?m.o[n][c]:p<=4?c[0]:p===5?m.q[n-1][1][c]:L[c];
  window.cpeLog("m"+p+":"+i+":"+n,ok,{src:PARTS[p].name+" · Modelo "+(i+1)+" · pregunta "+(PARTS[p].first+n-1),q:q,ans:ans,why:why,link:"#/p/"+p+"/"+(i+1)});
}

/* ---------- Modelo individual ---------- */
function model(p,i){
  setNav("");
  var m=list(p)[i];if(!m){partList(p);return}
  var P=PARTS[p],stt={a:{},done:false};
  var h='<div class="crumbs"><a href="#/">Partes</a> / <a href="#/p/'+p+'">'+P.name+'</a> / Modelo '+(i+1)+'</div><h1>'+P.name+' · Modelo '+(i+1)+'</h1><div class="instr"><b>'+P.task+'</b>'+esc(P.instr)+'</div><div id="ex">'+render(p,m)+'</div>';
  h+='<div class="actions"><button class="btn" id="chk" type="button">'+(p===8?'Terminar':'Corregir')+'</button><span class="score" id="sc"></span><span class="timer" id="tm">0:00</span></div>';
  h+='<div class="pager">'+(i>0?'<a class="btn sec2" href="#/p/'+p+'/'+i+'">Modelo anterior</a>':'<span></span>')+(i<list(p).length-1?'<a class="btn sec2" href="#/p/'+p+'/'+(i+2)+'">Siguiente modelo</a>':'')+'</div>';
  app.innerHTML=h;
  var root=document.getElementById("ex");wire(root,p,m,stt);startTimer(document.getElementById("tm"));
  if(p===8){restoreWriting(root,i)}
  document.getElementById("chk").onclick=function(){
    if(stt.done){model(p,i);top();return}
    if(p===8){saveWriting(root,i);saveBest(p,i,0,0);stopTimer();this.textContent="Volver a empezar";document.getElementById("sc").textContent="Guardado en este navegador";stt.done=true;return}
    var r=check(root,p,m,stt);saveBest(p,i,r.s,r.m);stopTimer();
    document.getElementById("sc").textContent=r.s+" / "+r.m+" puntos";
    this.textContent="Repetir";
  };
}
function saveWriting(root,i){root.querySelectorAll("textarea[data-w]").forEach(function(t){localStorage.setItem("cpe:w:"+i+":"+t.dataset.w,t.value)})}
function restoreWriting(root,i){root.querySelectorAll("textarea[data-w]").forEach(function(t){var v=localStorage.getItem("cpe:w:"+i+":"+t.dataset.w);if(v){t.value=v;t.dispatchEvent(new Event("input",{bubbles:true}))}t.addEventListener("input",function(){localStorage.setItem("cpe:w:"+i+":"+t.dataset.w,t.value)})})}

/* ---------- Simulacro ---------- */
function mockMenu(){
  setNav("simulacro");
  var n=Infinity;for(var p=1;p<=7;p++) n=Math.min(n,list(p).length);
  var h='<h1>Simulacro completo</h1><p class="lead">Las 7 partes de Reading and Use of English seguidas, como el día del examen: 1 h 30 min y 72 puntos. Al final ves la nota de cada parte.</p><div class="list">';
  for(var i=0;i<n;i++){var b=getBest("sim",i);h+='<a class="item" href="#/simulacro/'+(i+1)+'"><b>Simulacro '+(i+1)+'</b>'+(b?'<span class="sc'+(b.s/b.m<.6?' low':'')+'">'+b.s+'/'+b.m+'</span>':'')+'</a>'}
  h+='</div><p class="note" style="margin-top:14px">Writing se practica aparte, en la parte 8, porque es otro papel del examen.</p>';
  app.innerHTML=h;
}
function mock(i){
  setNav("simulacro");
  var h='<div class="crumbs"><a href="#/simulacro">Simulacro</a> / '+(i+1)+'</div><h1>Simulacro '+(i+1)+'</h1><div class="tabs" id="mtabs">';
  for(var p=1;p<=7;p++) h+='<button type="button" data-mp="'+p+'"'+(p===1?' class="on"':'')+'>Part '+p+'</button>';
  h+='</div>';
  for(p=1;p<=7;p++) h+='<section data-sec="'+p+'"'+(p>1?' hidden':'')+'><div class="instr"><b>'+PARTS[p].name+' · '+PARTS[p].task+'</b>'+esc(PARTS[p].instr)+'</div><div class="mx" data-mx="'+p+'">'+render(p,list(p)[i],"m"+p)+'</div><div class="pager">'+(p>1?'<button class="btn sec2" type="button" data-go="'+(p-1)+'">Part '+(p-1)+'</button>':'<span></span>')+(p<7?'<button class="btn sec2" type="button" data-go="'+(p+1)+'">Part '+(p+1)+'</button>':'')+'</div></section>';
  h+='<div class="actions"><button class="btn" id="chk" type="button">Entregar y corregir</button><span class="score" id="sc"></span><span class="timer" id="tm">0:00</span></div><div id="sum"></div>';
  app.innerHTML=h;
  var states={};
  for(p=1;p<=7;p++){states[p]={a:{},done:false};wire(app.querySelector('[data-mx="'+p+'"]'),p,list(p)[i],states[p])}
  function go(p){app.querySelectorAll("[data-mp]").forEach(function(b){b.classList.toggle("on",+b.dataset.mp===p)});app.querySelectorAll("[data-sec]").forEach(function(s){s.hidden=+s.dataset.sec!==p});top()}
  app.querySelector("#mtabs").onclick=function(e){var b=e.target.closest("[data-mp]");if(b)go(+b.dataset.mp)};
  app.addEventListener("click",function(e){var b=e.target.closest("[data-go]");if(b)go(+b.dataset.go)});
  startTimer(document.getElementById("tm"));
  document.getElementById("chk").onclick=function(){
    if(states[1].done){mock(i);top();return}
    var tot=0,mx=0,rows="";
    for(var p=1;p<=7;p++){var r=check(app.querySelector('[data-mx="'+p+'"]'),p,list(p)[i],states[p]);tot+=r.s;mx+=r.m;saveBest(p,i,r.s,r.m);rows+='<tr><td>Part '+p+'</td><td>'+PARTS[p].es+'</td><td>'+r.s+' / '+r.m+'</td></tr>'}
    saveBest("sim",i,tot,mx);stopTimer();
    document.getElementById("sc").textContent=tot+" / "+mx+" ("+Math.round(tot/mx*100)+" %)";
    document.getElementById("sum").innerHTML='<div class="box"><h2>Resultado</h2><table class="prog">'+rows+'<tr><th colspan="2">Total</th><th>'+tot+' / '+mx+'</th></tr></table><p class="note">Revisa cada parte en las pestañas de arriba: verás en verde lo correcto y la respuesta buena donde fallaste.</p></div>';
    this.textContent="Repetir simulacro";
  };
}

/* ---------- Progreso ---------- */
function progress(){
  setNav("progreso");
  var h='<h1>Tu progreso</h1><p class="lead">Se guarda en este navegador. Muestra tu mejor nota en cada parte.</p>'+window.cpeStats()+'<div class="box"><table class="prog"><tr><th>Parte</th><th>Modelos hechos</th><th>Media</th></tr>';
  for(var p=1;p<=7;p++){var n=list(p).length,d=0,s=0,m=0;for(var i=0;i<n;i++){var b=getBest(p,i);if(b){d++;s+=b.s;m+=b.m}}
    h+='<tr><td><a href="#/p/'+p+'">'+PARTS[p].name+'</a></td><td>'+d+' / '+n+'</td><td>'+(m?Math.round(s/m*100)+' %':'-')+'</td></tr>'}
  h+='</table></div><button class="btn sec2" type="button" id="rst">Borrar mi progreso</button>';
  app.innerHTML=h;
  document.getElementById("rst").onclick=function(){if(confirm("Se borrarán todas tus notas guardadas. ¿Seguro?")){Object.keys(localStorage).forEach(function(k){if(k.indexOf("cpe:")===0)localStorage.removeItem(k)});progress()}};
}

/* ---------- Rutas ---------- */
function route(){
  stopTimer();
  var r=(location.hash||"#/").slice(2).split("/");
  if(r[0]==="p"&&PARTS[r[1]]){ if(r[2]) model(+r[1],+r[2]-1); else partList(+r[1]); }
  else if(r[0]==="simulacro"){ if(r[1]) mock(+r[1]-1); else mockMenu(); }
  else if(r[0]==="progreso") progress();
  else if(window.extraRoute&&window.extraRoute(r,app,setNav)){}
  else home();
  top();
}
window.addEventListener("hashchange",route);
route();
})();
