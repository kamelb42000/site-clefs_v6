/* ═══════════════════════════════════════════════════════════
   CLEFS v6 — génère les pages du site à partir de index.html
   (en-tête, pied de page, sections et illustrations repris tels quels) :
   - une page par onglet du menu : services, association, rejoindre, contact
   - une page par service : débarras, déménagement, ménage, petits travaux
   Usage : node build-pages.mjs   (à relancer après une modif de index.html)
   ═══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from 'node:fs';

const index = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const between = (a, b) => index.slice(index.indexOf(a), index.indexOf(b));

const head = index.slice(0, index.indexOf('</head>') + 7);
const rawHeader = between('<a class="skip"', '<main id="contenu">');
const rawFooter = index.slice(index.indexOf('<footer class="foot">'), index.indexOf('</body>'));
const illu = key => index.match(new RegExp(`data-page="${key}"[\\s\\S]*?<div class="ill" aria-hidden="true">([\\s\\S]*?)</div>`))[1];
// Une section de l'accueil, de <section … id="x"> à </section>
const section = id => {
  const a = index.indexOf(`id="${id}"`);
  return index.slice(index.lastIndexOf('<section', a), index.indexOf('</section>', a) + 10);
};

// Ancres de l'accueil → pages dédiées (sauf si la section est sur la page)
const PAGES = { services: 'services.html', association: 'association.html', rejoindre: 'rejoindre.html', contact: 'contact.html', questions: 'contact.html#questions' };
const fixLinks = (html, ids = []) => html
  .replace(/href="#contact" data-objet="(\w+)"/g, (m, o) => ids.includes('contact') ? m : `href="contact.html?objet=${o}"`)
  .replace(/href="#accueil"/g, 'href="index.html"')
  .replace(/href="#(?!contenu)([\w-]+)"/g, (m, id) => ids.includes(id) ? m : `href="${PAGES[id] || 'index.html#' + id}"`);
// Onglet actif dans le menu
const current = (html, file) => html.replace(/<nav[\s\S]*?<\/nav>/g, n => n.replace(`href="${file}"`, `href="${file}" aria-current="page"`));

const page = (file, title, desc, body, ids = []) => {
  const html = head
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\/>/, `<meta name="description" content="${desc}"/>`)
    + `\n<body>\n${current(fixLinks(rawHeader, ids), file)}<main id="contenu">\n${fixLinks(body, ids)}\n</main>\n\n${fixLinks(rawFooter, ids)}</body>\n</html>\n`;
  writeFileSync(new URL(`./${file}`, import.meta.url), html);
  console.log('✓', file);
};

const wave = color => `<svg class="wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true" style="color:${color}"><path d="M0 40 C 240 0 480 70 720 40 S 1200 0 1440 36 V70 H0Z" fill="currentColor"/></svg>`;

/* ── Pages du menu ─────────────────────────────── */
const MENU = [
  {
    file: 'services.html', label: 'Nos services', em: '🧰', bg: 'var(--mint)', next: '#fff',
    h1: 'Nos services',
    lead: "Débarras, déménagement, ménage et petits travaux : on vient chez vous, partout dans la vallée du Gier. Choisissez un service pour tout savoir.",
    desc: 'Les services de la CLEFS dans la vallée du Gier : débarras, déménagement, ménage et remise en état, petits travaux. Devis gratuit.',
    sections: ['services', 'etapes', 'zone'],
  },
  {
    file: 'association.html', label: 'Qui sommes-nous', em: '💚', bg: 'var(--peach)', next: '#fff',
    h1: 'Qui sommes-nous&nbsp;?',
    lead: "La CLEFS est une association loi 1901 de la vallée du Gier. Les services que vous nous confiez financent l'entraide auprès de celles et ceux qui ont peu de moyens.",
    desc: "La CLEFS, Conciergerie Locale d'Entraide et de Facilitation Solidaire : une association loi 1901 au service de la vallée du Gier.",
    sections: ['association', 'reemploi', 'zone'],
  },
  {
    file: 'rejoindre.html', label: 'Nous rejoindre', em: '🙋', bg: 'var(--cloud)', next: 'var(--peach)',
    h1: 'Nous rejoindre',
    lead: "Bénévole, donateur ou partenaire : chacun peut faire vivre l'entraide dans la vallée du Gier, à son rythme.",
    desc: 'Devenez bénévole, donateur ou partenaire de la CLEFS, association solidaire de la vallée du Gier.',
    sections: ['rejoindre'],
  },
  {
    file: 'contact.html', label: 'Contact', em: '📞', bg: 'var(--peach)', next: 'var(--cloud)',
    h1: 'Contact',
    lead: "Un devis, une demande d'aide, une question ? Écrivez-nous ou appelez-nous : on vous répond sous 48 heures ouvrées.",
    desc: "Contactez la CLEFS : devis gratuit, demande d'aide, bénévolat ou partenariat dans la vallée du Gier. Réponse sous 48 h ouvrées.",
    sections: ['contact', 'questions'],
  },
];

