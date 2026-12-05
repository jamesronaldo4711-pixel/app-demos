const D=NOUR_DATA,$=s=>document.querySelector(s),app=$('#app');
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('nour_'+k))??d}catch(e){return d}},set:(k,v)=>localStorage.setItem('nour_'+k,JSON.stringify(v))};
const done=()=>store.get('done',{}),lid=(s,u,l)=>`${s}-${u}-${l}`;
const GK={p4:'p4t1',p5:'e5t1',e3:'e3t1'},GN={p4:'الصف الرابع الابتدائي',p5:'الصف الخامس الابتدائي',e3:'الصف الثالث الإعدادي'},GS={p4:'الصف الرابع',p5:'الصف الخامس',e3:'الثالث الإعدادي'};
const subjs=g=>D.subjects[GK[g||'p4']];
const all=g=>{const r=[];Object.keys(GK).filter(k=>!g||k==g).forEach(k=>subjs(k).forEach(s=>s.units.forEach((u,ui)=>u.l.forEach((l,li)=>r.push({id:lid(s.id,ui,li),g:k,s,u,ui,l,li})))));return r};
const gOf=sid=>Object.keys(GK).find(k=>subjs(k).some(s=>s.id==sid));
const T=window.NOUR_TEACHERS||{teachers:[],videos:[]};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function embed(u){u=String(u);let m=u.match(/^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);if(m)return `<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" allowfullscreen loading="lazy" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px"></iframe>`;if(/^https:\/\/.+\.mp4(\?.*)?$/.test(u))return `<video controls preload="none" src="${esc(u)}" style="width:100%;border-radius:12px"></video>`;return `<a class="btn g" target="_blank" rel="noopener" href="${esc(u)}">فتح الفيديو</a>`}
const pct=(list)=>{const d=done();return list.length?Math.round(100*list.filter(x=>d[x.id]).length/list.length):0};
const bar=p=>`<div class="bar"><i style="width:${p}%"></i></div>`;
const pdfLink=(s,pg)=>s.pdf+(pg?`#page=${pg+(s.off||0)}`:'');
function home(){
 const g=D.grades,stages=["ابتدائي","إعدادي"],ls=all(),last=store.get('last',null);
 let h=`<h1>المنهج المصري الرسمي</h1><p class="m">كل وحدة ودرس هنا مأخوذ من فهرس الكتاب المدرسي الرسمي لوزارة التربية والتعليم، بلا إضافة من عندنا.</p>`;
 if(last){const x=ls.find(z=>z.id==last);if(x)h+=`<a class="card row" style="margin-top:12px" href="#/l/${x.id}"><div class="ic">▶️</div><div><h3>كمّل من حيث توقفت</h3><p class="m">${x.s.name} · ${x.l[0]}</p></div></a>`}
 stages.forEach(st=>{h+=`<h2>${st==="ابتدائي"?"🏫 المرحلة الابتدائية":"🏛️ المرحلة الإعدادية"}</h2><div class="grid">`+g.filter(x=>x.stage==st).map(x=>x.ready?`<a class="card" href="#/g/${x.id}"><h3>${x.name}</h3>${bar(pct(all(x.id)))}<span class="tag ok">الفصل الأول جاهز</span></a>`:`<div class="card" style="opacity:.6"><h3>${x.name}</h3><span class="tag">قريبًا: يُبنى من الكتاب الرسمي</span></div>`).join('')+`</div>`});
 h+=`<div class="note">الصف الرابع والخامس الابتدائي والصف الثالث الإعدادي (الفصل الأول) جاهزة. باقي الصفوف تُضاف بنفس الطريقة من فهارس الكتب الرسمية.</div>`;
 app.innerHTML=h}
