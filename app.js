if(!window.__ok)throw new Error('Demo não autorizada neste endereço');
/* Tramma – demonstração (dados no navegador). Calculadora: engine.js (regras e tabelas Requinte carregadas) */
(function(){
'use strict';
const R=window.__rqt,$=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=R.num,mon=v=>money(v),clone=o=>JSON.parse(JSON.stringify(o));
const KEY='tramma_demo_v4';
const iso=d=>d.toISOString().slice(0,10),addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fd=s=>{if(!s)return '';const [y,m,d]=s.split('-');return d+'/'+m+'/'+y};
const TODAY=iso(new Date());
const STATUS=['AGUARDANDO LIBERAÇÃO','EM PRODUÇÃO','PARCIAL','PRONTO','ENTREGUE'];
const stTag=s=>({'AGUARDANDO LIBERAÇÃO':'t-y','EM PRODUÇÃO':'t-b','PARCIAL':'t-y','PRONTO':'t-g','ENTREGUE':'t-n'}[s]||'t-n');

const PRAZOS=c=>{const d=String(c||'').match(/\d+/g);return d&&d.length?d.map(Number):[30,60,90]};
const parcelas=(tot,n)=>{const v=Math.floor(tot/n*100)/100;return Array.from({length:n},(_,i)=>i<n-1?v:Math.round((tot-v*(n-1))*100)/100)};
function seed(){
  const t=new Date();
  const L=[{id:'L1',nome:'Nova Imagem Cortinas e Persianas'},{id:'L2',nome:'Cortinas Bela Vista'},{id:'L3',nome:'Decor Sul Persianas'}];
  const mk=(num,l,cli,ped,dias,total,stt,lib,ter,ent)=>({num,lojaId:l,lojaNome:L.find(x=>x.id===l).nome,cliente:cli,ped,emissao:iso(addD(t,-dias)),previsao:iso(addD(t,10-dias)),entrada:iso(addD(t,-dias)),liberacao:lib==null?null:iso(addD(t,-lib)),status:stt,termino:ter==null?null:iso(addD(t,-ter)),entrega:ent==null?null:iso(addD(t,-ent)),usuario:'Usuário Demo',total,items:[{desc:'Rolô Black-out – Branco',qtde:1,w:150,h:180,cost:total}]});
  const orders=[
    mk(1862090,'L1','Maria Souza','Apto 302',22,892.4,'ENTREGUE',21,14,12),
    mk(1862105,'L1','Residencial Aurora','Bloco B',9,1648.9,'EM PRODUÇÃO',8,null,null),
    mk(1862118,'L1','Carlos Pereira','',5,486.2,'AGUARDANDO LIBERAÇÃO',null,null,null),
    mk(1862121,'L2','Padaria Central','Loja 1',6,2210.5,'EM PRODUÇÃO',5,null,null),
    mk(1862124,'L2','Eduardo Lima','',3,731.8,'AGUARDANDO LIBERAÇÃO',null,null,null),
    mk(1862130,'L3','Clínica Vida','Sala 4',12,3120.0,'PRONTO',11,1,null),
    mk(1862133,'L3','Júlia Martins','',2,598.7,'AGUARDANDO LIBERAÇÃO',null,null,null)
  ];
  const bol=[],bn=317800;let n=bn;
  const addB=o=>{const pz=PRAZOS('BOLETO 30/60/90 DD'),vs=parcelas(o.total,pz.length);pz.forEach((d,i)=>bol.push({num:n,sf:'ABCDEF'[i],lojaId:o.lojaId,valor:vs[i],venc:iso(addD(new Date(o.emissao),d)),entrada:o.emissao,pedido:o.cliente,pago:o.status==='ENTREGUE'&&i===0}));n++};
  orders.filter(o=>o.liberacao).forEach(o=>addB(o));
  return {role:'loja',fabrica:{nome:'Persianas Requinte'},lojas:L,
   loja:{nome:'Nova Imagem Cortinas e Persianas',razao:'LUIZ SERGIO DELGOBO ME',cnpj:'15.115.803/0001-69',ie:'90.588.753-06',end:'Av. Bonifácio Vilela, 170 – Loja 03 – Centro – Ponta Grossa/PR',contato:'www.novaimagemcortinas.com.br',logo:'',mkGlobal:60,mk:{},cond:'BOLETO 30/60/90 DD',desc:{ROLO:20,STRIPE:20,H:18.67,V:20}},
   quotes:[],orders,boletos:bol,seq:{quote:1862300,order:1862140,bol:n},
   estoque:[['Tubo alumínio 50 mm','m',120,60],['Tubo alumínio 40 mm','m',80,50],['Motor Somfy Altus LT50','un',6,4],['Motor Requinte 7 m²','un',3,4],['Controle 1 canal','un',14,8],['Controle 3 canais','un',9,5],['Caixa box – perfil','m',52,30],['Guia lateral 60 mm','par',18,10],['Bandô Rollux','m',64,40]].map(x=>({n:x[0],u:x[1],q:x[2],min:x[3]}))};
}
let st=(()=>{try{const r=JSON.parse(localStorage.getItem(KEY));if(r&&r.loja)return r}catch(e){}return seed()})();
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
window.resetDemo=()=>{if(!confirm('Reiniciar a demonstração e apagar os dados de teste?'))return;try{localStorage.removeItem(KEY)}catch(e){}st=seed();Q=newQ();F=newF();view=st.role==='loja'?'home':'fhome';render()};

/* ---------- apresentação ---------- */
let cur=0;
window.go=i=>{cur=Math.max(0,Math.min(2,i));document.querySelectorAll('.slide').forEach((s,k)=>s.classList.toggle('on',k===cur));document.querySelectorAll('.dots i').forEach((d,k)=>d.classList.toggle('on',k===cur))};
window.enterApp=()=>{try{sessionStorage.setItem('tramma_in','1')}catch(e){}$('intro').classList.add('hidden');$('app').classList.add('on');render()};
document.addEventListener('keydown',e=>{if($('intro').classList.contains('hidden'))return;if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1)});
let sx=null;$('intro').addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});$('intro').addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>70)go(cur+(dx<0?1:-1));sx=null});