for (const p of MENU) {
  const body = `
<section class="page-head" style="--bg:${p.bg}">
  <div class="wrap">
    <nav class="crumbs" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a><span aria-hidden="true">›</span><span aria-current="page">${p.label}</span></nav>
    <h1>${p.h1}</h1>
    <p class="lead">${p.lead}</p>
  </div>
  <span class="page-em" aria-hidden="true">${p.em}</span>
</section>
${wave(p.next)}

${p.sections.map(section).join('\n\n')}`;
  page(p.file, `${p.label} | La CLEFS, vallée du Gier`, p.desc, body, p.sections);
}

/* ── Pages service ─────────────────────────────── */
const SERVICES = [
  {
    key: 'debarras', file: 'debarras.html', name: 'Débarras', service: 'Débarras',
    c: 'var(--leaf-d)', bg: 'var(--mint)', tint: 'var(--leaf)',
    title: 'On vide, on trie, on redonne.',
    intro: "Une maison à vider après le départ d'un proche, une cave qui déborde, un local à libérer : on s'occupe de tout, avec respect pour vos souvenirs. Et ce qui peut encore servir trouve une seconde vie.",
    does: [
      ['Vidage complet ou partiel', 'Maison, appartement, cave, grenier, garage, dépendances ou local professionnel.'],
      ['Enlèvement des encombrants', 'Meubles, électroménager, cartons, déchets de jardin : on charge et on évacue.'],
      ['Tri sur place, avec vous', "Vous gardez ce qui compte. Pour le reste, on décide ensemble de ce qui est donné, recyclé ou jeté."],
      ['Seconde vie des objets', 'Les meubles et objets en bon état partent vers des ressourceries, des associations ou des familles.'],
    ],
    for: ['Succession', 'Entrée en maison de retraite', 'Fin de bail', 'Logement encombré', "Vente d'une maison", 'Local professionnel'],
    faq: [
      ['Faut-il que je sois présent ?', "Ce n'est pas obligatoire. On convient ensemble de ce qui doit être gardé, et on peut intervenir avec les clés si vous ne pouvez pas vous déplacer."],
      ['Que devient ce que vous emportez ?', "On trie tout : ce qui est en bon état est donné, le reste part en recyclage ou en déchetterie, jamais dans la nature."],
      ['Pouvez-vous débarrasser un logement très encombré ?', "Oui, avec discrétion et sans jugement. On prend le temps qu'il faut et on vous tient informé à chaque étape."],
    ],
  },
  {
    key: 'demenagement', file: 'demenagement.html', name: 'Déménagement', service: 'Déménagement',
    c: 'var(--sun-d)', bg: 'var(--peach)', tint: 'var(--sun)',
    title: 'Des bras et du cœur pour changer de chez-vous.',
    intro: "Déménager, c'est fatigant et souvent stressant. On vous aide à porter, transporter et réinstaller, du studio à la maison, avec une attention particulière pour les personnes seules ou âgées.",
    does: [
      ['Chargement et déchargement', 'On porte les cartons et les meubles, même dans les escaliers.'],
      ['Transport', 'Un véhicule adapté au volume, pour un trajet dans la vallée du Gier ou au-delà sur devis.'],
      ['Démontage et remontage', "Lits, armoires, étagères : on démonte au départ et on remonte à l'arrivée."],
      ['Débarras dans la foulée', "Ce que vous ne gardez pas peut partir directement vers le réemploi."],
    ],
    for: ['Personnes âgées', 'Personnes seules', 'Petits volumes', 'Changement de logement social', 'Étudiants', 'Familles'],
    faq: [
      ['Fournissez-vous les cartons ?', "Dites-le-nous lors de votre demande : on regarde ensemble ce dont vous avez besoin et on l'indique dans le devis."],
      ["Pouvez-vous m'aider seulement à charger ?", "Oui. On peut intervenir pour une partie du déménagement seulement : chargement, transport ou installation."],
      ["Combien de temps à l'avance faut-il réserver ?", "Le plus tôt est le mieux, surtout en fin de mois. Contactez-nous dès que vous connaissez votre date."],
    ],
  },
  {
    key: 'menage', file: 'menage.html', name: 'Ménage & remise en état', service: 'Nettoyage',
    c: 'var(--sky-d)', bg: 'var(--cloud)', tint: 'var(--sky)',
    title: 'Un logement propre, sain et prêt à vivre.',
    intro: "Après un déménagement, des travaux ou une longue absence, on remet votre logement ou vos locaux en état. Pour rendre les clés sereinement, accueillir un nouveau locataire ou vendre.",
    does: [
      ['Nettoyage en profondeur', 'Sols, vitres, cuisine, salle de bain, placards : tout y passe.'],
      ['Remise en état', 'Après travaux, sinistre ou longue inoccupation, pour retrouver un logement habitable.'],
      ["Préparation d'un état des lieux", 'Un logement impeccable pour une entrée ou une sortie de location.'],
      ['Locaux et parties communes', "Bureaux, commerces, halls et escaliers d'immeubles."],
    ],
    for: ['État des lieux', 'Mise en location', 'Vente', 'Après travaux', 'Bailleurs', 'Professionnels'],
    faq: [
      ['Apportez-vous les produits et le matériel ?', 'Oui, on vient avec tout le nécessaire. Dites-nous si vous souhaitez des produits particuliers.'],
      ['Intervenez-vous après un dégât des eaux ?', "Oui, pour le nettoyage et la remise en état. Les gros travaux de réparation restent l'affaire d'un artisan spécialisé."],
      ['Travaillez-vous pour les bailleurs ?', "Oui, entre deux locataires ou pour l'entretien des parties communes. Parlons-en pour un partenariat."],
    ],
  },
  {
    key: 'travaux', file: 'petits-travaux.html', name: 'Petits travaux', service: 'Petits travaux',
    c: 'var(--coral)', bg: 'var(--blush)', tint: 'var(--coral)',
    title: "Ces petites choses qu'on repousse depuis des mois.",
    intro: "Une étagère à fixer, un meuble à monter, une haie à tailler… Des tâches simples pour certains, de vrais obstacles pour d'autres. On s'en occupe, simplement.",
    does: [
      ['Bricolage et petites réparations', 'Une poignée, une porte qui frotte, un joint à refaire.'],
      ['Montage de meubles', 'Armoires, lits, étagères, bureaux : on monte et on fixe.'],
      ['Fixations et petits aménagements', "Tringles, cadres, barres d'appui, rangements."],
      ['Entretien des espaces verts', 'Tonte, taille, désherbage et évacuation des déchets verts.'],
    ],
    for: ['Seniors', 'Personnes isolées', 'Mobilité réduite', 'Jardins', 'Petits locaux', 'Propriétaires'],
    faq: [
      ['Faites-vous aussi de gros travaux ?', "Non : on se concentre sur les petits travaux du quotidien. Pour un chantier important, on vous orientera vers un artisan."],
      ['Venez-vous pour une seule petite tâche ?', "Oui. Regroupez si possible plusieurs petites tâches pour la même visite, c'est plus pratique pour tout le monde."],
      ['Entretenez-vous les jardins régulièrement ?', "On peut convenir de passages réguliers. Précisez-le dans votre demande."],
    ],
  },
];

