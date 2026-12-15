export function kstDate(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  const get = type => parts.find(p => p.type === type).value;
  return get('year')+'-'+get('month')+'-'+get('day');
}
export function sourceTime(value) {
  if(typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) throw new Error('Invalid source time');
  const local = value.length === 16 ? value+':00' : value;
  const date = new Date(local+'+09:00');
  if(!Number.isFinite(date.getTime()) || new Date(date.getTime()+32400000).toISOString().slice(0,19)!==local) throw new Error('Invalid source time');
  return date.toISOString();
}