function grade(gid){gid=gid||'p4';
 const ls=all(gid);
 app.innerHTML=`<div class="crumb"><a href="#/">الرئيسية</a> › ${GN[gid]}</div><h1>${GN[gid]} · الفصل الدراسي الأول</h1><div class="grid">`+subjs(gid).map(s=>{const l=ls.filter(x=>x.s.id==s.id);return `<a class="card" href="#/s/${s.id}"><div class="ic">${s.icon}</div><h3>${s.name}</h3><p class="m">${/sc$/.test(s.id)&&gid=='p4'?'':s.units.length+' وحدات · '}${l.length} ${/sc$/.test(s.id)&&gid=='p4'?'فصول':'دروس'}</p>${bar(pct(l))}</a>`}).join('')+`</div><div class="note">مواد أخرى في الفصل الأول (التربية الدينية، الحاسب، اللغات الأخرى وغيرها) لم تُضف بعد.${gid=='e3'?' الفرنسية والألمانية: لم نجد لهما كتابًا للعام الحالي على موقع الوزارة بعد.':''}</div><div class="note">المصدر: الكتب المدرسية الرسمية لوزارة التربية والتعليم والتعليم الفني (فهارس الكتب). ${GN[gid]}، الفصل الدراسي الأول. الفصل الدراسي الثاني: قريبًا، لم تُنشر كتبه على موقع الوزارة بعد.</div>`}
function subj(id){
 const gid=gOf(id),s=subjs(gid).find(x=>x.id==id),d=done();
 let h=`<div class="crumb"><a href="#/">الرئيسية</a> › <a href="#/g/${gid}">${GS[gid]}</a> › ${s.name}</div><h1>${s.icon} ${s.name}</h1><a class="btn g" href="${pdfLink(s)}" target="_blank" rel="noopener">فتح الكتاب الرسمي (PDF)</a>`;
 s.units.forEach((u,ui)=>{const l=u.l.map((x,li)=>({id:lid(s.id,ui,li)}));h+=`<h2>${u.t}</h2><div class="card">${bar(pct(l))}`+(u.vocab?`<p class="m" style="margin:6px 0">مفردات الوحدة من الكتاب: <span dir="ltr">${u.vocab}</span></p>`:'')+u.l.map((x,li)=>{const i=lid(s.id,ui,li);return `<div class="les" onclick="location.hash='#/l/${i}'"><div class="chk ${d[i]?'on':''}">${d[i]?'✓':''}</div><div style="flex:1"><div>${x[0]}</div>${x[1]?`<div class="m">صفحة ${x[1]} من الكتاب</div>`:''}</div></div>`}).join('')+`</div>`});
 app.innerHTML=h}
function lesson(id){
 const x=all().find(z=>z.id==id);if(!x)return home();store.set('last',id);
 const d=done(),notes=store.get('notes',{}),ls=all(x.g),idx=ls.findIndex(z=>z.id==id),nx=ls[idx+1];
 app.innerHTML=`<div class="crumb"><a href="#/g/${x.g}">${GS[x.g]}</a> › <a href="#/s/${x.s.id}">${x.s.name}</a></div><h1>${x.l[0]}</h1><p class="m">${x.u.t}</p>
 <div class="card"><h3>📘 في الكتاب الرسمي</h3><p class="m">${x.l[1]?`يبدأ من صفحة ${x.l[1]}. `:''}افتح الكتاب على هذا الدرس.</p><div style="margin-top:8px"><a class="btn g" target="_blank" rel="noopener" href="${pdfLink(x.s,x.l[1])}">فتح الكتاب${x.l[1]?' عند الصفحة '+x.l[1]:''}</a></div></div>
 ${vids(id)}
 <div class="card"><h3>✅ إنجازك</h3><button class="btn" id="dn">${d[id]?'تم ✓ (اضغط للتراجع)':'أنهيت هذا الدرس'}</button></div>
 <div class="card"><h3>🗒 ملاحظاتي (تُحفظ على جهازك فقط)</h3><textarea id="nt" rows="4" placeholder="اكتب ما تريد تذكره">${notes[id]||''}</textarea></div>
 ${nx?`<a class="btn g" href="#/l/${nx.id}">الدرس التالي ←</a>`:''}`;
 $('#dn').onclick=()=>{const z=done();z[id]?delete z[id]:z[id]=1;store.set('done',z);lesson(id)};
 $('#nt').oninput=e=>{const n=store.get('notes',{});n[id]=e.target.value;store.set('notes',n)}}
