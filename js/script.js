/* ====================================================================
   UDAY GUHA PORTFOLIO — JAVASCRIPT
   Contains:
   1.  Page Loader
   2.  Spaceship + Stars Canvas Animation
   3.  Custom Cursor
   4.  Sticky Navbar
   5.  Mobile Burger Menu
   6.  Typewriter Effect
   7.  Scroll Reveal (Intersection Observer)
   8.  Animated Skill Bars
   9.  Animated Number Counters
   10. Active Nav Link on Scroll
   11. Smooth Scroll
   12. 3D Card Tilt Effect
   ==================================================================== */

/* Wait for the full HTML to load before running anything */
document.addEventListener('DOMContentLoaded', () => {


/* ====================================================================
   1. PAGE LOADER
   Shows a rocket + progress bar, then fades out
   ==================================================================== */
  const loader     = document.getElementById('loader');
  const loaderFill = document.getElementById('loaderFill');
  let   progress   = 0;

  /* Increment the loader bar every 20ms */
  const loaderInterval = setInterval(() => {
    progress += Math.random() * 8 + 2;   // random speed looks natural
    if (progress >= 100) progress = 100;
    loaderFill.style.width = progress + '%';

    if (progress >= 100) {
      clearInterval(loaderInterval);
      /* After filling, wait 300ms then hide the loader */
      setTimeout(() => {
        loader.classList.add('hidden');
        /* Once loader is gone, start the canvas */
        initSpaceCanvas();
      }, 300);
    }
  }, 40);


/* ====================================================================
   2. SPACESHIP + STARS CANVAS
   Draws a starfield + moving comets + a flying spaceship on a <canvas>
   ==================================================================== */
  function initSpaceCanvas() {
    const canvas = document.getElementById('spaceCanvas');
    const ctx    = canvas.getContext('2d');

    /* Make canvas fill the whole window */
    function resizeCanvas() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    /* ── Stars ─────────────────────────────────────────── */
    const STAR_COUNT = 220;
    const stars = [];

    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x:       Math.random() * canvas.width,
        y:       Math.random() * canvas.height,
        r:       Math.random() * 1.4 + 0.2,
        alpha:   Math.random(),
        speed:   Math.random() * 0.4 + 0.1,   /* twinkle speed */
        drift:   (Math.random() - 0.5) * 0.08  /* very slow horizontal drift */
      });
    }

    /* ── Comets / shooting stars ──────────────────────── */
    const comets = [];

    function spawnComet() {
      comets.push({
        x:     Math.random() * canvas.width,
        y:     Math.random() * canvas.height * 0.5,
        len:   Math.random() * 120 + 60,
        speed: Math.random() * 6 + 4,
        alpha: 1,
        angle: Math.PI / 5   /* 36° downward angle */
      });
    }

    /* Spawn a comet every 2.5 seconds */
    setInterval(spawnComet, 2500);
    spawnComet(); /* one immediately */

    /* ── Spaceship ─────────────────────────────────────── */
    /*
       The spaceship is drawn with simple canvas path commands.
       It flies across the screen from right to left (or left to right)
       at different heights, occasionally. Multiple ships can be active.
    */
    const ships = [];

    function spawnShip() {
      const fromRight = Math.random() > 0.5;
      ships.push({
        x:        fromRight ? canvas.width + 80 : -80,
        y:        Math.random() * canvas.height * 0.7 + 60,
        speed:    (Math.random() * 1.5 + 1.2) * (fromRight ? -1 : 1),
        scale:    Math.random() * 0.6 + 0.5,
        alpha:    0,
        fadeIn:   true,
        fromRight: fromRight,
        trail:    []  /* stores recent positions for the engine glow trail */
      });
    }

    /* Spawn a ship every 6 seconds */
    setInterval(spawnShip, 6000);
    spawnShip(); /* one immediately */

    /* Draw the actual spaceship shape */
    function drawShip(s) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(s.scale * (s.fromRight ? 1 : -1), s.scale); /* flip if going right */
      ctx.globalAlpha = s.alpha;

      /* Body — sleek fuselage */
      ctx.beginPath();
      ctx.moveTo(40, 0);           /* nose tip */
      ctx.lineTo(-20, -12);        /* top back corner */
      ctx.lineTo(-30, -6);
      ctx.lineTo(-30, 6);
      ctx.lineTo(-20, 12);         /* bottom back corner */
      ctx.closePath();
      ctx.fillStyle = '#c8d8f0';
      ctx.fill();

      /* Cockpit window */
      ctx.beginPath();
      ctx.ellipse(12, -2, 9, 6, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,212,255,0.6)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,212,255,0.9)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      /* Top wing */
      ctx.beginPath();
      ctx.moveTo(-10, -12);
      ctx.lineTo(10, -12);
      ctx.lineTo(0, -28);
      ctx.closePath();
      ctx.fillStyle = '#8899bb';
      ctx.fill();

      /* Bottom wing */
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.lineTo(10, 12);
      ctx.lineTo(0, 28);
      ctx.closePath();
      ctx.fillStyle = '#8899bb';
      ctx.fill();

      /* Engine nozzle */
      ctx.beginPath();
      ctx.rect(-34, -5, 6, 10);
      ctx.fillStyle = '#445566';
      ctx.fill();

      /* Engine glow / thruster fire */
      const grd = ctx.createLinearGradient(-60, 0, -32, 0);
      grd.addColorStop(0, 'rgba(0,212,255,0)');
      grd.addColorStop(0.4, 'rgba(0,212,255,0.6)');
      grd.addColorStop(0.8, 'rgba(123,92,240,0.8)');
      grd.addColorStop(1,   'rgba(255,200,50,0.9)');
      ctx.beginPath();
      ctx.moveTo(-34, -4);
      ctx.lineTo(-60 - Math.random() * 10, 0);
      ctx.lineTo(-34, 4);
      ctx.fillStyle = grd;
      ctx.fill();

      ctx.restore();
    }

    /* ── Main animation loop ─────────────────────────── */
    function animate() {
      /* Clear with a very dark semi-transparent fill — creates the motion blur trail */
      ctx.fillStyle = 'rgba(4, 4, 13, 0.18)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      /* ─ Draw stars ─ */
      stars.forEach(star => {
        star.alpha += star.speed * 0.015;
        star.x     += star.drift;

        /* Wrap stars that drift off screen */
        if (star.x < 0)            star.x = canvas.width;
        if (star.x > canvas.width) star.x = 0;

        /* Twinkle: oscillate alpha between 0.1 and 1 */
        const twinkle = (Math.sin(star.alpha) * 0.5 + 0.5) * 0.85 + 0.15;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 220, 255, ${twinkle})`;
        ctx.fill();
      });

      /* ─ Draw comets ─ */
      for (let i = comets.length - 1; i >= 0; i--) {
        const c = comets[i];
        c.x += Math.cos(c.angle) * c.speed;
        c.y += Math.sin(c.angle) * c.speed;
        c.alpha -= 0.012;

        if (c.alpha <= 0) { comets.splice(i, 1); continue; }

        const grd = ctx.createLinearGradient(
          c.x, c.y,
          c.x - Math.cos(c.angle) * c.len,
          c.y - Math.sin(c.angle) * c.len
        );
        grd.addColorStop(0,   `rgba(200, 230, 255, ${c.alpha})`);
        grd.addColorStop(0.3, `rgba(0, 212, 255, ${c.alpha * 0.5})`);
        grd.addColorStop(1,   'rgba(0,0,0,0)');

        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x - Math.cos(c.angle) * c.len, c.y - Math.sin(c.angle) * c.len);
        ctx.strokeStyle = grd;
        ctx.lineWidth   = 1.5;
        ctx.stroke();

        /* Tip glow dot */
        ctx.beginPath();
        ctx.arc(c.x, c.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 230, 255, ${c.alpha})`;
        ctx.fill();
      }

      /* ─ Draw ships ─ */
      for (let i = ships.length - 1; i >= 0; i--) {
        const s = ships[i];

        /* Fade in at start */
        if (s.fadeIn) {
          s.alpha = Math.min(s.alpha + 0.03, 0.9);
          if (s.alpha >= 0.9) s.fadeIn = false;
        }

        s.x += s.speed;

        /* When fully off screen, remove */
        const offRight = s.fromRight && s.x < -100;
        const offLeft  = !s.fromRight && s.x > canvas.width + 100;
        if (offRight || offLeft) { ships.splice(i, 1); continue; }

        drawShip(s);
      }

      requestAnimationFrame(animate); /* loop */
    }

    animate(); /* start the loop */
  }


