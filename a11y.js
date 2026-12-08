/* משמרות - תפריט נגישות, תיוג שדות וטיפול בשגיאות. נטען בכל העמודים. */
(function(){
  'use strict';
  var KEY='mishmarot_a11y';
  var st={zoom:0,contrast:false,links:false,motion:false};
  try{var raw=localStorage.getItem(KEY);if(raw){var p=JSON.parse(raw);Object.keys(st).forEach(function(k){if(k in p)st[k]=p[k];});}}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}

  /* ---------- הודעות שגיאה ידידותיות (ללא פרטים טכניים) ---------- */
  window.friendlyError=function(err){
    var c=(err&&err.code)||'';
    if(/network|unavailable|deadline|offline/.test(c))return 'אין חיבור יציב לאינטרנט או שהשרת לא זמין. נסי שוב בעוד רגע.';
    if(/permission-denied|unauthenticated/.test(c))return 'אין הרשאה לבצע את הפעולה. נסי להתחבר מחדש.';
    if(/too-many|resource-exhausted/.test(c))return 'יותר מדי ניסיונות. נסי שוב מאוחר יותר.';
    if(c==='auth/weak-password')return 'הסיסמה חלשה מדי.';
    if(c==='auth/invalid-email')return 'כתובת האימייל אינה תקינה.';
    return 'אירעה תקלה. נסי שוב, ואם זה חוזר - פני לתמיכה.';
  };
  var lastToast=0;
  window.addEventListener('unhandledrejection',function(ev){
    var r=ev&&ev.reason;
    try{console.warn('unhandled',(r&&r.code)||'');}catch(e){}
    var now=Date.now();if(now-lastToast<10000)return;lastToast=now;
    var t=document.getElementById('toast');
    if(t){t.textContent=window.friendlyError(r);t.className='toast error show';setTimeout(function(){t.classList.remove('show');},4000);}
  });

  /* ---------- סגנונות ---------- */
  var css=''
  +':focus-visible{outline:3px solid #2563a8!important;outline-offset:2px!important;}'
  +'html.a11y-z1{zoom:1.15}html.a11y-z2{zoom:1.3}'
  +'html.a11y-contrast{--bg:#fff;--surface:#fff;--surface2:#f2f2f2;--border:#000;--accent:#5a3d00;--accent2:#3d2900;--text:#000;--text2:#000;--green:#145a1f;--red:#a00000;--blue:#0b3d80;}'
  +'html.a11y-contrast body{background:#fff!important;color:#000!important;}'
  +'html.a11y-links a{text-decoration:underline!important;font-weight:700!important;}'
  +'html.a11y-still *,html.a11y-still *::before,html.a11y-still *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;}'
  +'#a11yBtn{position:fixed;left:12px;bottom:12px;z-index:100000;width:44px;height:44px;border-radius:50%;border:2px solid #fff;background:#2563a8;color:#fff;font-size:24px;line-height:1;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.35);padding:0;font-family:inherit;}'
  +'#a11yPanel{position:fixed;left:12px;bottom:64px;z-index:100000;width:240px;max-width:calc(100vw - 24px);background:#fff;color:#000;border:2px solid #000;border-radius:12px;padding:12px;box-shadow:0 4px 20px rgba(0,0,0,.4);font-family:Heebo,Arial,sans-serif;direction:rtl;display:none;}'
  +'#a11yPanel.open{display:block;}'
  +'#a11yPanel h2{font-size:15px;margin:0 0 8px;color:#000;border:0;padding:0;}'
  +'#a11yPanel button.a11yopt{display:block;width:100%;text-align:right;margin:5px 0;padding:9px 10px;font-size:14px;font-family:inherit;background:#f2f2f2;color:#000;border:1px solid #000;border-radius:8px;cursor:pointer;}'
  +'#a11yPanel button.a11yopt[aria-pressed="true"]{background:#000;color:#fff;}'
  +'#a11yPanel a{display:block;margin-top:8px;font-size:13px;color:#0b3d80;text-decoration:underline;}'
  +'@media print{#a11yBtn,#a11yPanel{display:none!important;}}';
  var style=document.createElement('style');style.textContent=css;
  (document.head||document.documentElement).appendChild(style);

  function apply(){
    var h=document.documentElement,c=h.classList;
    c.toggle('a11y-z1',st.zoom===1);c.toggle('a11y-z2',st.zoom===2);
    c.toggle('a11y-contrast',!!st.contrast);c.toggle('a11y-links',!!st.links);c.toggle('a11y-still',!!st.motion);
    var m=document.querySelectorAll('#a11yPanel [data-opt]');
    m.forEach(function(b){
      var o=b.getAttribute('data-opt');
      if(o==='contrast')b.setAttribute('aria-pressed',String(!!st.contrast));
      if(o==='links')b.setAttribute('aria-pressed',String(!!st.links));
      if(o==='motion')b.setAttribute('aria-pressed',String(!!st.motion));
    });
  }
  apply();

  /* ---------- תפריט נגישות ---------- */
  function buildMenu(){
    if(document.getElementById('a11yBtn'))return;
    var b=document.createElement('button');b.id='a11yBtn';b.type='button';
    b.setAttribute('aria-label','תפריט נגישות');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','a11yPanel');
    b.textContent='♿';
    var p=document.createElement('div');p.id='a11yPanel';p.setAttribute('role','dialog');p.setAttribute('aria-label','תפריט נגישות');
    p.innerHTML='<h2>נגישות</h2>'
      +'<button type="button" class="a11yopt" data-opt="bigger">הגדל טקסט (+)</button>'
      +'<button type="button" class="a11yopt" data-opt="smaller">הקטן טקסט (-)</button>'
      +'<button type="button" class="a11yopt" data-opt="contrast" aria-pressed="false">ניגודיות גבוהה</button>'
      +'<button type="button" class="a11yopt" data-opt="links" aria-pressed="false">הדגשת קישורים</button>'
      +'<button type="button" class="a11yopt" data-opt="motion" aria-pressed="false">עצירת אנימציות</button>'
      +'<button type="button" class="a11yopt" data-opt="reset">איפוס הגדרות</button>'
      +'<a href="accessibility.html">הצהרת נגישות</a>';
    document.body.appendChild(p);document.body.appendChild(b);
    function close(){p.classList.remove('open');b.setAttribute('aria-expanded','false');}
    b.addEventListener('click',function(){var o=p.classList.toggle('open');b.setAttribute('aria-expanded',String(o));if(o){var f=p.querySelector('button');if(f)f.focus();}});
    p.addEventListener('click',function(e){
      var t=e.target.closest('[data-opt]');if(!t)return;
      var o=t.getAttribute('data-opt');
      if(o==='bigger')st.zoom=Math.min(2,st.zoom+1);
      else if(o==='smaller')st.zoom=Math.max(0,st.zoom-1);
      else if(o==='contrast')st.contrast=!st.contrast;
      else if(o==='links')st.links=!st.links;
      else if(o==='motion')st.motion=!st.motion;
      else if(o==='reset')st={zoom:0,contrast:false,links:false,motion:false};
      save();apply();
    });
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape')return;
      if(p.classList.contains('open')){close();b.focus();return;}
      var m=document.querySelector('.modal-overlay.open');if(m)m.classList.remove('open');
    });
  }

  /* ---------- תיוג שדות וכפתורי אייקון ---------- */
  var ICONS={'🔄':'רענון','⚙️':'הגדרות','✏️':'עריכה','🗑️':'מחיקה','❌':'סגירה','✖':'סגירה','✕':'סגירה','➕':'הוספה','+':'הוספה','📱':'קוד QR','⬇️':'הורדה'};
  var uid=0;
  function label(){
    document.querySelectorAll('input,select,textarea').forEach(function(el){
      if(el.type==='hidden'||el.type==='checkbox'&&el.closest('label')||el.getAttribute('aria-label')||el.getAttribute('aria-labelledby'))return;
      if(el.id&&document.querySelector('label[for="'+el.id+'"]'))return;
      var lb=null,par=el.parentElement;
      if(par){lb=par.querySelector(':scope > label');}
      if(lb&&!lb.htmlFor&&!lb.contains(el)){
        if(!el.id)el.id='a11y_f'+(++uid);
        lb.htmlFor=el.id;
      }else if(!lb&&!el.closest('label')){
        var t=el.getAttribute('placeholder')||el.getAttribute('title');
        if(t)el.setAttribute('aria-label',t);
      }
    });
    document.querySelectorAll('button').forEach(function(b){
      if(b.getAttribute('aria-label'))return;
      var tx=(b.textContent||'').trim();
      if(/[A-Za-z֐-׿]/.test(tx))return;
      var n=b.getAttribute('title')||ICONS[tx]||ICONS[tx.replace(/️/g,'')];
      if(n)b.setAttribute('aria-label',n);
    });
    document.querySelectorAll('.modal').forEach(function(m){
      if(!m.getAttribute('role')){m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');var h=m.querySelector('h3,h2');if(h&&h.textContent)m.setAttribute('aria-label',h.textContent.trim());}
    });
    var t=document.getElementById('toast');
    if(t&&!t.getAttribute('role')){t.setAttribute('role','status');t.setAttribute('aria-live','polite');}
  }
  var pend=false;
  function later(){if(pend)return;pend=true;setTimeout(function(){pend=false;try{label();}catch(e){}},300);}

  function init(){
    buildMenu();label();
    try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true});}catch(e){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