function me(){
 const d=done();
 app.innerHTML=`<h1>📊 تقدمي</h1>`+Object.keys(GK).map(g=>{const ls=all(g);return `<div class="card"><h3>${GN[g]} · الفصل الأول</h3><p style="font-size:28px;font-weight:800;color:var(--p)">${pct(ls)}%</p><p class="m">${ls.filter(x=>d[x.id]).length} من ${ls.length} درسًا</p>${bar(pct(ls))}</div>`+subjs(g).map(s=>{const l=ls.filter(x=>x.s.id==s.id);return `<a class="card" href="#/s/${s.id}"><div class="row"><div class="ic">${s.icon}</div><div style="flex:1"><h3>${s.name}</h3>${bar(pct(l))}<p class="m">${pct(l)}%</p></div></div></a>`}).join('')}).join('')+`<div class="note">التقدم محفوظ على هذا الجهاز فقط. لا نجمع أي بيانات.</div>`}
function plan(){
 const pg=store.get('pg','p4'),ls=all(pg),d=done(),left=ls.filter(x=>!d[x.id]).length,dt=store.get('exam','');
 let msg='';if(dt){const days=Math.ceil((new Date(dt)-new Date().setHours(0,0,0,0))/864e5);msg=days>0?`<div class="card"><h3>خطتك</h3><p>باقي ${days} يومًا و${left} درسًا.</p><p style="font-size:24px;font-weight:800;color:var(--p)">${(left/days).toFixed(1)} درس في اليوم</p><p class="m">إن تركت يومًا أو يومين في الأسبوع للراحة فاحسبها على ${Math.max(1,Math.round(days*5/7))} يومًا: ${(left/Math.max(1,Math.round(days*5/7))).toFixed(1)} درس في اليوم.</p></div>`:'<div class="note">التاريخ فات أو هو اليوم.</div>'}
 app.innerHTML=`<h1>🗓 خطتي</h1><div class="card"><h3>الصف</h3><select id="pgs" style="width:100%;padding:10px;border-radius:12px;border:1px solid #d3e1de;font:inherit">${Object.keys(GK).map(k=>`<option value="${k}" ${k==pg?'selected':''}>${GN[k]}</option>`).join('')}</select></div><div class="card"><h3>تاريخ الامتحان</h3><p class="m" style="margin-bottom:8px">اختره لتعرف كم درسًا تحتاج كل يوم.</p><input type="date" id="ex" value="${dt}"></div>${msg}<div class="card"><h3>الدروس القادمة</h3>${ls.filter(x=>!d[x.id]).slice(0,5).map(x=>`<div class="les" onclick="location.hash='#/l/${x.id}'"><div style="flex:1"><div>${x.l[0]}</div><div class="m">${x.s.name}</div></div></div>`).join('')||'<p class="m">أنهيت كل الدروس!</p>'}</div>`;
 $('#ex').onchange=e=>{store.set('exam',e.target.value);plan()};$('#pgs').onchange=e=>{store.set('pg',e.target.value);plan()}}
