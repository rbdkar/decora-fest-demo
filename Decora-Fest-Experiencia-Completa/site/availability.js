/* Consulta por mês, quantidade e intervalo. Não envia dados pessoais. */
(()=>{
 const config=window.DECORA_CONFIG||{};
 let controller, serial=0, timer, current=null;
 const monthKey=d=>d.slice(0,7);
 const query=async(month,start,end,items,signal)=>{
  if(!config.availabilityUrl||!start||!end||end<=start||!Object.keys(items).length)return null;
  try{const u=new URL(config.availabilityUrl);if(u.protocol!=='https:')return null;
   u.search=new URLSearchParams({month,start,end,items:JSON.stringify(items)}).toString();
   const r=await fetch(u,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal});if(!r.ok)return null;const j=await r.json();return j.ok&&j.dates&&typeof j.dates==='object'?j.dates:null;
  }catch{return null}
 };
 const refresh=async()=>{
  const panel=document.querySelector('.event-calendar');if(!panel)return;
  const month=panel.dataset.month;if(!month)return;
  const note=panel.querySelector('.cal-note');const n=++serial;controller?.abort();controller=new AbortController();const ctl=controller;
  const items=Object.fromEntries(cartItems().map(t=>[t.id,t.qty]));
  panel.querySelectorAll('.cal-day').forEach(b=>{b.classList.remove('available-day','busy-day');b.disabled=b.dataset.date<today;b.setAttribute('aria-label',b.dataset.label||'');});
  current=null;
  if(!config.availabilityUrl){note.textContent='Agenda ainda não conectada. Consulte a disponibilidade pelo WhatsApp.';return;}
  if(!draft.start||!draft.end||draft.end<=draft.start){note.textContent='Escolha um intervalo válido para consultar a agenda.';return;}
  note.textContent='Consultando agenda para '+draft.start+'–'+draft.end+'…';
  const timeout=setTimeout(()=>ctl.abort(),8000);
  const data=await query(month,draft.start,draft.end,items,ctl.signal);clearTimeout(timeout);
  if(n!==serial||!panel.isConnected||panel.dataset.month!==month)return;
  if(!data){note.textContent='Agenda indisponível no momento. Confirme com a equipe pelo WhatsApp.';return;}
  current={month,start:draft.start,end:draft.end,items:JSON.stringify(items),data};
  for(const b of panel.querySelectorAll('.cal-day')){
    if(b.dataset.date<today)continue;const s=data[b.dataset.date];if(!['available','busy'].includes(s))continue;
    b.classList.toggle('available-day',s==='available');b.classList.toggle('busy-day',s==='busy');b.disabled=s==='busy';b.setAttribute('aria-label',(b.dataset.label||'')+(s==='available'?', sem conflito na agenda':', indisponível no intervalo'));
  }
  note.textContent='Verde: sem conflito · Rosa: indisponível. A reserva depende de confirmação da equipe.';
  if(data[draft.date]==='busy'){note.textContent+=' A data selecionada está indisponível; escolha outra.';}
 };
 window.dfAvailabilityRefresh=()=>{clearTimeout(timer);timer=setTimeout(refresh,180)};
 window.dfCheckAvailability=async()=>{
  if(!config.availabilityUrl)return 'unknown';
  const items=Object.fromEntries(cartItems().map(t=>[t.id,t.qty]));const ctl=new AbortController();const timeout=setTimeout(()=>ctl.abort(),8000);
  const data=await query(monthKey(draft.date),draft.start,draft.end,items,ctl.signal);clearTimeout(timeout);
  return ['busy','available'].includes(data?.[draft.date])?data[draft.date]:'unknown';
 };
})();
