// Teacher layer. Videos come only from the submissions sheet.
// A row appears only when consent, status=approved and published are all true.
window.NOUR_TEACHERS={teachers:[],videos:[]};
window.NOUR_SHEET={
  videos:'https://docs.google.com/spreadsheets/d/1o0k5866w5yFam-liG2WP0wgxJqbw3YQd6ETJdcQUGok/gviz/tq?tqx=out:json&sheet=videos',
  brands:'https://docs.google.com/spreadsheets/d/1o0k5866w5yFam-liG2WP0wgxJqbw3YQd6ETJdcQUGok/gviz/tq?tqx=out:json&sheet=brands'
};
(function(){
  var CACHE='nour_sheet_cache_v1';
  function parseGviz(txt){
    var a=txt.indexOf('('),b=txt.lastIndexOf(')');
    if(a<0||b<0)return null;
    var j;try{j=JSON.parse(txt.slice(a+1,b))}catch(e){return null}
    var t=j&&j.table;if(!t)return null;
    var grid=(t.rows||[]).map(function(r){return (r.c||[]).map(function(c){return c?c.v:null})});
    var labels=(t.cols||[]).map(function(c){return String((c&&c.label)||'').trim().toLowerCase()});
    var cols=labels,data=grid;
    if(!labels.filter(Boolean).length){
      if(!grid.length)return {cols:[],rows:[]};
      cols=grid[0].map(function(v){return String(v||'').trim().toLowerCase()});
      data=grid.slice(1);
    }
    var rows=data.map(function(arr){var o={};arr.forEach(function(v,i){if(cols[i])o[cols[i]]=v});return o});
    return {cols:cols,rows:rows};
  }
  function truthy(v){return v===true||String(v).toLowerCase()==='true'}
  function norm(d){
    var out={teachers:[],videos:[]};if(!d)return out;
    var seen={};
    d.rows.forEach(function(r){
      if(!truthy(r.published)||!truthy(r.consent))return;
      if(!String(r.consent_ref||'').trim())return;
      if(String(r.status||'').toLowerCase()!=='approved')return;
      var url=String(r.video_url||'').trim();
      if(!/^https:\/\//.test(url))return;
      var tid=String(r.teacher_id||r.teacher_name||'').trim();
      var name=String(r.teacher_name||tid).trim();
      var lid=String(r.lesson_id||'').trim();
      if(!tid||!name||!lid)return;
      if(!seen[tid]){seen[tid]=1;out.teachers.push({id:tid,name:name})}
      out.videos.push({lesson:lid,teacher:tid,title:String(r.title||'').trim()||'شرح الدرس',url:url});
    });
    return out;
  }
  function apply(d){
    if(!d)return false;
    var T=window.NOUR_TEACHERS;
    T.teachers.length=0;T.videos.length=0;
    d.teachers.forEach(function(x){T.teachers.push(x)});
    d.videos.forEach(function(x){T.videos.push(x)});
    return true;
  }
  function cached(){try{return JSON.parse(localStorage.getItem(CACHE))}catch(e){return null}}
  window.NOUR_LOAD=function(cb){
    window.__nourHooked=1;
    var c=cached();
    if(c&&c.data&&apply(c.data)&&cb)cb();
    if(typeof fetch!=='function')return;
    fetch(window.NOUR_SHEET.videos,{cache:'no-store'}).then(function(r){return r.text()}).then(function(txt){
      var d=norm(parseGviz(txt));
      if(!d)return;
      var changed=(d.videos.length!==window.NOUR_TEACHERS.videos.length);
      try{localStorage.setItem(CACHE,JSON.stringify({ts:Date.now(),data:d}))}catch(e){}
      if(apply(d)&&(changed||!c)&&cb)cb();
    }).catch(function(){});
  };
  window.NOUR_BRAND=function(slug){
    if(!slug||typeof fetch!=='function')return;
    fetch(window.NOUR_SHEET.brands,{cache:'no-store'}).then(function(r){return r.text()}).then(function(txt){
      var d=parseGviz(txt);if(!d)return;
      var row=null;
      d.rows.forEach(function(r){if(String(r.slug||'')===slug)row=r});
      if(!row)return;
      window.NOUR_BRAND_INFO=row;
      if(row.display_name){
        document.title=row.display_name+' — المنهج المصري الرسمي';
        var lg=document.querySelector('.logo');
        if(lg){
          lg.textContent=row.display_name;
          lg.style.maxWidth='38%';
          lg.style.overflow='hidden';
          lg.style.textOverflow='ellipsis';
          lg.style.whiteSpace='nowrap';
          lg.style.minWidth='0';
          lg.style.flex='0 1 auto';
          lg.style.marginRight='6px';
        }
      }
      if(row.color){
        document.documentElement.style.setProperty('--p',row.color);
        document.documentElement.style.setProperty('--p2',row.color);
      }
    }).catch(function(){});
  };
})();

// TEMP (fallback, remove when app.js lands the NOUR_LOAD/NOUR_BRAND hook):
// loads the sheet and re-renders the current view once, at most one time.
(function(){
  var n=0;
  function go(){
    if(window.__nourHooked)return;
    if(typeof window.route!=='function'){ if(n++<25) return setTimeout(go,120); return; }
    window.NOUR_LOAD(function(){
      if(window.__nourRerendered)return;
      window.__nourRerendered=1;
      try{window.route()}catch(e){}
    });
  }
  setTimeout(go,200);
})();