function about(){app.innerHTML=`<h1>عن المنصة</h1><div class="card"><h3>ما الذي تراه هنا؟</h3><p class="m">البنية الحقيقية للمنهج (المواد، الوحدات، الدروس، أرقام الصفحات) من فهارس الكتب الرسمية للصفين الرابع والخامس الابتدائي والصف الثالث الإعدادي، الفصل الأول. التقدم والملاحظات على جهازك.</p></div><div class="card"><h3>ما الذي لم يُبنَ بعد؟</h3><p class="m">فيديوهات المدرسين، بقية الصفوف والمواد، حسابات الأهل. لا نضع محتوى وهميًا.</p></div><div class="card"><h3>المصادر الرسمية</h3>${Object.keys(GK).map(g=>`<h3 style="margin-top:8px">${GN[g]}</h3>`+subjs(g).map(s=>`<p class="m"><a href="${s.pdf}" target="_blank" rel="noopener">${s.name}</a></p>`).join('')).join('')}</div><div class="note">نسخة تجريبية. لا نجمع بيانات شخصية.</div>`}
function vids(id){
 const vs=T.videos.filter(v=>v.lesson==id);
 if(!vs.length)return `<div class="card"><h3>🎬 شروحات المدرسين</h3><div class="empty">لا توجد فيديوهات لهذا الدرس بعد.<br>لا نضع فيديو إلا من مدرس حقيقي وافق على نشره، ويُربط بهذا الدرس بالذات.<br><a href="#/teach" style="color:var(--p);font-weight:800">أنت مدرس؟ ارفع شرحك</a></div></div>`;
 const ts=[...new Set(vs.map(v=>v.teacher))],cur=store.get('tch_'+id,ts[0]),nm=t=>(T.teachers.find(x=>x.id==t)||{}).name||t;
 return `<div class="card"><h3>🎬 شروحات المدرسين</h3><div style="margin:8px 0">${ts.map(t=>`<span class="tag ${t==cur?'ok':''}" style="cursor:pointer;font-size:14px" onclick="store.set('tch_${id}','${t}');lesson('${id}')">${esc(nm(t))}</span>`).join('')}</div>${vs.filter(v=>v.teacher==cur).map(v=>`<p style="margin:8px 0 4px">${esc(v.title)}</p>${embed(v.url)}`).join('')}<p class="m" style="margin-top:6px">تقدر تبدّل المدرس من الأسماء فوق.</p></div>`}
