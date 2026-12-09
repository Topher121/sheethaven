
(function(){
  var C = window.SH || {};
  var AB = "https://abacus.jasoncameron.dev";
  var qs = new URLSearchParams(location.search);
  if (qs.get('nocount') === '1') { try { localStorage.setItem('sh_nocount','1'); } catch(e){} }
  var skip = false;
  try { skip = localStorage.getItem('sh_nocount') === '1'; } catch(e){}
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1' || navigator.webdriver) skip = true;
  var src = (qs.get('s') || '').toLowerCase();
  if (['reddit','x','ih','ph','hub'].indexOf(src) < 0) src = src ? 'other' : '';
  function hit(key){
    if (skip) return;
    try { fetch(AB + '/hit/' + C.ns + '/' + key, {keepalive:true}).catch(function(){}); } catch(e){}
  }
  function count(metric){
    hit(C.page + '-' + metric);
    if (src && metric === 'view') hit(C.page + '-view-' + src);
  }
  count('view');
  document.querySelectorAll('[data-cta]').forEach(function(a){
    a.addEventListener('click', function(){ count('cta'); setTimeout(function(){ var e=document.getElementById('email'); if(e) e.focus({preventScroll:true}); }, 400); });
  });
  var join = document.getElementById('join');
  if (!join) return;
  var statusEl = document.getElementById('status');
  var email = document.getElementById('email');
  function say(t, bad){ statusEl.textContent = t; statusEl.className = 'msg' + (bad ? ' err' : ''); }
  var sending = false;
  join.addEventListener('click', function(){
    if (sending) return;
    var e = (email.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 120) { say('Please enter a valid email address.', true); email.focus(); return; }
    if (!document.getElementById('consent').checked) { say('Please tick the box so we can email you once.', true); return; }
    if (document.getElementById('website').value) { return; }
    sending = true; join.disabled = true; say('Saving…');
    var payload = JSON.stringify({v:1, p:C.page, e:e, n:(document.getElementById('note').value || '').slice(0,300), s:src || 'direct', t:new Date().toISOString()});
    fetch('https://ntfy.sh/' + C.topic, {method:'POST', body:payload})
      .then(function(r){ if(!r.ok) throw new Error('bad'); count('submit');
        document.getElementById('formbox').style.display='none';
        document.getElementById('thanks').classList.add('on'); })
      .catch(function(){ say('Sorry, that did not save. Please try again in a moment.', true); sending=false; join.disabled=false; });
  });
  document.querySelectorAll('[data-price]').forEach(function(b){
    b.addEventListener('click', function(){
      count('price-' + b.getAttribute('data-price'));
      document.querySelectorAll('[data-price]').forEach(function(x){ x.disabled = true; });
      document.getElementById('pqthanks').textContent = 'Thanks, that helps.';
    });
  });
})();
