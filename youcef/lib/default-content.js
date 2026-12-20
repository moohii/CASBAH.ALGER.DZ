'use strict';

/**
 * Seed content for the portfolio.
 *
 * Privacy and accuracy note:
 * Only information explicitly supplied in the brief is included below.
 * Employment history, qualifications, projects, volunteering and direct
 * contact details are intentionally left empty until the owner approves and
 * publishes verified information through the private dashboard.
 */
const defaultContent = {
  version: 1,
  shared: {
    name: 'Youcef',
    email: '',
    linkedin: '',
    photo: '',
    location: 'Ireland',
    privacyEmail: ''
  },
  locales: {
    en: {
      meta: {
        title: 'Youcef — Professional Portfolio | Ireland',
        description:
          'The professional portfolio of Youcef, an Algerian professional based in Ireland. Explore his profile, values, skills, languages and career objectives.'
      },
      hero: {
        eyebrow: 'Algerian professional · Based in Ireland',
        headline: 'Building a career with',
        accent: 'purpose.',
        intro:
          'I am Youcef, a motivated and responsible professional with a global perspective and a genuine commitment to contributing to Irish workplaces and communities. I am looking for the right opportunity to learn, contribute and grow.',
        availability: 'Open to professional opportunities across Ireland',
        primaryCta: 'Explore my profile',
        secondaryCta: 'Download CV'
      },
      about: {
        lead:
          'A considered professional journey, grounded in respect, responsibility and the desire to do meaningful work.',
        paragraphs: [
          'I am an Algerian professional who has chosen Ireland as home and as the next chapter of my career. I care about doing things properly, learning continuously and being someone colleagues and employers can rely on.',
          'My approach is calm, curious and purposeful. I value clear communication, honest work and the perspective that comes from living between cultures. I am ambitious, but my ambition is rooted in contribution: to the teams I join, the people I work with and the society I live in.'
        ],
        quote:
          'The goal is not simply to find a role. It is to become a professional who makes a positive difference.',
        values: [
          {
            title: 'Responsibility',
            description: 'I take ownership of my work and understand the value of being dependable.'
          },
          {
            title: 'Integrity',
            description: 'I believe trust is built through honesty, consistency and respect for others.'
          },
          {
            title: 'Ambition',
            description: 'I want to grow, take on responsibility and build a meaningful long-term career.'
          },
          {
            title: 'Curiosity',
            description: 'I am open to learning, listening and seeing familiar things from a new perspective.'
          },
          {
            title: 'Respect',
            description: 'I value people, differences and the shared standards that make a team strong.'
          },
          {
            title: 'Contribution',
            description: 'I want my work to add value and to leave a positive mark on the community around me.'
          }
        ]
      },
      experience: {
        intro:
          'A clear, verified record. Only confirmed roles, responsibilities and professional achievements are published here.',
        emptyTitle: 'Professional experience, published with care',
        emptyText:
          'This section is reserved for verified employment details. Roles, responsibilities and achievements will appear here once confirmed by the owner.'
      },
      education: {
        intro:
          'Qualifications, training and certifications that reflect a commitment to continuous development.',
        emptyTitle: 'Verified qualifications only',
        emptyText:
          'Education, training and certifications will be added here after verification. No qualification is published without the owner’s approval.'
      },
      skills: {
        intro:
          'A blend of professional discipline, interpersonal strength and a genuine willingness to keep learning.',
        core: [
          {
            name: 'Responsibility',
            note: 'Dependable, accountable and attentive to the quality of my work.'
          },
          {
            name: 'Motivation',
            note: 'Ready to contribute energy, focus and a strong desire to improve.'
          },
          {
            name: 'Professionalism',
            note: 'Clear communication, respect and care in every interaction.'
          },
          {
            name: 'Adaptability',
            note: 'Comfortable with new environments, perspectives and ways of working.'
          },
          {
            name: 'Cross-cultural awareness',
            note: 'Able to listen, connect and work thoughtfully across cultures.'
          },
          {
            name: 'Continuous learning',
            note: 'Open to feedback, training and the challenge of getting better.'
          }
        ],
        technicalEmpty:
          'Technical skills and tools will be listed after verification.'
      },
      languages: {
        intro:
          'Three languages, three ways of understanding people and the world of work.',
        items: [
          {
            name: 'Arabic',
            level: 'Portfolio language',
            note: 'The Arabic edition of this portfolio is written in Arabic.'
          },
          {
            name: 'French',
            level: 'Portfolio language',
            note: 'The French edition of this portfolio is written in French.'
          },
          {
            name: 'English',
            level: 'Working language',
            note: 'English is the primary working language of this portfolio.'
          }
        ]
      },
      projects: {
        intro:
          'A considered selection of work, projects and professional achievements. Only approved examples are shared.',
        emptyTitle: 'Selected work, shared with care',
        emptyText:
          'Project case studies and professional samples will be published here once they have been reviewed and approved for sharing.'
      },
      community: {
        statement:
          'I believe a career should create value beyond the workplace. I am committed to contributing positively to Irish society through respect, participation and everyday responsibility.',
        intro:
          'Genuine community involvement and volunteering, documented as it happens.',
        emptyTitle: 'Contribution begins with intention',
        emptyText:
          'Community activities and volunteering will be added here when they can be shared accurately and with the relevant organisations’ consent.'
      },
      objectives: {
        intro:
          'The next chapter is about building a career that is meaningful, stable and useful to others.',
        items: [
          {
            title: 'Contribute with purpose',
            description:
              'Secure a professional role where reliability, care and a strong work ethic add real value.'
          },
          {
            title: 'Learn continuously',
            description:
              'Develop new skills, deepen my professional experience and embrace feedback in a supportive environment.'
          },
          {
            title: 'Build a long-term future in Ireland',
            description:
              'Establish a stable and meaningful career, and become an active part of the communities I live and work in.'
          },
          {
            title: 'Make a positive contribution',
            description:
              'Bring energy, respect and a genuine commitment to the teams, employers and communities around me.'
          }
        ]
      },
      cv: {
        note:
          'A concise, professionally formatted CV containing the information approved for publication. Further details can be discussed directly.'
      },
      contact: {
        intro:
          'If you would like to discuss an opportunity, ask a question or simply connect, I would be glad to hear from you.'
      }
    },
    fr: {
      meta: {
        title: 'Youcef — Portfolio professionnel | Irlande',
        description:
          'Le portfolio professionnel de Youcef, un professionnel algérien établi en Irlande. Découvrez son profil, ses valeurs, ses compétences, ses langues et ses objectifs de carrière.'
      },
      hero: {
        eyebrow: 'Professionnel algérien · Établi en Irlande',
        headline: 'Construire une carrière avec',
        accent: 'intention.',
        intro:
          'Je m’appelle Youcef. Je suis un professionnel motivé et responsable, doté d’une perspective internationale et d’une réelle volonté de contribuer aux entreprises et aux communautés irlandaises. Je recherche l’opportunité qui me permettra d’apprendre, de contribuer et de progresser.',
        availability: 'Ouvert aux opportunités professionnelles en Irlande',
        primaryCta: 'Découvrir mon profil',
        secondaryCta: 'Télécharger le CV'
      },
      about: {
        lead:
          'Un parcours professionnel réfléchi, fondé sur le respect, la responsabilité et le désir d’un travail utile.',
        paragraphs: [
          'Je suis un professionnel algérien qui a choisi l’Irlande comme maison et comme prochaine étape de sa carrière. J’attache de l’importance au travail bien fait, à l’apprentissage continu et à la fiabilité que l’on peut attendre d’un collègue.',
          'Mon approche est calme, curieuse et déterminée. Je valorise la communication claire, l’honnêteté professionnelle et la perspective que donne la vie entre les cultures. Je suis ambitieux, mais mon ambition est ancrée dans la contribution : aux équipes que je rejoins, aux personnes avec lesquelles je travaille et à la société dans laquelle je vis.'
        ],
        quote:
          'L’objectif n’est pas seulement de trouver un poste. Il est de devenir un professionnel qui apporte une différence positive.',
        values: [
          {
            title: 'Responsabilité',
            description:
              'Je prends mes responsabilités et je comprends la valeur de la fiabilité.'
          },
          {
            title: 'Intégrité',
            description:
              'Je crois que la confiance se construit par l’honnêteté, la cohérence et le respect.'
          },
          {
            title: 'Ambition',
            description:
              'Je souhaite évoluer, assumer davantage de responsabilités et bâtir une carrière durable.'
          },
          {
            title: 'Curiosité',
            description:
              'Je suis ouvert à l’apprentissage, à l’écoute et aux nouvelles perspectives.'
          },
          {
            title: 'Respect',
            description:
              'Je valorise les personnes, les différences et les standards communs qui renforcent une équipe.'
          },
          {
            title: 'Contribution',
            description:
              'Je veux que mon travail apporte de la valeur et laisse une trace positive autour de moi.'
          }
        ]
      },
      experience: {
        intro:
          'Un parcours clair et vérifié. Seuls les postes, responsabilités et réalisations confirmés sont publiés ici.',
        emptyTitle: 'Une expérience professionnelle publiée avec soin',
        emptyText:
          'Cette section est réservée aux informations professionnelles vérifiées. Les postes, responsabilités et réalisations apparaîtront ici après confirmation.'
      },
      education: {
        intro:
          'Des diplômes, formations et certifications qui témoignent d’un engagement envers le développement continu.',
        emptyTitle: 'Uniquement des qualifications vérifiées',
        emptyText:
          'Les formations, diplômes et certifications seront ajoutés ici après vérification. Aucune qualification n’est publiée sans l’accord du propriétaire.'
      },
      skills: {
        intro:
          'Un équilibre entre rigueur professionnelle, qualités relationnelles et volonté sincère de continuer à apprendre.',
        core: [
          {
            name: 'Responsabilité',
            note: 'Fiable, responsable et attentif à la qualité de mon travail.'
          },
          {
            name: 'Motivation',
            note: 'Prêt à apporter énergie, concentration et envie de progresser.'
          },
          {
            name: 'Professionnalisme',
            note: 'Communication claire, respect et soin dans chaque interaction.'
          },
          {
            name: 'Adaptabilité',
            note: 'À l’aise avec de nouveaux environnements, points de vue et méthodes.'
          },
          {
            name: 'Ouverture interculturelle',
            note: 'Capable d’écouter, de créer des liens et de travailler avec des cultures différentes.'
          },
          {
            name: 'Apprentissage continu',
            note: 'Ouvert aux retours, à la formation et au défi de progresser.'
          }
        ],
        technicalEmpty:
          'Les compétences techniques et les outils seront ajoutés après vérification.'
      },
      languages: {
        intro:
          'Trois langues, trois façons de comprendre les personnes et le monde du travail.',
        items: [
          {
            name: 'Arabe',
            level: 'Langue du portfolio',
            note: 'L’édition arabe de ce portfolio est rédigée en arabe.'
          },
          {
            name: 'Français',
            level: 'Langue du portfolio',
            note: 'L’édition française de ce portfolio est rédigée en français.'
          },
          {
            name: 'Anglais',
            level: 'Langue de travail',
            note: 'L’anglais est la langue de travail principale de ce portfolio.'
          }
        ]
      },
      projects: {
        intro:
          'Une sélection réfléchie de travaux, de projets et de réalisations professionnelles. Seuls les exemples approuvés sont partagés.',
        emptyTitle: 'Des projets partagés avec soin',
        emptyText:
          'Les études de cas et exemples professionnels seront publiés ici après examen et approbation.'
      },
      community: {
        statement:
          'Je crois qu’une carrière doit créer de la valeur au-delà du lieu de travail. Je m’engage à contribuer positivement à la société irlandaise par le respect, la participation et la responsabilité au quotidien.',
        intro:
          'Un engagement communautaire authentique, documenté au fur et à mesure.',
        emptyTitle: 'La contribution commence par l’intention',
        emptyText:
          'Les activités communautaires et le bénévolat seront ajoutés ici lorsqu’ils pourront être partagés avec précision et avec l’accord des organisations concernées.'
      },
      objectives: {
        intro:
          'La prochaine étape consiste à construire une carrière utile, stable et porteuse de sens.',
        items: [
          {
            title: 'Contribuer avec intention',
            description:
              'Trouver un poste où la fiabilité, le soin et une éthique de travail solide apportent une réelle valeur.'
          },
          {
            title: 'Apprendre en continu',
            description:
              'Développer de nouvelles compétences, approfondir mon expérience et accueillir les retours avec ouverture.'
          },
          {
            title: 'Construire un avenir durable en Irlande',
            description:
              'Établir une carrière stable et utile, et devenir un membre actif des communautés dans lesquelles je vis et travaille.'
          },
          {
            title: 'Apporter une contribution positive',
            description:
              'Apporter énergie, respect et engagement sincère aux équipes, employeurs et communautés qui m’entourent.'
          }
        ]
      },
      cv: {
        note:
          'Un CV concis et soigneusement mis en page, contenant les informations approuvées pour publication. Les détails complémentaires peuvent être discutés directement.'
      },
      contact: {
        intro:
          'Si vous souhaitez discuter d’une opportunité, poser une question ou simplement entrer en contact, je serai heureux de vous lire.'
      }
    },
    ar: {
      meta: {
        title: 'يوسف — الملف المهني | أيرلندا',
        description:
          'الملف المهني ليوسف، محترف جزائري مقيم في أيرلندا. استكشف ملفه وقيمه ومهاراته ولغاته وأهدافه المهنية.'
      },
      hero: {
        eyebrow: 'محترف جزائري · مقيم في أيرلندا',
        headline: 'أبني مسيرتي المهنية بـ',
        accent: 'هدف.',
        intro:
          'أنا يوسف، محترف طموح ومسؤول، أتمتع بمنظور عالمي والتزام حقيقي بالمساهمة في بيئات العمل والمجتمعات الأيرلندية. أبحث عن الفرصة المناسبة لأتعلم وأساهم وأنمو.',
        availability: 'منفتح على الفرص المهنية في مختلف أنحاء أيرلندا',
        primaryCta: 'اكتشف ملفي',
        secondaryCta: 'تحميل السيرة الذاتية'
      },
      about: {
        lead:
          'مسار مهني مدروس، يقوم على الاحترام والمسؤولية والرغبة في أداء عمل ذي معنى.',
        paragraphs: [
          'أنا محترف جزائري اخترت أيرلندا وطنًا وفصلًا جديدًا في مسيرتي المهنية. أهتم بإنجاز العمل بشكل صحيح، وبالتعلّم المستمر، وبأن أكون شخصًا يمكن للزملاء وأصحاب العمل الاعتماد عليه.',
          'أسلوبي هادئ وفضولي وهادف. أقدّر التواصل الواضح والعمل الصادق والمنظور الذي يمنحه العيش بين ثقافات مختلفة. أنا طموح، لكن طموحي ينبع من الرغبة في العطاء: للفرق التي أنضم إليها، والأشخاص الذين أعمل معهم، والمجتمع الذي أعيش فيه.'
        ],
        quote:
          'الهدف ليس مجرد العثور على وظيفة، بل أن أصبح محترفًا يحدث فرقًا إيجابيًا.',
        values: [
          {
            title: 'المسؤولية',
            description: 'أتحمّل مسؤولية عملي وأدرك قيمة أن يكون المرء موثوقًا.'
          },
          {
            title: 'النزاهة',
            description: 'أؤمن بأن الثقة تُبنى بالصدق والاتساق واحترام الآخرين.'
          },
          {
            title: 'الطموح',
            description: 'أريد أن أتطور وأتحمل مسؤوليات أكبر وأبني مسيرة مهنية مستدامة.'
          },
          {
            title: 'الفضول',
            description: 'أنا منفتح على التعلّم والاستماع ورؤية الأمور من منظور جديد.'
          },
          {
            title: 'الاحترام',
            description: 'أقدّر الناس والاختلافات والمعايير المشتركة التي تجعل الفريق قويًا.'
          },
          {
            title: 'العطاء',
            description: 'أريد أن يضيف عملي قيمة وأن يترك أثرًا إيجابيًا في محيطي.'
          }
        ]
      },
      experience: {
        intro:
          'سجل واضح وموثّق. لا تُنشر هنا إلا المناصب والمسؤوليات والإنجازات المهنية المؤكدة.',
        emptyTitle: 'خبرة مهنية تُنشر بعناية',
        emptyText:
          'هذا القسم مخصص للمعلومات المهنية الموثّقة. ستظهر المناصب والمسؤوليات والإنجازات هنا بعد تأكيدها من صاحب الملف.'
      },
      education: {
        intro:
          'مؤهلات وتدريبات وشهادات تعكس الالتزام بالتطور المستمر.',
        emptyTitle: 'مؤهلات موثّقة فقط',
        emptyText:
          'ستُضاف هنا المؤهلات والتدريبات والشهادات بعد التحقق منها. لا يُنشر أي مؤهل دون موافقة صاحب الملف.'
      },
      skills: {
        intro:
          'مزيج من الانضباط المهني والقوة في التعامل مع الآخرين والرغبة الصادقة في مواصلة التعلّم.',
        core: [
          {
            name: 'المسؤولية',
            note: 'موثوق ومسؤول ومنتبه لجودة عملي.'
          },
          {
            name: 'الدافعية',
            note: 'مستعد للمساهمة بالطاقة والتركيز والرغبة القوية في التطور.'
          },
          {
            name: 'الاحترافية',
            note: 'تواصل واضح واحترام واهتمام في كل تعامل.'
          },
          {
            name: 'القدرة على التكيّف',
            note: 'مرتاح مع البيئات ووجهات النظر وطرق العمل الجديدة.'
          },
          {
            name: 'الوعي بين الثقافات',
            note: 'قادر على الاستماع والتواصل والعمل بوعي مع ثقافات مختلفة.'
          },
          {
            name: 'التعلّم المستمر',
            note: 'منفتح على الملاحظات والتدريب وتحدي التحسّن.'
          }
        ],
        technicalEmpty:
          'ستُضاف المهارات التقنية والأدوات بعد التحقق منها.'
      },
      languages: {
        intro:
          'ثلاث لغات، وثلاث طرق لفهم الناس وعالم العمل.',
        items: [
          {
            name: 'العربية',
            level: 'لغة الملف',
            note: 'النسخة العربية من هذا الملف مكتوبة باللغة العربية.'
          },
          {
            name: 'الفرنسية',
            level: 'لغة الملف',
            note: 'النسخة الفرنسية من هذا الملف مكتوبة باللغة الفرنسية.'
          },
          {
            name: 'الإنجليزية',
            level: 'لغة العمل',
            note: 'الإنجليزية هي لغة العمل الأساسية لهذا الملف.'
          }
        ]
      },
      projects: {
        intro:
          'مجموعة مختارة بعناية من الأعمال والمشاريع والإنجازات المهنية. لا تُشارك إلا النماذج المعتمدة.',
        emptyTitle: 'أعمال تُشارك بعناية',
        emptyText:
          'ستُنشر هنا دراسات الحالة والنماذج المهنية بعد مراجعتها والموافقة على مشاركتها.'
      },
      community: {
        statement:
          'أؤمن بأن المسيرة المهنية يجب أن تخلق قيمة تتجاوز مكان العمل. أنا ملتزم بالمساهمة الإيجابية في المجتمع الأيرلندي من خلال الاحترام والمشاركة والمسؤولية اليومية.',
        intro:
          'مشاركة مجتمعية حقيقية وتطوّع يُوثّقان مع مرور الوقت.',
        emptyTitle: 'العطاء يبدأ بالنيّة',
        emptyText:
          'ستُضاف الأنشطة المجتمعية والتطوعية هنا عندما يمكن مشاركتها بدقة وبموافقة المنظمات المعنية.'
      },
      objectives: {
        intro:
          'الفصل القادم يتعلق ببناء مسيرة مهنية ذات معنى واستقرار وفائدة للآخرين.',
        items: [
          {
            title: 'المساهمة بهدف',
            description:
              'الحصول على دور مهني تُضيف فيه الموثوقية والاهتمام وأخلاقيات العمل القوية قيمة حقيقية.'
          },
          {
            title: 'التعلّم المستمر',
            description:
              'تطوير مهارات جديدة وتعميق خبرتي المهنية وتقبّل الملاحظات في بيئة داعمة.'
          },
          {
            title: 'بناء مستقبل طويل الأمد في أيرلندا',
            description:
              'تأسيس مسيرة مهنية مستقرة وذات معنى، وأن أصبح جزءًا فعّالًا من المجتمعات التي أعيش وأعمل فيها.'
          },
          {
            title: 'إحداث أثر إيجابي',
            description:
              'تقديم الطاقة والاحترام والالتزام الصادق للفرق وأصحاب العمل والمجتمعات من حولي.'
          }
        ]
      },
      cv: {
        note:
          'سيرة ذاتية موجزة ومنسقة بعناية، تحتوي على المعلومات المعتمدة للنشر. يمكن مناقشة المزيد من التفاصيل مباشرة.'
      },
      contact: {
        intro:
          'إذا كنت ترغب في مناقشة فرصة أو طرح سؤال أو التواصل ببساطة، سيسعدني أن أسمع منك.'
      }
    }
  }
};

module.exports = { defaultContent };
