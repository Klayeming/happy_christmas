/* ==========================================================================
   LE FIL D'OR : moteur du site (JavaScript natif, sans dépendance)
   --------------------------------------------------------------------------
   Pour changer un texte, une photo ou la musique : js/contenu.js, pas ici.

    1. Outils
    2. Rythme      : attentes, accélération au toucher, sortie d'une scène
    3. Textes      : découpage en mots et révélation progressive
    4. Suivi       : le défilement accompagne la lecture
    5. Fil         : tracé du fil d'or
    6. Ambiance    : neige, étoiles et lueurs (canvas)
    7. Musique
    8. Photos      : cadres, galeries, photographie entière
    9. Scènes      : préparation et déroulé de chacune
   10. Navigation  : passage d'une scène à l'autre, sommaire, mémoire locale
   11. Événements et démarrage
   ========================================================================== */
(() => {
  'use strict';

  const C = window.CONTENU;

  // Une virgule ou un guillemet oublié dans contenu.js empêche sa lecture : on le dit clairement.
  if (!C) {
    const avis = document.createElement('p');
    avis.className = 'secours';
    avis.textContent = 'Le fichier js/contenu.js contient une erreur. Vérifie qu\'il ne manque ni guillemet ni virgule sur la dernière ligne modifiée.';
    document.body.append(avis);
    return;
  }


  /* 1. OUTILS
     ======================================================================== */
  const $ = (selecteur, racine = document) => racine.querySelector(selecteur);
  const $$ = (selecteur, racine = document) => [...racine.querySelectorAll(selecteur)];
  const SVG = 'http://www.w3.org/2000/svg';
  const mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)');
  const borner = (valeur, min, max) => Math.min(max, Math.max(min, valeur));
  const adoucir = (p) => (p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

  /** Lit une valeur de CONTENU à partir d'un chemin, par exemple "lettre.titre". */
  const lire = (chemin) => chemin.split('.').reduce((objet, cle) => objet?.[cle], C) ?? '';

  /** Crée un élément SVG avec ses attributs. */
  function svg(balise, attributs = {}) {
    const element = document.createElementNS(SVG, balise);
    for (const [nom, valeur] of Object.entries(attributs)) element.setAttribute(nom, valeur);
    return element;
  }

  /** Crée un élément HTML avec ses propriétés et ses enfants. */
  function html(balise, proprietes = {}, ...enfants) {
    const element = Object.assign(document.createElement(balise), proprietes);
    element.append(...enfants);
    return element;
  }

  /** Remplace {prenom}, {nom}, {surnom} et applique la typographie française. */
  function typographier(texte) {
    return String(texte)
      .replace(/\{(\w+)\}/g, (_, cle) => C[cle] ?? '')
      .replace(/'/g, '\u2019')
      .replace(/\.\.\./g, '\u2026')
      .replace(/ ([;:!?»])/g, '\u00a0$1')
      .replace(/« /g, '«\u00a0')
      .trim();
  }


  /* 2. RYTHME
     Toutes les attentes passent par ici : un toucher les abrège, et quitter
     une scène interrompt proprement son déroulé.
     ======================================================================== */
  class SceneQuittee extends Error {}

  const Rythme = (() => {
    const attentes = new Set();
    let partie = 0;

    return {
      /** Vrai quand la scène a déjà été vue : on l'affiche alors sans délai. */
      immediat: false,

      attendre(ms) {
        const maPartie = partie;
        return new Promise((continuer, interrompre) => {
          const finir = () => {
            clearTimeout(minuterie);
            attentes.delete(finir);
            if (maPartie === partie) continuer(); else interrompre(new SceneQuittee());
          };
          const minuterie = setTimeout(finir, this.immediat ? 0 : ms * this.facteur);
          attentes.add(finir);
        });
      },

      get facteur() { return (Number(C.reglages.rythme) || 1) * (mouvementReduit.matches ? .5 : 1); },
      get sansMouvement() { return this.immediat || mouvementReduit.matches; },

      /** Termine tout de suite l'animation en cours. */
      accelerer() { [...attentes].forEach((finir) => finir()); },

      /** Met fin au déroulé de la scène que l'on quitte. */
      quitter() { partie += 1; this.accelerer(); },

      /** Fait évoluer une valeur de 0 à 1 ; un toucher mène directement à 1. */
      async progresser(ms, etape) {
        if (!this.sansMouvement) {
          let actif = true;
          let debut = null;
          const image = (instant) => {
            if (!actif) return;
            debut ??= instant;
            const p = Math.min((instant - debut) / (ms * this.facteur), 1);
            etape(p);
            if (p < 1) requestAnimationFrame(image);
          };
          requestAnimationFrame(image);
          try { await this.attendre(ms); } finally { actif = false; }
        }
        etape(1);
      },
    };
  })();

  const attendre = (ms) => Rythme.attendre(ms);


  /* 3. TEXTES
     ======================================================================== */
  const Textes = {
    /**
     * Découpe un texte en mots et donne à chacun son délai d'apparition.
     * La ponctuation crée de courtes respirations, comme à la lecture.
     */
    composer(hote, texte) {
      hote.textContent = '';
      let delai = 0;
      let valeur = null; // <em> ouvert, quand la mise en valeur couvre plusieurs mots
      const mots = typographier(texte)
        .replace(/\*([^*]* [^*]*)\*([^\s*]+)/g, '*$1$2*') // « *10 ans*, » : la virgule reste avec « ans »
        .split(/ +/);

      mots.forEach((mot, i) => {
        const span = html('span', { className: 'mot' });
        const morceaux = mot.split('*');
        let parent = valeur ?? hote;
        let fermer = false;

        if (morceaux.length === 3) {            // l'*attention* : un seul mot en valeur
          span.append(morceaux[0], html('em', { textContent: morceaux[1] }), morceaux[2]);
        } else {
          if (morceaux.length === 2 && !valeur) parent = valeur = hote.appendChild(document.createElement('em'));
          else if (morceaux.length === 2) fermer = true;
          span.textContent = morceaux.join('');
        }
        span.style.setProperty('--d', `${Math.round(delai * Rythme.facteur)}ms`);
        parent.append(span);
        if (fermer) valeur = null;
        if (i < mots.length - 1) (valeur ?? hote).append(' ');

        delai += 95 + mot.length * 13;
        if (/[,;:]$/.test(mot)) delai += 170;
        if (/[.!?\u2026]\*?$/.test(mot)) delai += 380;
      });
      hote.dataset.duree = Math.round(delai + 450);
      return hote;
    },

    /** Découpe un mot en lettres, pour les très grands titres. */
    composerLettres(hote, texte) {
      const contenu = typographier(texte);
      hote.textContent = '';
      hote.setAttribute('aria-label', contenu);
      let rang = 0;
      contenu.split(' ').forEach((mot, i) => {
        // Les lettres d'un même mot restent ensemble : un prénom n'est jamais coupé
        const groupe = html('span', { className: 'mot-entier', ariaHidden: 'true' });
        [...mot].forEach((lettre) => {
          const span = html('span', { className: 'lettre-seule', textContent: lettre });
          span.style.setProperty('--d', `${rang++ * 120}ms`);
          groupe.append(span);
        });
        hote.append(i ? ' ' : '', groupe);
      });
      hote.dataset.duree = contenu.length * 120 + 900;
    },

    /** Crée un paragraphe composé par texte et les ajoute à l'hôte. */
    paragraphes(hote, textes) {
      hote.textContent = '';
      return textes.map((texte) => hote.appendChild(this.composer(document.createElement('p'), texte)));
    },

    /** Fait apparaître un texte composé, puis attend la fin de la lecture. */
    async reveler(element) {
      element.classList.add('visible');
      if (Rythme.immediat) element.classList.add('immediat');
      await attendre(Number(element.dataset.duree) || 600);
      element.classList.add('immediat');
      Suivi.voir(element);
    },

    /** Réduit un titre jusqu'à ce que son mot le plus long tienne dans l'écran. */
    ajuster(element) {
      element.style.fontSize = '';
      let taille = parseFloat(getComputedStyle(element).fontSize);
      while (element.scrollWidth > element.clientWidth + 1 && taille > 28) {
        taille *= .94;
        element.style.fontSize = `${taille}px`;
      }
    },
  };


  /* 4. SUIVI
     Si le texte dépasse l'écran, la page avance avec la lecture. Dès que la
     personne remonte d'elle-même, on lui laisse la main.
     ======================================================================== */
  const Suivi = (() => {
    let actif = true;
    let cible = 0;
    const defileur = (element) => element.closest('.defile');

    function defiler(zone, haut) {
      cible = borner(haut, 0, zone.scrollHeight - zone.clientHeight);
      zone.scrollTo({ top: cible, behavior: Rythme.sansMouvement ? 'auto' : 'smooth' });
    }

    return {
      recommencer(scene) {
        actif = !Rythme.immediat;
        cible = 0;
        const zone = $('.defile', scene);
        if (zone) zone.scrollTop = 0;
      },
      /** Garde le bas d'un élément visible. avance : part d'écran à dégager en plus. */
      voir(element, avance = 0) {
        const zone = defileur(element);
        if (!zone || !actif) return;
        const bas = element.getBoundingClientRect().bottom - zone.getBoundingClientRect().top + zone.scrollTop;
        const marge = 28;
        if (bas > cible + zone.clientHeight - marge) defiler(zone, bas - zone.clientHeight * (1 - avance) + marge);
      },
      /** Amène un élément en haut de l'écran. */
      amener(element, retrait = 60) {
        const zone = defileur(element);
        if (!zone || !actif) return;
        defiler(zone, element.getBoundingClientRect().top - zone.getBoundingClientRect().top + zone.scrollTop - retrait);
      },
      /** Attend un moment, ou moins si l'élément arrive déjà à l'écran. */
      async avantDeLire(element, ms) {
        let observateur;
        const enVue = new Promise((ok) => {
          observateur = new IntersectionObserver((entrees) => { if (entrees.at(-1).isIntersecting) ok(); }, { root: defileur(element), rootMargin: '0px 0px -35% 0px' });
          observateur.observe(element);
        });
        const patience = attendre(ms);
        patience.catch(() => {});
        try { await Promise.race([patience, enVue]); } finally { observateur.disconnect(); }
      },
      gesteManuel(zone) {
        cible = zone.scrollTop;
        actif = !Rythme.immediat && zone.scrollHeight - zone.scrollTop - zone.clientHeight < 200;
      },
    };
  })();


  /* 5. FIL
     Le tracé est recalculé en pixels réels à chaque changement de taille :
     le fil garde ainsi la même épaisseur partout.
     ======================================================================== */
  class Fil {
    /**
     * @param {SVGElement} hote    le <svg> qui reçoit le fil
     * @param {Function}   dessin  (largeur, hauteur) => attribut "d"
     * @param {Object}     options cadre : [l, h] pour un repère fixe ; apres : appelé après chaque calcul
     */
    constructor(hote, dessin, { cadre = null, apres = null, chemin = null } = {}) {
      Object.assign(this, { hote, dessin, cadre, apres, trace: false });
      this.chemin = chemin ?? hote.appendChild(svg('path'));
      this.cacher();
      new ResizeObserver(() => this.ajuster()).observe(hote);
    }

    ajuster() {
      const style = getComputedStyle(this.hote);
      const [l, h] = this.cadre ?? [parseFloat(style.width), parseFloat(style.height)];
      if (!l || !h) return;
      if (this.dessin) {
        this.hote.setAttribute('viewBox', `0 0 ${l} ${h}`);
        this.chemin.setAttribute('d', this.dessin(l, h));
      }
      this.longueur = this.chemin.getTotalLength();
      this.apres?.(this, l, h);
    }

    cacher() {
      this.animation?.cancel();
      this.chemin.style.opacity = 0;
      this.chemin.style.strokeDasharray = 'none';
    }

    /** Dessine le fil du début à la fin. */
    async tracer(ms, easing = 'cubic-bezier(.65, 0, .25, 1)') {
      this.ajuster();
      this.chemin.style.opacity = 1;
      if (Rythme.sansMouvement || !this.longueur) return;
      const longueur = Math.ceil(this.longueur) + 1;
      this.chemin.style.strokeDasharray = longueur;
      this.animation = this.chemin.animate(
        [{ strokeDashoffset: longueur }, { strokeDashoffset: 0 }],
        { duration: ms * Rythme.facteur, easing },
      );
      try { await attendre(ms); } finally {
        this.animation.cancel();
        this.chemin.style.strokeDasharray = 'none';
      }
    }
  }


  /* 6. AMBIANCE
     Un seul canvas, déplacé dans la scène qui en a besoin, arrêté partout
     ailleurs et quand l'onglet est masqué.
     ======================================================================== */
  const Ambiance = (() => {
    const toile = document.createElement('canvas');
    const dessin = toile.getContext('2d');
    let mode = null;
    let grains = [];
    let etoiles = [];
    let l = 0, h = 0, boucle = 0, precedent = 0, energie = 1, energieVoulue = 1;

    /** Prépare une petite image floue : la dessiner coûte bien moins cher qu'un flou en direct. */
    function pastille(couleur, douceur) {
      const image = document.createElement('canvas');
      image.width = image.height = 32;
      const c = image.getContext('2d');
      const degrade = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      degrade.addColorStop(0, `rgba(${couleur}, 1)`);
      degrade.addColorStop(douceur, `rgba(${couleur}, .75)`);
      degrade.addColorStop(1, `rgba(${couleur}, 0)`);
      c.fillStyle = degrade;
      c.fillRect(0, 0, 32, 32);
      return image;
    }
    const FLOCON = pastille('247, 243, 232', .35);
    const LUEUR = pastille('196, 138, 44', .12);

    const hasard = (min, max) => min + Math.random() * (max - min);
    const nouveauGrain = () => {
      const profondeur = Math.random() ** 1.6;
      return mode === 'neige'
        ? { x: hasard(0, l), y: hasard(0, h), r: 1.6 + profondeur * 4.4, v: 14 + profondeur * 34, a: .3 + profondeur * .55, phase: hasard(0, 6.3), derive: hasard(6, 20) }
        : { x: hasard(0, l), y: hasard(0, h), r: hasard(2.5, 7), v: -hasard(6, 18), a: hasard(.18, .5), phase: hasard(0, 6.3), derive: hasard(4, 14) };
    };

    function dimensionner() {
      l = toile.clientWidth; h = toile.clientHeight;
      if (!l || !h) return;
      const densite = Math.min(devicePixelRatio || 1, 1.5);
      toile.width = l * densite; toile.height = h * densite;
      dessin.setTransform(densite, 0, 0, densite, 0, 0);
      const surface = l * h;
      grains = Array.from({ length: borner(Math.round(surface / 9500), 26, 90) }, nouveauGrain);
      etoiles = mode === 'neige'
        ? Array.from({ length: borner(Math.round(surface / 8000), 30, 110) }, () => ({ x: hasard(0, l), y: hasard(0, h * .56) , t: hasard(.6, 1.7), a: hasard(.25, .8), phase: hasard(0, 6.3), vive: Math.random() < .35 }))
        : [];
      peindre(performance.now(), 0);
    }

    function peindre(instant, ecoule) {
      const s = instant / 1000;
      dessin.clearRect(0, 0, l, h);
      dessin.fillStyle = '#F5E8C8';
      for (const e of etoiles) {
        dessin.globalAlpha = e.a * (1 - e.y / (h * .62)) * (e.vive ? .6 + .4 * Math.sin(s * 1.4 + e.phase) : 1);
        dessin.fillRect(e.x, e.y, e.t, e.t);
      }
      const image = mode === 'neige' ? FLOCON : LUEUR;
      for (const g of grains) {
        g.y += g.v * ecoule * energie;
        if (g.y > h + 10) { g.y = -10; g.x = hasard(0, l); }
        if (g.y < -12) { g.y = h + 10; g.x = hasard(0, l); }
        dessin.globalAlpha = g.a;
        dessin.drawImage(image, g.x + Math.sin(s * .6 + g.phase) * g.derive - g.r, g.y - g.r, g.r * 2, g.r * 2);
      }
      dessin.globalAlpha = 1;
    }

    function tourner(instant) {
      const ecoule = Math.min((instant - precedent) / 1000, .05);
      precedent = instant;
      energie += (energieVoulue - energie) * Math.min(ecoule * .5, 1);
      peindre(instant, ecoule);
      boucle = requestAnimationFrame(tourner);
    }

    function reprendre() {
      cancelAnimationFrame(boucle);
      if (!mode || document.hidden || mouvementReduit.matches) return;
      precedent = performance.now();
      boucle = requestAnimationFrame(tourner);
    }

    new ResizeObserver(() => { if (mode && toile.isConnected) dimensionner(); }).observe(toile);
    document.addEventListener('visibilitychange', reprendre);

    return {
      installer(scene, nouveauMode) {
        const hote = nouveauMode && $('.ambiance', scene);
        mode = hote ? nouveauMode : null;
        energie = energieVoulue = 1;
        if (hote) { hote.append(toile); dimensionner(); }
        reprendre();
      },
      /** La neige ralentit doucement, pour finir dans le calme. */
      apaiser() { energieVoulue = .45; },
    };
  })();


  /* 7. MUSIQUE
     Jamais de son sans un geste. Si le fichier n'existe pas, le bouton
     disparaît et le site continue normalement.
     ======================================================================== */
  const Musique = (() => {
    const audio = $('#audio');
    const bouton = $('#bouton-musique');
    const volume = borner(Number(C.musique.volume) || 0, 0, 1);
    let enLecture = false;
    let fondu = 0;

    /** Monte ou baisse le volume en douceur (sans effet sur iPhone, qui réserve le volume aux touches). */
    function versVolume(but, ms, ensuite) {
      cancelAnimationFrame(fondu);
      const depart = audio.volume;
      const debut = performance.now();
      const image = (instant) => {
        const p = borner((instant - debut) / ms, 0, 1);
        audio.volume = borner(depart + (but - depart) * p, 0, 1);
        if (p < 1) fondu = requestAnimationFrame(image); else ensuite?.();
      };
      fondu = requestAnimationFrame(image);
    }

    function afficher() {
      bouton.setAttribute('aria-pressed', String(enLecture));
      bouton.setAttribute('aria-label', enLecture ? 'Couper la musique' : 'Écouter la musique');
    }

    async function lancer() {
      if (enLecture || bouton.hidden) return;
      try {
        audio.volume = 0;
        await audio.play();
        enLecture = true;
        versVolume(volume, 1800);
      } catch {
        enLecture = false; // lecture refusée par le navigateur : on reste silencieux
      }
      afficher();
    }

    function couper() {
      enLecture = false;
      afficher();
      versVolume(0, 600, () => { if (!enLecture) audio.pause(); });
    }

    return {
      preparer() {
        if (!C.musique.fichier) return;
        audio.addEventListener('error', () => { bouton.hidden = true; enLecture = false; });
        audio.addEventListener('loadedmetadata', () => { bouton.hidden = false; }, { once: true });
        bouton.addEventListener('click', () => (enLecture ? couper() : lancer()));
        document.addEventListener('visibilitychange', () => {
          if (!enLecture) return;
          if (document.hidden) audio.pause(); else audio.play().catch(() => couper());
        });
        afficher();
        audio.preload = 'metadata';
        audio.src = C.musique.fichier;
      },
      lancer,
    };
  })();


  /* 8. PHOTOS
     ======================================================================== */
  const RATIOS = { portrait: .8, paysage: 1.5, carre: 1 };
  const NOMS_FORMATS = { portrait: 'Portrait 4:5', paysage: 'Paysage 3:2', carre: 'Carré 1:1' };

  const Photos = (() => {
    const existences = new Map();
    const montrerVides = C.reglages.afficherEmplacementsVides !== false;

    /** Vérifie une seule fois qu'une image existe (et la met en cache au passage). */
    function existe(fichier) {
      if (!existences.has(fichier)) {
        existences.set(fichier, new Promise((repondre) => {
          const essai = new Image();
          essai.onload = () => repondre(true);
          essai.onerror = () => repondre(false);
          essai.src = fichier;
        }));
      }
      return existences.get(fichier);
    }

    /** Cadre provisoire, tant que la photographie n'est pas là. */
    function emplacement(photo) {
      const bloc = html('span', { className: 'attente' });
      const dessin = svg('svg', { viewBox: '0 0 40 32' });
      dessin.append(svg('path', { d: 'M2 9h9l3-5h12l3 5h9v21H2z' }), svg('circle', { cx: 20, cy: 18, r: 6.5 }));
      bloc.append(dessin, html('span', { textContent: photo.fichier.split('/').pop() }), html('small', { textContent: NOMS_FORMATS[photo.format] ?? '' }));
      return bloc;
    }

    return {
      /** Charge les photographies une par une, une fois la surprise ouverte. */
      async precharger() {
        for (const photo of [...C.toi.photos, ...C.nous.photos]) await existe(photo.fichier);
      },

      /** Liste des photographies à montrer, selon le réglage afficherEmplacementsVides. */
      async disponibles(liste) {
        if (montrerVides) return liste;
        const reponses = await Promise.all(liste.map((photo) => existe(photo.fichier)));
        return liste.filter((_, i) => reponses[i]);
      },

      /** Crée une photographie au bon format, sans jamais déformer l'image. */
      creer(photo) {
        const ratio = RATIOS[photo.format] ?? RATIOS.portrait;
        const cadre = html('span', { className: 'photo' });
        cadre.style.setProperty('--ratio', ratio);
        const image = html('img', {
          alt: typographier(photo.description || 'Photographie'),
          width: 1000, height: Math.round(1000 / ratio), decoding: 'async',
        });
        image.style.objectPosition = photo.cadrage || '50% 35%';
        image.addEventListener('error', () => image.replaceWith(emplacement(photo)), { once: true });
        image.src = photo.fichier;
        cadre.append(image);
        return cadre;
      },
    };
  })();

  /** Ouvre la photographie entière, sans recadrage. */
  const Visionneuse = {
    fenetre: $('#visionneuse'),
    ouvrir(photo) {
      const image = $('img', this.fenetre);
      image.src = photo.fichier;
      image.alt = typographier(photo.description || 'Photographie');
      $('figcaption', this.fenetre).textContent = typographier(photo.legende || '');
      this.fenetre.showModal();
    },
  };

  /** Galerie horizontale : des cadres suspendus au fil. */
  class Galerie {
    constructor(hote, photos) {
      this.photos = photos;
      this.liste = html('ul', { className: 'galerie', tabIndex: 0, ariaLabel: 'Photographies, à faire glisser' });
      this.planches = photos.map((photo, i) => this.accrocher(photo, i === 0, i === photos.length - 1));
      this.liste.append(...this.planches);
      this.position = html('output');
      this.boutons = [-1, 1].map((sens) => {
        const bouton = html('button', { type: 'button', ariaLabel: sens < 0 ? 'Photographie précédente' : 'Photographie suivante' });
        const fleche = svg('svg', { viewBox: '0 0 24 24' });
        fleche.append(svg('path', { d: sens < 0 ? 'M22 12H3M9 5l-7 7 7 7' : 'M2 12h19M15 5l7 7-7 7' }));
        bouton.append(fleche);
        bouton.addEventListener('click', () => this.avancer(sens));
        return bouton;
      });
      const reperes = html('div', { className: 'galerie__reperes' }, this.boutons[0], this.position, this.boutons[1]);
      reperes.hidden = photos.length < 2;
      hote.replaceChildren(this.liste, reperes);
      hote.classList.add('galerie-hote');
      this.actuelle = 0;
      this.afficherPosition();

      this.liste.addEventListener('scroll', () => this.surDefilement(), { passive: true });
      // Sur ordinateur, la molette verticale fait avancer la galerie
      this.liste.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || this.liste.scrollWidth <= this.liste.clientWidth) return;
        e.preventDefault();
        if (this.repos > performance.now()) return;
        this.repos = performance.now() + 420;
        this.avancer(Math.sign(e.deltaY));
      }, { passive: false });

      // Le premier et le dernier cadre peuvent se placer au centre du téléphone
      new ResizeObserver(() => {
        const l = this.liste.clientWidth;
        const marge = (planche) => `${Math.round(borner((l - planche.offsetWidth) / 2, 8, l * .1))}px`;
        this.liste.style.paddingLeft = marge(this.planches[0]);
        this.liste.style.paddingRight = marge(this.planches.at(-1));
      }).observe(this.liste);

      // Chaque cadre se dévoile quand il entre à l'écran
      this.observateur = new IntersectionObserver((entrees) => entrees.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('vue');
      }), { root: this.liste, threshold: .35 });
    }

    accrocher(photo, premiere, derniere) {
      const planche = html('li', { className: 'planche' });
      const attache = svg('svg', { class: 'fil', 'aria-hidden': 'true' });
      const cadre = html('button', { className: 'cadre', type: 'button', ariaLabel: `Agrandir : ${typographier(photo.description || 'photographie')}` }, Photos.creer(photo));
      cadre.addEventListener('click', () => { if ($('img', cadre)) Visionneuse.ouvrir(photo); });
      planche.append(attache, cadre);
      if (photo.legende) {
        planche.classList.add('legendee');
        planche.append(html('p', { className: 'legende manuscrit', textContent: typographier(photo.legende) }));
      }
      // Le fil court d'un clou à l'autre, puis tient le cadre par deux points
      const fil = new Fil(attache, (l, h) => {
        const c = l / 2, d = Math.min(l * .24, 90);
        return `M${premiere ? -900 : 0} 20L0 20Q${l * .25} 18 ${c} 9Q${l * .75} 18 ${l} 20${derniere ? 'l900 0' : ''}M${c - d} ${h}L${c} 9L${c + d} ${h}`;
      });
      fil.chemin.style.opacity = 1;
      return planche;
    }

    observer() { this.planches.forEach((planche) => this.observateur.observe(planche)); }

    cacher() {
      this.observateur.disconnect();
      this.planches.forEach((planche) => planche.classList.remove('vue'));
      this.liste.scrollLeft = 0;
    }

    avancer(sens) {
      const but = borner(this.actuelle + sens, 0, this.planches.length - 1);
      const planche = this.planches[but];
      this.liste.scrollTo({
        left: planche.offsetLeft - (this.liste.clientWidth - planche.offsetWidth) / 2,
        behavior: mouvementReduit.matches ? 'auto' : 'smooth',
      });
    }

    surDefilement() {
      if (this.enAttente) return;
      this.enAttente = true;
      requestAnimationFrame(() => {
        this.enAttente = false;
        const centre = this.liste.scrollLeft + this.liste.clientWidth / 2;
        const auDebut = this.liste.scrollLeft < 8;
        const aLaFin = this.liste.scrollLeft > this.liste.scrollWidth - this.liste.clientWidth - 8;
        let proche = 0, ecartMin = Infinity;
        this.planches.forEach((planche, i) => {
          const milieu = planche.offsetLeft + planche.offsetWidth / 2;
          const ecart = Math.abs(milieu - centre);
          if (ecart < ecartMin) { ecartMin = ecart; proche = i; }
          // Profondeur légère : la photographie glisse un peu moins vite que son cadre
          const image = $('.photo img', planche);
          if (image && !mouvementReduit.matches) {
            const decalage = borner((milieu - centre) / this.liste.clientWidth, -1, 1);
            image.style.transform = `translate3d(${(-decalage * 2.6).toFixed(2)}%, 0, 0) scale(1.055)`;
          }
        });
        this.actuelle = auDebut ? 0 : aLaFin ? this.planches.length - 1 : proche;
        this.afficherPosition();
      });
    }

    afficherPosition() {
      this.position.textContent = `${this.actuelle + 1} sur ${this.planches.length}`;
      this.boutons[0].disabled = this.actuelle === 0;
      this.boutons[1].disabled = this.actuelle === this.planches.length - 1;
    }
  }


  /* 9. SCÈNES
     Chaque scène a : un titre (sommaire), une ambiance éventuelle,
     preparer() appelée une seule fois, et jouer() qui raconte la scène.
     ======================================================================== */

  /** Positions des lumières sur les sapins du paysage (repère 1600 x 600 de foret-proche.svg). */
  const LUMIERES_SAPINS = [
    [614, 322], [627, 337], [607, 352], [625, 367], [603, 382], [634, 397], [608, 412], [637, 427], [597, 442], [673, 369],
    [683, 386], [667, 402], [682, 418], [663, 434], [691, 450], [572, 361], [583, 377], [565, 392], [581, 408], [562, 423],
    [590, 438], [566, 454], [923, 356], [934, 372], [916, 387], [932, 403], [913, 418], [941, 433], [917, 449], [981, 312],
    [995, 328], [973, 344], [992, 359], [970, 375], [1002, 391], [975, 407], [1006, 423], [963, 438], [1037, 367], [1048, 384],
    [1030, 402], [1047, 419], [1026, 436], [1056, 453], [516, 333], [529, 352], [508, 371], [528, 390], [504, 408], [538, 427],
    [509, 446], [1094, 337], [1107, 355], [1087, 373], [1105, 391], [1083, 409], [1115, 427], [1087, 445],
  ];

  /** Montre l'invitation à continuer. */
  function inviter(scene) {
    const suite = $('[data-suite]', scene);
    suite.classList.add('prete');
    Suivi.voir(suite);
  }

  /** Début commun aux cinq questions : la question seule, au centre de l'écran. */
  async function poserQuestion(scene, silence = 900) {
    const tete = $('.tete', scene);
    scene.dataset.etape = 'question';
    tete.style.setProperty('--centre', '0px');
    const boite = tete.getBoundingClientRect();
    const zone = scene.getBoundingClientRect();
    tete.style.setProperty('--centre', `${Math.round(zone.top + zone.height * .47 - (boite.top + boite.height / 2))}px`);
    await attendre(350);
    await Textes.reveler($('.question', scene).matches('[data-texte]') ? $('.question', scene) : $('.question [data-texte]', scene));
    await attendre(silence);
  }

  /** La question monte et laisse la place à la réponse. */
  async function annoncerReponse(scene) {
    scene.dataset.etape = 'reponse';
    await attendre(900);
  }

  const Scenes = {

    /* ----- La porte de Noël ----- */
    porte: {
      titre: 'La porte de Noël',
      ambiance: 'neige',
      preparer(scene) {
        this.phrases = C.porte.phrases.map((texte) => Textes.composer(html('p', { className: 'porte__phrase' }), texte));
        $('.porte__phrases', scene).append(...this.phrases);
        this.fil = new Fil($('#fil-porte'), (l, h) => `M-10 6Q${l / 2} ${h * 1.62} ${l + 10} 6`);

        // Guirlande du toit et lumières dans les arbres : éteintes jusqu'au toucher
        const point = (x, y, rayon, delai) => {
          const groupe = svg('g', { class: 'lueur', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
          groupe.style.setProperty('--d', `${Math.round(delai)}ms`);
          groupe.append(svg('circle', { r: rayon * 3.4, fill: '#FFD98A', opacity: .2 }), svg('circle', { r: rayon, fill: '#FFF0C4' }));
          return groupe;
        };
        const toit = $('.guirlande-toit', scene);
        for (let i = 0; i <= 14; i++) {
          const x = 724 + (152 / 14) * i;
          toit.append(point(x, 368 + Math.abs(x - 800) * .775, 1.5, i * 55));
        }
        const arbres = $('.lueurs', scene);
        LUMIERES_SAPINS.forEach(([x, y], i) => arbres.append(point(x, y, 1.7 + (i % 3) * .35, 300 + (i * 397) % 1200)));
      },
      async jouer(scene) {
        const etiquette = $('#ouvrir');
        scene.dataset.etape = 'attente';
        Textes.ajuster($('.porte__nom', scene));
        await attendre(900);
        await Textes.reveler($('.porte__nom', scene));
        for (const phrase of this.phrases) {
          await Textes.reveler(phrase);
          await attendre(1300);
          phrase.classList.add('partie');
          await attendre(550);
        }
        this.fil.tracer(1300).catch(() => {});
        await Textes.reveler($('.porte__invitation', scene));
        etiquette.classList.add('prete');
        await attendre(900);
        $('#reprendre').hidden = !Navigation.repriseDisponible();
      },
      /** Les lumières s'allument, la porte s'ouvre, on avance vers la chaleur. */
      async ouvrir(scene) {
        if (scene.dataset.etape === 'ouvre') return;
        Rythme.quitter();
        Rythme.immediat = false;
        scene.classList.remove('sans-attente');
        if (C.musique.demarrerAvecLaSurprise) Musique.lancer();
        Photos.precharger();
        try {
          if (!mouvementReduit.matches) {
            scene.dataset.etape = 'ouvre';
            await attendre(3750 / Rythme.facteur); // durée calée sur les transitions CSS de l'entrée
          }
          Navigation.aller('lettre', { passage: 'fondu' });
        } catch (erreur) { signaler(erreur, scene); }
      },
    },

    /* ----- La lettre ----- */
    lettre: {
      titre: 'La lettre',
      preparer() {
        this.fil = new Fil($('#fil-lettre'), (l, h) => {
          const x = Math.min(l * .42, 520), y = h * .55;
          return `M-10 ${y + 6}C${x * .4} ${y - 14} ${x * .7} ${y + 16} ${x} ${y}c34 -12 46 -40 22 -42c-24 -2 -26 40 12 44C${x + 120} ${y + 8} ${l * .8} ${y - 14} ${l + 10} ${y - 4}`;
        });
      },
      async jouer(scene) {
        Textes.ajuster($('.lettre__titre', scene));
        await attendre(500);
        await Textes.reveler($('.lettre__titre', scene));
        await Textes.reveler($('.lettre__sous-titre', scene));
        this.fil.tracer(1500).catch(() => {});
        await attendre(700);
        await Textes.reveler($('.lettre__texte', scene));
        inviter(scene);
      },
    },

    /* ----- Question 1 : une ampoule par qualité ----- */
    aime: {
      titre: "J'aime en toi",
      preparer(scene) {
        const hote = $('.aime__phrases', scene);
        this.phrases = C.aime.phrases.map((texte) => {
          const phrase = Textes.composer(document.createElement('span'), texte);
          hote.append(phrase, ' ');
          return phrase;
        });
        const guirlande = $('#fil-aime');
        this.ampoules = this.phrases.map(() => {
          const groupe = svg('g', { class: 'ampoule' });
          groupe.append(
            svg('circle', { class: 'lumiere', cy: 12, r: 15 }),
            svg('path', { class: 'verre', d: 'M0 3c4.4 3.4 5.6 6.6 5.6 9.4a5.6 5.6 0 0 1-11.2 0C-5.6 9.6-4.4 6.4 0 3z' }),
            svg('path', { class: 'culot', d: 'M-2.4 -1h4.8v5h-4.8z' }),
          );
          return groupe;
        });
        this.fil = new Fil(guirlande, (l) => {
          const vagues = l < 640 ? 3 : 5, pas = (l + 20) / vagues;
          let d = 'M-10 4';
          for (let i = 0; i < vagues; i++) d += `q${pas / 2} ${l < 640 ? 42 : 60} ${pas} 0`;
          return d;
        }, {
          apres: ({ chemin, longueur }) => this.ampoules.forEach((ampoule, i) => {
            const p = chemin.getPointAtLength(longueur * (i + .5) / this.ampoules.length);
            ampoule.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
          }),
        });
        guirlande.append(...this.ampoules);
      },
      async jouer(scene) {
        this.ampoules.forEach((ampoule) => { ampoule.style.opacity = 0; });
        await poserQuestion(scene, 500);
        this.ampoules.forEach((ampoule, i) => {
          ampoule.style.transition = `opacity .5s ${280 + i * 85}ms`;
          ampoule.style.opacity = 1;
        });
        await this.fil.tracer(1300, 'ease-in-out');
        await annoncerReponse(scene);
        for (const [i, phrase] of this.phrases.entries()) {
          this.ampoules[i].classList.add('allumee');
          await Textes.reveler(phrase);
        }
        await attendre(700);
        await this.remettreEnPlace($('.aime__final', scene));
        await attendre(400);
        inviter(scene);
      },
      /** « Le mot qu'il faut, à la place qu'il faut » : les mots partent en désordre et trouvent leur place. */
      async remettreEnPlace(phrase) {
        const mots = $$('.mot', phrase);
        Suivi.voir(phrase);
        if (!Rythme.sansMouvement) {
          const places = mots.map((mot) => mot.getBoundingClientRect());
          mots.forEach((mot, i) => {
            const depart = places[(i * 5 + 4) % mots.length], arrivee = places[i];
            const ecart = `translate(${depart.left + depart.width / 2 - arrivee.left - arrivee.width / 2}px, ${depart.top - arrivee.top}px)`;
            mot.animate(
              [{ opacity: 0, transform: ecart }, { opacity: .5, transform: ecart, offset: .28 }, { opacity: 1, transform: 'none' }],
              { duration: 2300 * Rythme.facteur, delay: i * 35, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'backwards' },
            );
          });
        }
        phrase.classList.add('visible');
        await attendre(2700);
        mots.forEach((mot) => mot.getAnimations().forEach((animation) => animation.finish()));
      },
    },

    /* ----- Question 2 : un nœud se défait ----- */
    admire: {
      titre: "J'admire en toi",
      preparer(scene) {
        const etapes = $('.admire__etapes', scene);
        this.etapes = C.admire.etapes.map((texte, rang) => {
          const ligne = Textes.composer(html('p', { className: 'admire__etape' }), texte);
          ligne.style.setProperty('--rang', rang);
          etapes.append(ligne);
          return ligne;
        });
        this.paragraphes = Textes.paragraphes($('.admire__paragraphes', scene), C.admire.paragraphes);

        // Pelote (nouement = 1) qui devient une ligne droite (nouement = 0)
        this.nouement = 1;
        this.fil = new Fil($('#fil-admire'), (l, h) => {
          const n = 420, rayon = Math.min(l * .2, 105);
          let d = '';
          for (let i = 0; i <= n; i++) {
            const t = i / n;
            const dans = borner((t - .06) / .88, 0, 1);
            const rampe = (v) => v * v * (3 - 2 * v);
            const fenetre = rampe(Math.min(dans / .26, 1)) * rampe(Math.min((1 - dans) / .26, 1)) * this.nouement;
            const angle = dans * Math.PI * 2 * 7;                 // sept tours de pelote...
            const pivot = dans * Math.PI * 1.7;                   // ... dont l'inclinaison tourne
            const a = Math.cos(angle) * rayon, b = Math.sin(angle) * rayon * .5;
            const x = -10 + t * (l + 20), y = h * .6;
            const px = l / 2 + a * Math.cos(pivot) - b * Math.sin(pivot);
            const py = y + rayon * 1.15 + a * Math.sin(pivot) + b * Math.cos(pivot);
            d += `${i ? 'L' : 'M'}${(x + (px - x) * fenetre).toFixed(1)} ${(y + (py - y) * fenetre).toFixed(1)}`;
          }
          return d;
        });

        // La tête du robot : le même fil, à angles droits
        this.filRobot = new Fil($('#fil-robot'), (l, h) => {
          const x = Math.round($('.robot', scene).getBoundingClientRect().left) + 32, y = h - 8;
          this.yeux.forEach((oeil, i) => { oeil.setAttribute('x', x + (i ? 7 : -15)); oeil.setAttribute('y', y - 28); });
          return `M-10 ${y}H${x - 28}V14H${x}V3V14H${x + 28}V${y}H${l + 10}`;
        });
        this.yeux = [0, 1].map(() => svg('rect', { class: 'oeil', width: 8, height: 9 }));
        $('#fil-robot').append(...this.yeux);

        const phrase = $('.robot__phrase', scene);
        this.tape = html('span', { className: 'fait' });
        this.aVenir = html('span', { className: 'a-venir' });
        phrase.append(this.tape, this.aVenir);
      },
      ecrire(nombre) {
        const texte = typographier(C.admire.robot);
        this.tape.textContent = texte.slice(0, nombre);
        this.aVenir.textContent = texte.slice(nombre);
      },
      async jouer(scene) {
        const robot = $('.robot', scene);
        this.nouement = 1;
        this.ecrire(0);
        scene.dataset.etape = 'question';
        this.fil.tracer(2000).catch(() => {});
        await poserQuestion(scene, 500);
        await Rythme.progresser(1700, (p) => { this.nouement = 1 - adoucir(p); this.fil.ajuster(); });
        await annoncerReponse(scene);
        for (const etape of this.etapes) await Textes.reveler(etape);
        for (const paragraphe of this.paragraphes) await Textes.reveler(paragraphe);
        await attendre(500);
        Suivi.voir(robot);
        await this.filRobot.tracer(1100);
        robot.classList.add('reveille', 'tape');
        const longueur = typographier(C.admire.robot).length;
        await Rythme.progresser(longueur * 52, (p) => this.ecrire(Math.round(p * longueur)));
        await attendre(1100);
        robot.classList.remove('tape');
        inviter(scene);
      },
    },

    /* ----- Question 3 : le fil écrit le surnom ----- */
    momie: {
      titre: 'Momie',
      preparer(scene) {
        this.paragraphes = Textes.paragraphes($('.momie__paragraphes', scene), C.momie.paragraphes);
        this.paragraphes.forEach((p) => p.classList.toggle('contraste', $$(':scope > em', p).length > 1));

        // Le tracé existe pour « Momie ». Avec un autre surnom, on utilise l'écriture manuscrite.
        this.dessine = C.surnom.trim().toLowerCase() === 'momie';
        const trace = $('.surnom__trace', scene);
        trace.toggleAttribute('hidden', !this.dessine);
        $('.tete', scene).classList.toggle('trace-active', this.dessine);
        this.trace = new Fil(trace, null, { cadre: [1520, 430], chemin: $('path', trace) });

        const nombre = borner(Number(C.momie.noeuds) || 0, 0, 40);
        this.noeuds = Array.from({ length: nombre }, () => svg('circle', { class: 'noeud', r: 5 }));
        const hote = $('#fil-noeuds');
        hote.toggleAttribute('hidden', nombre === 0);
        this.fil = new Fil(hote, (l, h) => {
          const largeur = Math.min(l - 72, 560);
          this.noeuds.forEach((noeud, i) => {
            noeud.setAttribute('cx', (l - largeur) / 2 + (largeur * i) / Math.max(nombre - 1, 1));
            noeud.setAttribute('cy', h / 2);
          });
          return `M-10 ${h / 2}H${l + 10}`;
        });
        hote.append(...this.noeuds);
      },
      async jouer(scene) {
        await poserQuestion(scene, 150);
        if (this.dessine) {
          await this.trace.tracer(3000, 'cubic-bezier(.45, .05, .4, 1)');
          $('.surnom__trace', scene).classList.add('ecrit');
        } else {
          $('.surnom__texte', scene).classList.add('visible');
          await attendre(1900);
        }
        await attendre(1100);
        await annoncerReponse(scene);
        for (const paragraphe of this.paragraphes) {
          await Textes.reveler(paragraphe);
          await attendre(250);
        }
        if (this.noeuds.length) {
          Suivi.voir($('#fil-noeuds'));
          await this.fil.tracer(700);
          for (const noeud of this.noeuds) { noeud.classList.add('noue'); await attendre(130); }
          await attendre(500);
        }
        inviter(scene);
      },
    },

    /* ----- Question 4 : deux mots et leur reflet ----- */
    mots: {
      titre: 'En deux mots',
      preparer() {
        this.fil = new Fil($('#fil-mots'), (l) => `M-4 1H${l + 4}`);
      },
      async jouer(scene) {
        const [haut, bas] = $$('.miroir__mot', scene);
        for (const mot of [haut, bas]) {
          const texte = mot.firstElementChild;
          mot.style.fontSize = '';
          const place = mot.clientWidth - 40;
          if (texte.offsetWidth > place) mot.style.fontSize = `${(parseFloat(getComputedStyle(mot).fontSize) * place) / texte.offsetWidth}px`;
        }
        await poserQuestion(scene, 1100);
        await annoncerReponse(scene);
        await this.fil.tracer(1200);
        await attendre(200);
        haut.classList.add('visible');
        await attendre(1700);
        $('.miroir__liaison', scene).classList.add('visible');
        await attendre(700);
        bas.classList.add('visible');
        await attendre(2300);
        inviter(scene);
      },
    },

    /* ----- Question 5 : le jour se lève ----- */
    voeux: {
      titre: 'Mes vœux pour toi',
      ambiance: 'lueurs',
      preparer(scene) {
        this.paragraphes = Textes.paragraphes($('.voeux__paragraphes', scene), C.voeux.paragraphes);
        this.fil = new Fil($('#fil-voeux'), (l) => `M-4 1H${l + 4}`);
      },
      async jouer(scene) {
        const horizon = $('.horizon', scene);
        await poserQuestion(scene, 700);
        scene.classList.add('leve');
        document.body.dataset.encre = 'foncee';
        await attendre(900);
        await annoncerReponse(scene);
        await attendre(500);
        for (const paragraphe of this.paragraphes) {
          await Textes.reveler(paragraphe);
          await attendre(650);
        }
        await attendre(900);
        Suivi.amener(horizon, 0);
        await this.fil.tracer(1100);
        horizon.classList.add('leve');
        await attendre(1300);
        await Textes.reveler($('.voeux__final', scene));
        await attendre(900);
        inviter(scene);
      },
    },

    /* ----- Ses photographies ----- */
    toi: {
      titre: 'Toi',
      disponible: async () => (await Photos.disponibles(C.toi.photos)).length > 0,
      async preparer(scene) {
        this.galerie = new Galerie($('[data-galerie="toi"]', scene), await Photos.disponibles(C.toi.photos));
      },
      async jouer(scene) {
        this.galerie.cacher();
        await attendre(300);
        await Textes.reveler($('.toi__titre', scene));
        await Textes.reveler($('.manuscrit', scene));
        this.galerie.observer();
        await attendre(2600);
        inviter(scene);
      },
    },

    /* ----- Nous : quatre mises en scène au choix ----- */
    nous: {
      titre: 'Nous',
      async preparer(scene) {
        const hote = $('.nous__images', scene);
        const photos = await Photos.disponibles(C.nous.photos);
        this.paragraphes = Textes.paragraphes($('.nous__paragraphes', scene), C.nous.paragraphes);
        this.galerie = null;
        hote.hidden = photos.length === 0;
        if (photos.length) (this.misesEnScene[C.nous.miseEnScene] ?? this.misesEnScene.affiche).call(this, hote, photos);

        // Deux fils, partis de deux endroits, qui n'en font plus qu'un
        const brin = (sens) => (l, h) => {
          let d = '';
          for (let i = 0; i <= 90; i++) {
            const t = i / 90, x = -10 + t * (l + 20);
            const y = h / 2 + sens * (Math.cos(t * Math.PI * 7) * (h * .44) * (1 - t) ** 1.8);
            d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
          }
          return d;
        };
        this.fils = [1, -1].map((sens) => new Fil($('#fil-nous'), brin(sens)));
      },
      misesEnScene: {
        'affiche'(hote, photos) {
          const [principale, ...autres] = photos;
          const fond = Photos.creer(principale);
          fond.classList.add('affiche__fond');
          const element = (classe, delai, ...contenu) => {
            const bloc = html('div', { className: `${classe} revele` }, ...contenu);
            bloc.style.setProperty('--d', `${delai}ms`);
            return bloc;
          };
          const bas = html('div', { className: 'affiche__bas' },
            element('affiche__titre', 900, typographier(C.nous.titre)),
            element('affiche__accroche', 1500, typographier(C.nous.accroche)));
          if (autres.length) bas.append(element('affiche__bandeau', 2000, ...autres.slice(0, 3).map((photo) => Photos.creer(photo))));
          bas.append(element('affiche__generique', 2400, typographier(C.nous.generique)));
          hote.append(html('div', { className: 'affiche a-devoiler' }, fond, bas));
        },
        'collage'(hote, photos) {
          const collage = html('div', { className: 'collage' }, html('h3', { textContent: typographier(C.nous.titre), ariaHidden: 'true' }));
          photos.forEach((photo) => {
            const element = Photos.creer(photo);
            element.classList.add('a-devoiler');
            collage.append(element);
          });
          hote.append(collage);
        },
        'grande-photo'(hote, photos) {
          hote.append(html('div', { className: 'grande a-devoiler' }, Photos.creer(photos[0]), html('h3', { textContent: typographier(C.nous.titre), ariaHidden: 'true' })));
        },
        'galerie'(hote, photos) {
          const zone = hote.appendChild(document.createElement('div'));
          this.galerie = new Galerie(zone, photos);
        },
      },
      async jouer(scene) {
        const aDevoiler = $$('.a-devoiler', scene);
        aDevoiler.forEach((element) => element.classList.remove('vue'));
        this.galerie?.cacher();
        await attendre(400);
        this.galerie?.observer();
        for (const element of aDevoiler) { element.classList.add('vue'); await attendre(450); }
        // On laisse le temps de regarder ; si elle descend d'elle-même, le texte commence aussitôt
        const mots = $('.nous__mots', scene);
        if (aDevoiler.length || this.galerie) await Suivi.avantDeLire(mots, this.galerie ? 4000 * this.galerie.photos.length : 4200);
        Suivi.amener(mots);
        this.fils[0].tracer(2200).catch(() => {});
        await this.fils[1].tracer(2200);
        for (const paragraphe of this.paragraphes) {
          await Textes.reveler(paragraphe);
          await attendre(500);
        }
        inviter(scene);
      },
    },

    /* ----- Le dernier message : le fil dessine le sapin ----- */
    finale: {
      titre: 'Le dernier message',
      ambiance: 'neige',
      preparer(scene) {
        this.paragraphes = Textes.paragraphes($('.finale__paragraphes', scene), C.finale.paragraphes);
        const hote = $('#fil-finale');
        const NOMBRE = 24;
        const teintes = ['#FFE3A3', '#F7F0E1', '#D9505C'];
        this.boules = Array.from({ length: NOMBRE }, (_, i) => {
          const boule = svg('g', { class: 'boule' });
          boule.append(svg('circle', { class: 'lumiere', r: 13, fill: i % 3 === 2 ? teintes[2] : teintes[0] }), svg('circle', { r: 4.2, fill: teintes[i % 3] }));
          return boule;
        });
        // Un seul trait, de l'étoile jusqu'au pied : chaque rang s'élargit
        this.fil = new Fil(hote, () => {
          const rangs = 7;
          let d = 'M150 30', x = 150, y = 30;
          for (let i = 1; i <= rangs; i++) {
            const nx = 150 + (i % 2 ? 1 : -1) * (10 + i * 13.6), ny = 38 + i * 38.5;
            d += `C${x + (nx - x) * .2} ${y + 26} ${x + (nx - x) * .72} ${ny + 12} ${nx} ${ny}`;
            x = nx; y = ny;
          }
          return `${d}C${x - 20} ${y + 26} 172 326 150 344`;
        }, {
          cadre: [300, 360],
          apres: ({ chemin, longueur }) => this.boules.forEach((boule, i) => {
            const p = chemin.getPointAtLength(longueur * (.05 + (.88 * i) / (NOMBRE - 1)));
            boule.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
          }),
        });
        this.sol = new Fil(hote, () => 'M150 344C110 356 40 346 -40 346S-900 352 -2700 346', { cadre: [300, 360] });
        const etoile = svg('path', { class: 'etoile', d: 'M150 4c1.8 12 5 15.500 17 17.500c-12 2-15.200 5.500-17 17.500c-1.800-12-5-15.500-17-17.500c12-2 15.200-5.500 17-17.500z' });
        hote.append(...this.boules, etoile);
      },
      async jouer(scene) {
        const sapin = $('.sapin', scene);
        const duree = 3400;
        scene.dataset.etape = 'sapin';
        await attendre(700);
        sapin.classList.add('dessine');
        this.fil.tracer(duree, 'linear').catch(() => {});
        await Rythme.progresser(duree, (p) => this.boules.forEach((boule, i) => {
          boule.classList.toggle('allumee', p >= .05 + (.88 * i) / (this.boules.length - 1));
        }));
        this.sol.tracer(1500).catch(() => {});
        await attendre(1100);
        scene.dataset.etape = 'message';
        await attendre(1400);
        await Textes.reveler($('.finale__adresse', scene));
        for (const [i, paragraphe] of this.paragraphes.entries()) {
          if (i === this.paragraphes.length - 1) sapin.classList.add('brille');
          await Textes.reveler(paragraphe);
          await attendre(450);
        }
        await attendre(500);
        await Textes.reveler($('.finale__souhait', scene));
        Ambiance.apaiser();
        await attendre(500);
        await Textes.reveler($('.finale__signature', scene));
        $('.finale__signataire', scene).classList.add('prete');
        await attendre(3200);
        const recommencer = $('#recommencer');
        recommencer.classList.add('prete');
        Suivi.voir(recommencer);
      },
    },
  };


  /* 10. NAVIGATION
     ======================================================================== */

  /** En cas d'imprévu, rien ne doit bloquer la lecture : on montre toute la scène. */
  function signaler(erreur, scene) {
    if (erreur instanceof SceneQuittee) return;
    console.error(erreur);
    $$('[data-texte], .texte, .texte > *, .admire__etape', scene).forEach((element) => element.classList.add('visible', 'immediat'));
    if (scene.classList.contains('scene--question')) scene.dataset.etape = 'reponse';
    $$('[data-suite], .etiquette, .recommencer', scene).forEach((bouton) => bouton.classList.add('prete'));
  }

  const Navigation = (() => {
    const ORDRE = Object.keys(Scenes);
    const CLE = 'le-fil-d-or';
    const vues = new Set();
    const pretes = new Set();
    const passage = $('.passage');
    let actuelle = null;
    let enPassage = false;

    // Seul le numéro de la dernière scène est gardé, dans ce navigateur uniquement
    const memoire = {
      lire() { try { return Number(localStorage.getItem(CLE)) || 0; } catch { return 0; } },
      ecrire(rang) { try { localStorage.setItem(CLE, rang); } catch { /* navigation privée : tant pis */ } },
    };
    const rangSauve = memoire.lire();
    let plusLoin = 0;

    /** Remet une scène dans son état de départ. */
    function reinitialiser(scene) {
      $$('.visible, .immediat, .prete, .partie, .allumee, .leve, .noue, .ecrit, .reveille, .tape, .brille, .dessine', scene)
        .forEach((e) => e.classList.remove('visible', 'immediat', 'prete', 'partie', 'allumee', 'leve', 'noue', 'ecrit', 'reveille', 'tape', 'brille', 'dessine'));
      scene.classList.remove('leve');
      delete scene.dataset.etape;
      const { fil, trace, filRobot, fils = [], sol } = Scenes[scene.id];
      [fil, trace, filRobot, sol, ...fils].forEach((f) => f?.cacher());
    }

    /** Transition : un fil de lumière traverse l'écran, puis la scène s'ouvre le long du fil. */
    async function ouvrirSur(scene, type) {
      const pause = (animation) => animation.finished.catch(() => {});
      if (type === 'aucun') { scene.hidden = false; return; }
      if (type === 'fondu' || mouvementReduit.matches) {
        scene.hidden = false;
        await pause(scene.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: 'ease' }));
        return;
      }
      const cinema = 'cubic-bezier(.65, 0, .25, 1)';
      await pause(passage.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: 480, easing: cinema }));
      scene.hidden = false;
      passage.animate([{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: 900 });
      await pause(scene.animate([{ clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 850, easing: cinema }));
    }

    async function aller(id, { passage: type = 'fil', historique = true } = {}) {
      if (enPassage || id === actuelle || !Scenes[id]) return;
      enPassage = true;
      Rythme.quitter();
      const scene = document.getElementById(id);
      const ancienne = actuelle && document.getElementById(actuelle);
      const definition = Scenes[id];
      try {
        if (!pretes.has(id)) { await definition.preparer?.(scene); pretes.add(id); }
        reinitialiser(scene);
        Rythme.immediat = vues.has(id);
        scene.classList.toggle('sans-attente', Rythme.immediat);
        scene.classList.add('dessus');
        document.body.dataset.encre = scene.dataset.encre;
        await ouvrirSur(scene, type);
        if (ancienne) ancienne.hidden = true;
        scene.classList.remove('dessus');
        if (ancienne) reinitialiser(ancienne);

        actuelle = id;
        const rang = ORDRE.indexOf(id);
        plusLoin = Math.max(plusLoin, rang);
        if (rang > 0) memoire.ecrire(plusLoin);
        document.documentElement.style.setProperty('--avancee', rang / (ORDRE.length - 1));
        $('#bouton-sommaire').hidden = rang === 0;
        if (historique) { try { history.pushState({ scene: id }, ''); } catch { /* cadre restreint */ } }

        Ambiance.installer(scene, definition.ambiance);
        Suivi.recommencer(scene);
        const titre = $('h1, h2', scene);
        titre.tabIndex = -1;
        if (rang > 0) titre.focus({ preventScroll: true });
      } catch (erreur) {
        scene.hidden = false;
        actuelle = id;
        signaler(erreur, scene);
      } finally {
        enPassage = false;
      }

      try {
        await definition.jouer(scene);
        vues.add(id);
      } catch (erreur) { signaler(erreur, scene); }
    }

    /** Scène suivante, en sautant celle des portraits si aucune photo n'est disponible. */
    async function suivante() {
      let rang = ORDRE.indexOf(actuelle) + 1;
      while (Scenes[ORDRE[rang]]?.disponible && !(await Scenes[ORDRE[rang]].disponible())) rang += 1;
      if (ORDRE[rang]) aller(ORDRE[rang]);
    }

    async function precedente() {
      let rang = ORDRE.indexOf(actuelle) - 1;
      while (Scenes[ORDRE[rang]]?.disponible && !(await Scenes[ORDRE[rang]].disponible())) rang -= 1;
      if (ORDRE[rang]) aller(ORDRE[rang], { passage: 'fondu' });
    }

    const Sommaire = {
      fenetre: $('#sommaire'),
      async ouvrir() {
        const lignes = [];
        for (const [rang, id] of ORDRE.entries()) {
          if (rang > plusLoin) break;
          if (Scenes[id].disponible && !(await Scenes[id].disponible())) continue;
          const bouton = html('button', { type: 'button', textContent: typographier(id === 'momie' ? C.surnom : Scenes[id].titre) });
          if (id === actuelle) bouton.setAttribute('aria-current', 'step');
          bouton.addEventListener('click', () => { this.fenetre.close(); aller(id, { passage: 'fondu' }); });
          lignes.push(html('li', {}, bouton));
        }
        $('ol', this.fenetre).replaceChildren(...lignes);
        $('.sommaire__note', this.fenetre).hidden = plusLoin === ORDRE.length - 1;
        this.fenetre.showModal();
      },
    };

    return {
      aller, suivante, precedente, Sommaire,
      get actuelle() { return actuelle; },
      get scene() { return document.getElementById(actuelle); },
      repriseDisponible: () => plusLoin === 0 && rangSauve > 1,
      reprendre() { plusLoin = rangSauve; Photos.precharger(); aller(ORDRE[rangSauve] ?? 'lettre', { passage: 'fondu' }); },
      recommencer() { vues.clear(); aller('porte', { passage: 'fondu' }); },
    };
  })();


  /* 11. ÉVÉNEMENTS ET DÉMARRAGE
     ======================================================================== */
  function ecouter() {
    $('#ouvrir').addEventListener('click', () => Scenes.porte.ouvrir($('#porte')));
    $('#reprendre').addEventListener('click', () => Navigation.reprendre());
    $('#recommencer').addEventListener('click', () => Navigation.recommencer());
    $('#bouton-sommaire').addEventListener('click', () => Navigation.Sommaire.ouvrir());
    $$('[data-suite]').forEach((bouton) => bouton.addEventListener('click', () => Navigation.suivante()));

    // Toucher l'écran termine l'animation en cours
    $('#experience').addEventListener('click', (e) => {
      if (!e.target.closest('button, a, .galerie')) Rythme.accelerer();
    });

    // Fenêtres : bouton Fermer ou toucher à côté
    $$('dialog').forEach((fenetre) => fenetre.addEventListener('click', (e) => {
      if (e.target === fenetre || e.target.closest('[data-fermer]')) fenetre.close();
    }));

    // Le défilement accompagne les mots qui apparaissent
    $$('.defile').forEach((zone) => {
      zone.addEventListener('animationstart', (e) => { if (e.animationName === 'mot') Suivi.voir(e.target, .3); });
      for (const geste of ['wheel', 'touchmove']) zone.addEventListener(geste, () => requestAnimationFrame(() => Suivi.gesteManuel(zone)), { passive: true });
    });

    document.addEventListener('keydown', (e) => {
      if ($('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
      const galerie = e.target.closest?.('.galerie-hote') || Navigation.actuelle === 'toi' ? Scenes[Navigation.actuelle]?.galerie : null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const sens = e.key === 'ArrowRight' ? 1 : -1;
        e.preventDefault();
        if (galerie) galerie.avancer(sens);
        else if (sens < 0) Navigation.precedente();
        else if ($('[data-suite].prete', Navigation.scene)) Navigation.suivante();
        else Rythme.accelerer();
      } else if (e.key === ' ' && !e.target.closest('button')) {
        e.preventDefault();
        Rythme.accelerer();
      }
    });

    // Bouton Retour du téléphone : on revient à la scène précédente
    addEventListener('popstate', (e) => {
      $$('dialog[open]').forEach((fenetre) => fenetre.close());
      Navigation.aller(e.state?.scene ?? 'porte', { passage: 'fondu', historique: false });
    });

    // Après une rotation de l'écran, les grands titres se réajustent
    let attente = 0;
    addEventListener('resize', () => {
      clearTimeout(attente);
      attente = setTimeout(() => $$('.porte__nom, .lettre__titre', Navigation.scene ?? document).forEach((titre) => Textes.ajuster(titre)), 200);
    });
  }

  async function demarrer() {
    document.title = typographier(C.reglages.titreOnglet);
    $$('[data-simple]').forEach((element) => { element.textContent = typographier(lire(element.dataset.simple)); });
    $$('[data-texte]').forEach((element) => {
      const texte = lire(element.dataset.texte);
      if (element.hasAttribute('data-lettres')) Textes.composerLettres(element, texte); else Textes.composer(element, texte);
    });
    ecouter();
    Musique.preparer();
    try { history.replaceState({ scene: 'porte' }, ''); } catch { /* cadre restreint */ }
    // On attend les polices (au plus une seconde et demie) pour mesurer juste
    const polices = ['1em Imbue', '1em Petrona', 'italic 1em Petrona', '1em "La Belle Aurore"'].map((police) => document.fonts?.load(police));
    await Promise.race([Promise.allSettled(polices), new Promise((ok) => setTimeout(ok, 1500))]);
    Navigation.aller('porte', { passage: 'aucun', historique: false });
  }

  demarrer().catch((erreur) => console.error(erreur));
})();
