/* phones: play the pre-rendered loop instead of a live WebGL canvas. Loaded only when it is near. */
(function(){
  var wrap = document.getElementById('workMachine');
  if (!wrap) return;
  var v = wrap.querySelector('.work-machine-loop');
  if (!v) return;
  var phone = window.matchMedia('(max-width: 899px)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (true) return;   /* temporarily off while measuring */                      /* one pre-rendered loop everywhere; reduced motion keeps the still */

  function on(){ wrap.classList.add('is-video'); v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function(){}); }
  function off(){ try { v.pause(); } catch(e) {} }

  if ('IntersectionObserver' in window){
    new IntersectionObserver(function(es){
      es.forEach(function(e){ e.isIntersecting ? on() : off(); });
    }, {rootMargin: '300px', threshold: 0.01}).observe(wrap);
  } else { on(); }
})();
