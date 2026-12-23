const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(){try{return JSON.parse(localStorage.getItem('venturaStudio')||'{"appointments":[],"expenses":[]}')}catch{return {appointments:[],expenses:[]}}},save(){localStorage.setItem('venturaStudio',JSON.stringify(data));render()}};
let data=store.get();
let calendarCursor=new Date(new Date().getFullYear(),new Date().getMonth(),1);
let calendarSelected=new Date().toISOString().slice(0,10);
const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const dateFmt=s=>s?new Date(s+'T12:00:00').toLocaleDateString('pt-BR'):'';
function toast(msg){let t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function go(id){$$('.page').forEach(p=>p.classList.toggle('active',p.id===id));$$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===id));if(id==='calendar')renderCalendar();if(id==='history')renderHistory();}
function startApp(){ $('#splash').classList.add('hidden'); $('#app').classList.remove('hidden'); render(); }
setTimeout(startApp,3000);
$$('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('#appointmentForm').date.value=new Date().toISOString().slice(0,10);
$('#appointmentForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);data.appointments.push({id:crypto.randomUUID(),client:f.get('client'),phone:f.get('phone'),date:f.get('date'),time:f.get('time'),service:f.get('service'),price:Number(f.get('price')),duration:Number(f.get('duration')),notes:f.get('notes'),created:new Date().toISOString()});store.save();e.target.reset();e.target.date.value=new Date().toISOString().slice(0,10);e.target.duration.value=90;toast('Agendamento salvo com sucesso!');go('appointments')};
$('#expenseForm').date.value=new Date().toISOString().slice(0,10);
$('#expenseForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);data.expenses.push({id:crypto.randomUUID(),description:f.get('description'),amount:Number(f.get('amount')),date:f.get('date'),category:f.get('category'),paid:f.get('paid')==='on'});store.save();e.target.reset();e.target.date.value=new Date().toISOString().slice(0,10);toast('Despesa salva!')};
function removeItem(type,id){if(!confirm('Deseja excluir este lançamento?'))return;data[type]=data[type].filter(x=>x.id!==id);store.save()}
function render(){let now=new Date(),month=now.toISOString().slice(0,7);$('#todayLabel').textContent=now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});let future=data.appointments.filter(a=>a.date+'T'+a.time>=new Date().toISOString().slice(0,16)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));let n=future[0];$('#nextCard').innerHTML=n?`<div class="client-name">${esc(n.client)}</div><div class="detail-line">◷ ${dateFmt(n.date)} · ${n.time} · ${n.duration||90} min</div><div class="detail-line">${esc(n.service)} · <b>${money(n.price)}</b></div>${n.phone?`<div class="detail-line">${esc(n.phone)}</div>`:''}${n.notes?`<div class="detail-line">${esc(n.notes)}</div>`:''}`:'<div class="empty-state">Sua próxima cliente aparecerá aqui.<br>Cadastre um agendamento para começar.</div>';
let inc=data.appointments.filter(a=>a.date.startsWith(month)).reduce((s,a)=>s+a.price,0),out=data.expenses.filter(x=>x.date.startsWith(month)).reduce((s,x)=>s+x.amount,0);$('#homeIncome').textContent=money(inc);$('#homeExpense').textContent=money(out);
$('#appointmentList').innerHTML=data.appointments.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(a=>`<div class="list-item"><div class="list-top"><div><strong>${esc(a.client)}</strong><small>${dateFmt(a.date)} · ${a.time} · ${esc(a.service)}</small><small>${a.phone?esc(a.phone)+' · ':''}${a.notes?esc(a.notes):''}</small></div><div><span class="amount">${money(a.price)}</span><button class="delete-btn" onclick="removeItem('appointments','${a.id}')">×</button></div></div></div>`).join('')||'<div class="empty-state">Nenhum agendamento cadastrado.</div>';
$('#expenseList').innerHTML=data.expenses.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div class="list-item"><div class="list-top"><div><strong>${esc(x.description)}</strong><small>${dateFmt(x.date)} · ${esc(x.category)} · ${x.paid?'Paga':'Em aberto'}</small></div><div><span class="amount">${money(x.amount)}</span><button class="delete-btn" onclick="removeItem('expenses','${x.id}')">×</button></div></div></div>`).join('')||'<div class="empty-state">Nenhuma despesa cadastrada.</div>';finance();renderCalendar();if($('#history').classList.contains('active'))renderHistory()};
function renderCalendar(){
 const year=calendarCursor.getFullYear(),month=calendarCursor.getMonth();
 $('#calendarMonthLabel').textContent=calendarCursor.toLocaleDateString('pt-BR',{month:'long'})+' '+year;
 const first=new Date(year,month,1),last=new Date(year,month+1,0);
 const offset=first.getDay(),total=Math.ceil((offset+last.getDate())/7)*7;
 const booked=new Set(data.appointments.map(a=>a.date));
 let cells='';
 for(let i=0;i<total;i++){
   const day=i-offset+1;
   if(day<1||day>last.getDate()){cells+='<span class="calendar-day blank"></span>';continue}
   const date=year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');
   const count=data.appointments.filter(a=>a.date===date).length;
   const classes=['calendar-day'];
   if(booked.has(date))classes.push('booked');
   if(date===calendarSelected)classes.push('selected');
   if(date===new Date().toISOString().slice(0,10))classes.push('today');
   cells+=`<button type="button" class="${classes.join(' ')}" data-calendar-date="${date}" aria-label="${day}${count?' - '+count+' agendamento(s)':''}">${day}${count?`<i>${count}</i>`:''}</button>`;
 }
 $('#calendarGrid').innerHTML=cells;
 $$('#calendarGrid [data-calendar-date]').forEach(b=>b.onclick=()=>{calendarSelected=b.dataset.calendarDate;renderCalendar()});
 renderCalendarDetails();
}
function renderCalendarDetails(){
 const items=data.appointments.filter(a=>a.date===calendarSelected).sort((a,b)=>a.time.localeCompare(b.time));
 $('#calendarDetailsTitle').textContent='Detalhes — '+dateFmt(calendarSelected);
 $('#calendarDetails').innerHTML=items.map(a=>`<div class="list-item calendar-detail"><div class="list-top"><div><strong>${esc(a.client)}</strong><small>◷ ${esc(a.time)} · ${a.duration||90} min</small><small>${esc(a.service)}</small>${a.phone?`<small>WhatsApp: ${esc(a.phone)}</small>`:''}${a.notes?`<small>Observações: ${esc(a.notes)}</small>`:''}</div><div><span class="amount">${money(a.price)}</span><button class="delete-btn" onclick="removeItem('appointments','${a.id}')">×</button></div></div></div>`).join('')||'<div class="empty-state">Nenhuma cliente agendada para este dia.</div>';
}
function renderHistory(){
 const dates=[...new Set(data.appointments.map(a=>a.date))].sort((a,b)=>b.localeCompare(a));
 $('#historyDates').innerHTML=dates.map(date=>`<button type="button" class="list-item history-date" data-history-date="${date}"><strong>${dateFmt(date)}</strong><small>${data.appointments.filter(a=>a.date===date).length} atendimento(s)</small><span class="history-chevron">›</span></button>`).join('')||'<div class="empty-state">Ainda não há atendimentos anteriores.</div>';
 $$('#historyDates [data-history-date]').forEach(b=>b.onclick=()=>openHistoryDate(b.dataset.historyDate));
}
function openHistoryDate(date){
 const items=data.appointments.filter(a=>a.date===date).sort((a,b)=>a.time.localeCompare(b.time));
 $('#historyModalTitle').textContent=dateFmt(date);
 $('#historyModalContent').innerHTML=items.map(a=>`<div class="list-item calendar-detail"><div class="list-top"><div><strong>${esc(a.client)}</strong><small>◷ ${esc(a.time)} · ${a.duration||90} min</small><small>${esc(a.service)}</small>${a.phone?`<small>WhatsApp: ${esc(a.phone)}</small>`:''}${a.notes?`<small>Observações: ${esc(a.notes)}</small>`:''}</div><div><span class="amount">${money(a.price)}</span></div></div></div>`).join('');
 $('#historyModal').classList.add('open');$('#historyModal').setAttribute('aria-hidden','false');
}
function closeHistoryModal(){$('#historyModal').classList.remove('open');$('#historyModal').setAttribute('aria-hidden','true')}
$('#historyModalClose').onclick=closeHistoryModal;
$('#historyModal').onclick=e=>{if(e.target.id==='historyModal')closeHistoryModal()};
function finance(){let m=$('#financeMonth').value||new Date().toISOString().slice(0,7);$('#financeMonth').value=m;let aa=data.appointments.filter(a=>a.date.startsWith(m)),ee=data.expenses.filter(x=>x.date.startsWith(m));let i=aa.reduce((s,x)=>s+x.price,0),o=ee.reduce((s,x)=>s+x.amount,0),max=Math.max(i,o,1);$('#incomeTotal').textContent=money(i);$('#expenseTotal').textContent=money(o);$('#balanceTotal').textContent=money(i-o);$('#incomeBar').style.height=(i/max*125)+'px';$('#expenseBar').style.height=(o/max*125)+'px';let rows=[...aa.map(x=>({date:x.date,label:x.client+' · '+x.service,amount:x.price,kind:'in'})),...ee.map(x=>({date:x.date,label:x.description,amount:-x.amount,kind:'out'}))].sort((a,b)=>b.date.localeCompare(a.date));$('#statementList').innerHTML=rows.map(x=>`<div class="list-item"><div class="list-top"><div><strong>${esc(x.label)}</strong><small>${dateFmt(x.date)}</small></div><span class="amount" style="color:${x.kind==='in'?'#dfc17c':'#b2a99b'}">${x.kind==='in'?'+':'−'} ${money(Math.abs(x.amount))}</span></div></div>`).join('')||'<div class="empty-state">Sem movimentações neste mês.</div>'}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#financeMonth').value=new Date().toISOString().slice(0,7);$('#financeMonth').onchange=finance;
$('#calendarPrev').onclick=()=>{calendarCursor.setMonth(calendarCursor.getMonth()-1);renderCalendar()};
$('#calendarNext').onclick=()=>{calendarCursor.setMonth(calendarCursor.getMonth()+1);renderCalendar()};
$('#exportCalendar').onclick=()=>{if(!data.appointments.length){toast('Não há agendamentos para exportar');return}let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ventura Studio//PT-BR','CALSCALE:GREGORIAN'];data.appointments.forEach(a=>{let start=a.date.replaceAll('-','')+'T'+a.time.replace(':','')+'00';let d=new Date(a.date+'T'+a.time);d.setMinutes(d.getMinutes()+(a.duration||90));let end=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'T'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+'00';lines.push('BEGIN:VEVENT',`UID:${a.id}@ventura-studio`,`DTSTART:${start}`,`DTEND:${end}`,`SUMMARY:${a.client} - ${a.service}`,`DESCRIPTION:Valor ${a.price} BRL. ${a.notes||''}`,'END:VEVENT')});lines.push('END:VCALENDAR');let blob=new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='ventura-agendamentos.ics';link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Abra o arquivo e adicione ao Calendário do iPhone')};
$('#wallpaperBtn').onclick=()=>{document.body.classList.toggle('alternate-wallpaper');toast('Tema de fundo alterado')};

// Reforça a escala fixa no Safari do iPhone ao focar campos de formulário.
document.addEventListener('focusin',e=>{
 const el=e.target;
 if(el && el.matches && el.matches('input, select, textarea')){
  el.style.setProperty('font-size','16px','important');
  const vp=document.querySelector('meta[name="viewport"]');
  if(vp) vp.setAttribute('content','width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
 }
});

render();if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));