/* ---------- estado da cotação ---------- */
const newQ=()=>({num:null,cliente:{nome:'',tel:'',end:''},ped:'',items:[]});
const newF=()=>{const d=R.defaults();d.type='ROLO';d.fin='BARRA';d.col='';d.qtde=1;d.boxColor='PRETA';d.band='BRANCO';return d};
let Q=newQ(),F=newF(),view=st.role==='loja'?'home':'fhome';
const TYPES=R.TYPES;
const famName=t=>(TYPES.find(x=>x[0]===t)||[t,t])[1];
function colList(){const f=R.TYPE_FAM[F.type];const seen=[];R.items().filter(x=>x.f===f&&!x.off&&R.priceOf(x,F.type,F.fin)>0).forEach(x=>{if(!seen.includes(x.c))seen.push(x.c)});return seen}
function corList(){const f=R.TYPE_FAM[F.type];return R.items().filter(x=>x.f===f&&!x.off&&x.c===F.col&&R.priceOf(x,F.type,F.fin)>0)}
function fixSel(){const cs=colList();if(!cs.includes(F.col))F.col=cs[0]||'';const cr=corList();if(!cr.find(x=>x.k===F.key))F.key=cr[0]?cr[0].k:''}
function mkFor(it){if(it.mk!==undefined&&it.mk!==''&&it.mk!==null)return num(it.mk);const m=st.loja.mk[it.sp.type];return m!==undefined&&m!==''?num(m):num(st.loja.mkGlobal)}
const sellOf=it=>it.cost*it.qtde*(1+mkFor(it)/100);
const totals=q=>({cost:q.items.reduce((a,i)=>a+i.cost*i.qtde,0),sell:q.items.reduce((a,i)=>a+sellOf(i),0)});
function detOf(sp,C,q){const n=Math.max(1,q||1),f=x=>String(x.toFixed(2)).replace('.',','),w=num(sp.w)/100,h=num(sp.h)/100;
 const L=['m² cobrados: '+f(C.bill*n)];
 const PNn=['','','DUPLEX','TRIPLEX','QUADRIPLEX'],parts=Math.max(1,num(sp.parts)||1);
 if(sp.type==='ROLO'||sp.type==='STRIPE'){if(sp.fin==='BARRA')L.push('Barra niveladora');if(sp.fin==='BANDO')L.push('Bandô '+(sp.band||'BRANCO')+(C.tabPrice&&!C.bando?' (incluso no m² – promocional)':''));if(sp.fin==='BOX')L.push('Caixa box '+(sp.boxColor||''))}
 if(sp.fin==='BANDO'&&sp.ang)L.push('EM ÂNGULO – corte 45° no bandô do lado '+(sp.angSide||'DIREITO'));
 if(parts>1&&R.FAMGRP(sp.type)!=='V')L.push(PNn[parts]+(sp.sup===true?' (1 comando, suporte intermediário)':' (partes independentes)'));
 if(!sp.motor){const sides=parts>1&&sp.sup!==true&&sp.sides&&sp.sides.length?sp.sides.slice(0,parts).map((x,i)=>'P'+(i+1)+' '+(x||sp.side)).join(' / '):sp.side;const ch=num(sp.cmdH)||C.cmdH;L.push('Comando '+String(sides||'').toLowerCase()+(ch?' • altura '+ch+' cm':''))}
 if(sp.fin==='BOX'&&sp.type==='ROLO'){L.push('Caixa box (tampas): '+n+' un • '+f(w*n)+' m');L.push('Guias laterais: '+(2*n)+' un ('+n+' par'+(n>1?'es':'')+') • '+f(h*n)+' m');L.push('Guia inferior (base): '+n+' un • '+f(w*n)+' m');}
 return L}
const fv=x=>Number(x).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
/* Observação do bandô cobrado à parte (itens fora da tabela promocional). venda=true usa o valor com markup da loja */
window.bandH=(i,venda)=>{const b=i.band;if(!b)return '';const n=Math.max(1,num(i.qtde)),f=venda?(1+mkFor(i)/100):1,un=b.un*f,tot=b.cost*n*f;
 return '<br><small style="color:#7a5a12"><b>Obs.: bandô '+esc(b.cor)+(b.ang?' (em ângulo, corte 45° lado '+esc(b.ang).toLowerCase()+')':'')+' à parte</b> — '+fv(b.ml*n)+' ml × R$ '+fv(un)+' = <b>R$ '+fv(tot)+'</b> (incluso no valor do item)</small>'};
const obsH=i=>i.obs?'<br><small style="color:#111d30"><b>Observações:</b> '+esc(i.obs)+'</small>':'';
window.detH=(i,venda)=>((i.det&&i.det.length)?'<br><small style="color:#5b6577">'+i.det.map(esc).join(' • ')+'</small>':'')+bandH(i,venda)+obsH(i);
const codeCor=it=>it&&(it.r==='CÓDIGO DA COR'||it.r==='ÚNICA');
function corOf(sp,it){return codeCor(it)&&sp.ccode?String(sp.ccode).toUpperCase():it.r}
function descOf(sp,it){const fam=famName(sp.type),c=String(it.c||'');return `${c.toUpperCase().startsWith(String(sp.type).toUpperCase())?c:fam+' '+c} – ${corOf(sp,it)}`}
const syncDesc=()=>{R.S().desc=Object.assign({},st.loja.desc||{})};
function calcF(){syncDesc();fixSel();const sp=Object.assign({},F);sp.key=F.key;const C=R.calc(sp),it=R.items().find(x=>x.k===F.key);if(it&&it.r==='CÓDIGO DA COR'&&!String(F.ccode||'').trim()){C.errors.unshift('Informe a cor / código da cor.');C.ok=false}return C}

/* ---------- navegação ---------- */
const NAV={loja:[['home','Início'],['nova','Nova cotação'],['cotacoes','Cotações'],['pedidos','Pedidos'],['fin','Financeiro'],['ger','Gerencial']],
 fabrica:[['fhome','Painel'],['fped','Pedidos recebidos'],['flojas','Lojas (clientes)'],['fest','Estoque'],['ftab','Tabela de preços']]};
const TTL={home:'Início',nova:'Nova cotação',cotacoes:'Consultar cotações',pedidos:'Meus pedidos',fin:'Resumo financeiro',ger:'Gerencial',fhome:'Painel da fábrica',fped:'Pedidos recebidos',flojas:'Lojas (clientes)',fest:'Estoque',ftab:'Tabela de preços e regras'};
window.nav=v=>{view=v;render();window.scrollTo(0,0)};
document.querySelectorAll('#seg button').forEach(b=>b.onclick=()=>{st.role=b.dataset.r;view=st.role==='loja'?'home':'fhome';persist();render()});
function toast(m){let t=document.createElement('div');t.textContent=m;t.style.cssText='position:fixed;right:20px;bottom:80px;background:#111d30;color:#e6c98a;padding:12px 18px;border-radius:12px;z-index:99;box-shadow:0 8px 28px rgba(0,0,0,.3);font-weight:600';document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}

function render(){
  document.querySelectorAll('#seg button').forEach(b=>b.classList.toggle('on',b.dataset.r===st.role));
  $('nav').innerHTML=NAV[st.role].map(n=>`<a class="${view===n[0]?'on':''}" onclick="nav('${n[0]}')">${n[1]}</a>`).join('');
  $('who').innerHTML=st.role==='loja'?esc(st.loja.nome)+'<br>Usuário Demo':esc(st.fabrica.nome)+'<br>Operador Demo';
  $('ttl').textContent=TTL[view]||'';
  const fn=VIEWS[view]||VIEWS.home;$('pg').innerHTML=fn();if(view==='nova')paintRes();
}
const myOrders=()=>st.orders.filter(o=>o.lojaId==='L1');
const myBol=()=>st.boletos.filter(b=>b.lojaId==='L1'&&!b.pago);
const late=b=>b.venc<TODAY;
const kpi=(v,l)=>`<div class="kpi"><b>${v}</b><span>${l}</span></div>`;

