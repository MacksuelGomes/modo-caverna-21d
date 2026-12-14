"use strict";
const D = (typeof DADOS !== "undefined") ? DADOS : require("./data.js");
function estadoInicial(){return {v:2,dia:1,feitos:[],passos:{},tempos:{},vitorias:{},manha:{},noite:{},diag:null,gatilhos:[],regras:[],subsExtra:[],subsUsadas:{},recaidas:[],revisoes:[]};}
function migrar(velho){
  const s=estadoInicial(); if(!velho||typeof velho!=="object")return s;
  if(velho.v===2)return Object.assign(s,velho);
  // v1: {dia,feitos,tempos:{dia:"3h20"},vitorias}
  s.dia=Math.min(21,Math.max(1,velho.dia||1)); s.feitos=velho.feitos||[]; s.vitorias=velho.vitorias||{};
  for(const k in (velho.tempos||{})){const m=String(velho.tempos[k]).match(/(\d+)\s*h\s*(\d+)?/); if(m)s.tempos[k]=(+m[1])*60+(+(m[2]||0));}
  return s;
}
function fmtTempo(min){if(min==null||min==="")return "—";min=+min;return Math.floor(min/60)+"h"+String(min%60).padStart(2,"0");}
function sugestaoRegras(diag,gatilhos){
  const r=[]; const g=gatilhos||[];
  if(diag&&(diag.sono||"").includes("rolando"))r.push("1h sem tela antes de dormir","Celular carregando fora do quarto");
  if(diag&&(diag.sono||"").includes("Acordo"))r.push("Primeira hora sem rede social");
  if(g.includes("Notificação"))r.push("Notificação só de gente e banco");
  if(g.includes("Refeição"))r.push("Refeições sem celular na mesa");
  if(g.includes("Estresse/trabalho"))r.push("Blocos de foco com celular longe");
  if(diag&&+diag.horas>=4)r.push("Limite diário nos apps vilões","Rede social só em 2 janelas por dia");
  r.push("Tela inicial só com utilidades");
  return [...new Set(r)].slice(0,5);
}
if(typeof module!=="undefined"&&typeof document==="undefined"){module.exports={migrar,fmtTempo,sugestaoRegras,estadoInicial};}
else{
let s; try{s=migrar(JSON.parse(localStorage.getItem("caverna21")||"null"));}catch(e){s=estadoInicial();}
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function salvar(){localStorage.setItem("caverna21",JSON.stringify(s));render();}
document.querySelectorAll(".abas button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".abas button").forEach(x=>x.classList.toggle("ativa",x===b));
  ["hoje","comece","dias","ferramentas","revisao"].forEach(a=>$("painel-"+a).hidden=a!==b.dataset.aba);
  window.scrollTo({top:0,behavior:"smooth"});
});
function irAba(a){document.querySelector('[data-aba="'+a+'"]').click();}
const MANHA=["Água e luz do dia","30–60 min sem feed","Missão do dia lida"];
const NOITE=["Tempo de tela anotado","Vitória do dia registrada","1h sem tela antes de dormir","Celular carregando longe da cama"];
function checksHTML(tipo,lista,dia){
  return lista.map((t,i)=>{const on=(s[tipo][dia]||[]).includes(i);
  return `<label class="plano-item ${on?"feito":""}"><input type="checkbox" data-check="${tipo}" data-i="${i}" ${on?"checked":""}><span><strong>${esc(t)}</strong></span></label>`;}).join("");
}
function renderHoje(){
  const d=D.DIAS[s.dia-1], feito=s.feitos.includes(s.dia);
  const passos=d.passos.map((p,i)=>{const on=(s.passos[s.dia]||[]).includes(i);
    return `<label class="plano-item ${on?"feito":""}"><input type="checkbox" data-check="passos" data-i="${i}" ${on?"checked":""}><span><strong>Passo ${i+1}.</strong> ${esc(p)}</span></label>`;}).join("");
  $("hoje-conteudo").innerHTML=`
  ${!s.diag?`<div class="banner"><strong>Primeiro passo:</strong> faça o diagnóstico de 2 minutos para o plano nascer do seu ponto de partida.<button type="button" onclick="document.querySelector('[data-aba=comece]').click()">Fazer diagnóstico</button></div>`:""}
  <div class="hoje-card"><p class="marca">DIA ${s.dia} DE 21 · ${esc(d.foco).toUpperCase()}</p>
  <h3>${esc(d.titulo)}</h3><p>${esc(d.missao)}</p>
  <p style="margin-top:10px"><b>Vitória do dia:</b> ${esc(d.vitoria)}</p>
  <p><i>“${esc(d.frase)}”</i></p></div>
  <h3 class="subtitulo">Faça nesta ordem</h3><div class="checks">${passos}</div>
  <div class="passo-hoje"><strong>Armadilha do dia:</strong> ${esc(d.armadilha)} Se cair, registre na aba Ferramentas e siga — sem zerar.</div>
  <div class="linha2">
  <div><h3 class="subtitulo">Manhã</h3><div class="checks">${checksHTML("manha",MANHA,s.dia)}</div></div>
  <div><h3 class="subtitulo">Noite</h3><div class="checks">${checksHTML("noite",NOITE,s.dia)}</div></div>
  </div>
  <form id="form-hoje">
  <div class="linha2">
  <label>Tempo de tela hoje (minutos) <input name="tempo" type="number" min="0" max="1440" placeholder="Ex.: 200 = 3h20" value="${s.tempos[s.dia]||""}"></label>
  <label>Vitória do dia <input name="vitoria" placeholder="O que você fez sem o celular?" value="${esc(s.vitorias[s.dia]||"")}"></label>
  </div>
  <button class="cta" type="submit">${feito?"Salvar e seguir":"Missão feita ✓"}</button>
  </form>
  <div class="acoes" style="margin-top:14px">
  ${s.dia>1?'<button class="secundario" id="btn-voltar" type="button">← Dia anterior</button>':""}
  ${s.dia<21?'<button class="secundario" id="btn-avancar" type="button">Ver próximo dia →</button>':""}
  </div>`;
  document.querySelectorAll("[data-check]").forEach(c=>c.onchange=()=>{
    const tipo=c.dataset.check,i=+c.dataset.i; s[tipo][s.dia]=s[tipo][s.dia]||[];
    s[tipo][s.dia]=c.checked?[...new Set([...s[tipo][s.dia],i])]:s[tipo][s.dia].filter(x=>x!==i); salvar();
  });
  $("form-hoje").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
    if(f.get("tempo")!=="")s.tempos[s.dia]=+f.get("tempo");
    s.vitorias[s.dia]=f.get("vitoria")||"";
    if(!s.feitos.includes(s.dia))s.feitos.push(s.dia);
    if(s.dia<21)s.dia++; salvar(); window.scrollTo({top:0,behavior:"smooth"});};
  const bv=$("btn-voltar"),ba=$("btn-avancar");
  if(bv)bv.onclick=()=>{s.dia--;salvar();};
  if(ba)ba.onclick=()=>{s.dia++;salvar();};
}
function renderDiag(){
  $("diag-gatilhos").innerHTML=D.GATILHOS.map(g=>`<button type="button" data-gat="${esc(g)}" class="${s.gatilhos.includes(g)?"sel":""}">${esc(g)}</button>`).join("");
  document.querySelectorAll("[data-gat]").forEach(b=>b.onclick=()=>{
    const g=b.dataset.gat; s.gatilhos=s.gatilhos.includes(g)?s.gatilhos.filter(x=>x!==g):[...s.gatilhos,g]; salvar();});
  if(s.diag){const f=$("form-diag");f.horas.value=s.diag.horas||"";f.meta.value=s.diag.meta||"";f.viloes.value=s.diag.viloes||"";f.sono.value=s.diag.sono||"";f.nivel.value=s.diag.nivel||f.nivel.value;
    const sug=sugestaoRegras(s.diag,s.gatilhos);
    $("diag-resultado").innerHTML=`<div class="passo-hoje"><strong>Seu ponto de partida:</strong> ${esc(s.diag.horas||"—")}h de tela/dia${s.diag.viloes?" · vilões: "+esc(s.diag.viloes):""}${s.diag.meta?" · meta: "+esc(s.diag.meta):""}.<br><br><b>Primeiras regras sugeridas:</b> ${sug.map(esc).join(" · ")}.<br><br>Ative-as na aba Ferramentas e comece pelo Dia 1. Meta honesta de 21 dias: reduzir o tempo de tela e proteger manhã e noite — sem promessa milagrosa.</div>`;}
}
$("form-diag").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
  s.diag={horas:f.get("horas"),meta:f.get("meta"),viloes:f.get("viloes"),sono:f.get("sono"),nivel:f.get("nivel")};
  if(s.diag.horas&&!s.tempos[1])s.tempos[1]=Math.round(+s.diag.horas*60);
  sugestaoRegras(s.diag,s.gatilhos).forEach(r=>{if(!s.regras.includes(r))s.regras.push(r);});
  salvar(); irAba("hoje");};
