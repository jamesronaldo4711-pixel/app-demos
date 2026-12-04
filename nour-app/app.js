const D=NOUR_DATA,$=s=>document.querySelector(s),app=$('#app');
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('nour_'+k))??d}catch(e){return d}},set:(k,v)=>localStorage.setItem('nour_'+k,JSON.stringify(v))};
const done=()=>store.get('done',{}),lid=(s,u,l)=>`${s}-${u}-${l}`;
const subjs=()=>D.subjects.p4t1;
const all=()=>{const r=[];subjs().forEach(s=>s.units.forEach((u,ui)=>u.l.forEach((l,li)=>r.push({id:lid(s.id,ui,li),s,u,ui,l,li}))));return r};
const pct=(list)=>{const d=done();return list.length?Math.round(100*list.filter(x=>d[x.id]).length/list.length):0};
const bar=p=>`<div class="bar"><i style="width:${p}%"></i></div>`;
const pdfLink=(s,pg)=>s.pdf+(pg?`#page=${pg}`:'');
function home(){
 const g=D.grades,stages=["ابتدائي","إعدادي"],ls=all(),last=store.get('last',null);
 let h=`<h1>المنهج المصري الرسمي</h1><p class="m">كل وحدة ودرس هنا مأخوذ من فهرس الكتاب المدرسي الرسمي لوزارة التربية والتعليم، بلا إضافة من عندنا.</p>`;
 if(last){const x=ls.find(z=>z.id==last);if(x)h+=`<a class="card row" style="margin-top:12px" href="#/l/${x.id}"><div class="ic">▶️</div><div><h3>كمّل من حيث توقفت</h3><p class="m">${x.s.name} · ${x.l[0]}</p></div></a>`}
 stages.forEach(st=>{h+=`<h2>${st==="ابتدائي"?"🏫 المرحلة الابتدائية":"🏛️ المرحلة الإعدادية"}</h2><div class="grid">`+g.filter(x=>x.stage==st).map(x=>x.ready?`<a class="card" href="#/g/p4"><h3>${x.name}</h3>${bar(pct(ls))}<span class="tag ok">الفصل الأول جاهز</span></a>`:`<div class="card" style="opacity:.6"><h3>${x.name}</h3><span class="tag">قريبًا: يُبنى من الكتاب الرسمي</span></div>`).join('')+`</div>`});
 h+=`<div class="note">الصف الرابع الابتدائي (الفصل الأول) هو أول صف يعمل بالكامل. باقي الصفوف تُضاف بنفس الطريقة من فهارس الكتب الرسمية.</div>`;
 app.innerHTML=h}
function grade(){
 const ls=all();
 app.innerHTML=`<div class="crumb"><a href="#/">الرئيسية</a> › الصف الرابع الابتدائي</div><h1>الصف الرابع الابتدائي · الفصل الدراسي الأول</h1><div class="grid">`+subjs().map(s=>{const l=ls.filter(x=>x.s.id==s.id);return `<a class="card" href="#/s/${s.id}"><div class="ic">${s.icon}</div><h3>${s.name}</h3><p class="m">${s.id=='sc'||s.id=='en'?'':s.units.length+' وحدات · '}${l.length} ${s.id=='sc'?'فصول':s.id=='en'?'وحدات':'دروس'}</p>${bar(pct(l))}</a>`}).join('')+`</div><div class="note">مواد أخرى في الفصل الأول (التربية الدينية، الحاسب، الفنون وغيرها) لم تُضف بعد.</div><div class="note">${D.src}</div>`}
function subj(id){
 const s=subjs().find(x=>x.id==id),d=done();
 let h=`<div class="crumb"><a href="#/">الرئيسية</a> › <a href="#/g/p4">الصف الرابع</a> › ${s.name}</div><h1>${s.icon} ${s.name}</h1><a class="btn g" href="${pdfLink(s)}" target="_blank" rel="noopener">فتح الكتاب الرسمي (PDF)</a>`;
 s.units.forEach((u,ui)=>{const l=u.l.map((x,li)=>({id:lid(s.id,ui,li)}));h+=`<h2>${u.t}</h2><div class="card">${bar(pct(l))}`+(u.vocab?`<p class="m" style="margin:6px 0">مفردات الوحدة من الكتاب: <span dir="ltr">${u.vocab}</span></p>`:'')+u.l.map((x,li)=>{const i=lid(s.id,ui,li);return `<div class="les" onclick="location.hash='#/l/${i}'"><div class="chk ${d[i]?'on':''}">${d[i]?'✓':''}</div><div style="flex:1"><div>${x[0]}</div>${x[1]?`<div class="m">صفحة ${x[1]} من الكتاب</div>`:''}</div></div>`}).join('')+`</div>`});
 app.innerHTML=h}