/* ====================================================================
   3. CUSTOM CURSOR
   ==================================================================== */
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    /* Move the small dot instantly */
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  /* Ring follows with a slight lag (smooth follow) */
  function animateCursor() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  /* Enlarge ring when hovering over clickable elements */
  document.querySelectorAll('a, button, .pcard, .ccard').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });


/* ====================================================================
   4. STICKY NAVBAR — background appears on scroll
   ==================================================================== */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });


/* ====================================================================
   5. MOBILE BURGER MENU
   ==================================================================== */
  const burger  = document.getElementById('burger');
  const navMenu = document.getElementById('navMenu');

  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navMenu.classList.toggle('open');
  });

  /* Close menu when any link is clicked */
  navMenu.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });


/* ====================================================================
   6. TYPEWRITER EFFECT
   Cycles through an array of titles, types them letter by letter,
   then deletes them before typing the next one.
   ==================================================================== */
  const typeTarget = document.getElementById('typeTarget');
  const phrases = [
    'Mechanical Engineer',
    'AI / ML Developer',
    'CFD Simulation Expert',
    'Python Automation Builder',
    'Innovation-Focused Problem Solver'
  ];
  let phraseIndex = 0;
  let charIndex   = 0;
  let isDeleting  = false;

  function type() {
    const current = phrases[phraseIndex];

    if (isDeleting) {
      /* Remove one character */
      typeTarget.textContent = current.slice(0, charIndex - 1);
      charIndex--;
    } else {
      /* Add one character */
      typeTarget.textContent = current.slice(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? 40 : 90;

    if (!isDeleting && charIndex === current.length) {
      /* Finished typing — pause then start deleting */
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      /* Finished deleting — move to next phrase */
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }

    setTimeout(type, delay);
  }

  /* Start typewriter after loader is done (1.5s buffer) */
  setTimeout(type, 1500);


/* ====================================================================
   7. SCROLL REVEAL (Intersection Observer)
   When an element with class "reveal" enters the viewport,
   we add class "visible" which triggers the CSS fade-up animation.
   ==================================================================== */
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); /* stop watching once revealed */
      }
    });
  }, {
    threshold:   0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealEls.forEach(el => revealObserver.observe(el));


/* ====================================================================
   8. SKILL BAR ANIMATION
   When a skill bar enters the screen, set its CSS width
   to the value stored in data-w attribute (e.g., data-w="85" = 85%)
   ==================================================================== */
  const skillFills = document.querySelectorAll('.skill-fill');

  const skillObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target;
        const width  = target.getAttribute('data-w') + '%';
        /* Small delay so the page has settled */
        setTimeout(() => { target.style.width = width; }, 200);
        skillObserver.unobserve(target);
      }
    });
  }, { threshold: 0.3 });

  skillFills.forEach(el => skillObserver.observe(el));


