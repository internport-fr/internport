// Fiches « partir en stage » par pays : visa, démarches, santé, rémunération.
// Lecteur : étudiant français en stage conventionné de 2 à 6 mois.
// Chaque règle vient d'une page officielle listée dans `sources` (lue le jour de `checked`).
// Les règles changent : relire les sources avant de modifier une fiche, et mettre à jour `checked`.

export const VISA_CHECKED = "2026-12-17";

const CLEISS_UE = ["Cleiss : stage dans l'UE, l'EEE ou en Suisse", "https://www.cleiss.fr/particuliers/partir/stage/ue-eee-suisse.html"];
const CLEISS_MONDE = ["Cleiss : stage hors de l'Europe", "https://www.cleiss.fr/particuliers/partir/stage/autres.html"];

// Couverture accident du travail (Cleiss), commune à tous les stages à l'étranger.
export const ACCIDENT_NOTE = ["Accident du travail", "Si ta gratification ne dépasse pas 15 % du plafond horaire de la Sécurité sociale (4,50 € de l'heure en 2026), que ton stage dure 6 mois au plus et que la convention est signée par les trois parties, la couverture accident du travail française te suit. Au-delà, elle s'arrête : renseigne-toi sur le régime du pays et prends une assurance (CFE ou assureur privé)."];