const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

for (const s of SERVICES) {
  const devis = `contact.html?service=${encodeURIComponent(s.service)}`;
  const others = SERVICES.filter(o => o !== s).map(o => `
        <a class="svc" href="${o.file}" style="--c:${o.c};--bg:${o.bg}">
          <div class="ill" aria-hidden="true">${illu(o.key)}</div>
          <h3>${o.name}</h3>
          <span class="go">Découvrir</span>
        </a>`).join('');

  const body = `
<section class="hero hero--svc" style="--tint:${s.tint};--bg:${s.bg}">
  <div class="wrap">
    <div>
      <nav class="pills" aria-label="Nos services">
        ${SERVICES.map(o => `<a href="${o.file}"${o === s ? ' aria-current="page"' : ''}>${o.name}</a>`).join('\n        ')}
      </nav>
      <h1>${s.title}</h1>
      <p class="lead">${s.intro}</p>
      <div class="btns">
        <a class="btn" href="${devis}">Demander un devis gratuit</a>
        <a class="btn btn--light" href="tel:+33679149340">Appeler le 06 79 14 93 40</a>
      </div>
      <ul class="reassure">
        <li><span style="background:var(--leaf)">${check}</span>Devis gratuit</li>
        <li><span style="background:var(--sky)">${check}</span>Vallée du Gier</li>
      </ul>
    </div>
    <div class="svc-art" aria-hidden="true">
      <div class="svc-blob"></div>
      <div class="svc-ill">${illu(s.key)}</div>
      <div class="sticker sticker--a"><span class="em" style="background:#fff">💬</span><span>${s.name}<small>sur devis gratuit</small></span></div>
    </div>
  </div>
</section>
${wave('#fff')}

<section class="sec">
  <div class="wrap svc-detail">
    <div>
      <h2>Ce qu'on fait pour vous</h2>
      <ul class="does">
        ${s.does.map(([t, d]) => `<li style="--c:${s.c};--bg:${s.bg}"><span class="tick">${check}</span><span><b>${t}</b>${d}</span></li>`).join('\n        ')}
      </ul>
    </div>
    <aside class="ideal" style="--bg:${s.bg}">
      <h3>Idéal pour</h3>
      <ul class="tags">${s.for.map(f => `<li>${f}</li>`).join('')}</ul>
      <p>Vous ne trouvez pas votre situation&nbsp;? Racontez-la-nous, on trouvera une solution.</p>
      <a class="btn btn--sun" href="${devis}">Décrire mon besoin</a>
    </aside>
  </div>
</section>

<section class="sec sec--cloud">
  <div class="wrap">
    <div class="sec-head center"><h2>Comment ça se passe&nbsp;?</h2></div>
    <ol class="steps">
      <li><div class="num" aria-hidden="true">1</div><h3>Vous nous contactez</h3><p>Par téléphone ou avec le formulaire. Dites-nous où et ce dont vous avez besoin.</p></li>
      <li><div class="num" aria-hidden="true">2</div><h3>Devis gratuit</h3><p>On vous rappelle sous 48 h ouvrées, on passe voir si besoin et on vous envoie un devis clair.</p></li>
      <li><div class="num" aria-hidden="true">3</div><h3>On intervient</h3><p>Le jour convenu, avec soin, partout dans la vallée du Gier.</p></li>
    </ol>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head center"><h2>Vos questions</h2></div>
    <div class="faq">
      ${s.faq.map(([q, a]) => `<details><summary>${q.replace(' ?', '&nbsp;?')}</summary><p>${a}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="sec sec--peach">
  <div class="wrap">
    <div class="cta-band" style="--tint:${s.tint}">
      <div><h2>On s'en occupe&nbsp;?</h2><p>Devis gratuit et sans engagement, réponse sous 48 heures ouvrées.</p></div>
      <div class="btns"><a class="btn btn--light" href="${devis}">Demander un devis</a><a class="btn btn--sun" href="tel:+33679149340">06 79 14 93 40</a></div>
    </div>
    <h2 class="center" style="margin:80px 0 36px;font-size:clamp(1.7rem,2.6vw,2.2rem)">Nos autres services</h2>
    <div class="services services--3">${others}
    </div>
  </div>
</section>`;

  page(s.file, `${s.name} dans la vallée du Gier | La CLEFS`,
    `${s.name} avec la CLEFS, association solidaire de la vallée du Gier (Loire). ${s.intro.split('.')[0].replace(/"/g, '')}. Devis gratuit.`,
    body);
}