function lesson(id){
 const x=all().find(z=>z.id==id);if(!x)return home();store.set('last',id);
 const d=done(),notes=store.get('notes',{}),ls=all(),idx=ls.findIndex(z=>z.id==id),nx=ls[idx+1];
 app.innerHTML=`<div class="crumb"><a href="#/g/p4">الصف الرابع</a> › <a href="#/s/${x.s.id}">${x.s.name}</a></div><h1>${x.l[0]}</h1><p class="m">${x.u.t}</p>
 <div class="card"><h3>📘 في الكتاب الرسمي</h3><p class="m">${x.l[1]?`يبدأ من صفحة ${x.l[1]}. `:''}افتح الكتاب على هذا الدرس.</p><div style="margin-top:8px"><a class="btn g" target="_blank" rel="noopener" href="${pdfLink(x.s,x.l[1])}">فتح الكتاب${x.l[1]?' عند الصفحة '+x.l[1]:''}</a></div></div>
 <div class="card"><h3>🎬 شروحات المدرسين</h3><div class="empty">لا توجد فيديوهات لهذا الدرس بعد.<br>أول فيديو يُرفع من مدرس موثّق ويُربط بهذا الدرس بالذات، ولا يُنشر غير ذلك.</div></div>
 <div class="card"><h3>✅ إنجازك</h3><button class="btn" id="dn">${d[id]?'تم ✓ (اضغط للتراجع)':'أنهيت هذا الدرس'}</button></div>
 <div class="card"><h3>🗒 ملاحظاتي (تُحفظ على جهازك فقط)</h3><textarea id="nt" rows="4" placeholder="اكتب ما تريد تذكره">${notes[id]||''}</textarea></div>
 ${nx?`<a class="btn g" href="#/l/${nx.id}">الدرس التالي ←</a>`:''}`;
 $('#dn').onclick=()=>{const z=done();z[id]?delete z[id]:z[id]=1;store.set('done',z);lesson(id)};
 $('#nt').oninput=e=>{const n=store.get('notes',{});n[id]=e.target.value;store.set('notes',n)}}
function me(){
 const ls=all(),d=done();
 app.innerHTML=`<h1>📊 تقدمي</h1><div class="card"><h3>الفصل الأول · الصف الرابع</h3><p style="font-size:28px;font-weight:800;color:var(--p)">${pct(ls)}%</p><p class="m">${ls.filter(x=>d[x.id]).length} من ${ls.length} درسًا</p>${bar(pct(ls))}</div>`+subjs().map(s=>{const l=ls.filter(x=>x.s.id==s.id);return `<a class="card" href="#/s/${s.id}"><div class="row"><div class="ic">${s.icon}</div><div style="flex:1"><h3>${s.name}</h3>${bar(pct(l))}<p class="m">${pct(l)}%</p></div></div></a>`}).join('')+`<div class="note">التقدم محفوظ على هذا الجهاز فقط. لا نجمع أي بيانات.</div>`}
function plan(){
 const ls=all(),d=done(),left=ls.filter(x=>!d[x.id]).length,dt=store.get('exam','');
 let msg='';if(dt){const days=Math.ceil((new Date(dt)-new Date().setHours(0,0,0,0))/864e5);msg=days>0?`<div class="card"><h3>خطتك</h3><p>باقي ${days} يومًا و${left} درسًا.</p><p style="font-size:24px;font-weight:800;color:var(--p)">${(left/days).toFixed(1)} درس في اليوم</p><p class="m">إن تركت يومًا أو يومين في الأسبوع للراحة فاحسبها على ${Math.max(1,Math.round(days*5/7))} يومًا: ${(left/Math.max(1,Math.round(days*5/7))).toFixed(1)} درس في اليوم.</p></div>`:'<div class="note">التاريخ فات أو هو اليوم.</div>'}
 app.innerHTML=`<h1>🗓 خطتي</h1><div class="card"><h3>تاريخ الامتحان</h3><p class="m" style="margin-bottom:8px">اختره لتعرف كم درسًا تحتاج كل يوم.</p><input type="date" id="ex" value="${dt}"></div>${msg}<div class="card"><h3>الدروس القادمة</h3>${ls.filter(x=>!d[x.id]).slice(0,5).map(x=>`<div class="les" onclick="location.hash='#/l/${x.id}'"><div style="flex:1"><div>${x.l[0]}</div><div class="m">${x.s.name}</div></div></div>`).join('')||'<p class="m">أنهيت كل الدروس!</p>'}</div>`;
 $('#ex').onchange=e=>{store.set('exam',e.target.value);plan()}}
function about(){app.innerHTML=`<h1>عن المنصة</h1><div class="card"><h3>ما الذي تراه هنا؟</h3><p class="m">البنية الحقيقية للمنهج (المواد، الوحدات، الدروس، أرقام الصفحات) من فهارس الكتب الرسمية للصف الرابع الابتدائي، الفصل الأول. التقدم والملاحظات على جهازك.</p></div><div class="card"><h3>ما الذي لم يُبنَ بعد؟</h3><p class="m">فيديوهات المدرسين، بقية الصفوف والمواد، حسابات الأهل. لا نضع محتوى وهميًا.</p></div><div class="card"><h3>المصادر الرسمية</h3>${subjs().map(s=>`<p class="m"><a href="${s.pdf}" target="_blank" rel="noopener">${s.name}</a></p>`).join('')}</div><div class="note">نسخة تجريبية. لا نجمع بيانات شخصية.</div>`}
function doSearch(v){v=v.trim();if(!v){route();return}
 const r=all().filter(x=>(x.l[0]+x.u.t+x.s.name).includes(v)).slice(0,40);
 app.innerHTML=`<h1>نتائج "${v.replace(/</g,'')}"</h1>`+(r.map(x=>`<a class="card" href="#/l/${x.id}" onclick="$('#q').value=''"><h3>${x.l[0]}</h3><p class="m">${x.s.name} · ${x.u.t}</p></a>`).join('')||'<div class="empty">لا نتائج</div>')}
function route(){const h=location.hash.replace(/^#\/?/,'').split('/');const k=h[0]||'';
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.n==(k==''||k=='g'||k=='s'||k=='l'?'home':k)));
 ({'':home,g:grade,s:()=>subj(h[1]),l:()=>lesson(h.slice(1).join('/')),me,plan,about}[k]||home)();scrollTo(0,0)}
addEventListener('hashchange',route);route();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
