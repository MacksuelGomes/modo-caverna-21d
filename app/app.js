
let s=JSON.parse(localStorage.getItem('caverna21')||'{"dia":1,"feitos":[],"tempos":{},"vitorias":{}}');
const $=id=>document.getElementById(id);
function salvar(){localStorage.setItem('caverna21',JSON.stringify(s));render()}
function render(){let d=DIAS[s.dia-1];$('dia').textContent='Dia '+s.dia+' de 21';$('titulo').textContent=d.titulo;$('missao').textContent=d.missao;$('vitoria').textContent='Vitória: '+d.vitoria;$('frase').textContent=d.frase;$('streak').textContent=s.feitos.length+' missões feitas';$('tempo').value=s.tempos[s.dia]||'';$('win').value=s.vitorias[s.dia]||'';
$('grid').innerHTML=DIAS.map((_,i)=>`<div class="d ${s.feitos.includes(i+1)?'on':''}">${i+1}</div>`).join('');}
$('feito').onclick=()=>{if(!s.feitos.includes(s.dia))s.feitos.push(s.dia);s.tempos[s.dia]=$('tempo').value;s.vitorias[s.dia]=$('win').value;if(s.dia<21)s.dia++;salvar()};
$('voltar').onclick=()=>{if(s.dia>1)s.dia--;salvar()};
$('reset').onclick=()=>{if(confirm('Reiniciar os 21 dias?')){s={dia:1,feitos:[],tempos:{},vitorias:{}};salvar()}};
render();
