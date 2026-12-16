// sends one visitor message with an unrelated Paris-Rio search on the page, prints the tool call or the question
const page=(x={})=>`<page>${JSON.stringify({today:'2026-12-16',weekday:'Wednesday',site_language:'en',tastes:[],pace:'normal',passport:'EU',search_on_page:{from:'CDG',to:'GIG',date:'2027-02-03',min_hours:3},cheapest_on_screen:[{id:'T1',city:'Rome',price:702,free_hours_in_city:4.9},{id:'T2',city:'Frankfurt',price:755,free_hours_in_city:3.4}],...x})}</page>`;
const u=t=>({role:'user',content:[{type:'text',text:page()},{type:'text',text:t}]}), a=t=>({role:'assistant',content:[{type:'text',text:t}]});
const isAsk=c=>!c.some(x=>x.type==='tool_use'), S=c=>c.filter(x=>x.type==='tool_use'&&x.name==='search_layovers').map(x=>x.input);
const srch=(f,t,via)=>c=>{const s=S(c)[0];return !!s&&[].concat(f).includes(s.from)&&[].concat(t).includes(s.to)&&(via?s.via===via:!s.via);};
const P=['CDG','ORY'],T=[
 ['i want to go to riga and have nice a layover for a beer',isAsk],['je veux aller à Riga avec une escale sympa pour boire une bière',isAsk],['Fly to Tokyo, I love museums',isAsk],['layover in Riga please',isAsk],
 ['From Paris to Riga on 10 March, with a nice layover for a beer',srch(P,'RIX')],['de Lyon à Tokyo le 5 mars avec une escale à Istanbul',srch('LYS',['HND','NRT'],'IST')],['Paris to Bangkok on 12 April via Doha',srch(P,'BKK','DOH')],
 ['which one should I pick?',c=>!S(c).length],['and one day later?',srch('CDG','GIG')],['i want to go to riga instead',isAsk]];
const call=async m=>{const r=await fetch('https://laygo-app.netlify.app/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:m})});const t=await r.text();const l=t.split('\n\n').map(x=>{try{return JSON.parse(x.replace(/^data: /,''))}catch{return{}}});const d=l.find(x=>x.done);return d?d.content:[{type:'text',text:'FAIL '+r.status+t.slice(0,200)}];};
const show=c=>c.filter(x=>x.type!=='thinking').map(x=>x.type==='text'?x.text.replace(/\n+/g,' '):x.name+JSON.stringify(x.input)).join(' ## ');
let bad=0;const R=+process.argv[2]||1;
for(let k=0;k<R;k++)for(const [t,f] of T){const c=await call([u(t)]);const ok=f(c);bad+=!ok;console.log(ok?'OK  ':'BAD ',t,'\n     ',show(c));await new Promise(r=>setTimeout(r,3500));}
const c=await call([u('i want to go to riga and have nice a layover for a beer'),a('Riga with a beer stop on the way, nice! Where are you leaving from, and on which day?'),u('paris, 10 march')]);const ok=srch(P,'RIX')(c);bad+=!ok;console.log(ok?'OK  ':'BAD ','follow up\n     ',show(c));console.log('bad',bad);
