/* Portfolio interactions: heavily animated, cursor-enhanced, accessible */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- theme ---------- */
  var root = document.documentElement;
  var themeBtn = $('#theme-btn');
  var themeIcon = themeBtn.querySelector('i');
  function applyTheme(t) {
    if (t === 'dark') root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    themeIcon.className = t === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  applyTheme(saved === 'dark' ? 'dark' : 'light');
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* ---------- custom cursor + particles ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    var dot = $('#cursor-dot'), ring = $('#cursor-ring');
    var canvas = $('#cursor-particles');
    var ctx = canvas.getContext('2d');
    var particles = [];
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
      // spawn particles
      if (!reduce) {
        for (var i = 0; i < 2; i++) {
          particles.push({
            x: mx + (Math.random() - 0.5) * 10,
            y: my + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5 - 0.5,
            life: 1,
            size: Math.random() * 4 + 1
          });
        }
      }
    });

    function animateRing() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      requestAnimationFrame(animateRing);
    }
    animateRing();

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.02;
        p.life -= 0.015;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        var opacity = p.life;
        var color = getComputedStyle(root).getPropertyValue('--brand').trim() || '#0a66c2';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = opacity;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // hover effect on interactive elements
    var hoverTargets = 'a, button, .btn, .cert, .stat, .cap, .project, .skill, .socials a, .icon-btn';
    $$(hoverTargets).forEach(function (el) {
      el.addEventListener('mouseenter', function () { ring.classList.add('hover'); });
      el.addEventListener('mouseleave', function () { ring.classList.remove('hover'); });
    });
  }

  /* ---------- tilt effect ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var centerX = rect.width / 2;
        var centerY = rect.height / 2;
        var rotateX = (y - centerY) / 20;
        var rotateY = (centerX - x) / 20;
        el.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) scale3d(1.02, 1.02, 1.02)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = '';
      });
    });
  }

  /* ---------- typed headline ---------- */
  (function () {
    var el = $('#typed');
    var phrases = ['Java Developer', 'Full-Stack Enthusiast', 'AI & Data Science Student', 'Problem Solver'];
    if (reduce) { el.textContent = phrases[0]; return; }
    var pi = 0, ci = 0, del = false;
    (function tick() {
      var word = phrases[pi];
      if (!del) {
        el.textContent = word.slice(0, ++ci);
        if (ci === word.length) { del = true; return setTimeout(tick, 1700); }
      } else {
        el.textContent = word.slice(0, --ci);
        if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; }
      }
      setTimeout(tick, del ? 40 : 90);
    })();
  })();

  /* ---------- stagger indexes ---------- */
  $$('.stagger').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--i', i); });
  });

  /* ---------- counters + skill bars ---------- */
  function runCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var target = parseFloat(el.dataset.count);
    var dec = parseInt(el.dataset.decimals || '0', 10);
    if (reduce) { el.textContent = target.toFixed(dec); return; }
    var dur = 1800, start = performance.now();
    (function step(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step); else el.textContent = target.toFixed(dec);
    })(start);
  }
  function fillBars(scope) {
    $$('.bar span', scope).forEach(function (b) { b.style.width = b.dataset.fill + '%'; });
  }
  function reveal(el) {
    el.classList.add('in');
    fillBars(el);
    $$('[data-count]', el).forEach(runCounter);
  }

  /* ---------- scroll reveal ---------- */
  var items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(reveal);
  }

  /* ---------- scroll progress + active nav ---------- */
  var bar = $('#scroll-progress');
  window.addEventListener('scroll', function () {
    var h = root.scrollHeight - root.clientHeight;
    bar.style.width = (h > 0 ? (root.scrollTop / h) * 100 : 0) + '%';
  }, { passive: true });

  var links = $$('.nav-links a');
  var sections = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- button ripple ---------- */
  if (!reduce) {
    $$('.btn').forEach(function (b) {
      b.addEventListener('click', function (e) {
        var r = b.getBoundingClientRect();
        var s = document.createElement('span');
        s.className = 'ripple';
        s.style.left = (e.clientX - r.left) + 'px';
        s.style.top = (e.clientY - r.top) + 'px';
        b.appendChild(s);
        setTimeout(function () { s.remove(); }, 700);
      });
    });
  }

  /* ---------- copy email ---------- */
  var toast = $('#toast'), toastText = toast.querySelector('span'), toastTimer;
  function showToast(msg) {
    toastText.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }
  $('#copy-email').addEventListener('click', function () {
    var email = 'nihanthsai4@gmail.com';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(
        function () { showToast('Email copied to clipboard'); },
        function () { showToast(email); }
      );
    } else { showToast(email); }
  });

  /* ---------- certificate lightbox ---------- */
  var lb = $('#lightbox'), lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap');
  function closeLb() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); }
  $$('.cert').forEach(function (c) {
    c.addEventListener('click', function () {
      var img = c.querySelector('img');
      lbImg.src = img.src; lbImg.alt = img.alt;
      lbCap.textContent = c.dataset.title || '';
      lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    });
  });
  lb.addEventListener('click', closeLb);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  /* ---------- footer year ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- extra hover pop animations for stagger items ---------- */
  $$('.stagger').forEach(function (container) {
    Array.prototype.forEach.call(container.children, function (child, index) {
      child.style.setProperty('--i', index);
    });
  });
})();