/* ====================================================================
   9. NUMBER COUNTER ANIMATION
   Animates stat numbers from 0 up to their target value
   ==================================================================== */
  const counters = document.querySelectorAll('.astat-n');

  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseFloat(el.getAttribute('data-target'));
        const isFloat = target % 1 !== 0;  /* check if decimal number */
        const duration = 1500; /* ms */
        const start    = performance.now();

        function updateNum(now) {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          /* Ease-out cubic */
          const eased    = 1 - Math.pow(1 - progress, 3);
          const current  = target * eased;
          el.textContent = isFloat ? current.toFixed(2) : Math.floor(current);
          if (progress < 1) requestAnimationFrame(updateNum);
        }

        requestAnimationFrame(updateNum);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => counterObserver.observe(el));


/* ====================================================================
   10. ACTIVE NAV LINK HIGHLIGHT ON SCROLL
   Watches which section is in view and highlights the matching nav link
   ==================================================================== */
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-item');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));


/* ====================================================================
   11. SMOOTH SCROLL
   Handles clicks on all anchor links (#section) with smooth scroll
   and accounts for the navbar height
   ==================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const id  = link.getAttribute('href');
      const el  = document.querySelector(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });


/* ====================================================================
   12. 3D CARD TILT EFFECT
   When you hover over a project card, it tilts in 3D based on
   where your mouse is inside the card.
   ==================================================================== */
  document.querySelectorAll('[data-tilt]').forEach(card => {

    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      /* Normalize mouse position: -0.5 to 0.5 */
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;

      const rotateX = y * -12;   /* tilt up/down  (max 12°) */
      const rotateY = x *  12;   /* tilt left/right */

      card.style.transform = `
        translateY(-8px)
        perspective(800px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        scale(1.02)
      `;
    });

    /* Reset tilt when mouse leaves */
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });


/* ====================================================================
   DONE — all features initialized
   ==================================================================== */
  console.log('%c🚀 Uday Guha | Portfolio Loaded', 'font-size:14px; font-weight:bold; color:#00d4ff; font-family:monospace;');
  console.log('%cMechanical Engineer · AI/ML Developer · IEM Kolkata', 'color:#8888aa; font-family:monospace;');

}); /* end DOMContentLoaded */