/* ---------- views ---------- */
const VIEWS={
home(){const o=myOrders(),bo=myBol(),prod=o.filter(x=>['EM PRODUÇÃO','PARCIAL'].includes(x.status)).length,ab=bo.reduce((a,b)=>a+b.valor,0);
 return `<div class="kpis">${kpi(st.quotes.length,'Cotações salvas')}${kpi(o.length,'Pedidos')}${kpi(prod,'Em produção')}${kpi(mon(ab),'Boletos em aberto')}</div>
 <div class="card"><h3>Bem-vindo ao portal da loja</h3><p class="muted" style="margin-top:0">Cote com as regras da fábrica, aplique a sua margem e gere o orçamento para o seu cliente. Quando fechar, transforme a cotação em pedido e acompanhe a produção.</p><div class="row"><button class="b g" onclick="nav('nova')">+ Nova cotação</button><button class="b l" onclick="nav('pedidos')">Ver meus pedidos</button><button class="b l" onclick="nav('fin')">Financeiro</button></div></div>
 <div class="card"><h3>Últimos pedidos</h3>${ordersTable(o.slice().sort((a,b)=>b.num-a.num).slice(0,5),false)}</div>`},

nova(){fixSel();const t=totals(Q),c=st.loja;
 return `<div class="card"><div class="grid"><div class="c3"><label>Cliente logado</label><div><b>${esc(c.nome)}</b></div></div><div class="c3"><label>Condição de pagamento</label><div>${esc(c.cond)}</div></div><div class="c3"><label>Transportadora</label><div>ENTREGA</div></div><div class="c3"><label>Pedido do cliente</label><input value="${esc(Q.ped)}" placeholder="nome ou número do pedido" oninput="Qs('ped',this.value)"></div>
 <div class="c4"><label>Cliente final</label><input value="${esc(Q.cliente.nome)}" oninput="Qc('nome',this.value)" placeholder="Nome do cliente final"></div><div class="c3"><label>Telefone</label><input value="${esc(Q.cliente.tel)}" oninput="Qc('tel',this.value)"></div><div class="c4"><label>Endereço da obra</label><input value="${esc(Q.cliente.end)}" oninput="Qc('end',this.value)"></div></div></div>
 <div class="card"${editIdx!==null?' style="outline:2px solid var(--gold)"':''}><h3>${editIdx!==null?'Editando o item '+(editIdx+1)+' <span class="tag t-y">altere e clique em Salvar alterações</span>':'Adicionar item'}</h3><div id="frm">${formHtml()}</div></div>
 <div class="card"><h3>Itens da cotação ${Q.num?'<span class="tag t-b">Nº '+Q.num+'</span>':''}</h3>${itemsTable()}
 <div class="row" style="justify-content:space-between;margin-top:14px"><div><div class="muted">Previsão de entrega: <b>${fd(iso(addD(new Date(),10)))}</b></div><div>Total (custo na fábrica): <span class="price">${mon(t.cost)}</span> &nbsp; Total de venda (cliente): <span class="price" style="color:var(--green)">${mon(t.sell)}</span></div></div>
 <div class="row"><button class="b g" onclick="saveQ()">Salvar cotação</button>${Q.num?'<button class="b l" onclick="newQuote()">+ Iniciar nova cotação</button>':''}<button class="b l" onclick="docQ('cotacao')">Imprimir cotação (custo)</button><button class="b l" onclick="docQ('orcamento')">Imprimir orçamento (cliente)</button></div></div></div>`},

cotacoes(){const open=st.quotes.filter(q=>!q.pedido),selT=open.filter(q=>QSEL.includes(q.num)).reduce((a,q)=>a+totals(q).cost,0),nSel=open.filter(q=>QSEL.includes(q.num)).length;
 if(!st.quotes.length)return '<div class="card"><p class="muted">Nenhuma cotação salva ainda. Crie a primeira em <b>Nova cotação</b>.</p></div>';
 return `<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:12px"><div class="muted">Marque as cotações fechadas e envie todas de uma vez para a ${esc(st.fabrica.nome)} em um único pedido.</div>
 <div class="row"><span>${nSel} selecionada(s) • custo ${mon(selT)}</span><button class="b g" ${nSel?'':'disabled style="opacity:.5;cursor:not-allowed"'} onclick="genOP()">GERAR ORDEM DE PRODUÇÃO (PEDIDO)</button></div></div>
 <div class="tw"><table><tr><th style="width:34px"><input type="checkbox" title="Selecionar todas" ${open.length&&nSel===open.length?'checked':''} onchange="selAll(this.checked)"></th><th>Número</th><th>Emissão</th><th>Cliente final</th><th>Pedido cliente</th><th>Itens</th><th>Custo</th><th>Venda</th><th>Situação</th><th>Ações</th></tr>${st.quotes.map(q=>{const t=totals(q);return `<tr><td>${q.pedido?'':`<input type="checkbox" ${QSEL.includes(q.num)?'checked':''} onchange="selQ(${q.num},this.checked)">`}</td><td><b>${q.num}</b></td><td>${fd(q.data)}</td><td>${esc(q.cliente.nome)}</td><td>${esc(q.ped)}</td><td>${q.items.length}</td><td>${mon(t.cost)}</td><td>${mon(t.sell)}</td><td>${q.pedido?'<span class="tag t-g">Pedido '+q.pedido+'</span>':'<span class="tag t-y">Cotação</span>'}</td><td class="row">${q.pedido?'':`<button class="b l s" onclick="editQ(${q.num})">Editar</button>`}<button class="b l s" onclick="docN(${q.num},'cotacao')">Cotação</button><button class="b l s" onclick="docN(${q.num},'orcamento')">Orçamento</button></td></tr>`}).join('')}</table></div></div>`},

pedidos(){return `<div class="card">${ordersTable(myOrders().sort((a,b)=>b.num-a.num),false)}</div>`},

fin(){const bo=myBol().sort((a,b)=>a.venc<b.venc?-1:1),tot=bo.reduce((a,b)=>a+b.valor,0),at=bo.filter(late),w7=bo.filter(b=>!late(b)&&b.venc<=iso(addD(new Date(),7)));
 return `<div class="kpis">${kpi(mon(tot),'Total em aberto')}${kpi(bo.length,'Boletos')}${kpi(w7.length,'Vencem em 7 dias')}${kpi(at.length,'Em atraso')}</div><div class="card"><h3>Boletos em aberto</h3>${bo.length?`<div class="tw"><table><tr><th>Entrada</th><th>Tipo</th><th>Número</th><th>Parcela</th><th>Valor</th><th>Vencimento</th><th>Pedido(s)</th><th>Atrasado?</th></tr>${bo.map(b=>`<tr><td>${fd(b.entrada)}</td><td>BOLETO</td><td>${b.num}</td><td>${b.sf}</td><td>${mon(b.valor)}</td><td>${fd(b.venc)}</td><td>${esc(b.pedido)}</td><td>${late(b)?'<span class="tag t-r">ATRASADO</span>':(b.venc<=iso(addD(new Date(),7))?'<span class="tag t-y">Vence em breve</span>':'')}</td></tr>`).join('')}</table></div><p class="right" style="margin-bottom:0">Total de boletos: <b>${mon(tot)}</b></p>`:'<p class="muted">Nenhum boleto em aberto.</p>'}</div>`},

ger(){const c=st.loja,groups=TYPES;
 return `<div class="card"><h3>Dados da loja (aparecem no cabeçalho do orçamento)</h3><div class="grid">
 <div class="c6"><label>Nome fantasia</label><input value="${esc(c.nome)}" oninput="Ls('nome',this.value)"></div><div class="c6"><label>Razão social</label><input value="${esc(c.razao)}" oninput="Ls('razao',this.value)"></div>
 <div class="c4"><label>CNPJ</label><input value="${esc(c.cnpj)}" oninput="Ls('cnpj',this.value)"></div><div class="c4"><label>Inscrição estadual</label><input value="${esc(c.ie||'')}" oninput="Ls('ie',this.value)"></div><div class="c4"><label>Contato</label><input value="${esc(c.contato)}" oninput="Ls('contato',this.value)"></div><div class="c12"><label>Endereço</label><input value="${esc(c.end)}" oninput="Ls('end',this.value)"></div>
 <div class="c12"><label>Logotipo (PNG ou JPG)</label><div class="row"><input type="file" accept="image/png,image/jpeg" onchange="logoUp(this)" style="max-width:360px">${c.logo?`<img src="${c.logo}" style="max-height:64px;border:1px solid var(--line);border-radius:8px;padding:4px"><button class="b r s" onclick="Ls('logo','');nav('ger')">Remover</button>`:'<span class="muted">Nenhum logotipo.</span>'}</div></div></div></div>
 <div class="card"><h3>Markup da loja</h3><p class="muted" style="margin-top:0">O markup é aplicado sobre o custo da fábrica para formar o preço de venda do orçamento. Você pode ajustar por grupo ou, na cotação, por item.</p>
 <div class="row" style="margin-bottom:12px"><div style="width:160px"><label>Markup (%)</label><input id="mkall" type="number" value="${esc(c.mkGlobal)}"></div><div style="align-self:end"><button class="b g" onclick="mkAll()">Atribuir a todos os grupos</button></div></div>
 <div class="tw"><table><tr><th>Grupo</th><th>Markup %</th></tr>${groups.map(g=>`<tr><td>${g[1]}</td><td style="width:160px"><input type="number" value="${c.mk[g[0]]!==undefined?esc(c.mk[g[0]]):''}" placeholder="${esc(c.mkGlobal)} (padrão)" oninput="Mg('${g[0]}',this.value)"></td></tr>`).join('')}</table></div></div>`},

fhome(){const o=st.orders,ag=o.filter(x=>x.status==='AGUARDANDO LIBERAÇÃO').length,pr=o.filter(x=>['EM PRODUÇÃO','PARCIAL'].includes(x.status)).length,pt=o.filter(x=>x.status==='PRONTO').length,ab=st.boletos.filter(b=>!b.pago).reduce((a,b)=>a+b.valor,0);
 return `<div class="kpis">${kpi(ag,'Aguardando liberação')}${kpi(pr,'Em produção')}${kpi(pt,'Prontos p/ entrega')}${kpi(mon(ab),'Financeiro em aberto')}</div><div class="card"><h3>Pedidos recentes</h3>${ordersTable(o.slice().sort((a,b)=>b.num-a.num).slice(0,8),true)}</div>`},
fped(){return `<div class="card">${ordersTable(st.orders.slice().sort((a,b)=>b.num-a.num),true)}</div>`},
flojas(){const c=st.loja,d=c.desc||{},G=[['ROLO','Rolô (Rollux) / Romana / Cascade'],['STRIPE','Stripe'],['H','Horizontal 25 e 16 mm'],['V','Vertical']];
 return `<div class="card"><h3>Condições comerciais – ${esc(c.nome)}</h3><p class="muted" style="margin-top:0">${esc(c.razao)} • CNPJ ${esc(c.cnpj)} • IE ${esc(c.ie||'')}<br>Desconto sobre a tabela normal (inclui o bandô por metro). Itens da tabela promocional não recebem desconto.</p>
 <div class="grid"><div class="c4"><label>Condição de pagamento</label><input value="${esc(c.cond)}" onchange="Ls('cond',this.value);toast('Condição atualizada')"></div>${G.map(g=>`<div class="c2"><label>Desconto ${g[1]} (%)</label><input type="number" step="0.01" value="${d[g[0]]!==undefined?esc(d[g[0]]):''}" onchange="Dsc('${g[0]}',this.value)"></div>`).join('')}</div></div>
 <div class="card"><div class="tw"><table><tr><th>Loja</th><th>Pedidos</th><th>Valor pedido</th><th>Boletos em aberto</th><th>Em atraso</th></tr>${st.lojas.map(l=>{const o=st.orders.filter(x=>x.lojaId===l.id),b=st.boletos.filter(x=>x.lojaId===l.id&&!x.pago),a=b.filter(late);return `<tr><td><b>${esc(l.nome)}</b></td><td>${o.length}</td><td>${mon(o.reduce((s,x)=>s+x.total,0))}</td><td>${mon(b.reduce((s,x)=>s+x.valor,0))}</td><td>${a.length?'<span class="tag t-r">'+a.length+'</span>':'<span class="tag t-g">Em dia</span>'}</td></tr>`}).join('')}</table></div></div>`},
fest(){return `<div class="card"><h3>Estoque de materiais (demonstração)</h3><div class="tw"><table><tr><th>Material</th><th>Unid.</th><th>Quantidade</th><th>Mínimo</th><th>Situação</th></tr>${st.estoque.map((e,i)=>`<tr><td>${esc(e.n)}</td><td>${e.u}</td><td style="width:140px"><input type="number" value="${e.q}" onchange="Es(${i},this.value)"></td><td>${e.min}</td><td>${e.q<e.min?'<span class="tag t-r">Repor</span>':'<span class="tag t-g">OK</span>'}</td></tr>`).join('')}</table></div></div>`},
ftab(){const q=(window.__tq||'').toLowerCase(),fam=window.__tf||'';const rows=R.items().filter(x=>(!fam||x.f===fam)&&(!q||(x.k+x.c+x.r).toLowerCase().includes(q))).slice(0,120);
 return `<div class="card"><div class="row" style="margin-bottom:12px"><input id="tq" style="max-width:320px" placeholder="Buscar coleção, cor ou código" value="${esc(window.__tq||'')}" oninput="window.__tq=this.value;tabRef()"><select style="max-width:220px" onchange="window.__tf=this.value;tabRef()"><option value="">Todas as linhas</option>${['ROLO','STRIPE','VERTICAL','PH25','PH16'].map(f=>`<option ${fam===f?'selected':''}>${f}</option>`).join('')}</select><span class="muted">${R.items().length} produtos cadastrados • regras e limites aplicados na cotação</span></div><div class="tw" id="tabres">${tabHtml(rows)}</div></div>`}
};
function tabHtml(rows){return `<table><tr><th>Código</th><th>Linha</th><th>Coleção</th><th>Cor</th><th>Larg. máx.</th><th>R$/m² (1)</th><th>R$/m² (2)</th></tr>${rows.map(x=>`<tr><td>${x.k}</td><td>${x.f}</td><td>${esc(x.c)}</td><td>${esc(x.r)}${x.x?' <span class="tag t-y">consultar</span>':''}</td><td>${x.w?x.w.toFixed(2):''}</td><td>${x.p[0]?mon(x.p[0]):''}</td><td>${x.p[1]?mon(x.p[1]):''}</td></tr>`).join('')}</table>`}
window.tabRef=()=>{const q=(window.__tq||'').toLowerCase(),fam=window.__tf||'';$('tabres').innerHTML=tabHtml(R.items().filter(x=>(!fam||x.f===fam)&&(!q||(x.k+x.c+x.r).toLowerCase().includes(q))).slice(0,120))};