function renderDias(){
  $("lista-dias").innerHTML=D.DIAS.map((d,i)=>`
  <div class="item"><div><h3>Dia ${i+1} — ${esc(d.titulo)} ${s.feitos.includes(i+1)?'<span class="badge forte">feito</span>':i+1===s.dia?'<span class="badge media">hoje</span>':""}</h3>
  <p><b>${esc(d.foco)}.</b> ${esc(d.missao)}</p><p>Vitória: ${esc(d.vitoria)}</p></div>
  <button class="feita-btn" data-dia="${i+1}" type="button">Abrir</button></div>`).join("");
  document.querySelectorAll("[data-dia]").forEach(b=>b.onclick=()=>{s.dia=+b.dataset.dia;salvar();irAba("hoje");});
}
function renderFerramentas(){
  $("lista-regras").innerHTML=D.REGRAS.map(r=>{const on=s.regras.includes(r);
    return `<label class="plano-item ${on?"feito":""}"><input type="checkbox" data-regra="${esc(r)}" ${on?"checked":""}><span><strong>${esc(r)}</strong></span></label>`;}).join("");
  document.querySelectorAll("[data-regra]").forEach(c=>c.onchange=()=>{
    s.regras=c.checked?[...new Set([...s.regras,c.dataset.regra])]:s.regras.filter(x=>x!==c.dataset.regra);salvar();});
  const subs=[...D.SUBS,...s.subsExtra];
  $("lista-subs").innerHTML=subs.map(x=>`<button type="button" data-sub="${esc(x)}">${esc(x)}${s.subsUsadas[x]?" · "+s.subsUsadas[x]+"x":""}</button>`).join("");
  document.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>{s.subsUsadas[b.dataset.sub]=(s.subsUsadas[b.dataset.sub]||0)+1;salvar();});
  $("lista-recaidas").innerHTML=s.recaidas.length?s.recaidas.map(r=>`<div class="item"><div><h3>${esc(r.gatilho)}</h3><p>Barreira: ${esc(r.barreira)}</p></div></div>`).join(""):'<p class="vazio">Nenhuma recaída registrada. Se acontecer, registre aqui e siga — sem zerar o progresso.</p>';
}
$("form-sub").onsubmit=e=>{e.preventDefault();const n=new FormData(e.target).get("nome").trim();if(n)s.subsExtra.push(n);salvar();};
$("form-recaida").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
  s.recaidas.unshift({gatilho:f.get("gatilho"),barreira:f.get("barreira")});salvar();};
