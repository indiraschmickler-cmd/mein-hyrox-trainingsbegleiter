const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const KEY='trainingsbegleiter_v1';
const defaults={strength:[],runs:[],feedback:[],checks:{}};
let data=load(),unit='A';
function load(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return structuredClone(defaults)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));renderAll()}
const exercises={A:[['Beinpresse','3 × 8–12','Sehr leicht beginnen; nur symptomfrei und ohne Pressen.',''],['Beinstrecker','2 × 10–12','18 kg als vorsichtiger Testwert.','18'],['Beinbeuger','3 × 10–12','Neu: leicht starten.',''],['Abduktion','2 × 12–15','25 kg als Testwert.','25'],['Adduktion','2 × 12–15','18 kg als Testwert.','18'],['Wadenpresse','3 × 12–15','39 kg als Testwert.','39'],['Reverse Lunges','2 × 6–8 je Seite','Zunächst ohne Zusatzgewicht; nur bei sauberer Technik.','0']],B:[['Latzug / Rückenzug','3 × 10–12','18 kg als Testwert.','18'],['Brustpresse','2 × 8–10','18 kg als Testwert.','18'],['Schulterpresse','2 × 8–10','9 kg als Testwert.','9'],['Rumänisches Kreuzheben','2 × 8–10','Sehr leicht; Hüftknick und Rumpfspannung üben.',''],['Step-ups oder Split Squats','2 × 8 je Seite','Zunächst Körpergewicht.','0'],['Wall Balls','3 × 8–10','Leichter Ball; Technik vor Tempo. Nur symptomfrei.',''],['SkiErg optional','4 × 250 m','Kontrolliert zügig, 60–90 s locker dazwischen.','']]};
function dateToday(){return new Date().toISOString().slice(0,10)}
function monday(d=new Date()){let x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x.toISOString().slice(0,10)}
function fmt(d){return d?new Date(d+'T12:00:00').toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}):'–'}
function pace(km,min){return km>0&&min>0?`${Math.floor(min/km)}:${String(Math.round((min/km%1)*60)).padStart(2,'0')} min/km`:'–'}
function show(view){$$('.view').forEach(x=>x.classList.toggle('active',x.id===view));$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.view===view));window.scrollTo(0,0)}
$$('.tab').forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));
$$('[data-unit]').forEach(b=>b.addEventListener('click',()=>{unit=b.dataset.unit;$$('[data-unit]').forEach(x=>x.classList.toggle('selected',x===b));renderExercises()}));
function renderExercises(){$('#exerciseList').innerHTML=exercises[unit].map((e,i)=>`<article class="exercise"><div class="exercise-head"><div><h4>${e[0]}</h4><small>${e[1]} · ${e[2]}</small></div></div><div class="exercise-fields"><label>Gewicht (kg)<input type="number" min="0" step="0.5" data-ex="${i}" data-field="weight" value="${e[3]}" placeholder="kg"></label><label>Wdh. je Satz<input type="text" data-ex="${i}" data-field="reps" placeholder="z. B. 12/11/10"></label><label>RIR<input type="number" min="0" max="5" data-ex="${i}" data-field="rir" placeholder="1–3"></label></div></article>`).join('')}
function getRecommendation(exercise,item){
  const match=exercise[1].match(/(\d+)\s*×\s*(\d+)\s*[–-]\s*(\d+)/);
  if(!match||!item.weight||!item.reps||item.rir==='')return null;
  const targetSets=Number(match[1]),topReps=Number(match[3]);
  const reps=item.reps.split(/[\/,;\s]+/).filter(Boolean).map(Number);
  if(reps.length!==targetSets||reps.some(n=>!Number.isFinite(n)||n<1))return null;
  const rir=Number(item.rir),weight=Number(item.weight);
  if(rir===0)return `${item.name}: Beim letzten Satz war keine Wiederholung mehr in Reserve. Gewicht beim nächsten Mal beibehalten oder leicht reduzieren; nicht bis zum Muskelversagen trainieren.`;
  if(reps.every(n=>n>=topReps)&&rir>=1&&rir<=3){
    const increment=weight===0?0:Math.max(0.5,Math.round(weight*0.025*2)/2);
    if(weight===0)return `${item.name}: Alle Sätze am oberen Wiederholungsziel. Erst eine kleine Zusatzlast wählen, sofern Technik und Beschwerdenfreiheit stabil bleiben.`;
    return `${item.name}: Alle ${targetSets} Sätze mit mindestens ${topReps} Wiederholungen und ${rir} Wdh. in Reserve geschafft. Beim nächsten Training kannst Du vorsichtig um etwa ${increment} kg steigern (kleinste verfügbare Stufe).`;
  }
  if(rir>3)return `${item.name}: Es waren noch ${rir} Wiederholungen in Reserve. Behalte das Gewicht zunächst bei und steigere innerhalb des Wiederholungsbereichs.`;
  return `${item.name}: Gewicht zunächst beibehalten und versuchen, die Wiederholungen bei sauberer Technik schrittweise zu erhöhen.`;
}
function showRecommendations(items){
  const box=$('#recommendations');
  const messages=items.map(item=>{const ex=exercises[unit].find(e=>e[0]===item.name);return ex?getRecommendation(ex,item):null}).filter(Boolean);
  box.hidden=false;
  box.innerHTML='<strong>Deine Empfehlungen fürs nächste Training</strong><ul>'+ (messages.length?messages.map(m=>`<li>${esc(m)}</li>`).join(''):'<li>Für eine Empfehlung trage bitte bei den Übungen Gewicht, Wiederholungen je Satz (z. B. 12/12/12) und RIR ein.</li>')+'</ul><small>Steigere nur bei sauberer Technik und ohne Schmerzen, Bauchdruck oder Vorwölbung. Bei Beschwerden Gewicht reduzieren oder Übung anpassen.</small>';
}
$('#saveStrength').addEventListener('click',()=>{const items=exercises[unit].map((e,i)=>({name:e[0],weight:$(`[data-ex="${i}"][data-field="weight"]`).value,reps:$(`[data-ex="${i}"][data-field="reps"]`).value,rir:$(`[data-ex="${i}"][data-field="rir"]`).value})).filter(x=>x.weight||x.reps);data.strength.unshift({unit,date:$('#strengthDate').value||dateToday(),effort:$('#strengthEffort').value,notes:$('#strengthNotes').value,items});showRecommendations(items);$('#strengthNotes').value='';alert('Krafttraining gespeichert. Deine Empfehlungen stehen direkt unter den Übungen.');save()});
$('#saveRun').addEventListener('click',()=>{let km=Number($('#runDistance').value),min=Number($('#runMinutes').value);if(!km||!min){alert('Bitte Distanz und Zeit eintragen.');return}data.runs.unshift({date:$('#runDate').value||dateToday(),km,min,type:$('#runType').value,effort:$('#runEffort').value,notes:$('#runNotes').value});$('#runNotes').value='';alert('Lauf gespeichert.');save()});
['runDistance','runMinutes'].forEach(id=>$('#'+id).addEventListener('input',()=>$('#pacePreview').textContent='Pace: '+pace(Number($('#runDistance').value),Number($('#runMinutes').value))));
$('#saveFeedback').addEventListener('click',()=>{data.feedback.unshift({date:$('#feedbackDate').value||monday(),load:$('#weeklyLoad').value,recovery:$('#recovery').value,completed:$('#completed').value,symptoms:$('#symptoms').value,next:$('#nextWeek').value});alert('Wochenfeedback gespeichert.');save()});
function renderAll(){let start=monday(),weekRuns=data.runs.filter(r=>r.date>=start&&r.date<=dateToday()),weekStrength=data.strength.filter(s=>s.date>=start&&s.date<=dateToday());$('#weekDone').textContent=`${weekRuns.length+weekStrength.length} / 4` ;$('#weekKm').textContent=weekRuns.reduce((a,r)=>a+Number(r.km),0).toFixed(1)+' km';$('#today').textContent=new Date().toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'short'});
let tasks=[['Krafttraining A','strength','A'],['Lauf 1 · locker','run','r1'],['Krafttraining B','strength','B'],['Lauf 2 · länger / Qualität','run','r2']];$('#weekPlan').innerHTML=tasks.map((t,i)=>{let checked=!!data.checks[start+'_'+i];return `<label class="plan-item"><input type="checkbox" data-check="${i}" ${checked?'checked':''}><span><strong>${t[0]}</strong><small>${i===0?'Beine & Gesäß':i===1?'Sprechtempo':i===2?'Ganzkörper & HYROX':'Je nach Erholung'}</small></span></label>`}).join('');$$('[data-check]').forEach(c=>c.addEventListener('change',()=>{data.checks[start+'_'+c.dataset.check]=c.checked;localStorage.setItem(KEY,JSON.stringify(data));renderAll()}));
$('#runHistory').innerHTML=data.runs.slice(0,8).map(r=>`<div class="history-item"><strong>${fmt(r.date)} · ${r.type}</strong><small>${r.km} km · ${r.min} min · ${pace(r.km,r.min)} · Belastung ${r.effort}/10</small>${r.notes?`<p>${esc(r.notes)}</p>`:''}</div>`).join('')||'<p class="muted">Noch keine Läufe eingetragen.</p>';
$('#totalRuns').textContent=data.runs.length;$('#totalKm').textContent=data.runs.reduce((a,r)=>a+Number(r.km),0).toFixed(1)+' km';let latest={};data.strength.forEach(s=>s.items.forEach(x=>{if(x.weight)latest[x.name]=x.weight}));$('#strengthProgress').innerHTML=Object.entries(latest).map(([n,w])=>`<div class="progress-item"><strong>${esc(n)}</strong><span>${esc(w)} kg · letzter Eintrag</span></div>`).join('')||'<p class="muted">Noch keine Kraftwerte gespeichert.</p>';
$('#runProgress').innerHTML=data.runs.slice(0,10).map(r=>`<div class="history-item"><strong>${fmt(r.date)} · ${r.km} km</strong><small>${pace(r.km,r.min)} · ${r.min} Minuten</small></div>`).join('')||'<p class="muted">Deine Laufentwicklung erscheint nach den ersten Einträgen.</p>';
$('#feedbackHistory').innerHTML=data.feedback.slice(0,5).map(f=>`<div class="history-item"><strong>Woche ab ${fmt(f.date)}</strong><small>Belastung: ${esc(f.load||'–')} · Erholung: ${esc(f.recovery||'–')}</small>${f.completed?`<p>${esc(f.completed)}</p>`:''}${f.symptoms?`<p><b>Beschwerden:</b> ${esc(f.symptoms)}</p>`:''}${f.next?`<p><b>Nächste Woche:</b> ${esc(f.next)}</p>`:''}</div>`).join('')||'<p class="muted">Noch kein Wochenfeedback gespeichert.</p>'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#exportData').addEventListener('click',()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='trainingsbegleiter-sicherung-'+dateToday()+'.json';a.click();URL.revokeObjectURL(a.href)});
$('#importData').addEventListener('change',async e=>{let f=e.target.files[0];if(!f)return;try{let incoming=JSON.parse(await f.text());if(!Array.isArray(incoming.strength)||!Array.isArray(incoming.runs)||!Array.isArray(incoming.feedback))throw Error();if(confirm('Vorhandene lokale Daten durch die Sicherung ersetzen?')){data={...defaults,...incoming};save();alert('Sicherung importiert.')}}catch{alert('Die Datei ist keine gültige Trainingsbegleiter-Sicherung.')}e.target.value=''});
$('#strengthDate').value=dateToday();$('#runDate').value=dateToday();$('#feedbackDate').value=monday();
renderExercises();renderAll();
if('serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