function ordersTable(list,fab){if(!list.length)return '<p class="muted">Nenhum pedido.</p>';
 return `<div class="tw"><table><tr><th>Número</th>${fab?'<th>Loja</th>':''}<th>Emissão</th><th>Cliente final</th><th>Pedido cliente</th><th>Previsão</th><th>Valor</th><th>Entrada</th><th>Liberação financeira</th><th>Status</th><th>Término</th><th>Entrega</th>${fab?'<th>Ações</th>':''}</tr>${list.map(o=>`<tr><td><b>${o.num}</b><br><button class="b l s" style="margin-top:4px" onclick="docOP(${o.num})">Ver pedido</button></td>${fab?`<td>${esc(o.lojaNome)}</td>`:''}<td>${fd(o.emissao)}</td><td>${esc(o.cliente)}</td><td>${esc(o.ped)}</td><td>${fd(o.previsao)}</td><td>${mon(o.total)}</td><td>${fd(o.entrada)}</td><td>${o.liberacao?fd(o.liberacao):'<span class="muted">—</span>'}</td><td><span class="tag ${stTag(o.status)}">${o.status}</span></td><td>${fd(o.termino)}</td><td>${fd(o.entrega)}</td>${fab?`<td class="row">${o.status==='AGUARDANDO LIBERAÇÃO'?`<button class="b g s" onclick="liberar(${o.num})">Liberar financeiro</button>`:o.status==='ENTREGUE'?'':`<select style="width:150px" onchange="setSt(${o.num},this.value)">${STATUS.slice(1).map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select>`}</td>`:''}</tr>`).join('')}</table></div>`}
window.liberar=n=>{const o=st.orders.find(x=>x.num===n);o.liberacao=TODAY;o.status='EM PRODUÇÃO';const base=st.boletos.some(b=>b.pedido===o.cliente&&b.lojaId===o.lojaId&&b.entrada===o.emissao);if(!base){let bn=st.seq.bol++;const pz=PRAZOS(st.loja.cond),vs=parcelas(o.total,pz.length);pz.forEach((d,i)=>st.boletos.push({num:bn,sf:'ABCDEF'[i],lojaId:o.lojaId,valor:vs[i],venc:iso(addD(new Date(),d)),entrada:o.emissao,pedido:o.cliente,pago:false}))}persist();render();toast('Financeiro liberado – pedido em produção')};
window.setSt=(n,s)=>{const o=st.orders.find(x=>x.num===n);o.status=s;if(s==='PRONTO')o.termino=TODAY;if(s==='ENTREGUE'){o.entrega=TODAY;if(!o.termino)o.termino=TODAY}persist();render()};
window.Dsc=(g,v)=>{st.loja.desc=st.loja.desc||{};if(v==='')delete st.loja.desc[g];else st.loja.desc[g]=num(v);persist();toast('Desconto atualizado')};
window.Es=(i,v)=>{st.estoque[i].q=num(v);persist();render()};

/* ---------- formulário de item ---------- */
const fld=(l,h,c)=>`<div class="${c||'c3'}"><label>${l}</label>${h}</div>`;
const sel=(f,opts,cur)=>`<select onchange="Fs('${f}',this.value)">${opts.map(o=>`<option value="${esc(o[0])}" ${String(o[0])===String(cur)?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
function formHtml(){fixSel();const t=F.type,grp=R.FAMGRP(t),roloLike=['ROLO'].includes(t),canMotor=grp!=='V',cols=colList(),cores=corList();
 const maxParts=grp==='H'?3:4,PN=['','Peça única','Duplex (2 partes)','Triplex (3 partes)','Quadriplex (4 partes)'];
 let h='<div class="grid">';
 h+=fld('Linha de produto',sel('type',TYPES,t));
 h+=fld('Coleção',sel('col',cols.map(c=>[c,c]),F.col));
 const itSel=cores.find(x=>x.k===F.key);
 if(cores.length===1&&codeCor(itSel))h+=fld('Cor / código da cor',`<input list="corlist" value="${esc(F.ccode)}" placeholder="${itSel.r==='CÓDIGO DA COR'?'Obrigatório – ex.: BRANCO GELO':'Opcional – ex.: BRANCO'}" oninput="Fs('ccode',this.value,1)"><datalist id="corlist">${['BRANCO','BRANCO GELO','PALHA','BEGE','CINZA','PRATA','GRAFITE','PRETO','MARROM','MADEIRA'].map(x=>`<option value="${x}">`).join('')}</datalist>`);
 else h+=fld('Cor',sel('key',cores.map(x=>[x.k,x.r+(x.x?' (consultar)':'')]),F.key));
 if(F.fin==='SEM')F.fin='BARRA';
 if(t==='ROLO')h+=fld('Complemento',sel('fin',[['BARRA','Barra niveladora'],['BANDO','Bandô colorido'],['BOX','Caixa box']],F.fin));
 else if(t==='STRIPE')h+=fld('Complemento',sel('fin',[['BARRA','Barra niveladora'],['BANDO','Bandô colorido']],F.fin));
 else h+='<div class="c3"></div>';
 if((t==='ROLO'||t==='STRIPE')&&F.fin==='BANDO'){if(!BANDCOR.includes(F.band))F.band='BRANCO';h+=fld('Cor do bandô',sel('band',BANDCOR.map(x=>[x,x]),F.band));
  h+=fld('Cortina em ângulo',sel('ang',[['0','Não'],['1','Sim – bandô com corte 45°']],F.ang?'1':'0'));
  if(F.ang)h+=fld('Lado do corte 45° no bandô',sel('angSide',[['DIREITO','Lado DIREITO (peça do lado esquerdo do L)'],['ESQUERDO','Lado ESQUERDO (peça do lado direito do L)']],F.angSide||'DIREITO'));}
 if(t==='ROLO'&&F.fin==='BOX')h+=fld('Cor da caixa box',sel('boxColor',['PRETA','BRANCA','CINZA'].map(x=>[x,x]),F.boxColor));
 h+=fld('Quantidade',`<input type="number" min="1" value="${F.qtde}" oninput="Fs('qtde',this.value,1)">`,'c2');
 h+=fld('Largura (cm)',`<input type="number" value="${esc(F.w)}" oninput="Fs('w',this.value,1)">`,'c2');
 h+=fld('Altura (cm)',`<input type="number" value="${esc(F.h)}" oninput="Fs('h',this.value,1)">`,'c2');
 if(F.fin!=='BOX')h+=fld('Partes',sel('parts',Array.from({length:maxParts},(_,i)=>[i+1,PN[i+1]]),F.parts),'c3');
 const multi=F.parts>1&&grp!=='V'&&!F.motor&&F.fin!=='BOX';
 if(!multi)F.sup=false;
 if(multi)h+=fld('Comandos ('+PN[F.parts]+')',sel('sup',[['0','Um comando por parte (cada parte independente)'],['1','Um comando só (com suporte intermediário)']],F.sup===true?'1':'0'),'c6');
 if(multi&&F.sup!==true){F.sides=F.sides||[];for(let i=0;i<F.parts;i++)h+=fld('Lado do comando – parte '+(i+1),`<select onchange="Fs('sd${i}',this.value)">${['DIREITO','ESQUERDO'].map(x=>`<option ${((F.sides[i]||F.side)===x)?'selected':''}>${x}</option>`).join('')}</select>`,'c3');}
 else h+=fld('Lado do comando',sel('side',['DIREITO','ESQUERDO'].map(x=>[x,x]),F.side),'c3');
 h+=fld('Altura do comando (cm)',`<input type="number" value="${esc(F.cmdH)}" placeholder="auto" oninput="Fs('cmdH',this.value,1)">`,'c3');
 h+=fld('Ambiente',`<input value="${esc(F.amb)}" placeholder="Ex.: Sala" oninput="Fs('amb',this.value,1)">`,'c4');
 if(canMotor){h+=`<div class="c3"><label>Motorização</label><select onchange="Fs('motor',this.value==='1')"><option value="0" ${!F.motor?'selected':''}>Manual</option><option value="1" ${F.motor?'selected':''}>Motorizada</option></select></div>`;
  if(F.motor){const fam=R.FAMGRP(t);const mo=Object.keys(R.MOTORS).filter(k=>R.MOTORS[k].fams.includes(fam));
   h+=fld('Motor',sel('mkey',[['AUTO','Recomendado automaticamente']].concat(mo.map(k=>[k,R.MOTORS[k].label])),F.mkey),'c6');
   h+=fld('Controle',sel('ctrl',[['','— escolha —']].concat(R.CONTROLS.map((c,i)=>[String(i),c[0]+' – '+mon(c[1])])),F.ctrl),'c6');}}
 h+=fld('Observações deste item',`<textarea rows="2" placeholder="Ex.: conferir medida no local, instalar no teto, cliente pediu urgência…" oninput="Fs('obs',this.value,1)">${esc(F.obs||'')}</textarea>`,'c12');
 h+='</div><div id="res" style="margin-top:14px"></div>';return h}
const BANDCOR=['BRANCO','PRETO','CINZA','MARFIM','MARROM'];
window.Fs=(f,v,soft)=>{if(f==='ang'){F.ang=v==='1';$('frm').innerHTML=formHtml();paintRes();return}if(f==='sup'){F.sup=(v==='1');F.sides=[];f='_x'}else if(/^sd\d+$/.test(f)){const i=+f.slice(2);F.sides=F.sides||[];for(let k=0;k<F.parts;k++)F.sides[k]=F.sides[k]||F.side;F.sides[i]=v;f='side_'}if(f==='fin'&&v==='BOX')F.parts=1;if(f==='motor')F.motor=!!v;else if(['parts','qtde'].includes(f))F[f]=Math.max(1,parseInt(v)||1);else F[f]=v;
 if(f==='fin'&&v==='BOX')F.parts=1;
 if(f==='type'){F.fin='BARRA';F.parts=1;F.col='';F.key='';if(R.FAMGRP(v)==='V')F.motor=false}
 if(f==='col'){F.key='';F.ccode=''}
 if(f==='fin'&&v!=='BANDO')F.ang=false;
 if(soft){paintRes();return}$('frm').innerHTML=formHtml();paintRes()};
function limitsHtml(it){const s=R.S(),t=F.type,l=[];if(it&&it.w)l.push('Largura máx. da coleção: '+it.w.toFixed(2)+' m');
 if(['ROLO','ROMANA','CASCADE'].includes(t)){l.push('Altura máx.: '+num(s.maxHRolo).toFixed(2)+' m • Área máx.: '+num(s.maxAreaRolo)+' m²');if(F.fin==='BANDO')l.push('Bandô: altura máx. 4,50 m')}
 if(t==='STRIPE')l.push('Altura máx.: 4,00 m • Largura mín.: 0,80 m');
 if(t==='PH25')l.push('Área máx.: '+num(s.maxAreaPH25)+' m²');if(t==='PH16')l.push('Área máx.: '+num(s.maxAreaPH16)+' m²');
 return l.join('<br>')||'Consulte as regras da linha.'}
function paintRes(){const el=$('res');if(!el)return;const it=R.items().find(x=>x.k===F.key),C=calcF();let h='';
 h+=`<div class="grid"><div class="c6"><div class="lim"><b>Limitações do produto</b><br>${limitsHtml(it)}</div>`;
 (C.errors||[]).forEach(e=>h+=`<div class="err">${esc(e)}</div>`);(C.warns||[]).forEach(e=>h+=`<div class="wrn">${esc(e)}</div>`);(C.consult||[]).forEach(e=>h+=`<div class="wrn">${esc(e)}</div>`);(C.notes||[]).forEach(e=>h+=`<div class="wrn" style="background:#eef3fb;border-color:#cfdcf1;color:#27456f">${esc(e)}</div>`);
 h+='</div><div class="c6">';
 if(C.ok&&it){const q=Math.max(1,num(F.qtde)),cost=C.cost*q,mk=num(st.loja.mk[F.type]!==undefined&&st.loja.mk[F.type]!==''?st.loja.mk[F.type]:st.loja.mkGlobal),sell=cost*(1+mk/100);
  h+=`<div class="comp"><b>Composição do item</b><br>${esc(descOf(F,it))}<br>${F.w} × ${F.h} cm • ${C.parts>1?C.parts+' partes • ':''}${C.bill.toFixed(2)} m² cobrados${F.motor?'<br>Motorizada':''}${C.bando?bandH({band:C.bando,qtde:q,sp:{type:F.type},mk:''},false):''}</div>
  <div class="grid" style="margin-top:10px"><div class="c6"><label>Custo na fábrica</label><div class="price">${mon(cost)}</div></div><div class="c6"><label>Preço de venda (${mk}%)</label><div class="price" style="color:var(--green)">${mon(sell)}</div></div></div>
  <div class="row" style="margin-top:12px"><button class="b g" onclick="addItem()">${editIdx!==null?'Salvar alterações do item '+(editIdx+1):'+ Adicionar à cotação'}</button>${editIdx!==null?'<button class="b l" onclick="cancelEdit()">Cancelar edição</button>':''}</div>`}
 else if(editIdx!==null)h+='<div class="row" style="margin-top:12px"><button class="b l" onclick="cancelEdit()">Cancelar edição</button></div>';
 else h+='<div class="lim">Preencha as medidas e as opções para ver o preço.</div>';
 el.innerHTML=h+'</div></div>'}
let editIdx=null;
const mkItem=(C,it,keepMk)=>{const sp=clone(F);delete sp.qtde;return {sp,desc:descOf(F,it),det:detOf(F,C,num(F.qtde)),k:it.k,qtde:Math.max(1,num(F.qtde)),cost:C.cost,bill:C.bill,w:num(F.w),h:num(F.h),amb:F.amb,obs:String(F.obs||'').trim(),mk:keepMk||'',notes:C.notes||[],motor:!!F.motor,band:C.bando?{cor:C.bando.cor,ml:C.bando.ml,un:C.bando.un,cost:C.bando.cost,ang:C.bando.ang||''}:null}};
window.addItem=()=>{const C=calcF(),it=R.items().find(x=>x.k===F.key);if(!C.ok||!it)return;
 if(editIdx!==null&&Q.items[editIdx]){Q.items[editIdx]=mkItem(C,it,Q.items[editIdx].mk);toast('Item '+(editIdx+1)+' atualizado');editIdx=null;F=newF()}
 else{Q.items.push(mkItem(C,it));F.w='';F.h='';F.amb='';F.obs='';F.ang=false;toast('Item adicionado')}
 render()};
window.editI=n=>{const i=Q.items[n];if(!i)return;F=Object.assign(newF(),clone(i.sp),{qtde:i.qtde,obs:i.obs||''});F.col=(R.items().find(x=>x.k===i.k)||{}).c||'';F.key=i.k;editIdx=n;render();const f=$('frm');if(f)f.scrollIntoView({behavior:'smooth',block:'start'})};
window.cancelEdit=()=>{editIdx=null;F=newF();render()};
function itemsTable(){if(!Q.items.length)return '<p class="muted">Nenhum item. Preencha o formulário acima e adicione.</p>';
 return `<div class="tw"><table><tr><th>Seq</th><th>Código</th><th>Descrição</th><th>Qtde</th><th>Larg.</th><th>Alt.</th><th>m² cobr.</th><th>Custo</th><th>Markup %</th><th>Venda</th><th></th></tr>${Q.items.map((i,n)=>`<tr><td>${n+1}</td><td>${i.k}</td><td>${esc(i.desc)}${detH(i)}${i.amb?'<br><small class="muted">'+esc(i.amb)+'</small>':''}${i.motor?' <span class="tag t-b">motor</span>':''}</td><td>${i.qtde}</td><td>${i.w}</td><td>${i.h}</td><td>${i.bill.toFixed(2)}</td><td>${mon(i.cost*i.qtde)}</td><td style="width:90px"><input type="number" value="${i.mk}" placeholder="${mkFor(i)}" onchange="Im(${n},this.value)"></td><td>${mon(sellOf(i))}</td><td class="row"><button class="b g s" onclick="editI(${n})">Editar</button><button class="b l s" onclick="dupI(${n})">Duplicar</button><button class="b r s" onclick="delI(${n})">Excluir</button></td></tr>`).join('')}</table></div>`}
window.Im=(n,v)=>{Q.items[n].mk=v;render()};window.dupI=n=>{Q.items.splice(n+1,0,clone(Q.items[n]));render()};window.delI=n=>{if(editIdx===n){editIdx=null;F=newF()}else if(editIdx!==null&&n<editIdx)editIdx--;Q.items.splice(n,1);render()};
window.Qs=(f,v)=>{Q[f]=v};window.Qc=(f,v)=>{Q.cliente[f]=v};
window.Ls=(f,v)=>{st.loja[f]=v;persist()};window.Mg=(g,v)=>{if(v==='')delete st.loja.mk[g];else st.loja.mk[g]=num(v);persist()};
window.mkAll=()=>{const v=num($('mkall').value);st.loja.mkGlobal=v;st.loja.mk={};persist();nav('ger');toast('Markup de '+v+'% aplicado a todos os grupos')};
window.logoUp=inp=>{const f=inp.files[0];if(!f)return;if(f.size>600000){alert('Use uma imagem de até 600 KB.');return}const r=new FileReader();r.onload=()=>{st.loja.logo=r.result;persist();nav('ger')};r.readAsDataURL(f)};

/* ---------- cotação: salvar, editar, pedido ---------- */
window.saveQ=()=>{if(!Q.items.length){alert('Adicione ao menos um item.');return}if(!Q.cliente.nome.trim()){alert('Informe o nome do cliente final.');return}
 if(!Q.num){Q.num=++st.seq.quote;Q.data=TODAY;st.quotes.unshift(clone(Q))}else{const i=st.quotes.findIndex(x=>x.num===Q.num);Q.data=Q.data||TODAY;if(i>=0)st.quotes[i]=clone(Q)}
 persist();render();toast('Cotação nº '+Q.num+' salva')};
window.newQuote=()=>{Q=newQ();editIdx=null;F=newF();render();window.scrollTo(0,0)};
window.editQ=n=>{Q=clone(st.quotes.find(x=>x.num===n));editIdx=null;F=newF();nav('nova')};
let QSEL=[];
window.selQ=(n,on)=>{QSEL=QSEL.filter(x=>x!==n);if(on)QSEL.push(n);render()};
window.selAll=on=>{QSEL=on?st.quotes.filter(q=>!q.pedido).map(q=>q.num):[];render()};
const opItem=(i,q)=>({desc:i.desc,k:i.k,qtde:i.qtde,w:i.w,h:i.h,bill:i.bill,cost:i.cost,det:i.det||[],band:i.band||null,obs:i.obs||'',amb:i.amb||'',motor:!!i.motor,cliente:q.cliente.nome,tel:q.cliente.tel||'',endObra:q.cliente.end||'',ped:q.ped||'',cot:q.num});
window.genOP=()=>{const qs=st.quotes.filter(q=>!q.pedido&&QSEL.includes(q.num)).sort((a,b)=>a.num-b.num);if(!qs.length){alert('Selecione ao menos uma cotação.');return}
 const nIt=qs.reduce((a,q)=>a+q.items.length,0),tot=qs.reduce((a,q)=>a+totals(q).cost,0);
 if(!confirm('Gerar a ordem de produção para a '+st.fabrica.nome+' com '+qs.length+' cotação(ões), '+nIt+' item(ns), total '+mon(tot)+'?'))return;
 const num_=++st.seq.order,cls=[...new Set(qs.map(q=>q.cliente.nome))];
 st.orders.unshift({num:num_,lojaId:'L1',lojaNome:st.loja.nome,revenda:{nome:st.loja.nome,razao:st.loja.razao,cnpj:st.loja.cnpj,ie:st.loja.ie||'',end:st.loja.end,contato:st.loja.contato},cliente:cls.length===1?cls[0]:cls.length+' clientes',clientes:cls,ped:qs.map(q=>q.ped).filter(Boolean).join(' / '),cotacoes:qs.map(q=>q.num),cond:st.loja.cond,emissao:TODAY,previsao:iso(addD(new Date(),10)),entrada:TODAY,liberacao:null,status:'AGUARDANDO LIBERAÇÃO',termino:null,entrega:null,usuario:'Usuário Demo',total:tot,items:qs.flatMap(q=>q.items.map(i=>opItem(i,q)))});
 qs.forEach(q=>q.pedido=num_);if(Q.num&&qs.some(q=>q.num===Q.num))Q=newQ();QSEL=[];persist();nav('pedidos');toast('Ordem de produção '+num_+' enviada à '+st.fabrica.nome)};
window.toOrder=n=>{const q=st.quotes.find(x=>x.num===n);if(!q||q.pedido)return;const t=totals(q),num_=++st.seq.order;
 st.orders.unshift({num:num_,lojaId:'L1',lojaNome:st.loja.nome,cliente:q.cliente.nome,ped:q.ped,emissao:TODAY,previsao:iso(addD(new Date(),10)),entrada:TODAY,liberacao:null,status:'AGUARDANDO LIBERAÇÃO',termino:null,entrega:null,usuario:'Usuário Demo',total:t.cost,items:q.items.map(i=>({desc:i.desc,qtde:i.qtde,w:i.w,h:i.h,cost:i.cost,det:i.det||[],band:i.band||null}))});
 q.pedido=num_;persist();if(Q.num===n)Q=newQ();nav('pedidos');toast('Pedido '+num_+' enviado à fábrica')};

/* ---------- documentos ---------- */
function docHtml(q,mode){const c=st.loja,t=totals(q),isC=mode==='cotacao';
 return `<div class="bar"><button class="b g" onclick="window.print()">Imprimir / Salvar PDF</button><button class="b l" onclick="closeDoc()">Fechar</button></div><div class="sheet">
 <div class="dh">${c.logo?`<img src="${c.logo}">`:''}<div style="flex:1"><div style="font:700 18px Georgia,serif">${esc(c.nome)}</div><div style="font-size:12px;color:#444">${esc(c.razao)} • CNPJ ${esc(c.cnpj)}${c.ie?' • IE '+esc(c.ie):''}<br>${esc(c.end)}<br>${esc(c.contato)}</div></div>${isC?'<img src="assets/requinte-logo.jpg" style="max-height:56px">':''}</div>
 <div class="dt">${isC?'COTAÇÃO':'ORÇAMENTO'}</div>
 <table style="margin-bottom:12px"><tr><td><b>Nº:</b> ${q.num||'(não salva)'}</td><td><b>Data:</b> ${fd(q.data||TODAY)}</td>${isC?`<td><b>Fábrica:</b> ${esc(st.fabrica.nome)}</td>`:`<td><b>Validade:</b> ${fd(iso(addD(new Date(),10)))}</td>`}</tr>
 <tr><td colspan="2"><b>Cliente:</b> ${esc(q.cliente.nome)} ${q.cliente.tel?'• '+esc(q.cliente.tel):''}</td><td>${isC?`<b>Pedido do cliente:</b> ${esc(q.ped)}`:''}</td></tr>${q.cliente.end?`<tr><td colspan="3"><b>Endereço:</b> ${esc(q.cliente.end)}</td></tr>`:''}
 ${isC?`<tr><td colspan="2"><b>Condição de pagamento:</b> ${esc(c.cond)}</td><td><b>Previsão de entrega:</b> ${fd(iso(addD(new Date(),10)))}</td></tr>`:''}</table>
 <table><tr><th>Seq</th><th>Descrição</th><th>Qtde</th><th>Larg. (cm)</th><th>Alt. (cm)</th><th>m²</th><th class="right">Unitário</th><th class="right">Total</th></tr>${q.items.map((i,n)=>{const tot=isC?i.cost*i.qtde:sellOf(i);return `<tr><td>${n+1}</td><td>${esc(i.desc)}${detH(i,!isC)}${i.amb?' – '+esc(i.amb):''}${i.motor?' (motorizada)':''}${(i.sp&&i.sp.side)?'<br><small>Comando '+esc(String(i.sp.side).toLowerCase())+'</small>':''}</td><td>${i.qtde}</td><td>${i.w}</td><td>${i.h}</td><td>${i.bill.toFixed(2)}</td><td class="right">${mon(tot/i.qtde)}</td><td class="right">${mon(tot)}</td></tr>`}).join('')}</table>
 <p class="right" style="font-size:16px;margin-top:14px"><b>Total: ${mon(isC?t.cost:t.sell)}</b></p>
 <p style="font-size:11px;color:#555">${isC?'Documento para envio à fábrica. Valores de custo.':'Orçamento sujeito a confirmação de medidas. Prazo de entrega a partir da aprovação.'}</p></div>`}
window.docQ=m=>{if(!Q.items.length){alert('Adicione itens primeiro.');return}
 if(!Q.num){Q.num=++st.seq.quote;Q.data=TODAY;st.quotes.unshift(clone(Q))}else{const i=st.quotes.findIndex(x=>x.num===Q.num);Q.data=Q.data||TODAY;if(i>=0)st.quotes[i]=clone(Q)}persist();$('doc').innerHTML=docHtml(Q,m);$('doc').classList.remove('hidden')};
window.docN=(n,m)=>{$('doc').innerHTML=docHtml(st.quotes.find(x=>x.num===n),m);$('doc').classList.remove('hidden')};
window.closeDoc=()=>$('doc').classList.add('hidden');
/* ---------- ordem de produção (pedido) ---------- */
function opHtml(o){const rv=o.revenda||{nome:o.lojaNome},its=o.items||[];
 const grp=[];its.forEach(i=>{const k=i.cliente||o.cliente;let g=grp.find(x=>x.c===k);if(!g){g={c:k,its:[]};grp.push(g)}g.its.push(i)});let seq=0;
 return `<div class="bar"><button class="b g" onclick="window.print()">Imprimir / Salvar PDF</button><button class="b l" onclick="closeDoc()">Fechar</button></div><div class="sheet">
 <div class="dh"><img src="assets/requinte-logo.jpg" style="max-height:56px"><div style="flex:1;text-align:right"><div style="font:700 18px Georgia,serif">ORDEM DE PRODUÇÃO Nº ${o.num}</div><div style="font-size:12px;color:#444">Emissão ${fd(o.emissao)} • Previsão ${fd(o.previsao)} • Status: <b>${esc(o.status)}</b></div></div></div>
 <table style="margin:12px 0"><tr><td colspan="2"><b>Fábrica:</b> ${esc(st.fabrica.nome)}</td><td><b>Condição:</b> ${esc(o.cond||st.loja.cond)}</td></tr>
 <tr><td colspan="3"><b>Revenda:</b> ${esc(rv.nome)}${rv.razao?' – '+esc(rv.razao):''}${rv.cnpj?' • CNPJ '+esc(rv.cnpj):''}${rv.ie?' • IE '+esc(rv.ie):''}${rv.end?'<br>'+esc(rv.end):''}</td></tr>
 <tr><td colspan="2"><b>Clientes finais:</b> ${esc((o.clientes||[o.cliente]).join(', '))}</td><td><b>Cotações:</b> ${(o.cotacoes||[]).join(', ')||'—'}</td></tr></table>
 ${grp.map(g=>`<div style="font:700 14px Georgia,serif;margin:14px 0 6px;border-bottom:2px solid #c8a565;padding-bottom:3px">Cliente: ${esc(g.c)}${g.its[0].ped?' <span style="font:400 12px system-ui;color:#555">• Ref. '+esc(g.its[0].ped)+'</span>':''}${g.its[0].cot?' <span style="font:400 12px system-ui;color:#555">• Cotação '+g.its[0].cot+'</span>':''}</div>
 <table><tr><th>Seq</th><th>Qtde</th><th>Larg. (cm)</th><th>Alt. (cm)</th><th>m²</th><th>Produto e detalhes</th><th class="right">Valor</th></tr>${g.its.map(i=>`<tr><td>${++seq}</td><td>${i.qtde}</td><td>${i.w}</td><td>${i.h}</td><td>${i.bill!=null?Number(i.bill).toFixed(2):''}</td><td><b>${esc(i.desc)}</b>${i.k?' <small>('+esc(i.k)+')</small>':''}${detH(Object.assign({sp:{type:''}},i),false)}${i.amb?'<br><small>Ambiente: '+esc(i.amb)+'</small>':''}${i.motor?'<br><small>Motorizada</small>':''}</td><td class="right" style="white-space:nowrap">${mon(i.cost*i.qtde)}</td></tr>`).join('')}</table>`).join('')}
 <p class="right" style="font-size:16px;margin-top:14px"><b>Total do pedido: ${mon(o.total)}</b> <span style="font-size:12px;color:#555">(${its.reduce((a,i)=>a+num(i.qtde),0)} peça(s))</span></p>
 <p style="font-size:11px;color:#555">Pedido gerado pela revenda no portal Tramma. Conferir medidas, cores e observações antes da produção.</p></div>`}
window.docOP=n=>{const o=st.orders.find(x=>x.num===n);if(!o)return;$('doc').innerHTML=opHtml(o);$('doc').classList.remove('hidden')};

/* ---------- início ---------- */
let inApp=false;try{inApp=sessionStorage.getItem('tramma_in')==='1'}catch(e){}
if(inApp){$('intro').classList.add('hidden');$('app').classList.add('on');render()}
window.__tramma={st:()=>st,Q:()=>Q,F:()=>F};
})();
