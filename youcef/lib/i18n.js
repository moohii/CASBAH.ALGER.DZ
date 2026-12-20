'use strict';

const ui = {
  en: {
    code: 'en',
    dir: 'ltr',
    htmlLang: 'en-IE',
    ogLocale: 'en_IE',
    languageName: 'English',
    otherLanguages: { fr: 'Français', ar: 'العربية' },
    nav: {
      home: 'Home',
      about: 'About',
      experience: 'Experience',
      education: 'Education',
      skills: 'Skills',
      projects: 'Projects',
      community: 'Community',
      objectives: 'Objectives',
      contact: 'Contact'
    },
    skip: 'Skip to content',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    languageLabel: 'Language',
    cta: {
      explore: 'Explore my profile',
      downloadCv: 'Download CV',
      contact: 'Start a conversation',
      viewCv: 'Download PDF CV',
      email: 'Send an email',
      linkedin: 'View LinkedIn',
      backTop: 'Back to top',
      readMore: 'Read more',
      getInTouch: 'Get in touch'
    },
    hero: {
      scroll: 'Scroll to explore',
      portraitAlt: 'Monogram portrait placeholder for Youcef',
      portraitLabel: 'Professional portrait',
      portraitNote: 'A photograph can be added privately in the dashboard.',
      availability: 'Available for opportunities',
      based: 'Based in',
      languages: 'Arabic · French · English',
      focus: 'Career development',
      open: 'Open to opportunities',
      signature: 'Professional portfolio'
    },
    section: {
      about: {
        index: '01',
        eyebrow: 'About me',
        title: 'A professional story, told with honesty.',
        kicker: 'Purpose before polish'
      },
      experience: {
        index: '02',
        eyebrow: 'Professional experience',
        title: 'A record built on trust.',
        kicker: 'Verified information only'
      },
      education: {
        index: '03',
        eyebrow: 'Education & certifications',
        title: 'Learning as a way forward.',
        kicker: 'Qualifications with care'
      },
      skills: {
        index: '04',
        eyebrow: 'Skills & languages',
        title: 'Capabilities that travel well.',
        kicker: 'Strength with humility'
      },
      projects: {
        index: '05',
        eyebrow: 'Projects & achievements',
        title: 'Work that speaks for itself.',
        kicker: 'Shared with permission'
      },
      community: {
        index: '06',
        eyebrow: 'Community & volunteering',
        title: 'A career with a wider purpose.',
        kicker: 'Contribution in practice'
      },
      objectives: {
        index: '07',
        eyebrow: 'Career objectives',
        title: 'The next chapter, in focus.',
        kicker: 'Direction with intent'
      },
      cv: {
        index: '08',
        eyebrow: 'Curriculum vitae',
        title: 'A concise professional record.',
        kicker: 'Ready when you are'
      },
      contact: {
        index: '09',
        eyebrow: 'Contact',
        title: 'Let’s start a conversation.',
        kicker: 'Open to the right opportunity'
      }
    },
    about: {
      valuesTitle: 'What guides me',
      quoteLabel: 'A personal note',
      atAGlance: 'At a glance',
      location: 'Location',
      languages: 'Languages',
      focus: 'Focus',
      availability: 'Availability',
      availabilityValue: 'Open to opportunities',
      focusValue: 'Career development & meaningful employment',
      languagesValue: 'Arabic · French · English',
      locationValue: 'Ireland',
      snapshot: 'Professional snapshot',
      readFull: 'More about my journey'
    },
    experience: {
      present: 'Present',
      achievements: 'Selected achievements',
      emptyCta: 'Start a conversation',
      current: 'Current chapter'
    },
    education: {
      emptyCta: 'Ask about my qualifications'
    },
    skills: {
      coreTitle: 'Core strengths',
      technicalTitle: 'Technical & professional skills',
      languagesTitle: 'Languages',
      noTechnical: 'Technical skills will be listed after verification.',
      languageNote: 'Note',
      selfDescribed: 'Self-described strengths',
      technicalPending: 'Technical toolkit'
    },
    projects: {
      emptyCta: 'Request work samples',
      visit: 'View project',
      projectTags: 'Focus areas'
    },
    community: {
      emptyCta: 'Connect',
      statementLabel: 'A wider purpose'
    },
    objectives: {
      currentTitle: 'Currently seeking',
      currentText: 'A professional role in Ireland where I can contribute, learn and grow.',
      openTo: 'Open to opportunities',
      learn: 'Willing to learn',
      contribute: 'Ready to contribute',
      currentTags: ['Career development', 'Meaningful employment', 'Long-term contribution']
    },
    cv: {
      subtitle: 'A clean, print-ready PDF.',
      download: 'Download PDF',
      print: 'Print-friendly format',
      updated: 'Last updated',
      verified: 'Verified information only',
      privacy: 'No sensitive personal data',
      preview: 'CV preview',
      previewName: 'Professional CV',
      previewNote: 'Profile · Objectives · Languages · Experience'
    },
    contact: {
      directTitle: 'Direct contact',
      formTitle: 'Send a message',
      name: 'Full name',
      email: 'Email address',
      subject: 'Subject',
      optional: 'Optional',
      message: 'Message',
      consent: 'I agree that my details will be used only to respond to this enquiry.',
      consentError: 'Please confirm your consent before sending.',
      consentNote: 'Please do not include sensitive personal information.',
      submit: 'Send message',
      sending: 'Sending…',
      success: 'Thank you. Your message has been received and I will respond as soon as possible.',
      error: 'Something went wrong. Please try again later.',
      emailLabel: 'Professional email',
      linkedinLabel: 'LinkedIn profile',
      notSet: 'Available on request',
      formNote: 'Your message is stored securely and used only to respond to your enquiry.',
      staticNote: 'Professional contact details will be published here once they are approved.',
      required: 'Required',
      invalidEmail: 'Please enter a valid email address.',
      tooShort: 'Please write a little more.',
      privacyLink: 'Privacy notice',
      availabilityTitle: 'Open to opportunities',
      availabilityText: 'Based in Ireland and open to professional opportunities where I can contribute, learn and grow.',
      responseTime: 'Typical response time: 2–3 working days'
    },
    footer: {
      navTitle: 'Explore',
      contactTitle: 'Connect',
      languageTitle: 'Languages',
      privacy: 'Privacy',
      copyright: 'All rights reserved.',
      note: 'A professional portfolio built with privacy in mind.',
      updated: 'Profile updated',
      backTop: 'Back to top',
      admin: 'Private dashboard'
    },
    privacy: {
      title: 'Privacy notice',
      intro: 'This portfolio is designed to share professional information while protecting personal privacy. This notice explains what information is collected, why, and how it is handled.',
      sections: [
        {
          title: 'Information collected',
          body: 'When you use the contact form, the website collects your name, email address, optional subject and message, together with the time of submission and a securely hashed version of your IP address for spam prevention. If you sign in to the private dashboard, a secure session cookie is used to keep you signed in.'
        },
        {
          title: 'How information is used',
          body: 'Contact form information is used only to respond to your enquiry and to protect the website from abuse. It is not sold, rented or used for advertising. This website does not use advertising cookies, third-party analytics or social media tracking pixels.'
        },
        {
          title: 'Legal basis and retention',
          body: 'Messages are processed on the basis of your consent and the legitimate interest of responding to professional enquiries. Messages are kept for no longer than 12 months unless a longer period is necessary to manage an ongoing professional relationship. Spam-prevention rate-limit records are short-lived. Administrator sessions expire after 12 hours.'
        },
        {
          title: 'Sensitive information',
          body: 'Please do not send passport numbers, immigration references, home addresses, exact dates of birth, banking details or private documents through this website. This portfolio is not an immigration application and does not request or publish such information.'
        },
        {
          title: 'Your rights',
          body: 'You may request access to, correction of, or deletion of your personal information, or object to its processing. You can do so by using the contact form. You also have the right to lodge a complaint with the Data Protection Commission in Ireland.'
        },
        {
          title: 'Security and hosting',
          body: 'The site uses server-side access controls, hashed administrator passwords, HTTP security headers and encrypted transport when served over HTTPS. Hosting and infrastructure providers may process technical data on behalf of the site under appropriate safeguards.'
        }
      ],
      back: 'Back to home',
      lastUpdated: 'Last updated',
      contact: 'Privacy question? Use the contact form.'
    },
    extras: {
      floatContact: {
        label: 'Contact options'
      },
      expandToggle: 'Details',
      toastCv: 'Your CV download has started.',
      toastCvPreparing: 'Preparing your CV download…'
    },
    aria: {
      mainNav: 'Main navigation',
      mobileNav: 'Mobile navigation',
      languageNav: 'Language selection',
      social: 'Social links',
      scroll: 'Scroll down',
      formStatus: 'Form status',
      adminLink: 'Open private dashboard',
      close: 'Close'
    }
  },
  fr: {
    code: 'fr',
    dir: 'ltr',
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    languageName: 'Français',
    otherLanguages: { en: 'English', ar: 'العربية' },
    nav: {
      home: 'Accueil',
      about: 'À propos',
      experience: 'Expérience',
      education: 'Formation',
      skills: 'Compétences',
      projects: 'Projets',
      community: 'Communauté',
      objectives: 'Objectifs',
      contact: 'Contact'
    },
    skip: 'Aller au contenu',
    menuOpen: 'Ouvrir le menu',
    menuClose: 'Fermer le menu',
    languageLabel: 'Langue',
    cta: {
      explore: 'Découvrir mon profil',
      downloadCv: 'Télécharger le CV',
      contact: 'Démarrer une conversation',
      viewCv: 'Télécharger le CV PDF',
      email: 'Envoyer un email',
      linkedin: 'Voir LinkedIn',
      backTop: 'Retour en haut',
      readMore: 'En savoir plus',
      getInTouch: 'Entrer en contact'
    },
    hero: {
      scroll: 'Faites défiler',
      portraitAlt: 'Portrait monogramme provisoire de Youcef',
      portraitLabel: 'Portrait professionnel',
      portraitNote: 'Une photographie peut être ajoutée en privé dans le tableau de bord.',
      availability: 'Disponible pour des opportunités',
      based: 'Basé en',
      languages: 'Arabe · Français · Anglais',
      focus: 'Développement de carrière',
      open: 'Ouvert aux opportunités',
      signature: 'Portfolio professionnel'
    },
    section: {
      about: {
        index: '01',
        eyebrow: 'À propos',
        title: 'Une histoire professionnelle racontée avec honnêteté.',
        kicker: 'Le sens avant l’apparence'
      },
      experience: {
        index: '02',
        eyebrow: 'Expérience professionnelle',
        title: 'Un parcours fondé sur la confiance.',
        kicker: 'Informations vérifiées uniquement'
      },
      education: {
        index: '03',
        eyebrow: 'Formation & certifications',
        title: 'Apprendre pour avancer.',
        kicker: 'Des qualifications avec soin'
      },
      skills: {
        index: '04',
        eyebrow: 'Compétences & langues',
        title: 'Des capacités qui voyagent bien.',
        kicker: 'La force avec humilité'
      },
      projects: {
        index: '05',
        eyebrow: 'Projets & réalisations',
        title: 'Un travail qui parle de lui-même.',
        kicker: 'Partagé avec autorisation'
      },
      community: {
        index: '06',
        eyebrow: 'Communauté & bénévolat',
        title: 'Une carrière avec un sens plus large.',
        kicker: 'La contribution en pratique'
      },
      objectives: {
        index: '07',
        eyebrow: 'Objectifs de carrière',
        title: 'Le prochain chapitre, en perspective.',
        kicker: 'Une direction avec intention'
      },
      cv: {
        index: '08',
        eyebrow: 'Curriculum vitae',
        title: 'Un parcours professionnel concis.',
        kicker: 'Prêt quand vous l’êtes'
      },
      contact: {
        index: '09',
        eyebrow: 'Contact',
        title: 'Commençons une conversation.',
        kicker: 'Ouvert à la bonne opportunité'
      }
    },
    about: {
      valuesTitle: 'Ce qui me guide',
      quoteLabel: 'Une note personnelle',
      atAGlance: 'En bref',
      location: 'Localisation',
      languages: 'Langues',
      focus: 'Objectif',
      availability: 'Disponibilité',
      availabilityValue: 'Ouvert aux opportunités',
      focusValue: 'Développement de carrière & emploi porteur de sens',
      languagesValue: 'Arabe · Français · Anglais',
      locationValue: 'Irlande',
      snapshot: 'Profil professionnel',
      readFull: 'En savoir plus sur mon parcours'
    },
    experience: {
      present: 'Aujourd’hui',
      achievements: 'Réalisations sélectionnées',
      emptyCta: 'Démarrer une conversation',
      current: 'Chapitre actuel'
    },
    education: {
      emptyCta: 'Me poser une question sur mes qualifications'
    },
    skills: {
      coreTitle: 'Forces essentielles',
      technicalTitle: 'Compétences techniques & professionnelles',
      languagesTitle: 'Langues',
      noTechnical: 'Les compétences techniques seront ajoutées après vérification.',
      languageNote: 'Note',
      selfDescribed: 'Forces que je décris moi-même',
      technicalPending: 'Boîte à outils technique'
    },
    projects: {
      emptyCta: 'Demander des exemples de travaux',
      visit: 'Voir le projet',
      projectTags: 'Domaines clés'
    },
    community: {
      emptyCta: 'Échanger',
      statementLabel: 'Un objectif plus large'
    },
    objectives: {
      currentTitle: 'Recherche actuelle',
      currentText: 'Un poste professionnel en Irlande où je peux contribuer, apprendre et évoluer.',
      openTo: 'Ouvert aux opportunités',
      learn: 'Prêt à apprendre',
      contribute: 'Prêt à contribuer',
      currentTags: ['Développement de carrière', 'Emploi porteur de sens', 'Contribution durable']
    },
    cv: {
      subtitle: 'Un PDF clair, prêt à imprimer.',
      download: 'Télécharger le PDF',
      print: 'Format adapté à l’impression',
      updated: 'Dernière mise à jour',
      verified: 'Informations vérifiées uniquement',
      privacy: 'Aucune donnée personnelle sensible',
      preview: 'Aperçu du CV',
      previewName: 'CV professionnel',
      previewNote: 'Profil · Objectifs · Langues · Expérience'
    },
    contact: {
      directTitle: 'Contact direct',
      formTitle: 'Envoyer un message',
      name: 'Nom complet',
      email: 'Adresse email',
      subject: 'Objet',
      optional: 'Facultatif',
      message: 'Message',
      consent: 'J’accepte que mes coordonnées soient utilisées uniquement pour répondre à cette demande.',
      consentError: 'Merci de confirmer votre consentement avant l’envoi.',
      consentNote: 'Merci de ne pas inclure d’informations personnelles sensibles.',
      submit: 'Envoyer le message',
      sending: 'Envoi…',
      success: 'Merci. Votre message a bien été reçu. Je vous répondrai dès que possible.',
      error: 'Une erreur est survenue. Merci de réessayer plus tard.',
      emailLabel: 'Email professionnel',
      linkedinLabel: 'Profil LinkedIn',
      notSet: 'Disponible sur demande',
      formNote: 'Votre message est stocké en toute sécurité et utilisé uniquement pour répondre à votre demande.',
      staticNote: 'Les coordonnées professionnelles seront publiées ici dès qu’elles seront approuvées.',
      required: 'Requis',
      invalidEmail: 'Veuillez saisir une adresse email valide.',
      tooShort: 'Merci d’écrire un peu plus.',
      privacyLink: 'Avis de confidentialité',
      availabilityTitle: 'Ouvert aux opportunités',
      availabilityText: 'Basé en Irlande et ouvert aux opportunités professionnelles où je peux contribuer, apprendre et évoluer.',
      responseTime: 'Délai de réponse habituel : 2 à 3 jours ouvrés'
    },
    footer: {
      navTitle: 'Explorer',
      contactTitle: 'Contact',
      languageTitle: 'Langues',
      privacy: 'Confidentialité',
      copyright: 'Tous droits réservés.',
      note: 'Un portfolio professionnel pensé pour la confidentialité.',
      updated: 'Profil mis à jour',
      backTop: 'Retour en haut',
      admin: 'Tableau de bord privé'
    },
    privacy: {
      title: 'Avis de confidentialité',
      intro: 'Ce portfolio est conçu pour partager des informations professionnelles tout en protégeant la vie privée. Cet avis explique quelles informations sont collectées, pourquoi et comment elles sont traitées.',
      sections: [
        {
          title: 'Informations collectées',
          body: 'Lorsque vous utilisez le formulaire de contact, le site collecte votre nom, votre adresse email, l’objet facultatif et votre message, ainsi que la date d’envoi et une version hachée de votre adresse IP pour prévenir le spam. Si vous vous connectez au tableau de bord privé, un cookie de session sécurisé permet de maintenir votre connexion.'
        },
        {
          title: 'Utilisation des informations',
          body: 'Les informations du formulaire de contact servent uniquement à répondre à votre demande et à protéger le site contre les abus. Elles ne sont ni vendues, ni louées, ni utilisées à des fins publicitaires. Ce site n’utilise pas de cookies publicitaires, d’outils d’analyse tiers ni de pixels de suivi social.'
        },
        {
          title: 'Base légale et conservation',
          body: 'Les messages sont traités sur la base de votre consentement et de l’intérêt légitime à répondre aux demandes professionnelles. Ils sont conservés pendant 12 mois maximum, sauf si une période plus longue est nécessaire pour gérer une relation professionnelle en cours. Les données de limitation de débit sont de courte durée. Les sessions administrateur expirent après 12 heures.'
        },
        {
          title: 'Informations sensibles',
          body: 'Merci de ne pas envoyer de numéro de passeport, de référence d’immigration, d’adresse personnelle, de date de naissance exacte, de coordonnées bancaires ou de documents privés via ce site. Ce portfolio n’est pas une demande d’immigration et ne demande ni ne publie ce type d’informations.'
        },
        {
          title: 'Vos droits',
          body: 'Vous pouvez demander l’accès, la rectification ou la suppression de vos informations personnelles, ou vous opposer à leur traitement. Pour cela, utilisez le formulaire de contact. Vous avez également le droit de déposer une réclamation auprès de la Data Protection Commission en Irlande.'
        },
        {
          title: 'Sécurité et hébergement',
          body: 'Le site utilise des contrôles d’accès côté serveur, des mots de passe administrateur hachés, des en-têtes de sécurité HTTP et un transport chiffré lorsqu’il est servi via HTTPS. Les prestataires d’hébergement et d’infrastructure peuvent traiter des données techniques pour le compte du site avec des garanties appropriées.'
        }
      ],
      back: 'Retour à l’accueil',
      lastUpdated: 'Dernière mise à jour',
      contact: 'Une question sur la confidentialité ? Utilisez le formulaire de contact.'
    },
    extras: {
      floatContact: {
        label: 'Options de contact'
      },
      expandToggle: 'Détails',
      toastCv: 'Votre téléchargement de CV a commencé.',
      toastCvPreparing: 'Préparation du téléchargement du CV…'
    },
    extras: {
      floatContact: {
        label: 'خيارات التواصل'
      },
      expandToggle: 'التفاصيل',
      toastCv: 'تم بدء تنزيل السيرة الذاتية.',
      toastCvPreparing: 'جارٍ تجهيز تنزيل السيرة الذاتية…'
    },
    aria: {
      mainNav: 'Navigation principale',
      mobileNav: 'Navigation mobile',
      languageNav: 'Sélection de la langue',
      social: 'Liens sociaux',
      scroll: 'Faire défiler',
      formStatus: 'Statut du formulaire',
      adminLink: 'Ouvrir le tableau de bord privé',
      close: 'Fermer'
    }
  },
  ar: {
    code: 'ar',
    dir: 'rtl',
    htmlLang: 'ar',
    ogLocale: 'ar_AR',
    languageName: 'العربية',
    otherLanguages: { en: 'English', fr: 'Français' },
    nav: {
      home: 'الرئيسية',
      about: 'نبذة عني',
      experience: 'الخبرة',
      education: 'التعليم',
      skills: 'المهارات',
      projects: 'المشاريع',
      community: 'المجتمع',
      objectives: 'الأهداف',
      contact: 'التواصل'
    },
    skip: 'انتقل إلى المحتوى',
    menuOpen: 'فتح القائمة',
    menuClose: 'إغلاق القائمة',
    languageLabel: 'اللغة',
    cta: {
      explore: 'اكتشف ملفي',
      downloadCv: 'تحميل السيرة الذاتية',
      contact: 'ابدأ محادثة',
      viewCv: 'تحميل السيرة الذاتية PDF',
      email: 'إرسال بريد إلكتروني',
      linkedin: 'عرض لينكدإن',
      backTop: 'العودة إلى الأعلى',
      readMore: 'اقرأ المزيد',
      getInTouch: 'تواصل معي'
    },
    hero: {
      scroll: 'مرّر للاستكشاف',
      portraitAlt: 'صورة رمزية مؤقتة ليوسف',
      portraitLabel: 'صورة مهنية',
      portraitNote: 'يمكن إضافة صورة شخصية بشكل خاص من لوحة التحكم.',
      availability: 'متاح للفرص',
      based: 'مقيم في',
      languages: 'العربية · الفرنسية · الإنجليزية',
      focus: 'التطوير المهني',
      open: 'منفتح على الفرص',
      signature: 'ملف مهني'
    },
    section: {
      about: {
        index: '01',
        eyebrow: 'نبذة عني',
        title: 'قصة مهنية تُروى بصدق.',
        kicker: 'المعنى قبل المظهر'
      },
      experience: {
        index: '02',
        eyebrow: 'الخبرة المهنية',
        title: 'سجل مبني على الثقة.',
        kicker: 'معلومات موثقة فقط'
      },
      education: {
        index: '03',
        eyebrow: 'التعليم والشهادات',
        title: 'التعلّم طريقًا إلى الأمام.',
        kicker: 'مؤهلات بعناية'
      },
      skills: {
        index: '04',
        eyebrow: 'المهارات واللغات',
        title: 'قدرات تُواكبك أينما ذهبت.',
        kicker: 'قوة بتواضع'
      },
      projects: {
        index: '05',
        eyebrow: 'المشاريع والإنجازات',
        title: 'أعمال تتحدث عن نفسها.',
        kicker: 'تُشارك بإذن'
      },
      community: {
        index: '06',
        eyebrow: 'المجتمع والتطوع',
        title: 'مسيرة مهنية ذات هدف أوسع.',
        kicker: 'العطاء في الممارسة'
      },
      objectives: {
        index: '07',
        eyebrow: 'الأهداف المهنية',
        title: 'الفصل القادم بوضوح.',
        kicker: 'اتجاه بنيّة'
      },
      cv: {
        index: '08',
        eyebrow: 'السيرة الذاتية',
        title: 'سجل مهني موجز.',
        kicker: 'جاهز عندما تكون جاهزًا'
      },
      contact: {
        index: '09',
        eyebrow: 'التواصل',
        title: 'لنبدأ محادثة.',
        kicker: 'منفتح على الفرصة المناسبة'
      }
    },
    about: {
      valuesTitle: 'ما يوجّهني',
      quoteLabel: 'ملاحظة شخصية',
      atAGlance: 'نظرة سريعة',
      location: 'الموقع',
      languages: 'اللغات',
      focus: 'التركيز',
      availability: 'التوفر',
      availabilityValue: 'منفتح على الفرص',
      focusValue: 'التطوير المهني والعمل ذو المعنى',
      languagesValue: 'العربية · الفرنسية · الإنجليزية',
      locationValue: 'أيرلندا',
      snapshot: 'لمحة مهنية',
      readFull: 'المزيد عن مسيرتي'
    },
    experience: {
      present: 'الحاضر',
      achievements: 'إنجازات مختارة',
      emptyCta: 'ابدأ محادثة',
      current: 'الفصل الحالي'
    },
    education: {
      emptyCta: 'اسأل عن مؤهلاتي'
    },
    skills: {
      coreTitle: 'القوى الأساسية',
      technicalTitle: 'المهارات التقنية والمهنية',
      languagesTitle: 'اللغات',
      noTechnical: 'ستُدرج المهارات التقنية بعد التحقق منها.',
      languageNote: 'ملاحظة',
      selfDescribed: 'قوى أصفها بنفسي',
      technicalPending: 'الحقيبة التقنية'
    },
    projects: {
      emptyCta: 'اطلب نماذج من الأعمال',
      visit: 'عرض المشروع',
      projectTags: 'مجالات التركيز'
    },
    community: {
      emptyCta: 'تواصل',
      statementLabel: 'هدف أوسع'
    },
    objectives: {
      currentTitle: 'أبحث حاليًا عن',
      currentText: 'دور مهني في أيرلندا أستطيع فيه المساهمة والتعلّم والنمو.',
      openTo: 'منفتح على الفرص',
      learn: 'مستعد للتعلّم',
      contribute: 'جاهز للمساهمة',
      currentTags: ['التطوير المهني', 'عمل ذو معنى', 'مساهمة طويلة الأمد']
    },
    cv: {
      subtitle: 'ملف PDF واضح وجاهز للطباعة.',
      download: 'تحميل PDF',
      print: 'تنسيق مناسب للطباعة',
      updated: 'آخر تحديث',
      verified: 'معلومات موثقة فقط',
      privacy: 'لا توجد بيانات شخصية حساسة',
      preview: 'معاينة السيرة الذاتية',
      previewName: 'سيرة ذاتية مهنية',
      previewNote: 'الملف · الأهداف · اللغات · الخبرة'
    },
    contact: {
      directTitle: 'التواصل المباشر',
      formTitle: 'أرسل رسالة',
      name: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      subject: 'الموضوع',
      optional: 'اختياري',
      message: 'الرسالة',
      consent: 'أوافق على استخدام بياناتي فقط للرد على هذا الاستفسار.',
      consentError: 'يرجى تأكيد موافقتك قبل الإرسال.',
      consentNote: 'يرجى عدم إدراج معلومات شخصية حساسة.',
      submit: 'إرسال الرسالة',
      sending: 'جارٍ الإرسال…',
      success: 'شكرًا لك. تم استلام رسالتك وسأرد في أقرب وقت ممكن.',
      error: 'حدث خطأ ما. يرجى المحاولة لاحقًا.',
      emailLabel: 'البريد المهني',
      linkedinLabel: 'ملف لينكدإن',
      notSet: 'متاح عند الطلب',
      formNote: 'تُحفظ رسالتك بشكل آمن وتُستخدم فقط للرد على استفسارك.',
      staticNote: 'ستُنشر بيانات التواصل المهنية هنا بعد اعتمادها.',
      required: 'مطلوب',
      invalidEmail: 'يرجى إدخال بريد إلكتروني صالح.',
      tooShort: 'يرجى كتابة المزيد.',
      privacyLink: 'إشعار الخصوصية',
      availabilityTitle: 'منفتح على الفرص',
      availabilityText: 'مقيم في أيرلندا ومنفتح على الفرص المهنية التي أستطيع فيها المساهمة والتعلّم والنمو.',
      responseTime: 'مدة الرد المعتادة: 2–3 أيام عمل'
    },
    footer: {
      navTitle: 'استكشف',
      contactTitle: 'تواصل',
      languageTitle: 'اللغات',
      privacy: 'الخصوصية',
      copyright: 'جميع الحقوق محفوظة.',
      note: 'ملف مهني صُمم مع مراعاة الخصوصية.',
      updated: 'آخر تحديث للملف',
      backTop: 'العودة إلى الأعلى',
      admin: 'لوحة التحكم الخاصة'
    },
    privacy: {
      title: 'إشعار الخصوصية',
      intro: 'صُمم هذا الملف لمشاركة المعلومات المهنية مع حماية الخصوصية الشخصية. يوضح هذا الإشعار المعلومات التي تُجمع ولماذا وكيف تُعالج.',
      sections: [
        {
          title: 'المعلومات التي تُجمع',
          body: 'عند استخدام نموذج التواصل، يجمع الموقع اسمك وبريدك الإلكتروني والموضوع الاختياري والرسالة، إضافة إلى وقت الإرسال ونسخة مشفّرة من عنوان IP الخاص بك لمنع الرسائل المزعجة. عند تسجيل الدخول إلى لوحة التحكم الخاصة، يُستخدم ملف تعريف جلسة آمن للحفاظ على تسجيل الدخول.'
        },
        {
          title: 'كيفية استخدام المعلومات',
          body: 'تُستخدم معلومات نموذج التواصل فقط للرد على استفسارك وحماية الموقع من سوء الاستخدام. لا تُباع أو تُؤجّر أو تُستخدم للإعلانات. لا يستخدم هذا الموقع ملفات تعريف إعلانية أو تحليلات من أطراف ثالثة أو وحدات تتبع لوسائل التواصل.'
        },
        {
          title: 'الأساس القانوني ومدة الاحتفاظ',
          body: 'تُعالج الرسائل بناءً على موافقتك والمصلحة المشروعة في الرد على الاستفسارات المهنية. تُحفظ الرسائل لمدة لا تتجاوز 12 شهرًا ما لم تكن هناك حاجة لفترة أطول لإدارة علاقة مهنية مستمرة. سجلات الحد من معدل الرسائل قصيرة الأمد. تنتهي جلسات المسؤول بعد 12 ساعة.'
        },
        {
          title: 'المعلومات الحساسة',
          body: 'يرجى عدم إرسال أرقام جوازات السفر أو مراجع الهجرة أو العناوين السكنية أو تواريخ الميلاد الدقيقة أو التفاصيل المصرفية أو المستندات الخاصة عبر هذا الموقع. هذا الملف ليس طلب هجرة ولا يطلب أو ينشر هذه المعلومات.'
        },
        {
          title: 'حقوقك',
          body: 'يمكنك طلب الوصول إلى معلوماتك الشخصية أو تصحيحها أو حذفها أو الاعتراض على معالجتها. يمكنك القيام بذلك عبر نموذج التواصل. يحق لك أيضًا تقديم شكوى إلى مفوضية حماية البيانات في أيرلندا.'
        },
        {
          title: 'الأمان والاستضافة',    extras: {
      floatContact: {
        label: 'Contact options'
      },
      expandToggle: 'Details',
      toastCv: 'Your CV download has started.',
      toastCvPreparing: 'Preparing your CV download…'
    },
    aria: {
ن جانب الخادم وكلمات مرور مسؤول مشفّرة ورؤوس أمان HTTP ونقلًا مشفّرًا عند تقديمه عبر HTTPS. قد يعالج مزودو الاستضافة والبنية التحتية بيانات تقنية نيابة عن الموقع وفقًا لضمانات مناسبة.'
        }
      ],
      back: 'العودة إلى الرئيسية',
      lastUpdated: 'آخر تحديث',
      contact: 'لديك سؤال حول الخصوصية؟ استخدم نموذج التواصل.'
    },
    extras: {
      floatContact: {
        label: 'Options de contact'
      },
      expandToggle: 'Détails',
      toastCv: 'Votre téléchargement de CV a commencé.',
      toastCvPreparing: 'Préparation du téléchargement du CV…'
    },
    aria: {
      mainNav: 'التنقل الرئيسي',
      mobileNav: 'قائمة الهاتف المحمول',
      languageNav: 'اختيار اللغة',
      social: 'روابط التواصل',
      scroll: 'مرّر للأسفل',
      formStatus: 'حالة النموذج',
      adminLink: 'فتح لوحة التحكم الخاصة',
      close: 'إغلاق'
    }
  }
};

function getUi(code) {
  return ui[code] || ui.en;
}

module.exports = { ui, getUi };
