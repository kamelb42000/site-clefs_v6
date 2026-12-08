/* CLEFS v6 — interactions */


document.addEventListener('DOMContentLoaded', () => {
  /* ── Ombre de l en-tête au défilement ── */
  const top = document.querySelector(".top");
  addEventListener("scroll", () => top.classList.toggle("scrolled", scrollY > 10), { passive: true });

  /* ── Menu mobile ── */
  const burger = document.getElementById('burger');
  const drawer = document.getElementById('drawer');
  const setOpen = open => {
    drawer.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.textContent = open ? 'Fermer' : 'Menu';
  };
  burger?.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
  drawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && drawer) setOpen(false); });

  /* ── Formulaire ── */
  const form = document.getElementById('contactForm');
  if (form) initForm(form);
});

/* ═══ Formulaire : envoi via Web3Forms (cf. décision D-006) ═══ */
const WEB3FORMS_ACCESS_KEY = '97523f00-359d-4dd6-9881-4a51d9b8eec4';
const LABELS = { devis: 'Demande de devis', aide: "Demande d'aide solidaire", benevole: 'Devenir bénévole', partenariat: 'Proposition de partenariat', don: 'Don et soutien', autre: 'Autre' };

function initForm(form) {
  const subject = form.querySelector('#subject');
  const service = form.querySelector('#service');
  const btn = form.querySelector('.form-submit');
  const errorBox = document.getElementById('formError');
  const success = document.getElementById('formSuccess');
  const choices = document.querySelectorAll('.choice [data-objet]');

  const sync = () => {
    form.querySelectorAll('[data-show-for]').forEach(g => {
      const show = g.dataset.showFor.split(' ').includes(subject.value);
      g.hidden = !show;
      g.querySelectorAll('input, select').forEach(f => { f.required = show; if (!show) clearError(f); });
    });
    choices.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.objet === subject.value)));
  };
  const setObjet = (objet, svc) => {
    subject.value = objet; clearError(subject);
    if (svc) { service.value = svc; clearError(service); }
    sync();
  };
  subject.addEventListener('change', sync);
  choices.forEach(b => b.addEventListener('click', () => setObjet(b.dataset.objet)));

  /* Tous les liens qui mènent au formulaire pré-remplissent la demande */
  document.querySelectorAll('[href="#contact"][data-service], [href="#contact"][data-objet]').forEach(a =>
    a.addEventListener('click', () => a.dataset.service ? setObjet('devis', a.dataset.service) : setObjet(a.dataset.objet)));

  /* Depuis une page service : index.html?service=Débarras#contact */
  const params = new URLSearchParams(location.search);
  if (params.get('service')) setObjet('devis', params.get('service'));
  else if (params.get('objet')) setObjet(params.get('objet'));
  sync();

  form.addEventListener('input', e => clearError(e.target));
  form.addEventListener('change', e => clearError(e.target));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    errorBox.hidden = true;
    if (!validate(form)) return;
    const d = Object.fromEntries(new FormData(form));
    if (d.botcheck) return done();
    const objet = LABELS[d.objet] || d.objet;
    btn.disabled = true; btn.textContent = 'Envoi en cours…';
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY, subject: `[Site CLEFS] ${objet} — ${d.firstName} ${d.lastName}`,
          from_name: 'Site CLEFS', replyto: d.email, 'Prénom': d.firstName, 'Nom': d.lastName, 'E-mail': d.email,
          'Téléphone': d.phone || '—', 'Objet': objet, ...(d.service && { 'Service': d.service }),
          ...(d.commune && { 'Commune': d.commune }), 'Message': d.message, 'Consentement RGPD': 'Oui',
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || res.status);
      done();
    } catch (err) {
      console.error(err);
      btn.disabled = false; btn.textContent = 'Envoyer mon message';
      errorBox.hidden = false;
    }
  });

  function done() {
    form.hidden = true;
    document.querySelector('.choice').hidden = true;
    success.style.display = 'block';
    success.tabIndex = -1; success.focus();
  }
}

function validate(form) {
  let first = null;
  form.querySelectorAll('input, select, textarea').forEach(f => {
    if (f.name === 'botcheck' || f.closest('[hidden]')) return;
    clearError(f);
    const v = f.type === 'checkbox' ? f.checked : f.value.trim();
    let msg = '';
    if (f.required && !v) msg = f.type === 'checkbox' ? 'Cochez cette case pour envoyer votre demande.' : f.tagName === 'SELECT' ? 'Faites un choix.' : 'Ce champ est obligatoire.';
    else if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Adresse e-mail invalide (exemple : nom@domaine.fr).';
    if (msg) {
      const p = document.createElement('p');
      p.className = 'field-error'; p.id = `${f.id}-error`; p.textContent = msg;
      f.closest('.field').appendChild(p);
      f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', p.id);
      first ??= f;
    }
  });
  first?.focus();
  return !first;
}

function clearError(f) {
  if (!f?.id) return;
  document.getElementById(`${f.id}-error`)?.remove();
  f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby');
}