let timerSeg=50*60,timerInt=null;
function mostraTimer(){$("timer").textContent=String(Math.floor(timerSeg/60)).padStart(2,"0")+":"+String(timerSeg%60).padStart(2,"0");}
$("timer-25").onclick=()=>{timerSeg=25*60;mostraTimer();};
$("timer-50").onclick=()=>{timerSeg=50*60;mostraTimer();};
$("timer-reset").onclick=()=>{clearInterval(timerInt);timerInt=null;timerSeg=50*60;mostraTimer();$("timer-start").textContent="Iniciar";};
$("timer-start").onclick=()=>{if(timerInt){clearInterval(timerInt);timerInt=null;$("timer-start").textContent="Continuar";return;}
  $("timer-start").textContent="Pausar";
  timerInt=setInterval(()=>{if(timerSeg>0){timerSeg--;mostraTimer();}else{clearInterval(timerInt);timerInt=null;$("timer-start").textContent="Iniciar";alert("Bloco de foco fechado. Pausa sem feed: água, janela, movimento.");}},1000);};
function renderRevisao(){
  const tempos=D.DIAS.map((_,i)=>s.tempos[i+1]);
  const max=Math.max(60,...tempos.filter(Boolean));
  const barras=tempos.map((t,i)=>`<i class="${t?"":"vazio"}" style="height:${t?Math.max(6,t/max*100):4}%" title="Dia ${i+1}: ${fmtTempo(t)}"></i>`).join("");
  const comTempo=tempos.filter(Boolean);
  const media=comTempo.length?Math.round(comTempo.reduce((a,b)=>a+b,0)/comTempo.length):null;
  const vitorias=Object.entries(s.vitorias).filter(([,v])=>v);
  $("revisao-conteudo").innerHTML=`
  <div class="passo-hoje"><strong>${s.feitos.length} de 21 missões feitas</strong>${media?" · tempo de tela médio registrado: <b>"+fmtTempo(media)+"</b>":""}${s.tempos[1]?" · Dia 1: "+fmtTempo(s.tempos[1]):""}${s.tempos[s.dia]?" · hoje: "+fmtTempo(s.tempos[s.dia]):""}</div>
  <h3 class="subtitulo">Tempo de tela dia a dia</h3>
  <div class="grafico">${barras}</div>
  <p class="dica">Cada barra é um dia (1 a 21). Barra vazia = dia sem registro. A direção importa mais que um dia isolado.</p>
  <h3 class="subtitulo">Suas regras ativas (${s.regras.length})</h3>
  ${s.regras.length?s.regras.map(r=>`<div class="item"><div><h3>${esc(r)}</h3></div></div>`).join(""):'<p class="vazio">Nenhuma regra ativa ainda. Escolha 3–5 na aba Ferramentas.</p>'}
  <h3 class="subtitulo">Vitórias registradas</h3>
  ${vitorias.length?vitorias.map(([d,v])=>`<div class="item"><div><h3>Dia ${d}</h3><p>${esc(v)}</p></div></div>`).join(""):'<p class="vazio">Registre a vitória de cada dia na aba Hoje — é ela que prova o progresso.</p>'}`;
  $("lista-revisoes").innerHTML=s.revisoes.map(r=>`<div class="item"><div><h3>Revisão — ${esc(r.data)}</h3><p><b>Funcionou:</b> ${esc(r.funcionou||"—")}<br><b>Gatilho:</b> ${esc(r.gatilho||"—")}<br><b>Ajuste:</b> ${esc(r.ajuste||"—")}</p></div></div>`).join("");
}
$("form-revisao").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
  s.revisoes.unshift({data:new Date().toLocaleDateString("pt-BR"),funcionou:f.get("funcionou"),gatilho:f.get("gatilho"),ajuste:f.get("ajuste")});salvar();};
$("btn-exportar").onclick=()=>{
  const blob=new Blob([JSON.stringify(s,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="modo-caverna-21d-dados.json";a.click();};
$("btn-reset").onclick=()=>{if(confirm("Reiniciar os 21 dias? Seu diagnóstico e regras serão mantidos.")){
  const diag=s.diag,regras=s.regras,gat=s.gatilhos;s=estadoInicial();s.diag=diag;s.regras=regras;s.gatilhos=gat;salvar();irAba("hoje");}};
function render(){
  $("stat-dia").textContent=s.dia; $("stat-feitos").textContent=s.feitos.length;
  $("stat-tempo").textContent=fmtTempo(s.tempos[s.dia]); $("stat-regras").textContent=s.regras.length;
  renderHoje();renderDiag();renderDias();renderFerramentas();renderRevisao();mostraTimer();
}
render();
}
