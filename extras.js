/* Practica rapida, flashcards, teoria, consejos, errores y contador de progreso. Todo se guarda en el navegador. */
(function(){
var X=window.EXTRA,DAY=86400000,BOX=[0,1,3,7,14,30,60];
function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function norm(s){return String(s||"").toLowerCase().replace(/[\u2018\u2019`´]/g,"'").replace(/[.,;:!?"]+$/,"").replace(/\s+/g," ").trim()}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function el(id){return document.getElementById(id)}
function all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function touch(){var d=load("cpe:days",[]);if(d.indexOf(today())<0){d.push(today());save("cpe:days",d.slice(-400))}}
function streak(){var d=load("cpe:days",[]),n=0,t=new Date();function has(x){return d.indexOf(x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2))>-1}
  if(!has(t))t.setDate(t.getDate()-1);while(has(t)){n++;t.setDate(t.getDate()-1)}return n}

/* ---------- Errores ---------- */
function mistake(id,ok,data){
  touch();var l=load("cpe:err",[]).filter(function(x){return x.id!==id});
  if(!ok){data.id=id;data.t=Date.now();l.unshift(data)}
  save("cpe:err",l.slice(0,200));
}
window.cpeLog=function(id,ok,data){mistake(id,ok,data)};

/* ---------- Contador ---------- */
function counts(){
  var models=0,totalM=0,p,i;
  for(p=1;p<=8;p++){var n=(window.CPE[p]||[]).length;totalM+=n;for(i=0;i<n;i++)if(localStorage.getItem("cpe:"+p+":"+i))models++}
  var pd=load("cpe:pd",{}),done=Object.keys(pd).length,total=0;Object.keys(X.sets).forEach(function(k){total+=X.sets[k].items.length});
  var fc=load("cpe:fc",{}),learned=Object.keys(fc).filter(function(k){return fc[k].b>=3}).length;
  return {models:models,totalM:totalM,done:done,total:total,learned:learned,cards:X.cards.length,err:load("cpe:err",[]).length,streak:streak()};
}
function stat(n,l,href){return '<a class="stat" href="'+href+'"><b>'+n+'</b><span>'+l+'</span></a>'}
window.cpeStats=function(){
  var c=counts(),pct=Math.round((c.models+c.done+c.learned)/(c.totalM+c.total+c.cards)*100);
  return '<div class="box"><h2>Tu contador</h2><div class="stats">'+stat(c.models+"/"+c.totalM,"modelos","#/progreso")+stat(c.done+"/"+c.total,"preguntas sueltas","#/practica")+stat(c.learned+"/"+c.cards,"tarjetas aprendidas","#/cards")+stat(c.err,"errores por repasar","#/errores")+stat(c.streak,c.streak===1?"día seguido":"días seguidos","#/progreso")+'</div><div class="bar"><i style="width:'+pct+'%"></i></div><div class="meta">'+pct+' % del material completado</div></div>';
};

/* ---------- Practica rapida ---------- */
var GROUPS=[["Part 1",["mccloze","mccloze2"]],["Part 2",["opencloze","opencloze2"]],["Part 3",["wordform","wordform2"]],["Part 4",["transform","transform2"]],["Part 5",["reading5","reading5b"]],["Part 6",["gapped","gappedb"]],["Part 7",["matching","matchingb"]],["Fichas de gramática C2",["ficha1","ficha2","ficha3"]],["Gramática y vocabulario",["conditionals","verbpatterns","binomials","collocations","idioms"]]];
function practiceMenu(app){
  var pd=load("cpe:pd",{}),h='<h1>Práctica rápida</h1><p class="lead">Pregunta a pregunta, con explicación al momento. Sigue donde lo dejaste.</p>';
  GROUPS.forEach(function(g){h+='<h2 class="sect">'+g[0]+'</h2><div class="list">';
    g[1].forEach(function(k){var s=X.sets[k],d=0;s.items.forEach(function(_,i){if(pd[k+":"+i]!==undefined)d++});
      h+='<a class="item" href="#/practica/'+k+'"><span><b>'+s.title+'</b><br><small>'+d+' de '+s.items.length+' hechas</small></span></a>'});
    h+='</div>'});
  app.innerHTML=h;
}
function practice(app,k,at){
  var s=X.sets[k];if(!s)return practiceMenu(app);
  var pd=load("cpe:pd",{}),i=at;
  if(i===undefined){i=0;while(i<s.items.length&&pd[k+":"+i]!==undefined)i++;if(i>=s.items.length)i=0}
  var it=s.items[i],intro=it.intro,j=i;while(intro===null&&j>0)intro=s.items[--j].intro;
  if(intro&&it.gap)intro=intro.replace(/\[(\d+)\]/g,function(m,n){return +n===it.gap?'<mark>['+n+']</mark>':m});
  var h='<div class="crumbs"><a href="#/practica">Práctica</a> / '+s.title+'</div><div class="meta">'+(i+1)+' de '+s.items.length+(pd[k+":"+i]!==undefined?" · ya hecha":"")+'</div><div class="bar"><i style="width:'+Math.round((i+1)/s.items.length*100)+'%"></i></div>';
  h+='<div class="box" style="margin-top:12px">'+(intro?'<div class="instr text">'+intro+'</div>':'')+'<p>'+it.q+'</p>';
  if(it.model)h+='<textarea class="wr" id="rw" rows="3" placeholder="tu frase"></textarea><p><button type="button" class="btn" id="see">Comprobar</button></p>';
  else if(it.opts)h+='<div class="opts">'+it.opts.map(function(o,n){return '<button type="button" class="opt" data-o="'+n+'"><span class="L">'+"ABCD".charAt(n)+'</span>'+o+'</button>'}).join("")+'</div>';
  else h+='<input class="inl wide" id="gi" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="tu respuesta"><p><button type="button" class="btn" id="go">Comprobar</button></p>';
  h+='<div id="fb"></div></div><div class="pager">'+(i>0?'<button type="button" class="btn sec2" id="prev">Anterior</button>':'<span></span>')+(i<s.items.length-1?'<button type="button" class="btn sec2" id="next">Siguiente</button>':'<a class="btn sec2" href="#/practica">Terminar</a>')+'</div>';
  app.innerHTML=h;
  var answered=false;
  function done(ok){
    answered=true;var p=load("cpe:pd",{});p[k+":"+i]=ok?1:0;save("cpe:pd",p);
    var ans=it.opts?it.opts[it.a]:it.a.join(" / ");
    el("fb").innerHTML='<div class="res '+(ok?"ok":"ko")+'">'+(ok?"Correcto":"Respuesta: "+ans)+'</div><div class="why">'+(it.e||"")+(it.es?'<br>'+it.es:'')+'</div>';
    mistake(k+":"+i,ok,{src:s.title,q:it.q,ans:ans,why:(it.e||"")+(it.es?" "+it.es:""),link:"#/practica/"+k+"/"+(i+1),html:1});
  }
  all("[data-o]",app).forEach(function(b){b.onclick=function(){if(answered)return;var n=+b.dataset.o;all("[data-o]",app).forEach(function(x){if(+x.dataset.o===it.a)x.classList.add("ok")});if(n!==it.a)b.classList.add("ko");done(n===it.a)}});
  if(it.model)el("see").onclick=function(){
    if(answered)return;var v=el("rw").value;if(!norm(v))return;
    if(norm(v)===norm(it.model)){done(true);return}
    el("fb").innerHTML='<p><b>Modelo:</b> '+it.model+'</p><p class="note">Puede haber otra forma válida. ¿La tuya está bien?</p><button type="button" class="btn" id="yes">Sí, está bien</button> <button type="button" class="btn sec2" id="no">No, fallé</button>';
    el("yes").onclick=function(){done(true)};el("no").onclick=function(){done(false)};
  };
  else if(!it.opts){var gi=el("gi"),chk=function(){if(answered||!norm(gi.value))return;var ok=it.a.map(norm).indexOf(norm(gi.value))>-1;gi.classList.add(ok?"mk-ok":"mk-ko");gi.readOnly=true;done(ok)};el("go").onclick=chk;gi.onkeydown=function(e){if(e.key==="Enter")chk()}}
  if(el("prev"))el("prev").onclick=function(){practice(app,k,i-1);window.scrollTo(0,0)};
  if(el("next"))el("next").onclick=function(){practice(app,k,i+1);window.scrollTo(0,0)};
}

/* ---------- Flashcards ---------- */
var session=null;
function families(){var f=[];X.cards.forEach(function(c){var n=c[0].split(" · ")[0];if(f.indexOf(n)<0)f.push(n)});return f}
function deckNames(){var f=[];X.cards.forEach(function(c){if(f.indexOf(c[0])<0)f.push(c[0])});return f}
function cardsMenu(app){
  session=null;
  var fc=load("cpe:fc",{}),o=load("cpe:fcset",{mode:"flip",size:20,deck:""}),now=Date.now(),due=0,nw=0,lr=0;
  X.cards.forEach(function(_,i){var s=fc[i];if(!s)nw++;else{if(s.d<=now)due++;if(s.b>=3)lr++}});
  function seg(k,v,l){return '<button type="button" data-k="'+k+'" data-v="'+v+'"'+(String(o[k])===String(v)?' class="on"':'')+'>'+l+'</button>'}
  var h='<h1>Flashcards</h1><p class="lead">Idioms, binomios, colocaciones y patrones verbales. Lo que fallas vuelve pronto y lo que sabes se espacia (1, 3, 7, 14, 30 y 60 días).</p>';
  h+='<div class="stats"><div class="stat"><b>'+due+'</b><span>para repasar</span></div><div class="stat"><b>'+nw+'</b><span>nuevas</span></div><div class="stat"><b>'+lr+'</b><span>aprendidas</span></div></div>';
  h+='<div class="box" style="margin-top:12px"><div class="tabs">'+seg("mode","flip","Voltear")+seg("mode","choice","Test")+seg("mode","type","Escribir")+'</div><div class="tabs">'+seg("size",10,"10 tarjetas")+seg("size",20,"20")+seg("size",40,"40")+'</div>';
  h+='<label for="dk">Mazo</label><br><select id="dk" class="sel"><option value="">Todos</option>';
  families().forEach(function(f){h+='<optgroup label="'+esc(f)+'"><option value="'+esc(f)+'">'+esc(f)+': todos</option>';deckNames().forEach(function(d){if(d.indexOf(f+" · ")===0)h+='<option value="'+esc(d)+'">'+esc(d.slice(f.length+3))+'</option>'});h+='</optgroup>'});
  h+='</select><p style="margin-top:14px"><button type="button" class="btn" id="go">Empezar</button></p></div>';
  app.innerHTML=h;
  el("dk").value=o.deck||"";
  el("dk").onchange=function(){o.deck=this.value;save("cpe:fcset",o)};
  all("[data-k]",app).forEach(function(b){b.onclick=function(){o[b.dataset.k]=b.dataset.k==="size"?+b.dataset.v:b.dataset.v;save("cpe:fcset",o);cardsMenu(app)}});
  el("go").onclick=function(){
    var ids=[];X.cards.forEach(function(c,i){if(!o.deck||c[0]===o.deck||c[0].indexOf(o.deck+" · ")===0){if(o.mode!=="type"||c[0].indexOf("Verb patterns")!==0)ids.push(i)}});
    var f=load("cpe:fc",{}),d=shuffle(ids.filter(function(i){return f[i]&&f[i].d<=Date.now()})),n=shuffle(ids.filter(function(i){return !f[i]}));
    var q=d.concat(n).slice(0,o.size);
    if(!q.length){el("go").parentNode.innerHTML="No hay tarjetas pendientes en este mazo. Elige otro o vuelve mañana.";return}
    session={q:shuffle(q),i:0,ok:0,total:q.length,mode:o.mode};card(app);
  };
}
function grade(i,q){
  var f=load("cpe:fc",{}),b=(f[i]||{b:0}).b;
  if(q===0)b=0;else if(q===1)b=Math.max(1,b);else b=Math.min(6,b+1);
  f[i]={b:b,d:Date.now()+(q===0?0:q===1?DAY:BOX[b]*DAY)};save("cpe:fc",f);touch();
}
function card(app){
  var S=session;if(S.i>=S.q.length){app.innerHTML='<h1>Sesión terminada</h1><div class="box"><p>Aciertos: '+S.ok+' de '+S.q.length+' respuestas.</p><button type="button" class="btn" id="again">Volver a flashcards</button></div>';el("again").onclick=function(){cardsMenu(app)};return}
  var i=S.q[S.i],c=X.cards[i],verb=c[0].indexOf("Verb patterns")===0,front=S.mode==="type"?c[2]:c[1];
  var h='<div class="meta">'+(S.i+1)+' de '+S.q.length+' · '+esc(c[0])+'</div><div class="box fc"><div class="fcq">'+esc(front)+'</div><div id="body"></div><div id="fb"></div></div><button type="button" class="btn sec2" id="out">Salir</button>';
  app.innerHTML=h;el("out").onclick=function(){cardsMenu(app)};
  var body=el("body");
  function answer(){return '<p class="fca">'+esc(S.mode==="type"?c[1]:c[2])+'</p>'+(c[3]?'<p class="why"><i>'+esc(c[3])+'</i></p>':'')}
  function next(q){grade(i,q);if(q===0)S.q.length<S.total*3&&S.q.push(i);else S.ok++;S.i++;card(app)}
  function cont(ok){el("fb").innerHTML=answer()+'<button type="button" class="btn" id="nx">Siguiente</button>';el("nx").onclick=function(){next(ok?2:0)}}
  if(S.mode==="flip"){
    body.innerHTML='<button type="button" class="btn" id="flip">Voltear</button>';
    el("flip").onclick=function(){body.innerHTML=answer()+'<div class="grade"><button type="button" class="btn sec2" data-g="0">Otra vez</button><button type="button" class="btn sec2" data-g="1">Difícil</button><button type="button" class="btn" data-g="2">Bien</button></div>';all("[data-g]",body).forEach(function(b){b.onclick=function(){next(+b.dataset.g)}})};
  } else if(S.mode==="choice"){
    var fam=c[0].split(" · ")[0],pool=[];X.cards.forEach(function(x){if(x[0].indexOf(fam)===0&&x[2]!==c[2]&&pool.indexOf(x[2])<0)pool.push(x[2])});
    var opts=shuffle(shuffle(pool).slice(0,3).concat([c[2]]));
    body.innerHTML='<div class="opts">'+opts.map(function(o,n){return '<button type="button" class="opt" data-n="'+n+'">'+esc(o)+'</button>'}).join("")+'</div>';
    var picked=false;all("[data-n]",body).forEach(function(b){b.onclick=function(){if(picked)return;picked=true;var ok=opts[+b.dataset.n]===c[2];all("[data-n]",body).forEach(function(x){if(opts[+x.dataset.n]===c[2])x.classList.add("ok")});if(!ok)b.classList.add("ko");el("fb").innerHTML=(c[3]?'<p class="why"><i>'+esc(c[3])+'</i></p>':'')+'<p><button type="button" class="btn" id="nx">Siguiente</button></p>';el("nx").onclick=function(){next(ok?2:0)}}});
  } else {
    body.innerHTML='<p class="note">Escríbelo en inglés.</p><input class="inl wide" id="ti" autocomplete="off" autocapitalize="off" spellcheck="false"><p><button type="button" class="btn" id="tc">Comprobar</button></p>';
    var ti=el("ti"),done=false,chk=function(){if(done||!norm(ti.value))return;done=true;var ok=c[1].split("/").concat([c[1]]).map(norm).indexOf(norm(ti.value))>-1;ti.classList.add(ok?"mk-ok":"mk-ko");ti.readOnly=true;el("tc").hidden=true;cont(ok)};
    el("tc").onclick=chk;ti.onkeydown=function(e){if(e.key==="Enter")chk()};ti.focus();
  }
}

/* ---------- Teoria y consejos ---------- */
var TIPS=[
["Reparto del tiempo (90 minutos)","Orientativo: partes 1 a 3, unos 10 minutos cada una; parte 4, 15; parte 5, 15; parte 6, 15; parte 7, 12. Deja 3 minutos para pasar respuestas. Las partes 4, 5 y 6 valen 2 puntos por pregunta."],
["Part 1 · Opción múltiple","Lee el título y todo el texto antes de elegir. Las cuatro opciones suelen significar casi lo mismo: decide por la preposición que sigue o por la colocación."],
["Part 2 · Una palabra","Piensa en gramática: artículos, preposiciones, auxiliares, relativos, conectores. Mira si la frase es negativa o si hay inversión. Nunca dejes un hueco vacío."],
["Part 3 · Formación de palabras","Decide primero qué categoría pide el hueco (nombre, adjetivo, adverbio, verbo). Después comprueba si el sentido es negativo o plural."],
["Part 4 · Transformaciones","No cambies la palabra clave y usa entre 3 y 8 palabras. Cada respuesta vale 2 puntos repartidos en dos bloques, así que escribe aunque dudes. Las contracciones cuentan como dos palabras."],
["Part 5 · Texto largo","Las preguntas siguen el orden del texto. Localiza el párrafo, responde con tus palabras y solo entonces mira las opciones. Descarta las que son verdad pero no contestan a la pregunta."],
["Part 6 · Párrafos quitados","Fíjate en pronombres, conectores y referencias al principio y al final de cada párrafo. Comprueba que el hueco encaja con lo de antes y con lo de después."],
["Part 7 · Emparejar","Lee primero las preguntas y subraya la idea clave. Busca paráfrasis, no las mismas palabras."],
["Writing","Planifica 10 minutos, escribe 30 y revisa 5 en cada tarea. En el essay resume y evalúa las ideas de los dos textos sin copiarlos, y da tu opinión."],
["Cómo estudiar","Poco y cada día. Haz unas flashcards, un modelo de una parte y repasa tus errores. Una vez por semana, un simulacro entero."]];
function det(t,h){return '<details class="box"><summary>'+t+'</summary><div>'+h+'</div></details>'}
function ul(a){return '<ul>'+a.map(function(x){return '<li>'+x+'</li>'}).join("")+'</ul>'}
/* ---------- Apuntes de su Drive (carpeta C2 INGLES y ficha de condicionales) ---------- */
var COND=[["Zero conditional","Verdades generales, hechos y rutinas.","If + present simple, present simple",["If you heat water, it boils.","If I am late, my teacher gets angry."]],
["First conditional","Situaciones posibles o probables en el futuro.","If + present simple, will + verbo base",["If it rains, I will take an umbrella.","If she studies, she will pass the exam."]],
["Second conditional","Situaciones irreales o improbables en el presente o futuro.","If + past simple, would + verbo base",["If I won the lottery, I would buy a house.","If he were taller, he would play basketball."]],
["Third conditional","Situaciones del pasado que no ocurrieron.","If + past perfect, would have + participio",["If I had studied, I would have passed the exam.","If they had left earlier, they would have caught the bus."]]];
var BOTH=[["Begin","It began raining.","It began to rain."],["Start","She started working.","She started to work."],["Continue","He continued talking.","He continued to talk."],["Intend","I intend doing more exercise.","I intend to do more exercise."]];
function table(head,rows){return '<div class="scroll"><table><tr>'+head.map(function(x){return '<th>'+x+'</th>'}).join("")+'</tr>'+rows.map(function(r){return '<tr>'+r.map(function(x){return '<td>'+esc(x)+'</td>'}).join("")+'</tr>'}).join("")+'</table></div>'}
function notes(){
  var h='<h2 class="sect">Conditionals</h2>'+COND.map(function(c){return det(c[0],'<p>'+c[1]+'</p><p><b>'+c[2]+'</b></p>'+ul(c[3]))}).join("");
  ["Verb patterns","Binomials","Collocations","Idioms"].forEach(function(f){
    h+='<h2 class="sect">'+f+'</h2>';
    deckNames().filter(function(d){return d.indexOf(f+" · ")===0}).forEach(function(d){
      var rows=X.cards.filter(function(c){return c[0]===d}).map(function(c){return f==="Verb patterns"?[c[1],c[2],c[3]]:[c[1],c[2],c[3]||""]});
      h+=det(esc(d.slice(f.length+3))+" ("+rows.length+")",table(f==="Verb patterns"?["Verbo","Patrón","Ejemplo"]:["Expresión","Significado","Ejemplo"],rows));
    });
    if(f==="Verb patterns")h+=det("Las dos formas con significado parecido",table(["Verbo","-ing","to"],BOTH));
  });
  return h;
}
var TABS=[["apuntes","Mis apuntes"],["consejos","Consejos"],["gramatica","Gramática y vocabulario"],["writing","Guías de Writing"],["frases","Frases útiles"],["temas","Temas"]];
function theory(app,tab){
  tab=tab||"apuntes";
  var h='<h1>Teoría y consejos</h1><div class="tabs">'+TABS.map(function(t){return '<a class="tab'+(t[0]===tab?" on":"")+'" href="#/teoria/'+t[0]+'">'+t[1]+'</a>'}).join("")+'</div>';
  if(tab==="apuntes")h+=notes();
  else if(tab==="consejos")h+=TIPS.map(function(t){return det(t[0],'<p>'+t[1]+'</p>')}).join("");
  else if(tab==="gramatica")h+=X.study.map(function(s){return det(s.title,'<div class="scroll">'+s.html+'</div>'+(s.set?'<p><a class="btn" href="#/practica/'+s.set+'">Practicar</a></p>':''))}).join("");
  else if(tab==="writing")h+=X.guides.map(function(g){return det(g.name,'<p><b>'+g.words+' palabras</b> · '+g.register+'</p><h3>Estructura</h3>'+ul(g.structure)+'<h3>Sí</h3>'+ul(g.dos)+'<h3>No</h3>'+ul(g.donts))}).join("")+'<p><a class="btn" href="#/p/8">Ir a las tareas de Writing</a></p><h2 class="sect">Respuestas modelo</h2>'+X.models.map(function(m){return det(m.heading+" ("+m.pill+")",'<p>'+m.task+'</p><hr><p>'+m.model+'</p>')}).join("");
  else if(tab==="frases")h+=X.phrases.map(function(p){return det(p.fn,ul(p.list))}).join("");
  else h+=X.topics.map(function(t){return det(t.theme,'<p><i>'+t.thesis+'</i></p><h3>A favor</h3>'+ul(t.forPts)+'<h3>En contra</h3>'+ul(t.againstPts)+'<h3>Vocabulario</h3><p>'+t.vocab+'</p><h3>Esquema</h3><p>'+t.outline+'</p>')}).join("");
  app.innerHTML=h;
}

/* ---------- Mis errores ---------- */
function errors(app){
  var l=load("cpe:err",[]);
  var h='<h1>Mis errores</h1><p class="lead">'+(l.length?l.length+' por repasar. Cuando aciertes la pregunta, sale sola de la lista.':'No tienes errores guardados. Aquí aparecerán las preguntas que falles.')+'</p>';
  l.forEach(function(x,n){var f=x.html?function(s){return s}:esc;
    h+='<div class="box"><div class="meta">'+esc(x.src)+'</div><p>'+f(x.q)+'</p><div class="res ok">'+f(x.ans)+'</div><div class="why">'+f(x.why)+'</div><p><a class="btn sec2" href="'+x.link+'">Volver a intentarlo</a> <button type="button" class="btn sec2" data-del="'+n+'">Ya lo sé</button></p></div>'});
  app.innerHTML=h;
  all("[data-del]",app).forEach(function(b){b.onclick=function(){l.splice(+b.dataset.del,1);save("cpe:err",l);errors(app)}});
}

/* ---------- Correccion de Writing con Claude: copia el encargo para pegarlo en claude.ai ---------- */
document.addEventListener("click",function(e){
  var b=e.target.closest("[data-fix]");if(!b)return;
  var box=b.closest(".box"),ta=box.querySelector("textarea"),out=box.querySelector(".fixmsg");
  if(!ta.value.trim()){out.textContent="Escribe primero tu texto.";return}
  var task=all(".note, .sec, .wtask:not([hidden])",box).map(function(x){return x.textContent}).join("\n");
  var text="You are a Cambridge C2 Proficiency writing examiner. Mark my answer from 0 to 5 on Content, Communicative Achievement, Organisation and Language. Quote my mistakes and correct them, suggest more advanced alternatives, and give me three priorities. Explain in Spanish.\n\nTASK:\n"+task+"\n\nMY ANSWER:\n"+ta.value;
  function fail(){out.innerHTML='No se pudo copiar solo. Copia este texto:<textarea class="wr" rows="6" readonly></textarea>';var t=out.querySelector("textarea");t.value=text;t.select()}
  if(!navigator.clipboard){fail();return}
  navigator.clipboard.writeText(text).then(function(){out.innerHTML='Copiado. <a href="https://claude.ai/new" target="_blank" rel="noopener">Abre Claude</a> y pégalo.'},fail);
});

window.extraRoute=function(r,app,setNav){
  if(r[0]==="practica"){setNav("practica");if(r[1])practice(app,r[1],r[2]?+r[2]-1:undefined);else practiceMenu(app)}
  else if(r[0]==="cards"){setNav("cards");cardsMenu(app)}
  else if(r[0]==="teoria"){setNav("teoria");theory(app,r[1])}
  else if(r[0]==="errores"){setNav("errores");errors(app)}
  else return false;
  return true;
};
})();
