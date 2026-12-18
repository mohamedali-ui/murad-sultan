/* the signature: a car in the dark, a headlight, the M drawn in the beam. Runs inside the intro only. */
(function(){
  var cv = document.getElementById('introMark');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var alive = true, raf = 0, start = performance.now();

  function size(){
    W = cv.clientWidth || 320; H = cv.clientHeight || 320;
    cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
  }
  size();
  window.addEventListener('resize', size);

  function pts(){
    var S = Math.min(W,H), mw = S*0.50, mh = S*0.50;
    var L = W/2 - mw/2 + S*0.07, R = W/2 + mw/2 + S*0.07;
    var T = H/2 - mh/2, B = H/2 + mh/2, mid = (L+R)/2;
    return {lw: S*0.072, p:[
      [[L,B],[L,T]], [[L,T],[mid-S*0.012, T+(B-T)*0.62]],
      [[mid-S*0.012, T+(B-T)*0.62],[mid+S*0.012, T+(B-T)*0.62]],
      [[mid+S*0.012, T+(B-T)*0.62],[R,T]], [[R,T],[R,B]]
    ]};
  }
  function letter(c, p){
    var g = pts(), s = g.p, up = p*s.length;
    c.lineCap='round'; c.lineJoin='round'; c.lineWidth=g.lw; c.strokeStyle='#eafcff';
    for (var i=0;i<s.length;i++){
      var f = Math.max(0, Math.min(1, up-i)); if (f<=0) break;
      c.beginPath(); c.moveTo(s[i][0][0], s[i][0][1]);
      c.lineTo(s[i][0][0]+(s[i][1][0]-s[i][0][0])*f, s[i][0][1]+(s[i][1][1]-s[i][0][1])*f);
      c.stroke();
    }
  }
  function car(c, a){
    var S = Math.min(W,H), k = S/640;
    c.save(); c.scale(k,k); c.lineCap='round'; c.lineJoin='round';
    c.strokeStyle='rgba(150,195,255,'+(0.22*a)+')'; c.lineWidth=1.7/k;
    c.beginPath();
    c.moveTo(96,392); c.lineTo(150,300); c.lineTo(250,262); c.lineTo(392,258);
    c.lineTo(470,300); c.lineTo(560,318); c.lineTo(600,352); c.lineTo(600,392); c.stroke();
    c.beginPath(); c.moveTo(214,300); c.lineTo(268,196); c.lineTo(392,192); c.lineTo(452,300); c.stroke();
    c.beginPath(); c.moveTo(330,196); c.lineTo(330,300); c.stroke();
    c.beginPath(); c.arc(196,392,42,Math.PI,0); c.stroke();
    c.beginPath(); c.arc(494,392,42,Math.PI,0); c.stroke();
    c.restore();
  }

  var off = document.createElement('canvas'), o = off.getContext('2d');

  function frame(now){
    if (!alive) return;
    var S = Math.min(W,H), k = S/640;
    var el = (now - start)/1000;
    if (!reduce && el < 2.0){ ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H); raf = requestAnimationFrame(frame); return; }
    var t = reduce ? 1.9 : (el - 2.0) % 2.9;
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H);

    var lamp = t>0.12 ? Math.min(1,(t-0.12)/0.22) : 0;
    var gone = t>2.35 ? Math.min(1,(t-2.35)/0.35) : 0;
    var lit = lamp*(1-gone);
    var drawP = Math.max(0, Math.min(1,(t-0.3)/1.7));
    var swell = t>2.0 && t<2.45 ? Math.sin((t-2.0)/0.45*Math.PI) : 0;
    if (reduce){ lit = 1; drawP = 1; swell = 0.4; }

    car(ctx, 0.5+0.5*lit);
    var hx = 604*k, hy = 352*k;
    if (lit > 0.01){
      ctx.save(); ctx.globalCompositeOperation='lighter';
      var beam = ctx.createLinearGradient(hx,hy,hx-460*k,hy-40*k);
      beam.addColorStop(0,'rgba(150,220,255,'+(0.45*lit)+')');
      beam.addColorStop(.45,'rgba(110,180,255,'+(0.17*lit)+')');
      beam.addColorStop(1,'rgba(80,140,255,0)');
      ctx.fillStyle=beam;
      ctx.beginPath(); ctx.moveTo(hx,hy-16*k); ctx.lineTo(90*k,hy-190*k); ctx.lineTo(90*k,hy+150*k); ctx.lineTo(hx,hy+16*k); ctx.closePath(); ctx.fill();
      var core = ctx.createRadialGradient(hx,hy,1,hx,hy,70*k);
      core.addColorStop(0,'rgba(230,250,255,'+(0.9*lit)+')');
      core.addColorStop(1,'rgba(120,190,255,0)');
      ctx.fillStyle=core; ctx.beginPath(); ctx.arc(hx,hy,70*k,0,Math.PI*2); ctx.fill();
      ctx.restore();

      off.width = cv.width; off.height = cv.height;
      o.setTransform(dpr,0,0,dpr,0,0); o.clearRect(0,0,W,H);
      letter(o, drawP);
      o.globalCompositeOperation='destination-in';
      var mask = o.createLinearGradient(hx-460*k,0,hx,0);
      mask.addColorStop(0,'rgba(0,0,0,0.12)');
      mask.addColorStop(.55,'rgba(0,0,0,0.6)');
      mask.addColorStop(1,'rgba(0,0,0,1)');
      o.fillStyle=mask; o.fillRect(0,0,W,H);
      o.globalCompositeOperation='source-over';
      ctx.drawImage(off,0,0,W,H);

      if (swell>0){
        ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=swell*0.9;
        letter(ctx,1);
        var fl = ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,S*0.62);
        fl.addColorStop(0,'rgba(200,245,255,'+(0.32*swell)+')');
        fl.addColorStop(1,'rgba(120,200,255,0)');
        ctx.fillStyle=fl; ctx.fillRect(0,0,W,H);
        ctx.restore();
      }
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  window.addEventListener('intro:done', function(){ alive = false; cancelAnimationFrame(raf); });
})();