export const VISAS = {
  "Irlande": {
    visa: "Aucun visa ni permis : ta carte d'identité ou ton passeport suffit, sans enregistrement auprès de l'immigration. Au-delà de 3 mois, ton droit au séjour repose sur ton travail (ou tes études) sur place.",
    notes: [
      ["PPS number", "Pour être payé, il te faut un PPS number : demande en ligne sur MyWelfare.ie, puis rendez-vous en personne avec ta pièce d'identité, une lettre de l'entreprise indiquant ta date de début et un justificatif d'adresse de moins de 3 mois. Déclare ensuite ton emploi sur Revenue myAccount, sinon tu paies l'« emergency tax »."],
      ["Rémunération", "D'après Citizens Information, un stage (internship) en Irlande doit être payé au moins au salaire minimum : 14,15 € de l'heure depuis le 1er janvier 2026, avec un taux réduit avant 20 ans. Les pages officielles ne traitent pas le cas d'un stage conventionné par une école française : pose la question à l'entreprise avant de signer."],
      ["Santé", "La CEAM donne accès aux soins publics médicalement nécessaires. Les soins privés ne sont pas couverts."],
    ],
    sources: [
      ["Citizens Information : séjour d'un citoyen européen", "https://www.citizensinformation.ie/en/moving-country/moving-to-ireland/rights-of-residence-in-ireland/residence-rights-eu-national/"],
      ["Citizens Information : venir travailler depuis l'UE", "https://www.citizensinformation.ie/en/moving-country/working-in-ireland/migrant-workers/coming-from-eu-to-work/"],
      ["gov.ie : obtenir un PPS number", "https://www.gov.ie/en/department-of-social-protection/services/get-a-personal-public-service-pps-number/"],
      ["Revenue : premier emploi", "https://www.revenue.ie/en/jobs-and-pensions/starting-your-first-job/what-you-should-do.aspx"],
      ["Citizens Information : salaire minimum et stages", "https://www.citizensinformation.ie/en/employment/employment-rights-and-conditions/pay-and-employment/minimum-wage/"],
      ["EURES : vivre et travailler en Irlande (2026)", "https://assets.gov.ie/static/documents/09fe3ad4/20260825_EURES_Living_and_working_in_Ireland_English_2026.pdf"],
    ],
  },

  "Pays-Bas": {
    visa: "Aucun visa ni titre de séjour : ta carte d'identité ou ton passeport suffit.",
    notes: [
      ["Inscription et BSN", "Stage de plus de 4 mois : inscris-toi à la commune (registre BRP) dans les 5 jours après ton arrivée, tu reçois ton BSN. Stage de 4 mois ou moins : inscription au registre RNI dans une commune RNI, qui donne aussi un BSN."],
      ["Santé", "Stage non payé : tu restes assuré en France et ta CEAM suffit. Stage payé : depuis le 1er septembre 2025, tu peux être obligé de prendre l'assurance santé néerlandaise, au plus tard 4 mois après ton arrivée et avec effet au jour d'arrivée (amende possible). Demande à l'entreprise si tu relèves d'une assurance salariés."],
      ["Rémunération", "Pas d'indemnité obligatoire si le stage sert surtout à apprendre (plan d'apprentissage, encadrement). Si tu fais en réalité le travail d'un salarié, c'est un contrat de travail payé au salaire minimum. Le gouvernement a annoncé en juillet 2026 vouloir rendre l'indemnité obligatoire : ce n'est encore qu'un projet."],
    ],
    sources: [
      ["Government.nl : séjour de plus de 3 mois", "https://www.government.nl/faq/as-an-eu-citizen-how-can-i-stay-in-the-netherlands-for-longer-than-three-months"],
      ["Government.nl : inscription au BRP", "https://www.government.nl/topics/personal-data/question-and-answer/when-should-i-register-with-the-personal-records-database-as-a-resident"],
      ["Netherlands Worldwide : registre RNI", "https://www.netherlandsworldwide.nl/study-apprenticeship-home-country"],
      ["SVB : stagiaires et Wlz depuis le 1er septembre 2025", "https://www.svb.nl/en/bbz-bdz/news/250808_adjustment-policy-interns-as-from-1-September-2025"],
      ["Government.nl : quand s'assurer en arrivant", "https://www.government.nl/themes/family-health-and-care/health-insurance/question-and-answer/health-insurance/when-do-i-need-to-take-out-health-insurance-if-i-come-to-live-in-the-netherlands"],
      ["Rijksoverheid : salaire minimum et stage", "https://rijksoverheid.nl/vraag-en-antwoord/minimumloon/minimumloon-stage"],
      ["Rijksoverheid : projet d'indemnité de stage (3 juillet 2026)", "https://www.rijksoverheid.nl/actueel/nieuws/2026/07/03/kabinet-wil-stagevergoeding-verplichten"],
    ],
  },

  "Australie": {
    visa: "Il te faut un visa qui autorise le travail. Deux voies : le Working Holiday (417), à demander entre 18 et 35 ans, depuis l'étranger, 840 AUD, valable 12 mois, avec 6 mois au plus chez le même employeur et environ 5 000 AUD de ressources (compte environ 3 mois de traitement) ; ou le Training visa (407), qui demande une entreprise sponsor agréée et une nomination validée, à partir de 535 AUD, jusqu'à 2 ans, avec un travail payé au salaire minimum.",
    notes: [
      ["Piège", "L'eVisitor, gratuit, n'est pas un visa de travail : faire un stage payé avec est interdit et peut faire annuler ton visa. Ne réserve rien avant d'avoir ton visa."],
      ["À l'arrivée", "Demande ton Tax File Number (TFN) en ligne une fois sur place : c'est gratuit, il arrive par courrier sous 28 jours."],
      ["Santé", "Les Français n'ont pas accès à Medicare et la CEAM ne marche pas. Une assurance santé est obligatoire avec le 407 et exigée pour le 417."],
    ],
    sources: [
      ["Home Affairs : Working Holiday 417", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/first-working-holiday-417"],
      ["Home Affairs : Training visa 407", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/training-407"],
      ["Home Affairs : eVisitor 651", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/evisitor-651"],
      ["ATO : demander un TFN", "https://www.ato.gov.au/individuals-and-families/tax-file-number/apply-for-a-tfn/foreign-passport-holders-permanent-migrants-and-temporary-visitors-tfn-application"],
      ["France Diplomatie : Australie, santé", "https://www.diplomatie.gouv.fr/fr/information-par-pays/australie/conseils-aux-voyageurs-sante"],
      CLEISS_MONDE,
    ],
  },

  "Indonésie": {
    visa: "Le visa à l'arrivée ne permet pas de faire un stage. Il faut un visa de stage (catégorie C22), demandé en ligne avant le départ sur evisa.imigrasi.go.id : 60 jours pour 3 000 000 IDR ou 180 jours pour 4 000 000 IDR, prolongeable. Pièces : passeport valable 6 mois, relevés bancaires des 3 derniers mois, garant, contrat de stage ou attestation de l'entreprise.",
    notes: [
      ["Piège", "Ce visa ne permet pas d'être payé par une personne ou une entreprise en Indonésie. Un dépassement de séjour coûte 1 000 000 IDR par jour."],
      ["À l'arrivée", "Remplis le formulaire en ligne All Indonesia dans les 72 heures avant l'arrivée. À Bali, une taxe de 150 000 IDR est due à l'entrée."],
      ["Santé", "La CEAM n'est pas valable. Une assurance couvrant soins, hospitalisation et rapatriement est indispensable : les hôpitaux demandent une garantie avant de soigner."],
    ],
    sources: [
      ["Imigrasi : visa C22 (stage)", "https://imigrasi.go.id/wna/daftar-visa-indonesia/C22"],
      ["e-Visa Indonésie : FAQ du visa de stage", "https://evisa.imigrasi.go.id/front/faq/45889a51-2404-4394-8e50-293c973db497"],
      ["France Diplomatie : Indonésie, entrée et séjour", "https://www.diplomatie.gouv.fr/fr/information-par-pays/indonesie/conseils-aux-voyageurs-entree-sejour"],
      ["France Diplomatie : Indonésie, santé", "https://www.diplomatie.gouv.fr/fr/information-par-pays/indonesie/conseils-aux-voyageurs-sante"],
      CLEISS_MONDE,
    ],
  },

  "Malte": {
    visa: "Pas de visa pour un citoyen européen. Au-delà de 3 mois, enregistre ta résidence auprès d'Identità (eResidence document, gratuit) : demande en ligne, puis rendez-vous pour les empreintes. Compte environ 30 jours ouvrés.",
    notes: [
      ["Démarches", "L'entreprise déclare ton arrivée à Jobsplus le jour où tu commences. Ton numéro de sécurité sociale est attribué à partir de cette déclaration."],
      ["Santé", "Avec la CEAM, tu as accès aux soins publics urgents ou nécessaires. Le dentiste est surtout privé, et les médicaments prescrits à la sortie de l'hôpital sont à ta charge."],
    ],
    sources: [
      ["Identità : eResidence pour les citoyens européens", "https://identita.gov.mt/expatriates-unit-main-page/eu-nationals/registration-certificate-and-eresidence-document/"],
      ["Identità : demande au titre de l'emploi", "https://identita.gov.mt/expatriates-unit-main-page/eu-nationals/eresidence-document-application/employment/"],
      ["Identità : frais", "https://identita.gov.mt/expatriates-unit-main-page/eu-nationals/fees/"],
      ["Sécurité sociale maltaise : numéro", "https://socialsecurity.gov.mt/en/information-and-applications-for-benefits-and-services/registration-for-a-social-security-number/"],
      ["Malte : soins avec la CEAM", "https://s2.eessi.gov.mt/entitlement/information-regarding-healthcare-in-malta/"],
    ],
  },

  "Canada": {
    visa: "Passe par Expérience internationale Canada, catégorie « Stage coop (international) » : de 18 à 35 ans, inscrit dans un établissement hors du Canada, avec un stage exigé par ton cursus, jusqu'à 12 mois, et au moins 2 500 $ CA de ressources. L'entreprise paie 230 $ CA et dépose l'offre avant ta demande ; une fois invité, tu as 20 jours pour déposer. Tu ne peux le faire qu'une fois.",
    notes: [
      ["À l'arrivée", "Demande ton numéro d'assurance sociale (NAS) dès que possible, en ligne ou dans un centre Service Canada. Tu peux commencer à travailler dès la demande faite."],
      ["Santé", "Une assurance (soins, hospitalisation, rapatriement) est obligatoire pour toute la durée du permis : si elle couvre moins longtemps, ton permis s'arrêtera à la même date."],
    ],
    sources: [
      ["IRCC : admissibilité par pays (France)", "https://www.canada.ca/fr/immigration-refugies-citoyennete/services/travailler-canada/eic/admisibilite/admissibilite-par-pays-categorie.html"],
      ["IRCC : présenter une demande EIC", "https://www.canada.ca/fr/immigration-refugies-citoyennete/services/travailler-canada/eic/presenter-demande-permis-travail.html"],
      ["Service Canada : NAS des résidents temporaires", "https://www.canada.ca/fr/emploi-developpement-social/services/numero-assurance-sociale/residents-temporaires.html"],
    ],
  },

  "Luxembourg": {
    visa: "Pas de visa. Pour plus de 3 mois, déclare ton arrivée à la commune, puis fais ta déclaration d'enregistrement dans les 3 mois : l'attestation est remise sur place.",
    notes: [
      ["Indemnité minimale", "Le Luxembourg fixe un minimum : un stage obligatoire de ton cursus d'au moins 4 semaines est payé au moins 30 % du salaire social minimum non qualifié. Seule exception : ton école interdit expressément la rémunération dans la convention, et tu demandes une attestation avant le début du stage."],
      ["Convention", "Elle doit indiquer tes tâches, tes dates, ton temps de travail, ton indemnité, ton tuteur et ta protection sociale."],
      ["Santé", "Un stagiaire d'une école étrangère reste en principe protégé par son pays : l'entreprise vérifie ta couverture accident. Résident sur place, tu peux utiliser ta CEAM."],
    ],
    sources: [
      ["Guichet.lu : convention et indemnité de stage", "https://guichet.public.lu/fr/citoyens/famille-education/etudes-superieures/activite-professionnelle/convention-stage.html"],
      ["Guichet.lu : séjour d'un citoyen européen", "https://guichet.public.lu/fr/citoyens/immigration/vivre/non-luxembourg/immigration/union-euro/travail/sejour-travail.html"],
      ["Guichet.lu : stagiaire et sécurité sociale", "https://guichet.public.lu/fr/citoyens/sante/affiliation-securite-sociale/etudiant-stagaire/stagiaire.html"],
    ],
  },

  "Nouvelle-Calédonie": {
    french: true,
    visa: "Aucun visa : la Nouvelle-Calédonie est une collectivité française. Prévois ton passeport, la pièce demandée à l'entrée par l'office du tourisme.",
    notes: [
      ["Santé", "Ta carte Vitale ne suffit pas sur place. Avant de partir, demande à ta CPAM le formulaire SE 988-03 et remets-le à la CAFAT, la sécurité sociale locale : elle prend alors en charge les soins immédiatement nécessaires. C'est le cas prévu pour un étudiant en stage non rémunéré."],
      ["Stage payé", "Pour un stage rémunéré, la CAFAT ne décrit pas la démarche en ligne : contacte-la avant de partir."],
      ["Convention de stage", "Elle reste obligatoire : signée par ton école, l'entreprise et toi avant le début du stage."],
    ],
    sources: [
      ["Cleiss : séjour temporaire en Nouvelle-Calédonie", "https://www.cleiss.fr/particuliers/partir/vacances/nouvelle_caledonie.html"],
      ["CAFAT : démarches", "https://www.cafat.nc/demarches/"],
      ["Nouvelle-Calédonie Tourisme : passeport et visa", "https://www.nouvellecaledonie.travel/guide-de-voyage/passeport-visa-et-douanes/"],
    ],
  },

  "Norvège / Groenland": {
    visa: "Norvège : pas de visa (espace économique européen). Tu peux rester 3 mois sans démarche ; au-delà, enregistre-toi auprès de la police, gratuitement. Groenland : il est hors de l'UE et de Schengen, il faut un permis de stagiaire danois (de 18 à moins de 35 ans, inscrit dans une formation, stage lié à celle-ci), gratuit, demandé à l'ambassade du Danemark ; compte 3 mois de traitement.",
    notes: [
      ["Numéro", "En Norvège, c'est l'entreprise qui demande ton numéro D (tu ne peux pas le faire toi-même). À partir de 6 mois sur place, tu reçois un numéro d'identité national."],
      ["Santé", "La CEAM est valable en Norvège. Aucune source ne confirme qu'elle l'est au Groenland : prends une assurance privée."],
    ],
    sources: [
      ["UDI : citoyens UE/EEE", "https://www.udi.no/en/answer-pages/answers-eueea/"],
      ["UDI : salarié UE/EEE", "https://www.udi.no/en/want-to-apply/residence-under-the-eueeu-regulations/employee-who-is-an-eueea-national/?c=rou"],
      ["Skatteetaten : numéro D", "https://www.skatteetaten.no/en/person/national-registry/identitetsnummer-og-elektronisk-id/d-nummer/"],
      ["Nyidanmark : stage au Groenland", "https://www.nyidanmark.dk/en-GB/You-want-to-apply/The-Faroe-Islands-and-Greenland/Praktik-Gronland"],
      ["Cleiss : la CEAM", "https://www.cleiss.fr/particuliers/ceam.html"],
    ],
  },

  "Espagne": {
    visa: "Pas de visa. Pour plus de 3 mois, demande en personne, dans les 3 mois, ton certificat d'enregistrement de citoyen européen à l'Oficina de Extranjería ou au commissariat (formulaire EX18, taxe de 12 €) : il porte ton NIE.",
    notes: [
      ["NIE", "Pour un séjour plus court, tu peux demander le NIE seul (formulaire EX15, 9,84 €), y compris au consulat d'Espagne avant de partir. Réponse en 5 jours au plus."],
      ["Santé", "La CEAM couvre les soins médicalement nécessaires pendant ton stage."],
    ],
    sources: [
      ["Policía : certificat de citoyen européen", "https://sede.policia.gob.es/portalCiudadano/_es/tramites_extranjeria_tramite_certificadoregistro_ciudadanoue.php"],
      ["Policía : attribution du NIE", "https://sede.policia.gob.es/portalCiudadano/_es/tramites_extranjeria_tramite_asignacion_nie.php"],
      ["Policía : taxes", "https://sede.policia.gob.es/portalCiudadano/_es/tramites_extranjeria_tasas.php"],
      CLEISS_UE,
    ],
  },

  "Thaïlande": {
    visa: "L'entrée sans visa (30 jours) est réservée au tourisme. Pour un stage obligatoire de ton cursus, non payé : visa Non-Immigrant « ED », avec une lettre de ton école et une de l'entreprise. Pour un stage hors cursus ou payé : visa Non-Immigrant « B » et permis de travail obtenu avant le premier jour. Ces règles viennent des ambassades de Thaïlande en Allemagne et en Suisse : confirme auprès de l'ambassade à Paris.",
    notes: [
      ["Piège", "Travailler sans permis est puni d'amende ou de prison, et un dépassement de séjour entraîne une interdiction d'entrée de 1 à 10 ans."],
      ["À l'arrivée", "Remplis la carte d'arrivée numérique (TDAC) en ligne dans les 3 jours avant ton arrivée."],
      ["Santé", "La CEAM n'est pas valable. Une assurance soins et rapatriement est impérative : sans elle, l'accès aux soins peut être refusé."],
    ],
    sources: [
      ["Ministère thaï des Affaires étrangères : visa Non-B", "https://www.mfa.go.th/en/page/non-immigrant-visa-b"],
      ["Ambassade de Thaïlande en Suisse : visa ED pour un stage de cursus (PDF)", "https://thaiembassy.ch/files_upload/editor_upload/VISA/1717160238_ed6-curricular-internship.pdf"],
      ["France Diplomatie : Thaïlande, entrée et séjour", "https://www.diplomatie.gouv.fr/fr/information-par-pays/thailande/conseils-aux-voyageurs-entree-sejour"],
      ["France Diplomatie : Thaïlande, santé", "https://www.diplomatie.gouv.fr/fr/information-par-pays/thailande/conseils-aux-voyageurs-sante"],
      CLEISS_MONDE,
    ],
  },

  "Émirats arabes unis": {
    visa: "Tu entres sans visa jusqu'à 90 jours sur 180, mais pas pour travailler. Pour un stage en entreprise, l'employeur doit obtenir un permis de travail du ministère du Travail (MOHRE), puis lancer ton visa de résidence et ton Emirates ID. Le permis étudiant de 3 mois du MOHRE est réservé à ceux qui ont déjà un visa de résidence : demande à l'entreprise quel permis elle obtient pour toi avant de signer.",
    notes: [
      ["Piège", "Commencer ton stage avec le simple tampon d'entrée : travailler sans permis est illégal."],
      ["Santé", "Les soins sont très chers : une assurance avec rapatriement est indispensable. Médicaments : garde l'emballage d'origine et l'ordonnance."],
    ],
    sources: [
      ["u.ae : permis de travail", "https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/work-permits"],
      ["MOHRE : permis de stage pour étudiants", "https://www.mohre.gov.ae/en/services/training-and-work-permit-for-students-2022"],
      ["France Diplomatie : Émirats, entrée et séjour", "https://www.diplomatie.gouv.fr/fr/information-par-pays/emirats-arabes-unis/conseils-aux-voyageurs-entree-sejour"],
      ["France Diplomatie : Émirats, santé", "https://www.diplomatie.gouv.fr/fr/information-par-pays/emirats-arabes-unis/conseils-aux-voyageurs-sante"],
    ],
  },

  "Portugal": {
    visa: "Pas de visa. Si tu restes plus de 3 mois, demande ton certificat d'enregistrement (certificado de registo) à la mairie (Câmara Municipal) dans les 30 jours qui suivent ces 3 mois.",
    notes: [
      ["NIF", "Ton numéro fiscal (NIF) sert pour le contrat, la banque et la sécurité sociale. Demande-le en ligne sur le Portal das Finanças ou sur rendez-vous à la Loja do Cidadão."],
      ["Santé", "La CEAM couvre les soins médicalement nécessaires."],
    ],
    sources: [
      ["AIMA : certificat d'enregistrement", "https://aima.gov.pt/pt/nacionais-ue-e-familiares/nacionais-ue/certificado-de-registo-para-nacionais-ue"],
      ["Portal das Finanças : obtenir un NIF (en français)", "https://info.portaldasfinancas.gov.pt/pt/apoio_contribuinte/Folhetos_informativos/Documents/Inscription_comme_contribuable_non_residents.pdf"],
      CLEISS_UE,
    ],
  },

  "Belgique": {
    visa: "Pas de visa. Moins de 3 mois : déclare ta présence à la commune dans les 10 jours (sauf si tu loges à l'hôtel). Plus de 3 mois : inscris-toi à la commune dans les 3 mois après ton arrivée. Amende possible : 200 €.",
    notes: [
      ["Stage payé", "Un stage non payé n'est pas déclaré à la sécurité sociale belge (ONSS). S'il est payé et que tu travailles comme un salarié, il peut être traité comme un contrat de travail."],
      ["Santé", "La CEAM couvre les soins médicalement nécessaires."],
    ],
    sources: [
      ["Office des étrangers : déclaration et inscription", "https://ibz.be/fr/single-digital-gateway/obligation-denregistrement-et-de-presentation-generalites"],
      ["ONSS : stagiaires", "https://www.socialsecurity.be/employer/instructions/dmfa/fr/latest/instructions/persons/specific/trainee.html"],
      CLEISS_UE,
    ],
  },

  "Royaume-Uni": {
    visa: "Il faut un visa Temporary Work – Government Authorised Exchange, avec un certificat d'un sponsor agréé : 340 £, 1 270 £ sur ton compte depuis 28 jours, et un poste payé au moins au salaire minimum. Décision en 3 semaines environ depuis l'étranger. Les Français n'ont pas accès au Youth Mobility Scheme à ce jour.",
    notes: [
      ["Santé", "Tu paies l'Immigration Health Surcharge (1 035 £ par an) avec ta demande, ce qui ouvre l'accès au NHS. Elle n'est pas due si tu demandes un visa de 6 mois ou moins depuis l'étranger."],
      ["Rémunération", "Salaire minimum depuis avril 2026 : 12,71 £ de l'heure dès 21 ans, 10,85 £ de 18 à 20 ans."],
    ],
    sources: [
      ["gov.uk : Government Authorised Exchange", "https://www.gov.uk/government-authorised-exchange"],
      ["gov.uk : conditions du visa", "https://www.gov.uk/government-authorised-exchange/eligibility"],
      ["gov.uk : Immigration Health Surcharge", "https://www.gov.uk/healthcare-immigration-application/how-much-pay"],
      ["gov.uk : Youth Mobility Scheme", "https://www.gov.uk/youth-mobility/eligibility"],
      ["gov.uk : salaire minimum", "https://www.gov.uk/national-minimum-wage-rates"],
    ],
  },

  "États-Unis": {
    visa: "Il faut un visa J-1 « Intern » via un sponsor agréé par le Département d'État, qui t'envoie le DS-2019 et monte avec l'entreprise un plan de formation (DS-7002). Conditions : être étudiant dans le domaine ou diplômé depuis 12 mois au plus, 32 heures par semaine au moins, 12 mois au plus. Ensuite : frais SEVIS (220 $), formulaire DS-160, frais de visa (185 $) et entretien au consulat. Tu ne peux pas entrer plus de 30 jours avant le début du stage.",
    notes: [
      ["Santé", "Assurance obligatoire pendant tout le programme, avec des minimums : 100 000 $ par maladie ou accident, 50 000 $ d'évacuation sanitaire, 25 000 $ de rapatriement, franchise de 500 $ au plus."],
      ["À l'arrivée", "Demande ton numéro de sécurité sociale (SSN) avec ton passeport, ton I-94, ton DS-2019 et une lettre du sponsor. Tu peux commencer à travailler sans l'attendre."],
    ],
    sources: [
      ["eCFR : règles du J-1 Intern", "https://www.ecfr.gov/current/title-22/chapter-I/subchapter-G/part-62/subpart-B/section-62.22"],
      ["eCFR : assurance exigée", "https://www.ecfr.gov/current/title-22/chapter-I/subchapter-G/part-62/subpart-A/section-62.14"],
      ["Travel.state.gov : visa d'échange", "https://travel.state.gov/content/travel/en/us-visas/study/exchange.html"],
      ["ICE : frais SEVIS", "https://www.ice.gov/sevis/i901"],
      ["SSA : SSN pour un J-1", "https://www.ssa.gov/pubs/EN-05-10181.pdf"],
    ],
  },

  "Suisse": {
    visa: "Pas de visa. Moins de 3 mois par année : l'entreprise t'annonce en ligne au plus tard la veille de ton premier jour. Plus de 3 mois : déclare ton arrivée à la commune dans les 14 jours, et tu reçois un permis L (contrat de 3 mois à 1 an).",
    notes: [
      ["Santé", "Si ton stage est payé, l'assurance maladie suisse est obligatoire, à conclure dans les 3 mois (sinon affiliation d'office). Pour un stage non payé, les pages officielles ne tranchent pas : demande au canton."],
    ],
    sources: [
      ["SEM : permis L UE/AELE", "https://www.sem.admin.ch/fr/permis-l-ue-aele-autorisation-de-courte-duree"],
      ["ch.ch : travailler en Suisse (UE/AELE)", "https://www.ch.ch/fr/travailler-suisse-ressortissant-ue-aele/"],
      ["OFSP : assurance des travailleurs de courte durée", "https://www.bag.admin.ch/fr/assurance-maladie-travailleurs-de-courte-duree-en-suisse"],
    ],
  },
};
