// Use uma agenda PRIVADA dedicada por unidade física de brinquedo.
// Configure o projeto em America/Sao_Paulo. IDs apenas aqui, nunca no site.
const UNIT_CALENDARS = {1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: []};
const ZONE = 'America/Sao_Paulo';
function doGet(e) {
  const output = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const p = e.parameter, month = p.month || '', start = p.start || '', end = p.end || '';
    const validTime = s => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s);
    if (!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(month) || !validTime(start) || !validTime(end) || end <= start) return output({ok:false});
    const nowMonth = Utilities.formatDate(new Date(), ZONE, 'yyyy-MM');
    const [y,m] = month.split('-').map(Number), [ny,nm] = nowMonth.split('-').map(Number);
    const ahead = (y-ny)*12+m-nm;
    if(ahead<0||ahead>12) return output({ok:false});
    const items = JSON.parse(p.items || '{}');
    if(!items||Array.isArray(items)||typeof items!=='object') return output({ok:false});
    const ids = Object.keys(items);
    if(!ids.length||ids.length>7||ids.some(id=>!Object.prototype.hasOwnProperty.call(UNIT_CALENDARS,id)||!Number.isInteger(items[id])||items[id]<1||items[id]>99||!UNIT_CALENDARS[id].length)) return output({ok:false});
    const allIds=Object.values(UNIT_CALENDARS).flat();
    if(new Set(allIds).size!==allIds.length) return output({ok:false});
    const days = new Date(Date.UTC(y,m,0)).getUTCDate();
    const dayStr = n => month+'-'+String(n).padStart(2,'0');
    const nextMonth = new Date(Date.UTC(y,m,1)).toISOString().slice(0,10);
    const first = new Date(dayStr(1)+'T00:00:00-03:00'), last = new Date(nextMonth+'T00:00:00-03:00');
    const occupancy = {};
    for (const id of ids) {
      occupancy[id] = UNIT_CALENDARS[id].map(calId => {
        const cal = CalendarApp.getCalendarById(calId);
        if(!cal) throw new Error('Agenda não configurada');
        return cal.getEvents(first,last).map(ev=>[ev.getStartTime().getTime(),ev.getEndTime().getTime()]);
      });
    }
    const dates = {};
    for(let n=1;n<=days;n++) {
      const d=dayStr(n), a=+new Date(d+'T'+start+':00-03:00'), b=+new Date(d+'T'+end+':00-03:00');
      dates[d]=ids.every(id=>occupancy[id].filter(unit=>!unit.some(([x,y])=>x<b&&y>a)).length>=items[id])?'available':'busy';
    }
    return output({ok:true, dates}); // jamais retorna nomes, endereços, descrições, IDs de agendas ou eventos
  } catch(_) { return output({ok:false}); }
}