function teach(){
 const ls=all();
 app.innerHTML=`<h1>👩‍🏫 للمدرسين</h1><div class="card"><p class="m">المنصة فيها أكثر من مدرس لكل مادة. كل مدرس يضيف شروحاته على دروس المنهج الرسمي. لا نعرض أي مدرس أو فيديو قبل مراجعة حقيقية وموافقة صريحة من المدرس على النشر.</p></div>
 <div class="card"><h3>جهّز بيانات شرحك</h3><p class="m" style="margin:6px 0">هذه الصفحة لا ترسل شيئًا لأي مكان. تنتج نصًا تنسخه وترسله لنا، ونراجعه قبل النشر.</p>
 <label class="m">اسمك كما تحب أن يظهر</label><input id="tn" style="width:100%;border:1px solid #d3e1de;border-radius:12px;padding:10px;font:inherit;margin:4px 0 8px">
 <label class="m">الدرس</label><select id="tl" style="width:100%;padding:10px;border-radius:12px;border:1px solid #d3e1de;font:inherit;margin:4px 0 8px">${ls.map(x=>`<option value="${x.id}">${GS[x.g]} · ${x.s.name} · ${esc(x.l[0])}</option>`).join('')}</select>
 <label class="m">عنوان الفيديو</label><input id="tt" style="width:100%;border:1px solid #d3e1de;border-radius:12px;padding:10px;font:inherit;margin:4px 0 8px">
 <label class="m">رابط الفيديو (يوتيوب أو ملف mp4)</label><input id="tu" dir="ltr" placeholder="https://youtu.be/..." style="width:100%;border:1px solid #d3e1de;border-radius:12px;padding:10px;font:inherit;margin:4px 0 8px">
 <label class="m" style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="tc"> أؤكد أن الفيديو من إنتاجي، وأوافق على نشره هنا، ولا يحتوي صفحات منسوخة من الكتاب.</label>
 <button class="btn" id="tg">جهّز النص</button><pre id="to" dir="ltr" style="white-space:pre-wrap;background:#f0f5f4;border-radius:12px;padding:10px;margin-top:10px;font-size:12px;display:none"></pre></div>`;
 $('#tg').onclick=()=>{const u=$('#tu').value.trim(),n=$('#tn').value.trim(),t=$('#tt').value.trim(),o=$('#to');o.style.display='block';
  if(!n||!t||!/^https:\/\//.test(u)||!$('#tc').checked){o.textContent='أكمل كل الخانات (الرابط يبدأ بـ https) وأكّد الموافقة.';return}
  o.textContent=JSON.stringify({teacher:{name:n},video:{lesson:$('#tl').value,title:t,url:u},consent:true},null,1)}}
function pitch(){
 const g='e3',ls=all(g);
 app.innerHTML=`<div style="background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff;border-radius:18px;padding:18px;margin-bottom:12px"><h1 style="margin:0 0 6px;color:#fff">منصة نور · ${GN[g]}</h1><p style="font-size:15px;line-height:1.7">كل وحدة وكل درس في كتاب الوزارة، مرتبة على الموبايل. <b>مكان شرحك جاهز تحت كل درس.</b></p><p style="font-size:13px;opacity:.9;margin-top:6px">${ls.length} درسًا في ${subjs(g).length} مواد · الفصل الأول</p></div>
 <div class="card"><h3>🎬 شروحات المدرسين · مثال على شكل الدرس</h3><p class="m" style="margin:6px 0">الدرس: ${subjs(g).find(s=>s.id=='e3ma').units[1].l[0][0]}</p><div class="empty" style="padding:26px 12px"><div style="font-size:34px">🎥</div>هنا يظهر فيديو شرحك<br>وتحته اسمك، ويقدر الطالب يبدّل بينك وبين مدرس آخر</div></div>
 <div class="note">هذا عرض توضيحي. لا يوجد فيه أي مدرس أو فيديو، ولن يُنشر شيء باسمك إلا بموافقتك الكتابية ومراجعتك.</div>
 <h2>خريطة الكتب كاملة</h2>`+subjs(g).map(s=>`<div class="card"><h3>${s.icon} ${s.name}</h3>`+s.units.map(u=>`<p style="margin-top:8px;font-weight:800;font-size:14px;color:var(--p)">${u.t}</p><p class="m" style="line-height:1.8">${u.l.map(x=>x[0].replace(/^(الدرس [^:]*: |Lesson \d: )/,'')).join(' · ')}</p>`).join('')+`</div>`).join('')+`<a class="btn" href="#/g/${g}">افتح الصف كما يراه الطالب</a><div class="note" style="margin-top:12px">المصدر: كتب وزارة التربية والتعليم والتعليم الفني (فهارس الكتب). المنصة تربط بالكتاب الرسمي ولا تنسخ صفحاته.</div>`}
function doSearch(v){v=v.trim();if(!v){route();return}
 const r=all().filter(x=>(x.l[0]+x.u.t+x.s.name).includes(v)).slice(0,40);
 app.innerHTML=`<h1>نتائج "${v.replace(/</g,'')}"</h1>`+(r.map(x=>`<a class="card" href="#/l/${x.id}" onclick="$('#q').value=''"><h3>${x.l[0]}</h3><p class="m">${x.s.name} · ${x.u.t}</p></a>`).join('')||'<div class="empty">لا نتائج</div>')}
function route(){const h=location.hash.replace(/^#\/?/,'').split('/');const k=h[0]||'';
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.n==(k==''||k=='g'||k=='s'||k=='l'?'home':k)));
 ({'':home,pitch,g:()=>grade(h[1]),teach,s:()=>subj(h[1]),l:()=>lesson(h.slice(1).join('/')),me,plan,about}[k]||home)();scrollTo(0,0)}
addEventListener('hashchange',route);route();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
