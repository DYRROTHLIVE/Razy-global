/* RAZY Global Offer — scripts: menu, filters, FAQ, brief builder, 3D scroll */
(function(){
  "use strict";

  /* Mobile menu */
  var menuBtn = document.getElementById('menuBtn');
  var mobileMenu = document.getElementById('mobileMenu');
  menuBtn && menuBtn.addEventListener('click', function(){
    var open = mobileMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.textContent = open ? '✕' : '☰';
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  mobileMenu && mobileMenu.addEventListener('click', function(e){
    if(e.target.tagName === 'A'){
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded','false');
      menuBtn.textContent = '☰';
      menuBtn.setAttribute('aria-label','Open menu');
    }
  });


  /* Theme toggle */
  var themeBtn=document.getElementById('themeBtn');
  function curTheme(){return document.documentElement.getAttribute('data-theme')||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');}
  function paintTheme(){if(themeBtn){var d=curTheme()==='dark';themeBtn.textContent=d?'LIGHT':'DARK';themeBtn.setAttribute('aria-label',d?'Switch to light theme':'Switch to dark theme');}}
  themeBtn&&themeBtn.addEventListener('click',function(){var next=curTheme()==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',next);try{localStorage.setItem('razy-theme',next);}catch(e){}paintTheme();});
  paintTheme();

  /* Work filter */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var items = Array.prototype.slice.call(document.querySelectorAll('.work-item'));
  filterBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      filterBtns.forEach(function(b){ b.setAttribute('aria-pressed','false'); });
      btn.setAttribute('aria-pressed','true');
      var f = btn.getAttribute('data-filter');
      items.forEach(function(item){
        var show = (f === 'all') || (item.getAttribute('data-cat') === f);
        item.style.display = show ? '' : 'none';
      });
    });
  });

  /* Brief builder */
  var picks = Array.prototype.slice.call(document.querySelectorAll('#svcPicks .pick'));
  var nameInput = document.getElementById('briefName');
  var ideaInput = document.getElementById('briefIdea');
  var out = document.getElementById('briefOut');
  var mailBtn = document.getElementById('mailBtn');
  var copyBtn = document.getElementById('copyBtn');
  var copyNote = document.getElementById('copyNote');
  var selectedSvc = 'a website';

  function buildMessage(){
    var name = nameInput ? nameInput.value.trim() : '';
    var idea = ideaInput ? ideaInput.value.trim() : '';
    var lines = [];
    lines.push('BUILD');
    lines.push('');
    lines.push('Hi RAZY, I want to build ' + selectedSvc + '.');
    if(idea){ lines.push(''); lines.push(idea); }
    if(name){ lines.push(''); lines.push('— ' + name); }
    return lines.join('\n');
  }
  function render(){
    if(!out){return;}
    var msg = buildMessage();
    out.textContent = msg;
    if(mailBtn){mailBtn.href = 'mailto:therazyofficial.workl@gmail.com?subject=' +
      encodeURIComponent('BUILD — New project') + '&body=' + encodeURIComponent(msg);}
  }
  picks.forEach(function(p){
    p.addEventListener('click', function(){
      picks.forEach(function(x){ x.setAttribute('aria-pressed','false'); });
      p.setAttribute('aria-pressed','true');
      selectedSvc = p.getAttribute('data-svc').replace(/&amp;/g,'&');
      render();
    });
  });
  nameInput && nameInput.addEventListener('input', render);
  ideaInput && ideaInput.addEventListener('input', render);
  render();

  copyBtn && copyBtn.addEventListener('click', function(){
    var msg = buildMessage();
    function done(){
      copyNote.textContent = 'Copied ✓ Now paste it into your Instagram DM or email.';
      copyBtn.textContent = 'Copied ✓';
      setTimeout(function(){ copyBtn.textContent = 'Copy message'; }, 2200);
    }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = msg;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); }
      catch(e){ copyNote.textContent = 'Copy did not work here — select the message text above and copy it manually.'; }
      document.body.removeChild(ta);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(msg).then(done, fallback);
    } else { fallback(); }
  });

  /* ---------- 3D scrolling ---------- */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduceMotion){
    document.documentElement.classList.add('js-3d');

    /* Assign 3D reveal variants + stagger delays */
    var revealPlan = [
      { sel: '.sec-head',            variant: '' },
      { sel: '.svc',                 variant: 'alt' },
      { sel: '.price-band',          variant: 'zoom' },
      { sel: '.work-item',           variant: 'zoom' },
      { sel: '.split figure',        variant: 'left' },
      { sel: '.split .split-copy',   variant: 'right' },
      { sel: '.step',                variant: '' },
      { sel: '.stack-group',         variant: 'alt' },
      { sel: '.brief',               variant: 'zoom' },
      { sel: '.faq',                 variant: '' },
      { sel: '.legal-card',          variant: 'alt' },
      { sel: '.legal-note',          variant: '' },
      { sel: '.final h2',            variant: '' },
      { sel: '.final p',             variant: '' },
      { sel: '.final .hero-ctas',    variant: '' }
    ];
    var revealEls = [];
    revealPlan.forEach(function(plan){
      var nodes = Array.prototype.slice.call(document.querySelectorAll(plan.sel));
      nodes.forEach(function(el, i){
        var v = plan.variant;
        if(v === 'alt'){ v = (i % 2 === 0) ? 'left' : 'right'; }
        el.setAttribute('data-reveal3d', v);
        el.style.transitionDelay = Math.min(i % 4, 3) * 80 + 'ms';
        revealEls.push(el);
      });
    });

    /* Unfold elements as they enter the viewport */
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            var el = entry.target;
            el.classList.add('inview');
            io.unobserve(el);
            setTimeout(function(){
              el.classList.add('live-3d');
              el.style.transitionDelay = '0ms';
            }, 1000);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function(el){ io.observe(el); });
    } else {
      revealEls.forEach(function(el){ el.classList.add('inview','live-3d'); });
    }

    /* Scroll-driven 3D: hero stage, parallax layers, cylinder tilt, progress */
    var progressBar = document.getElementById('scrollProgress');
    var heroStage = document.getElementById('heroStage');
    var heroImg = document.getElementById('heroImg');
    var shards = document.getElementById('shards');
    var heroEl = document.querySelector('.hero');
    var depthEls = Array.prototype.slice.call(document.querySelectorAll('[data-depth]'));
    var scrollTiltEls = Array.prototype.slice.call(
      document.querySelectorAll('.work-item, .step, .stack-group, .legal-card'));
    var studioImg = document.querySelector('.split figure img');
    var ticking = false;

    function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

    function update3D(){
      ticking = false;
      var vh = window.innerHeight;
      var sy = window.scrollY || window.pageYOffset;

      /* Progress bar */
      var docH = document.documentElement.scrollHeight - vh;
      if(progressBar && docH > 0){
        progressBar.style.transform = 'scaleX(' + clamp(sy / docH, 0, 1) + ')';
      }

      /* Hero: stage tilts back and the artwork drifts as you scroll away */
      if(heroEl && heroStage){
        var heroH = heroEl.offsetHeight || vh;
        var p = clamp(sy / heroH, 0, 1);
        heroStage.style.transform =
          'rotateX(' + (p * -11).toFixed(2) + 'deg)' +
          ' rotateY(' + (p * 5).toFixed(2) + 'deg)' +
          ' translateY(' + (p * 34).toFixed(1) + 'px)' +
          ' scale(' + (1 - p * 0.045).toFixed(3) + ')';
        if(heroImg){
          heroImg.style.transform = 'scale(1.1) translateY(' + (p * -26).toFixed(1) + 'px)';
        }
        if(shards){
          shards.style.transform =
            'translateY(' + (sy * 0.16).toFixed(1) + 'px) rotate(' + (sy * 0.015).toFixed(2) + 'deg)';
        }
        depthEls.forEach(function(el){
          var d = parseFloat(el.getAttribute('data-depth')) || 0;
          el.style.transform = 'translateY(' + (sy * d).toFixed(1) + 'px)';
        });
      }

      /* Cylinder tilt: cards lean as they travel through the viewport */
      scrollTiltEls.forEach(function(el){
        if(!el.classList.contains('live-3d')){ return; }
        var r = el.getBoundingClientRect();
        if(r.bottom < -80 || r.top > vh + 80){ return; }
        var off = (r.top + r.height / 2 - vh / 2) / vh; /* -0.5 .. 0.5 */
        el.style.setProperty('--scroll-rx', (clamp(off, -0.6, 0.6) * -7).toFixed(2) + 'deg');
      });

      /* Studio photo: gentle inner parallax */
      if(studioImg){
        var sr = studioImg.getBoundingClientRect();
        if(sr.bottom > -80 && sr.top < vh + 80){
          var soff = (sr.top + sr.height / 2 - vh / 2) / vh;
          studioImg.style.transform = 'scale(1.14) translateY(' + (clamp(soff, -0.6, 0.6) * -22).toFixed(1) + 'px)';
        }
      }
    }
    function requestUpdate(){
      if(!ticking){ ticking = true; window.requestAnimationFrame(update3D); }
    }
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update3D();

    /* Pointer tilt on cards (mouse / fine pointers only) */
    if(window.matchMedia('(pointer: fine)').matches){
      var tiltEls = Array.prototype.slice.call(
        document.querySelectorAll('.work-item, .step'));
      tiltEls.forEach(function(el){
        el.addEventListener('pointermove', function(e){
          if(!el.classList.contains('live-3d') && !el.classList.contains('inview')){ return; }
          var r = el.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          el.style.setProperty('--tilt-ry', (px * 8).toFixed(2) + 'deg');
          el.style.setProperty('--tilt-rx', (py * -6).toFixed(2) + 'deg');
        });
        el.addEventListener('pointerleave', function(){
          el.style.setProperty('--tilt-rx', '0deg');
          el.style.setProperty('--tilt-ry', '0deg');
        });
      });
    }
  }
})();
