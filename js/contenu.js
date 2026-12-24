/* ==========================================================================
   CONTENU.JS : LE SEUL FICHIER À MODIFIER POUR PERSONNALISER LE SITE
   --------------------------------------------------------------------------
   Règles simples :
   1. Écris toujours ton texte entre des guillemets doubles : "comme ceci".
   2. Garde la virgule à la fin de chaque ligne.
   3. Entoure un mot d'étoiles pour le mettre en valeur : "ton *sourire*".
   4. {prenom}, {nom} et {surnom} sont remplacés automatiquement.
   5. Les apostrophes et les points de suspension sont embellis tout seuls.
   ========================================================================== */

window.CONTENU = {
  /* ---------- 1. POUR QUI ? ------------------------------------------------ */
  prenom: "Gabriella",
  nom: "KUKA",
  surnom: "Momie",

  /* ---------- 2. RÉGLAGES GÉNÉRAUX ----------------------------------------- */
  reglages: {
    // Titre affiché dans l'onglet du navigateur
    titreOnglet: "Une surprise t'attend",

    // Vitesse d'apparition des textes : 1 = normale, 0.8 = plus rapide, 1.3 = plus lente
    rythme: 1,

    // true  : les photos manquantes affichent un cadre vide avec le nom du fichier attendu
    // false : les photos manquantes disparaissent (À METTRE SUR false AVANT DE LUI ENVOYER LE SITE)
    afficherEmplacementsVides: false,
  },

  /* ---------- 3. MUSIQUE --------------------------------------------------- */
  musique: {
    fichier: "assets/audio/christmas-music.mp3",
    volume: 0.7, // de 0 (muet) à 1 (maximum)
    demarrerAvecLaSurprise: true, // true : la musique commence quand elle touche l'étiquette
  },

  /* ---------- 4. ACTE 1 : LA PORTE DE NOËL --------------------------------- */
  porte: {
    adresse: "{prenom},",
    phrases: [
      "Cette fois, je n'ai pas simplement voulu te souhaiter Joyeux Noël...",
      "J'ai voulu prendre un instant pour te rappeler à quel point tu es précieuse.",
    ],
    invitation: "Une petite surprise t'attend...",
    bouton: "Découvrir ma surprise",
  },

  /* ---------- 5. ACTE 2 : LA LETTRE ---------------------------------------- */
  lettre: {
    date: "Noël 2026",
    titre: "À {prenom} {nom}",
    sousTitre: "L'amie et la Maman que je ne mérite pas.",
    texte:
      "Certaines personnes entrent dans nos vies et deviennent, sans même le savoir, des bénédictions particulières. Aujourd'hui, j'aimerais prendre le temps de te parler de toi ; Gabriella KUKA celle dont la distance nous a rapprochée",
    suite: "Ouvrir la première question",
  },

  /* ---------- 6. ACTE 3 : LES CINQ QUESTIONS ------------------------------- */

  // Question 1. Chaque ligne allume une ampoule de la guirlande.
  // Ajoute ou retire une ligne : la guirlande s'adapte toute seule.
  aime: {
    question: "J'aime en toi...",
    phrases: [
      "Ton *franc-parler*,",
      "ton sens de la *responsabilité*,",
      "ta façon de t'organiser avec rigueur,",
      "ta réflexion et ton analyse de tous les paramètres avant chaque décision,",
      "ta capacité à trouver la meilleure solution,",
      "ta *discrétion*,",
      "l'amour que tu mets dans tes *paroles*,",
      "l'*attention* que tu portes à ma personne malgré tes agendas surchargés,",
      "ta *présence* malgré la distance,",
      "ton *sourire*,",
      "et tes répliques pendant nos conversations.",
    ],
    final: "Tu as toujours le mot qu'il faut, à la place qu'il faut.",
    suite: "Question suivante",
  },

  // Question 2. Les trois premières lignes avancent comme un raisonnement.
  admire: {
    question: "J'admire en toi...",
    etapes: [
      "Ta façon de *réfléchir* avant d'agir,",
      "d'*analyser* chaque détail avant de décider,",
      "et de *guider* les autres sans jamais imposer.",
    ],
    paragraphes: [
      "Tu ne dis jamais non, tu pousses la personne à réfléchir pour qu'elle trouve elle-même la bonne réponse.",
      "Tu es organisée et très responsable.",
    ],
    robot: "Ta mémoire est comme celle d'un robot.",
    suite: "Question suivante",
  },

  // Question 3. Le surnom est écrit par le fil d'or.
  momie: {
    question: "Pourquoi je t'appelle",
    paragraphes: [
      "C'est parce que ton caractère et ta façon de te gérer, toi et tes proches, est très responsable.",
      "Tu as *le mental d'une maman* et *la peau d'une jeune fille.*",
      "En t'observant, c'est comme si tu avais déjà vécu *10 ans* avant moi et tu t'y connais en tout.",
    ],
    noeuds: 10, // le nombre de petits nœuds (0 pour les retirer)
    suite: "Question suivante",
  },

  // Question 4. Deux mots, rien de plus.
  deuxMots: {
    question: "Si je devais te décrire en deux mots...",
    premier: "Responsable",
    liaison: "et",
    second: "Réfléchie.",
    suite: "Dernière question",
  },

  // Question 5. Le jour se lève pendant la lecture.
  voeux: {
    question: "En ce jour de Noël et pour ce nouvel an,",
    paragraphes: [
      "Je te souhaite une vie prospère, pleine de paix et de joie.",
      "Que Dieu te guide et te comble de Ses bienfaits, qu'Il t'accompagne dans toutes tes tâches et dans la réalisation de tes projets, qu'Il t'ouvre de nouvelles voies et te conduise toujours vers ton épanouissement.",
      "Que ce nouvel an soit le début d'une aventure positive, qui restera gravée dans nos vies.",
    ],
    final:
      "Continue d'être ce signe positif pour toute la communauté, et plus particulièrement pour moi.",
    suite: "Continuer",
  },

  /* ---------- 7. ACTE 4 : SES PHOTOGRAPHIES --------------------------------
     Pour ajouter une photo : copie un bloc { ... }, colle-le, change le nom.
     Pour en retirer une   : supprime son bloc { ... }.

     fichier     : le chemin de l'image
     format      : "portrait" (4:5), "paysage" (3:2) ou "carre" (1:1)
     cadrage     : la zone à garder au centre du cadre ("50% 30%" = plutôt le haut)
     legende     : une phrase manuscrite sous le cadre ("" pour ne rien écrire)
     description : décrit l'image pour les lecteurs d'écran
     ------------------------------------------------------------------------- */
  toi: {
    titre: "Toi",
    sousTitre: "Ta beauté, ta présence, tes souvenirs.",
    photos: [
      {
        fichier: "assets/images/her/her1.jpeg",
        format: "portrait",
        cadrage: "50% 35%",
        legende: "",
        description: "Portrait de {prenom}",
      },
      {
        fichier: "assets/images/her/her2.jpeg",
        format: "paysage",
        cadrage: "50% 35%",
        legende: "",
        description: "Photographie de {prenom}",
      },
      {
        fichier: "assets/images/her/her3.jpeg",
        format: "portrait",
        cadrage: "50% 35%",
        legende: "",
        description: "Photographie de {prenom}",
      },
      {
        fichier: "assets/images/her/her4.jpeg",
        format: "carre",
        cadrage: "50% 35%",
        legende: "",
        description: "Photographie de {prenom}",
      },
      {
        fichier: "assets/images/her/her5.jpeg",
        format: "portrait",
        cadrage: "50% 35%",
        legende: "",
        description: "Photographie de {prenom}",
      },
      {
        fichier: "assets/images/her/her6.jpeg",
        format: "paysage",
        cadrage: "50% 35%",
        legende: "",
        description: "Photographie de {prenom}",
      },
    ],
    suite: "Continuer",
  },

  /* ---------- 8. ACTE 5 : NOS PHOTOGRAPHIES --------------------------------
     miseEnScene, au choix :
       "affiche"      : une affiche de film (la 1re photo en grand, les suivantes en bandeau)
       "collage"      : un collage éditorial de plusieurs souvenirs
       "grande-photo" : une seule grande photographie (la 1re) avec ton texte
       "galerie"      : des cadres à faire glisser, comme pour ses portraits
     ------------------------------------------------------------------------- */
  nous: {
    miseEnScene: "affiche",
    titre: "",
    accroche: "",
    generique: "Avec toi et moi, par la grâce de l'Éternel",
    paragraphes: [
      "Je ne sais pas tout ce que les prochaines années nous réservent, mais je sais une chose : *ta présence dans ma vie est une grâce de l'Éternel.*",
      "Et si les années à venir pouvaient nous offrir encore de beaux souvenirs, de belles conversations, des sourires et cette complicité qui nous caractérise, alors j'aurais encore beaucoup de raisons de dire merci à Dieu.",
    ],
    photos: [
      {
        fichier: "assets/images/us/us.jpeg",
        format: "portrait",
        cadrage: "50% 35%",
        legende: "",
        description: "Nous deux",
      },
      {
        fichier: "assets/images/us/us2.jpg",
        format: "paysage",
        cadrage: "50% 35%",
        legende: "",
        description: "Nous deux",
      },
      {
        fichier: "assets/images/us/photo-03.jpg",
        format: "carre",
        cadrage: "50% 35%",
        legende: "",
        description: "Nous deux",
      },
      {
        fichier: "assets/images/memories/souvenir-01.jpg",
        format: "portrait",
        cadrage: "50% 35%",
        legende: "",
        description: "Un moment partagé",
      },
    ],
    suite: "Une dernière chose",
  },

  /* ---------- 9. ACTE 6 : LE DERNIER MESSAGE ------------------------------- */
  finale: {
    adresse: "À toi, {surnom},",
    paragraphes: [
      "Merci pour ta présence, ton attention, tes conseils, tes paroles et cette belle personne que tu es.",
      "Que Noël remplisse ton cœur de paix et que la nouvelle année ouvre devant toi des portes que tu n'imaginais même pas.",
      "Que Dieu veille sur toi, sur tes projets et sur tous ceux qui te sont chers.",
      "Continue de briller à ta manière.",
    ],
    souhait: "Joyeux Noël et merveilleuse année 2027.",
    signature: "Avec beaucoup d'affection.",
    signataire: "Joseph Onasambi", // ton prénom, si tu veux signer
    recommencer: "Revivre la surprise",
  },
};
