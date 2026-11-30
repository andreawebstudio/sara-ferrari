/* Sara Ferrari · Optometria Visuo-Posturale — JS essenziale */
(function () {
  'use strict';

  var header = document.getElementById('site-header');

  /* --- Altezza effettiva dell'header sticky (per scroll-margin) --- */
  function syncHeaderHeight() {
    if (header) document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
  }
  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight);

  /* --- Menu mobile --- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');
  var toggleLabel = toggle ? toggle.querySelector('.visually-hidden') : null;

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (toggleLabel) toggleLabel.textContent = open ? 'Chiudi il menu di navigazione' : 'Apri il menu di navigazione';
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* --- Voce di menu attiva durante lo scroll --- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__list a'));
  var map = {
    'top': '', 'chi-sono': '#chi-sono', 'a-chi-mi-rivolgo': '#a-chi-mi-rivolgo',
    'approccio': '#approccio', 'servizi': '#servizi', 'come-funziona': '#come-funziona',
    'dove-ricevo': '#dove-ricevo', 'faq': '#faq', 'contatti': '#contatti'
  };
  if ('IntersectionObserver' in window && links.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var target = map[entry.target.id];
        links.forEach(function (a) {
          if (a.getAttribute('href') === target) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* --- Fade-in / slide-up delicato --- */
  var reveals = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* --- FAQ accordion accessibile --- */
  document.querySelectorAll('.faq__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(!open));
      if (panel) panel.classList.toggle('is-open', !open);
    });
  });

  /* --- Servizi: pannello "Scopri di più" --- */
  function closeMore(panel, returnFocus) {
    var btn = document.querySelector('[aria-controls="' + panel.id + '"]');
    panel.classList.remove('is-open');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      if (returnFocus) btn.focus();
    }
  }
  document.querySelectorAll('.more-btn').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    btn.addEventListener('click', function () {
      document.querySelectorAll('.card__more.is-open').forEach(function (p) { if (p !== panel) closeMore(p, false); });
      panel.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      var close = panel.querySelector('.more-close');
      if (close) setTimeout(function () { close.focus({ preventScroll: true }); }, 60);
    });
    panel.querySelector('.more-close').addEventListener('click', function () { closeMore(panel, true); });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMore(panel, true); });
  });

  /* --- Come funziona: linea di avanzamento legata allo scroll --- */
  var journey = document.getElementById('journey');
  if (journey) {
    var jsteps = Array.prototype.slice.call(journey.querySelectorAll('.jstep'));
    var ticking = false;
    var updateJourney = function () {
      ticking = false;
      var r = journey.getBoundingClientRect();
      var vh = window.innerHeight;
      // 0 quando la sezione entra a 85% dello schermo, 1 quando la sua fine arriva al 55%
      var start = vh * 0.85, end = vh * 0.55;
      var p = (start - r.top) / ((r.height + start - end) || 1);
      p = Math.max(0, Math.min(1, p));
      journey.style.setProperty('--progress', p.toFixed(3));
      jsteps.forEach(function (s, i) {
        var threshold = jsteps.length > 1 ? i / (jsteps.length - 1) : 0;
        if (p + 0.02 >= threshold * 0.96) s.classList.add('is-active');
      });
    };
    if (reduce) {
      journey.style.setProperty('--progress', '1');
      jsteps.forEach(function (s) { s.classList.add('is-active'); });
    } else {
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(updateJourney); }
      }, { passive: true });
      window.addEventListener('resize', updateJourney);
      updateJourney();
    }
  }

  /* --- Approccio: ogni voce si "mette a fuoco" quando raggiunge il centro dello schermo --- */
  var apItems = document.querySelectorAll('.ap__item');
  if (reduce || !('IntersectionObserver' in window)) {
    apItems.forEach(function (el) { el.classList.add('is-lit'); });
  } else {
    var apIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-lit');
          apIo.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -40% 0px', threshold: 0.6 });
    apItems.forEach(function (el) { apIo.observe(el); });
  }

  /* --- Anno dinamico nel copyright --- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* --- Form contatti ---
     L'invio è attivo SOLO quando data-endpoint contiene l'URL del servizio
     collegato al recapito autorizzato. Nessuna conferma simulata. */
  var form = document.getElementById('contact-form');
  if (!form) return;

  var endpoint = (form.getAttribute('data-endpoint') || '').trim();
  var status = document.getElementById('form-status');
  var submit = form.querySelector('.form__submit');

  if (!endpoint && submit) submit.setAttribute('aria-disabled', 'true');

  function setError(field, msg) {
    var err = document.getElementById(field.id + '-err');
    if (msg) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    if (err) err.textContent = msg || '';
  }

  function validate() {
    var ok = true;
    var first = null;
    var name = form.elements.nome;
    var email = form.elements.email;
    var msg = form.elements.messaggio;
    var privacy = form.elements.privacy;

    var checks = [
      [name, name.value.trim().length >= 2, 'Inserisci il tuo nome e cognome.'],
      [email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()),
        email.value.trim() ? 'Inserisci un indirizzo email valido (es. nome@dominio.it).' : 'Inserisci il tuo indirizzo email.'],
      [msg, msg.value.trim().length >= 10, 'Scrivi una breve richiesta di informazioni (almeno 10 caratteri).'],
      [privacy, privacy.checked, 'Per procedere è necessario prendere visione dell\'informativa privacy.']
    ];
    checks.forEach(function (c) {
      setError(c[0], c[1] ? '' : c[2]);
      if (!c[1]) { ok = false; if (!first) first = c[0]; }
    });
    if (first) first.focus();
    return ok;
  }

  ['nome', 'email', 'messaggio'].forEach(function (n) {
    form.elements[n].addEventListener('input', function () {
      if (this.getAttribute('aria-invalid') === 'true') setError(this, '');
    });
  });
  form.elements.privacy.addEventListener('change', function () {
    if (this.checked) setError(this, '');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'form__status';
    status.textContent = '';

    if (!endpoint) {
      status.classList.add('is-info');
      status.textContent = 'Il modulo è in fase di attivazione e al momento non invia richieste. Nel frattempo puoi contattarmi tramite il profilo Instagram indicato in fondo alla pagina.';
      return;
    }
    if (!validate()) return;

    submit.setAttribute('aria-disabled', 'true');
    submit.textContent = 'Invio in corso…';

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: new FormData(form)
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      form.reset();
      status.classList.add('is-info');
      status.textContent = 'Grazie, la tua richiesta è stata inviata. Ti risponderò il prima possibile.';
    }).catch(function () {
      status.classList.add('is-info');
      status.textContent = 'Non è stato possibile inviare la richiesta. Riprova più tardi oppure contattami tramite Instagram.';
    }).then(function () {
      submit.removeAttribute('aria-disabled');
      submit.textContent = 'Invia richiesta';
    });
  });
})();
