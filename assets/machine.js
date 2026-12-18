/* the machine: a lazy Three.js laptop. Nothing here runs until the section is near. */
/* DISABLED: the live canvas cost 55 fps; one pre-rendered loop is used everywhere instead */
(function(){
  if (true) return;
  var stage = document.getElementById('workMachine');
  var cv = document.getElementById('lapCanvas');
  if (!stage || !cv) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* phones get the still: measured, a live WebGL canvas costs this page ~55 fps on a throttled phone */
  var isPhone = window.matchMedia('(max-width: 899px)').matches;
  if (isPhone || reduced) return;
  var started = false, visible = false, raf = 0;

  function start(){
    if (started) return; started = true;
    var s = document.createElement('script');
    s.src = 'assets/three.min.js';
    s.onload = function(){ try { build(); } catch(e) { fallback(e); } };
    s.onerror = function(){ fallback('three failed to load'); };
    document.head.appendChild(s);
  }

  function fallback(why){
    if (window.console && console.warn) console.warn('machine: falling back to poster', why);
    stage.classList.add('is-fallback');
  }

  function build(){
    var r = new THREE.WebGLRenderer({canvas:cv, antialias:true, alpha:true, powerPreference:'low-power'});
    r.setPixelRatio(Math.min(window.devicePixelRatio||1, phone ? 1 : 1.5));
    if (THREE.sRGBEncoding !== undefined) r.outputEncoding = THREE.sRGBEncoding;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    var scene = new THREE.Scene();
    var phone = window.matchMedia('(max-width: 899px)').matches;
    var cam = new THREE.PerspectiveCamera(34, 1.6, 0.1, 100);
    if (phone) { cam.position.set(0.2, 3.05, 6.0); cam.lookAt(0, 0.62, 0); }
    else { cam.position.set(0.2, 2.55, 6.6); cam.lookAt(0, 0.55, 0); }

    if (!phone) (function env(){
      var c = document.createElement('canvas'); c.width=512; c.height=256;
      var x = c.getContext('2d');
      var g = x.createLinearGradient(0,0,0,256);
      g.addColorStop(0,'#20284f'); g.addColorStop(.45,'#0a0e22'); g.addColorStop(1,'#05060f');
      x.fillStyle=g; x.fillRect(0,0,512,256);
      var s1=x.createRadialGradient(125,70,5,125,70,130);
      s1.addColorStop(0,'rgba(255,255,255,1)'); s1.addColorStop(1,'rgba(255,255,255,0)');
      x.fillStyle=s1; x.fillRect(0,0,512,256);
      var s2=x.createRadialGradient(380,100,5,380,100,110);
      s2.addColorStop(0,'rgba(120,200,255,.85)'); s2.addColorStop(1,'rgba(120,200,255,0)');
      x.fillStyle=s2; x.fillRect(0,0,512,256);
      var t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping;
      var pm = new THREE.PMREMGenerator(r); pm.compileEquirectangularShader();
      scene.environment = pm.fromEquirectangular(t).texture;
    })();

    var key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-2.6,4.4,3.2); scene.add(key);
    var rim = new THREE.DirectionalLight(0x7fd8ff, 2.6); rim.position.set(3.2,2.2,-3.0); scene.add(rim);
    scene.add(new THREE.AmbientLight(0x4a6cae, 0.35));

    var alu = new THREE.MeshStandardMaterial({color:0xb9c2d6, metalness:1, roughness:.32, envMapIntensity:1.25});
    var aluDark = new THREE.MeshStandardMaterial({color:0x8d97ad, metalness:1, roughness:.42, envMapIntensity:1});
    var black = new THREE.MeshStandardMaterial({color:0x0a0c16, metalness:.6, roughness:.5});
    var glass = phone
      ? new THREE.MeshStandardMaterial({color:0x0a0e1a, metalness:.1, roughness:.14, envMapIntensity:.7, transparent:true, opacity:.2, depthWrite:false})
      : new THREE.MeshPhysicalMaterial({color:0x0a0e1a, metalness:0, roughness:.08, clearcoat:1, clearcoatRoughness:.05, envMapIntensity:.85, transparent:true, opacity:.22, depthWrite:false});

    var lap = new THREE.Group(); scene.add(lap);
    var BW=3, BD=2.05, TH=.075;
    lap.add(new THREE.Mesh(new THREE.BoxGeometry(BW,TH,BD), alu));
    var lip = new THREE.Mesh(new THREE.BoxGeometry(BW*.995,TH*.45,.16), aluDark); lip.position.set(0,-TH*.28,BD/2-.02); lap.add(lip);
    var cham = new THREE.Mesh(new THREE.BoxGeometry(BW*.99,.012,.03), new THREE.MeshStandardMaterial({color:0xffffff, metalness:1, roughness:.12, envMapIntensity:2.2}));
    cham.position.set(0,TH*.5-.004,BD/2-.005); lap.add(cham);
    var well = new THREE.Mesh(new THREE.BoxGeometry(BW*.94,.012,BD*.82), black); well.position.set(0,TH*.5,.02); lap.add(well);

    if (phone){
      var kc = document.createElement('canvas'); kc.width = 512; kc.height = 256;
      var kx = kc.getContext('2d');
      kx.fillStyle = '#0b0e18'; kx.fillRect(0,0,512,256);
      kx.fillStyle = '#1a2032';
      for (var ky=0; ky<6; ky++) for (var kxi=0; kxi<21; kxi++){ kx.fillRect(6 + kxi*24, 6 + ky*41, 20, 34); }
      var kplane = new THREE.Mesh(new THREE.PlaneGeometry(2.1,.95),
        new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(kc), metalness:.25, roughness:.7}));
      kplane.rotation.x = -Math.PI/2; kplane.position.set(0,TH*.5+.006,-0.18); lap.add(kplane);
    } else {
      var kw=.115, kh=.038, kd=.115, cols=21, rows=6;
      var keys = new THREE.InstancedMesh(new THREE.BoxGeometry(kw*.86,kh,kd*.82),
        new THREE.MeshStandardMaterial({color:0x12151f, metalness:.35, roughness:.62}), cols*rows);
      var m4 = new THREE.Matrix4(), i=0, gx=(cols-1)*kw*.98/2, gz=(rows-1)*kd*.98/2;
      for (var ry=0; ry<rows; ry++) for (var rx=0; rx<cols; rx++){
        m4.makeTranslation(-gx+rx*kw*.98, TH*.5+kh*.55, -BD*.30+gz*.35+ry*kd*.98);
        keys.setMatrixAt(i++, m4);
      }
      keys.instanceMatrix.needsUpdate = true; lap.add(keys);
    }

    var padWell = new THREE.Mesh(new THREE.BoxGeometry(1.02,.006,.62), black); padWell.position.set(0,TH*.5+.002,.62); lap.add(padWell);
    var pad = new THREE.Mesh(new THREE.BoxGeometry(.98,.004,.58), new THREE.MeshStandardMaterial({color:0x2a3040, metalness:.9, roughness:.22, envMapIntensity:1.4}));
    pad.position.set(0,TH*.5+.006,.62); lap.add(pad);

    var hinge = new THREE.Group(); hinge.position.set(0,TH*.42,-BD/2+.02); lap.add(hinge);
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,BW*.72,16), aluDark); bar.rotation.z=Math.PI/2; lap.add(bar);

    var lidH=1.95;
    var lidG = new THREE.Group(); hinge.add(lidG);
    var lidBody = new THREE.Mesh(new THREE.BoxGeometry(BW,lidH,.055), alu); lidBody.position.set(0,lidH/2,0); lidG.add(lidBody);
    var bezel = new THREE.Mesh(new THREE.BoxGeometry(BW-.08,lidH-.08,.006), black); bezel.position.set(0,lidH/2,.031); lidG.add(bezel);

    var sc = document.createElement('canvas'); sc.width=640; sc.height=400;
    var sx = sc.getContext('2d');
    var sg = sx.createLinearGradient(0,0,640,400);
    sg.addColorStop(0,'#123b6b'); sg.addColorStop(.55,'#221a4d'); sg.addColorStop(1,'#070a1a');
    sx.fillStyle=sg; sx.fillRect(0,0,640,400);
    sx.fillStyle='rgba(255,255,255,.95)'; sx.fillRect(46,50,330,24);
    sx.fillStyle='rgba(255,255,255,.8)'; sx.fillRect(46,96,250,12); sx.fillRect(46,120,290,12); sx.fillRect(46,144,210,12);
    sx.fillStyle='rgba(95,227,245,.30)'; sx.fillRect(420,50,170,250);
    sx.fillStyle='rgba(255,255,255,.55)'; sx.fillRect(420,50,170,6);
    var pc=['#5fe3f5','#8f74ff','#1c78bf','#ffffff'];
    for (var q=0;q<4;q++){ sx.fillStyle=pc[q]; sx.fillRect(46+q*48,300,34,34); }
    var tex = new THREE.CanvasTexture(sc);
    var scr = new THREE.Mesh(new THREE.PlaneGeometry(BW-.16,lidH-.16),
      new THREE.MeshStandardMaterial({map:tex, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:1.75, metalness:0, roughness:.9}));
    scr.position.set(0,lidH/2,.035); lidG.add(scr);
    if (!phone){ var gl = new THREE.Mesh(new THREE.PlaneGeometry(BW-.14,lidH-.14), glass); gl.position.set(0,lidH/2,.042); lidG.add(gl); }
    function mCanvas(w,h,bg,fg){
      var c=document.createElement('canvas'); c.width=w; c.height=h;
      var x=c.getContext('2d');
      if(bg){ x.fillStyle=bg; x.fillRect(0,0,w,h); }
      x.strokeStyle=fg; x.lineWidth=Math.round(w*0.085); x.lineCap='round'; x.lineJoin='round';
      var l=w*0.22, r=w*0.78, t=h*0.24, b=h*0.76, mid=(l+r)/2;
      x.beginPath();
      x.moveTo(l,b); x.lineTo(l,t); x.lineTo(mid-w*0.02, t+(b-t)*0.62);
      x.lineTo(mid+w*0.02, t+(b-t)*0.62); x.lineTo(r,t); x.lineTo(r,b);
      x.stroke();
      return c;
    }
    var etchTex = new THREE.CanvasTexture(mCanvas(256,256,null,'rgba(255,255,255,1)'));
    var etch = new THREE.Mesh(new THREE.PlaneGeometry(.52,.52),
      new THREE.MeshStandardMaterial({map:etchTex, transparent:true, alphaMap:etchTex, color:0x9aa6bd,
        metalness:1, roughness:0.24, envMapIntensity:2.4, depthWrite:false}));
    etch.position.set(0,lidH/2,-.031); etch.rotation.y=Math.PI; lidG.add(etch);

    var wakeTex = new THREE.CanvasTexture(mCanvas(640,400,'#05070f','#eafcff'));
    var wake = new THREE.Mesh(new THREE.PlaneGeometry(BW-.16,lidH-.16),
      new THREE.MeshStandardMaterial({map:wakeTex, emissive:0xffffff, emissiveMap:wakeTex,
        emissiveIntensity:1.4, metalness:0, roughness:.9, transparent:true, opacity:0}));
    wake.position.set(0,lidH/2,.0345); lidG.add(wake);

    var dot = new THREE.Mesh(new THREE.SphereGeometry(.014,12,12), new THREE.MeshStandardMaterial({color:0x05070f, metalness:.9, roughness:.15, envMapIntensity:2}));
    dot.position.set(0,lidH-.035,.036); lidG.add(dot);

    var parts=[], cols2=[0x5fe3f5,0x8f74ff,0x1c78bf,0x9f8bff];
    for (var p2=0;p2<4;p2++){
      var mm = new THREE.Mesh(new THREE.BoxGeometry(1.5,.035,1),
        new THREE.MeshStandardMaterial({color:cols2[p2], emissive:cols2[p2], emissiveIntensity:.45, metalness:.65, roughness:.3, envMapIntensity:1.4}));
      mm.position.set(0,TH*.55+.06+p2*.055,0); mm.userData.base=mm.position.clone(); mm.visible=false;
      lap.add(mm); parts.push(mm);
    }

    (function shadow(){
      var c=document.createElement('canvas'); c.width=128; c.height=128;
      var x2=c.getContext('2d');
      var g2=x2.createRadialGradient(64,64,5,64,64,60);
      g2.addColorStop(0,'rgba(0,0,0,.7)'); g2.addColorStop(1,'rgba(0,0,0,0)');
      x2.fillStyle=g2; x2.fillRect(0,0,128,128);
      var pl = new THREE.Mesh(new THREE.PlaneGeometry(5.2,3.6), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c), transparent:true, depthWrite:false}));
      pl.rotation.x = -Math.PI/2; pl.position.set(0,-TH*.6,.1); scene.add(pl);
    })();

    stage.classList.add('is-ready');

    function resize(){
      var w = stage.clientWidth, h = stage.clientHeight;
      r.setSize(w,h,false); cam.aspect = w/h; cam.updateProjectionMatrix();
    }
    resize(); window.addEventListener('resize', resize);

    
    function ease(t){ return t<.5 ? 2*t*t : -1+(4-2*t)*t; }
    function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
    var scrolling = false, scrollTimer = 0;
    window.addEventListener('scroll', function(){
      scrolling = true;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function(){ scrolling = false; }, 180);
    }, {passive:true});

    var lastDraw = 0;
    function tick(){
      if (!visible){ raf = 0; return; }
      if (scrolling){ raf = requestAnimationFrame(tick); return; }
      /* on a phone the machine never closes: the first thing seen is an open, lit laptop */
      var t = (performance.now()/1000) % (phone ? 9 : 12);
      var open, rise, spin;
      if (phone){
        open = 1;
        rise = t<0.6?0 : t<1.6? ease((t-0.6)/1) : t<6.8?1 : t<7.6? 1-ease((t-6.8)/.8) : 0;
        spin = t<1.2?0 : t<6.2? ease(clamp((t-1.2)/5,0,1)) : 1;
      } else {
        open = t<1.4?0 : t<2.6? ease((t-1.4)/1.2) : t<8.4?1 : t<9.8? 1-ease((t-8.4)/1.4) : 0;
        rise = t<2.4?0 : t<3.4? ease((t-2.4)/1) : t<7.4?1 : t<8.2? 1-ease((t-7.4)/.8) : 0;
        spin = t<3.6?0 : t<8? ease(clamp((t-3.6)/4.4,0,1)) : 1;
      }
      hinge.rotation.x = (1-open)*(Math.PI/2) - open*.18;
      for (var k=0;k<parts.length;k++){
        var p3=parts[k], b=p3.userData.base;
        p3.position.y = b.y + rise*(.62+k*.19);
        p3.position.x = b.x + rise*(.10*k);
        p3.position.z = b.z + rise*(-.05*k);
        p3.rotation.z = rise*(.05*k-.07);
        p3.rotation.x = rise*(-.04*k);
        p3.visible = rise > .001;
      }
      var wakeOn = t<0.9 ? Math.min(1,t/0.25) : t<2.2 ? 1 : t<3.0 ? Math.max(0,1-(t-2.2)/0.8) : 0;
      wake.material.opacity = wakeOn;
      scr.material.emissiveIntensity = 1.75 * (t<1.6 ? 0.05 : Math.min(1,(t-1.6)/1.2));
      lap.rotation.y = -.55 + spin*Math.PI*2;
      lap.rotation.x = .05;
      lap.position.y = -.25 + Math.sin(t*.9)*.015;
      var nowMs = performance.now();
      if (!phone || nowMs - lastDraw > 80){ lastDraw = nowMs; r.render(scene, cam); }
      raf = requestAnimationFrame(tick);
    }
    if (reduced){ visible = true; tick(); visible = false; return; }
    new IntersectionObserver(function(es){
      es.forEach(function(e){
        visible = e.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(tick);
      });
    }, {threshold: 0.05}).observe(stage);
  }

  /* start on the first of: the section approaching, a scroll, or 2.5s of idle */
  var kicked = false;
  function kick(){ if (kicked) return; kicked = true; start(); }
  if ('IntersectionObserver' in window){
    try {
      new IntersectionObserver(function(es, obs){
        es.forEach(function(e){ if (e.isIntersecting){ kick(); obs.disconnect(); } });
      }, {rootMargin: '600px'}).observe(stage);
    } catch(e) { kick(); }
  }
  window.addEventListener('scroll', kick, {passive:true, once:true});
  setTimeout(kick, 2500);
})();
