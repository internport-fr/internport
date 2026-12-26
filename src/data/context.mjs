// Contexte affiché sur les avis : ce que fait l'entreprise, à quoi ressemble la ville.
// Entreprises : résumé rédigé d'après le site officiel de chaque entreprise (consulté le 6 décembre 2026).
// Villes : repères généraux, sans chiffres qui vieillissent. Les notes de ville viennent uniquement des étudiants.
// Pour une nouvelle entreprise ou ville, ajoute une entrée ici ; sinon le site affiche un texte de repli.

// « Présenter l'entreprise dans un rapport de stage » : repères relevés sur les sites officiels, avec la source et la date.
// Affiché sur la fiche entreprise (recherches « rapport de stage <entreprise> »). Ne rien ajouter qui ne soit pas sur la source.
export const REPORTS = {
  "carrefour": {
    intro: "Carrefour est un groupe français de grande distribution né en 1959. Voici les repères à citer dans la partie « présentation de l'entreprise », puis des idées de sujets.",
    facts: [
      ["Création", "1959, par Marcel Fournier, commerçant à Annecy, et la famille Badin-Defforey, grossiste alimentaire dans l'Ain"],
      ["Premier supermarché", "Juin 1960, à Annecy, au carrefour des avenues Parmelan et André-Theuriet"],
      ["Premier hypermarché en France", "15 juin 1963, à Sainte-Geneviève-des-Bois (Essonne), sur 2 500 m²"],
      ["International", "Brésil dès 1975, Italie en 1993, Pologne en 1997"],
      ["Marques propres", "Les « Produits libres » en 1976, « Reflets de France » en 1997"],
      ["Grandes étapes", "Fusion avec Promodès en 1999 ; les magasins Champion deviennent Carrefour Market à partir de 2008 ; programme « Act for Food » en 2018"],
    ],
    figures: "Le nombre de magasins, les effectifs et le chiffre d'affaires changent chaque année : prends-les dans le dernier rapport publié par le groupe, dans la rubrique Finance de son site, et note la date.",
    topics: ["L'organisation d'un rayon : commandes, mise en place, rotation des produits", "La fidélité et les promotions vues depuis le magasin", "La lutte contre le gaspillage alimentaire au quotidien", "L'accueil et la gestion des clients aux heures de pointe", "Le drive et la préparation de commandes"],
    sources: [["https://www.carrefour.com/fr/groupe/histoire", "Carrefour, histoire du groupe"], ["https://www.carrefour.com/fr/finance", "Carrefour, rubrique Finance"]],
    date: "23 décembre 2026",
  },
  "credit agricole": {
    intro: "Le Crédit Agricole est un groupe bancaire coopératif né en 1885 dans le Jura. Voici les repères à citer dans la partie « présentation de l'entreprise », puis des idées de sujets.",
    facts: [
      ["Origine", "1885, première caisse locale à Salins-les-Bains, pour financer les agriculteurs"],
      ["Statut", "Groupe coopératif : 12,3 millions de sociétaires et 2 376 caisses locales"],
      ["Organisation", "39 caisses régionales, qui détiennent ensemble 63,5 % de Crédit Agricole S.A."],
      ["Taille", "160 000 collaborateurs, 55 millions de clients, 46 pays"],
      ["Résultats 2025", "39,6 milliards d'euros de revenus, 8,8 milliards d'euros de résultat net part du groupe"],
      ["Rang", "9e banque mondiale par la taille du bilan (The Banker, 2026)"],
      ["Principales filiales", "LCL et BforBank (banque), Crédit Agricole Assurances, Amundi (épargne), Crédit Agricole CIB (grandes entreprises)"],
    ],
    figures: "Précise toujours si tu parles du groupe entier ou de ta caisse régionale : ce sont deux entreprises différentes. Chaque caisse régionale publie ses propres chiffres sur son site.",
    topics: ["Le parcours d'un client en agence, du rendez-vous à l'ouverture du compte", "Le rôle du conseiller face à l'application mobile", "Le modèle coopératif : ce que change le fait d'être sociétaire", "La vente d'assurances dans une banque", "La connaissance du client et les contrôles obligatoires"],
    sources: [["https://www.credit-agricole.com/fr/notre-groupe", "Crédit Agricole, notre groupe"], ["https://www.credit-agricole.com/fr/notre-groupe/identite", "Crédit Agricole, identité"], ["https://www.credit-agricole.com/fr/notre-groupe/histoire", "Crédit Agricole, histoire"]],
    date: "23 décembre 2026",
  },
  "cic": {
    intro: "Le CIC est une banque française créée en 1859, qui appartient aujourd'hui au groupe Crédit Mutuel. Voici les repères à citer dans la partie « présentation de l'entreprise », puis des idées de sujets.",
    facts: [
      ["Création", "7 mai 1859, par décret impérial de Napoléon III, sous le nom de Société Générale de Crédit Industriel et Commercial"],
      ["Nationalisation", "1982, avec ses neuf banques régionales"],
      ["Entrée dans le Crédit Mutuel", "1998 : la Banque Fédérative du Crédit Mutuel devient actionnaire majoritaire, avec 67 % du capital"],
      ["Forme actuelle", "1999, par la fusion de l'Union Européenne de CIC et du CIC Paris"],
      ["Sortie de la bourse", "11 août 2017"],
      ["Entreprise à mission", "Octobre 2020, avec sa maison mère, Crédit Mutuel Alliance Fédérale"],
      ["Organisation", "Une banque de tête, qui est aussi la banque de la région parisienne, 5 banques régionales et des banques spécialisées"],
      ["Taille au 30 juin 2026", "5,8 millions de clients, plus de 1 500 agences en France, près de 20 000 collaborateurs"],
    ],
    figures: "Précise si tu parles du CIC entier, de ta banque régionale (CIC Ouest, CIC Sud Ouest, CIC Est…) ou du groupe Crédit Mutuel : ce sont trois échelles différentes. La page « Chiffres clés » donne la date de chaque chiffre : note-la dans ton rapport.",
    topics: ["La journée d'une agence : accueil, rendez-vous, suivi des clients", "Ce que l'application mobile change au métier de conseiller", "Une banque dans un groupe mutualiste : ce qui est commun, ce qui reste propre au CIC", "Clients particuliers et clients professionnels : deux façons de travailler", "La prévention des fraudes et les contrôles avant une opération"],
    sources: [["https://www.cic.fr/fr/groupe-cic/qui-sommes-nous/histoire-du-cic.html", "CIC, histoire"], ["https://www.cic.fr/fr/groupe-cic/qui-sommes-nous/chiffres-cles.html", "CIC, chiffres clés"]],
    date: "26 décembre 2026",
  },
  "inrae": {
    intro: "INRAE est l'Institut national de recherche pour l'agriculture, l'alimentation et l'environnement, créé en 2020. Voici les repères à citer pour présenter l'organisme, puis des idées de sujets.",
    facts: [
      ["Création", "1er janvier 2020, par la fusion de l'Inra et d'Irstea"],
      ["Domaines", "Agriculture, alimentation, environnement"],
      ["Missions", "Produire et diffuser des connaissances, innover, apporter une expertise et un appui aux politiques publiques"],
      ["Taille", "Une communauté de 12 000 personnes, un peu plus de 200 unités de recherche et une quarantaine d'unités expérimentales"],
      ["Implantations", "18 centres de recherche régionaux"],
    ],
    figures: "Présente l'institut en quelques lignes, puis ton centre et ton unité : c'est là que s'est passé ton stage. Chaque centre a sa page sur le site d'INRAE, avec ses effectifs et ses thèmes de recherche.",
    topics: ["De la question de recherche au protocole : comment une expérience se prépare", "La collecte et la qualité des données sur le terrain ou au laboratoire", "Le travail en équipe entre chercheurs, ingénieurs et techniciens", "Le lien entre la recherche et les agriculteurs", "Les règles de sécurité et d'hygiène dans une unité"],
    sources: [["https://www.inrae.fr/nous-connaitre", "INRAE, nous connaître"], ["https://www.inrae.fr/centres", "INRAE, les centres"]],
    date: "26 décembre 2026",
  },
  "renault trucks": {
    intro: "Renault Trucks est un constructeur français de camions, qui fait partie du groupe suédois Volvo depuis 2001. Voici les repères à citer dans la partie « présentation de l'entreprise », puis des idées de sujets.",
    facts: [
      ["Origines", "1894 à Lyon avec Marius Berliet, puis quatre ans plus tard Louis Renault à Billancourt"],
      ["1955", "Naissance de la Saviem : Latil, Somua et la branche camions de Renault"],
      ["1978", "Berliet et Saviem se réunissent dans Renault Véhicules Industriels"],
      ["International", "Dodge Europe rejoint l'entreprise en 1983, l'américain Mack en 1990"],
      ["Groupe Volvo", "Depuis 2001 ; le nom Renault Trucks est adopté en 2002"],
      ["Gammes", "Un premier camion 100 % électrique de 4,5 tonnes en 2011, une gamme entièrement renouvelée en 2013"],
    ],
    figures: "Ne confonds pas Renault Trucks et le constructeur automobile Renault : ce sont deux entreprises séparées. Pour les ventes et les effectifs, prends les chiffres publiés par Renault Trucks ou par le groupe Volvo, et note l'année.",
    topics: ["Le suivi d'un camion en concession, de la commande à la livraison", "L'organisation d'un atelier : planning, pièces, délais", "Le passage à l'électrique vu par les clients transporteurs", "La relation entre un constructeur et son réseau", "La gestion du stock de pièces détachées"],
    sources: [["https://www.renault-trucks.com/fr/qui-sommes-nous/notre-histoire", "Renault Trucks, notre histoire"]],
    date: "26 décembre 2026",
  },
  "mie caline": {
    intro: "La Mie Câline est une enseigne française de boulangerie et de restauration rapide, née en Vendée en 1985. Voici les repères à citer dans la partie « présentation de l'entreprise », puis des idées de sujets.",
    facts: [
      ["Création", "1985, par André Barreteau, sa femme Michelle et sa sœur Catherine"],
      ["Racines", "Une famille vendéenne de meuniers puis de boulangers, depuis 1850 ; un fournil à Saint-Jean-de-Monts en 1957"],
      ["La société du réseau", "Monts Fournil, créée en 1986 : elle est à la fois le franchiseur et le fabricant"],
      ["Franchise", "Adhésion à la Fédération française de la franchise en 1994, avec 20 magasins"],
      ["Produit connu", "Le cookie carré, lancé en 1998"],
      ["Réseau", "Plus de 200 magasins en France en 2015, d'abord en centre-ville, puis en périphérie dès 2008 et sur autoroute dès 2010"],
    ],
    figures: "Un magasin peut être tenu par un franchisé, avec sa propre société : présente alors l'enseigne, puis la société qui t'a accueilli. Pour ses données légales, cherche son nom dans l'Annuaire des Entreprises de l'État.",
    topics: ["Le fonctionnement d'une franchise vu depuis un magasin", "L'organisation d'une journée : cuisson, mise en vitrine, heure de pointe", "La limitation des invendus en fin de journée", "L'hygiène et la traçabilité au quotidien", "L'accueil et la vente au comptoir"],
    sources: [["https://www.lamiecaline.com/une-histoire-de-famille/", "La Mie Câline, une histoire de famille"]],
    date: "26 décembre 2026",
  },
};

export const COMPANIES = {
  "aire d'autoroute": { sector: "Restauration et commerce", about: "Aire de service sur autoroute : station-service, boutique et restauration rapide, ouverte aux voyageurs toute l'année." },
  "alliance real estate": { sector: "Immobilier", about: "Réseau d'agences immobilières à Malte : vente et location de biens résidentiels et commerciaux à Malte et à Gozo." },
  "buildyoursales": { sector: "Marketing et prospection B2B", about: "Agence qui structure la prospection commerciale des PME : fichiers de prospects qualifiés, campagnes pilotées et acquisition multicanale." },
  "carrefour": { sector: "Grande distribution", about: "Groupe français de grande distribution : hypermarchés, supermarchés, magasins de proximité et commerce en ligne, présent dans plusieurs pays dont la Belgique." },
  "cfl multimodal": { sector: "Transport et logistique", about: "Branche fret et logistique des CFL, la Société nationale des chemins de fer luxembourgeois : transport multimodal de marchandises par rail et par route." },
  "cool classic club": { sector: "Automobile, événementiel", about: "Lieu d'Amsterdam où se mêlent voitures de collection, art, café et espace de travail, avec un showroom sur deux étages." },
  "credit agricole": { sector: "Banque et assurance", about: "Groupe bancaire coopératif et mutualiste français, organisé en caisses régionales : banque de détail, gestion de patrimoine, assurance." },
  "egarri trade": { sector: "Négoce international", about: "Grossiste et négociant en produits de grande consommation (boissons, épicerie, droguerie-hygiène) pour la France et l'export, depuis 2013." },
  "hotel minella": { sector: "Hôtellerie", about: "Hôtel familial de Clonmel, dans le comté de Tipperary, au sud de l'Irlande." },
  "inrae": { sector: "Recherche publique", about: "Institut national de recherche pour l'agriculture, l'alimentation et l'environnement, avec des laboratoires et stations partout en France." },
  "la canopee": { sector: "Restauration", about: "Bar-restaurant avec rooftop à Serres-Castet, près de Pau : déjeuners, brunchs le week-end et soirées." },
  "la financiere basque": { sector: "Gestion de patrimoine", about: "Cabinet de conseil en gestion de patrimoine installé au Pays basque." },
  "la fromagerie": { sector: "Commerce alimentaire", about: "Fromagerie et épicerie fine de San Francisco : fromages, charcuterie, vins, sandwichs, traiteur et livraison." },
  "latitude blanche": { sector: "Tourisme d'expédition", about: "Croisières d'expédition polaire francophones en petit comité, vers le Spitzberg, la Norvège et le Groenland, à bord du navire Polarfront." },
  "luxinnovation": { sector: "Agence publique d'innovation", about: "Agence nationale de l'innovation du Luxembourg : elle accompagne les entreprises dans leurs projets d'innovation, de recherche et de transition numérique." },
  "mie caline": { sector: "Boulangerie, restauration rapide", about: "Réseau français de boulangeries-snacking créé en 1985 : pains, viennoiseries, pâtisseries, sandwichs et salades." },
  "posa sdm": { sector: "Associatif, social", about: "Organisme communautaire québécois engagé contre l'exclusion sociale et la pauvreté : travail de rue, clinique jeunesse, aide alimentaire, hébergement d'urgence." },
  "renault trucks": { sector: "Constructeur de véhicules", about: "Constructeur français de camions et de véhicules utilitaires, filiale du groupe Volvo, avec un réseau de concessions en France." },
  "annie famose": { sector: "Hôtellerie et restauration", about: "Groupe familial d'hôtellerie et de restauration fondé par l'ancienne championne de ski Annie Famose : restaurants et hôtels au bord de la mer et à la montagne." },
  "c carre expertise comptable": { sector: "Expertise comptable", about: "Cabinet d'expertise comptable à taille humaine du sud des Landes, installé à Bénesse-Maremne." },
  "expat rental service": { sector: "Immobilier locatif", about: "Service de location d'appartements pour les expatriés à Amsterdam : recherche de logements, visites et préparation des contrats." },
  "laiterie bastidarra": { sector: "Agroalimentaire", about: "Laiterie artisanale du Pays basque, à Bardos : yaourts et desserts fabriqués avec le lait de producteurs locaux." },
  "life by nomad": { sector: "Immobilier, tourisme", about: "Marque liée à Nomad, qui développe des projets immobiliers et de séjour sur l'île de Lombok, en Indonésie." },
  "sncf": { sector: "Transport ferroviaire", about: "Groupe public ferroviaire français : trains de voyageurs (TGV INOUI, Ouigo, TER), fret et gestion du réseau." },
  "sport 2000": { sector: "Distribution d'articles de sport", about: "Enseigne française de magasins d'articles de sport, organisée en coopérative de commerçants indépendants, en ville comme en station de montagne." },
  "stream defence": { sector: "Équipement de défense", about: "Entreprise britannique qui conçoit des systèmes de refroidissement et de chauffage pour la défense et le médical : climatisation de véhicules blindés, glacières à sang robustes, chauffage d'équipage." },
  "wavebreak media": { sector: "Médias, données pour l'IA", about: "Entreprise irlandaise de production d'images et de vidéos : banques d'images sous licence et jeux de données visuels pour entraîner l'intelligence artificielle." },
  "voltaire group": { sector: "Sellerie équestre", about: "Groupe français de sellerie de sport haut de gamme fondé en 2010 (Voltaire Design, Forestier, Meyer Selles…), qui réalise l'essentiel de son activité à l'export." },
};

const P = (name, area, photo, intro, move, live, know) => ({ name, area, photo, intro, tips: [["Se déplacer", move], ["Se loger", live], ["À savoir", know]].filter((t) => t[1]) });
export const PLACES = {
  "bayonne": P("Bayonne", "Pays basque, France", "france", "Capitale du Pays basque français, au confluent de l'Adour et de la Nive. Elle forme une seule agglomération avec Anglet et Biarritz, entre océan et Pyrénées.", "Bus de l'agglomération, gare avec TGV vers Paris et Bordeaux, aéroport de Biarritz à quelques minutes.", "Loyers élevés sur la côte basque, surtout en été : cherche tôt, la colocation est fréquente.", "Les Fêtes de Bayonne, fin juillet, attirent des foules immenses : si ton stage commence en été, réserve ton logement très tôt."),
  "anglet": P("Anglet", "Pays basque, France", null, "Ville côtière entre Bayonne et Biarritz, connue pour ses plages de surf et sa forêt du Pignada.", "Bus de l'agglomération Bayonne-Anglet-Biarritz ; le vélo marche bien le long de la côte.", "Même marché que Bayonne et Biarritz : cher en été, plus calme le reste de l'année.", null),
  "bidart": P("Bidart", "Pays basque, France", null, "Village côtier entre Biarritz et Saint-Jean-de-Luz, avec plusieurs zones d'activités.", "Bus et train TER sur la côte, mais une voiture ou un scooter facilite les trajets.", "Peu de logements, beaucoup de locations saisonnières : vise Bayonne ou Anglet si besoin.", null),
  "ciboure": P("Ciboure", "Pays basque, France", null, "Petite ville portuaire face à Saint-Jean-de-Luz, de l'autre côté de la Nivelle, au pied de la Rhune.", "Gare de Saint-Jean-de-Luz–Ciboure (TER) et bus de la côte.", "Marché tendu et saisonnier, comme toute la côte basque.", null),
  "saint-pee-sur-nivelle": P("Saint-Pée-sur-Nivelle", "Pays basque, France", null, "Village de l'intérieur du Pays basque, autour d'un lac, à une vingtaine de minutes de la côte.", "La voiture est presque indispensable.", "Loyers un peu plus doux que sur la côte.", null),
  "hastingues": P("Hastingues", "Landes, France", null, "Petite commune du sud des Landes, près de Peyrehorade, au bord de l'Adour.", "Voiture indispensable.", "Logement surtout à Peyrehorade ou dans l'agglomération de Bayonne.", null),
  "serres-castet": P("Serres-Castet", "Béarn, France", null, "Commune au nord de Pau, avec de grandes zones d'activités.", "Bus de l'agglomération de Pau ; la voiture reste pratique.", "Pau, ville étudiante, offre des loyers plus abordables que la côte basque.", null),
  "normandie": P("Normandie", "France", null, "Région du nord-ouest de la France, entre Manche et Bassin parisien, avec Caen et Rouen comme grandes villes.", "Trains entre les grandes villes et vers Paris ; la voiture aide dans les zones rurales.", null, null),
  "bruxelles": P("Bruxelles", "Belgique", "belgique", "Capitale de la Belgique et siège de nombreuses institutions européennes. Ville bilingue, français et néerlandais, très internationale.", "Métro, tram et bus ; Paris est à environ 1 h 30 en train.", "Beaucoup de « kots » (chambres étudiantes) et de colocations.", "Pas de visa pour les citoyens européens ; inscription à la commune au-delà de trois mois."),
  "dudelange": P("Dudelange", "Luxembourg", null, "Ville du sud du Luxembourg, près de la frontière française, à une vingtaine de minutes de la capitale.", "Les transports publics sont gratuits dans tout le Luxembourg depuis 2020.", "Loyers luxembourgeois élevés : beaucoup de stagiaires vivent côté français et passent la frontière chaque jour.", null),
  "esch-belval": P("Esch-Belval", "Luxembourg", null, "Quartier d'Esch-sur-Alzette bâti sur une ancienne friche sidérurgique, qui accueille le campus de l'Université du Luxembourg et des centres de recherche.", "Transports publics gratuits dans tout le pays, gare de Belval sur la ligne vers la capitale.", "Même tension qu'au Luxembourg-Ville ; la France voisine est une option courante.", null),
  "amsterdam": P("Amsterdam", "Pays-Bas", "pays-bas", "Capitale des Pays-Bas, ville de canaux et de vélos, où l'anglais est parlé presque partout.", "Le vélo avant tout, complété par les trams, le métro et les bus.", "Logement rare et cher : commence à chercher plusieurs mois avant ton arrivée.", "Enregistrement à la commune obligatoire pour un séjour de plus de quatre mois."),
  "clonmel": P("Clonmel", "Irlande", null, "Ville du comté de Tipperary, dans le sud de l'Irlande, sur la rivière Suir, entourée de campagne.", "Petite ville que l'on parcourt à pied ; trains vers Limerick et Waterford.", "L'Irlande connaît une forte crise du logement : anticipe, ou demande si l'employeur peut aider.", null),
  "malte": P("Malte", "Malte", "malte", "Archipel méditerranéen membre de l'Union européenne, où l'anglais est langue officielle avec le maltais. Il vit beaucoup du tourisme, des jeux en ligne et de la finance.", "Bus dans toute l'île et ferries vers Gozo ; trafic dense aux heures de pointe.", "Les colocations sont courantes autour de Sliema et de St Julian's.", "L'euro est la monnaie ; pas de visa pour les citoyens européens."),
  "san francisco": P("San Francisco", "Californie, États-Unis", "etats-unis", "Ville de la baie, en Californie, connue pour ses collines, ses cable cars et la proximité de la Silicon Valley.", "Bus, tram et cable cars de la ville, et le BART pour traverser la baie.", "Parmi les loyers les plus élevés des États-Unis : la colocation est la règle.", "Un stage aux États-Unis demande en général un visa J-1, à prévoir des semaines à l'avance."),
  "bangkok": P("Bangkok", "Thaïlande", "thailande", "Capitale de la Thaïlande, immense métropole tropicale, entre gratte-ciel, temples et marchés de rue.", "BTS Skytrain et métro MRT pour éviter les embouteillages ; taxis et applications de VTC peu chers.", "Studios et condos meublés abordables par rapport à l'Europe, souvent avec piscine.", "Vérifie le visa adapté à un stage auprès de l'ambassade de Thaïlande avant de partir."),
  "canada": P("Canada", "Canada", "canada", "Deuxième plus grand pays du monde, bilingue anglais-français, avec des villes très internationales.", "Distances immenses : avion ou train entre les villes, transports en commun dans les grandes villes.", null, "Pour un stage obligatoire dans le cursus, regarde la catégorie « Stage coop (international) » d'Expérience internationale Canada."),
  "lourdes": P("Lourdes", "Hautes-Pyrénées, France", null, "Ville des Hautes-Pyrénées au pied des montagnes, l'une des plus grandes destinations de pèlerinage au monde, à une vingtaine de minutes de Tarbes.", "Gare TGV et TER ; aéroport de Tarbes-Lourdes-Pyrénées tout proche.", "Beaucoup d'hôtels mais peu de locations à l'année : regarde aussi du côté de Tarbes.", null),
  "benesse-maremne": P("Bénesse-Maremne", "Landes, France", null, "Commune du sud des Landes, entre la forêt et l'océan, à quelques minutes de Capbreton et Hossegor.", "Gare TER sur la ligne Dax-Bayonne ; la voiture reste pratique.", "Marché influencé par la côte : saisonnier et plus cher l'été.", null),
  "bardos": P("Bardos", "Pays basque, France", null, "Village rural de l'intérieur du Pays basque, entre Bayonne et Hasparren, entouré de fermes et de collines.", "Voiture indispensable.", "Logement surtout à Bayonne ou dans les villages voisins.", null),
  "bassussary": P("Bassussary", "Pays basque, France", null, "Commune résidentielle juste au sud de Bayonne, avec des zones d'activités et le siège de plusieurs entreprises de la côte.", "Bus de l'agglomération ; Bayonne et Biarritz à une dizaine de minutes.", "Même marché que Bayonne : cherche tôt, surtout avant l'été.", null),
  "londres": P("Londres", "Royaume-Uni", "royaume-uni", "Capitale du Royaume-Uni et grande place financière, culturelle et internationale, à 2 h 20 de Paris en Eurostar.", "Métro (le « Tube »), bus et trains ; paiement sans contact directement aux portiques.", "Parmi les loyers les plus chers d'Europe : la colocation (« flatshare ») est la norme.", "Depuis le Brexit, un stage demande en général un visa obtenu via un organisme sponsor agréé."),
  "cork": P("Cork", "Irlande", "irlande", "Deuxième ville de la République d'Irlande, dans le sud du pays, port animé et ville étudiante.", "Bus de ville ; trains vers Dublin en 2 h 30 environ.", "Comme partout en Irlande, logement rare et cher : anticipe ta recherche.", null),
  "lombok": P("Lombok", "Indonésie", "indonesie", "Île indonésienne à l'est de Bali, connue pour ses plages, le surf et le volcan Rinjani, encore plus calme que sa voisine.", "Scooter ou chauffeur : peu de transports en commun.", "Villas et guesthouses abordables, souvent meublées.", "Renseigne-toi auprès de l'ambassade d'Indonésie sur le visa adapté à un stage : un visa touriste ne suffit pas pour travailler."),
  "france": P("France", "France", "france", "Premier pays des témoignages de Stagavis : beaucoup de stages et d'alternances au Pays basque, dans les Landes et en Béarn, mais aussi ailleurs en France.", null, null, "Convention de stage obligatoire, et gratification obligatoire au-delà de deux mois."),
  "belgique": P("Belgique", "Belgique", "belgique", "Pays voisin, francophone au sud et néerlandophone au nord, avec Bruxelles comme capitale européenne. Un premier stage à l'étranger facile à organiser.", null, null, "Pas de visa pour les citoyens européens."),
  "luxembourg": P("Luxembourg", "Luxembourg", "luxembourg", "Petit pays trilingue (luxembourgeois, français, allemand) au cœur de l'Europe, grand centre de la finance et des institutions européennes.", "Transports publics gratuits dans tout le pays.", "Loyers parmi les plus élevés d'Europe : beaucoup vivent côté français.", "Pas de visa pour les citoyens européens."),
  "pays-bas": P("Pays-Bas", "Pays-Bas", "pays-bas", "Pays très international où l'anglais est parlé partout au travail, avec Amsterdam, Rotterdam et La Haye comme grandes villes.", "Le vélo est roi ; trains rapides entre les villes.", "Logement rare et cher : cherche plusieurs mois à l'avance.", "Pas de visa pour les citoyens européens ; enregistrement à la commune pour un long séjour."),
  "irlande": P("Irlande", "Irlande", "irlande", "Île anglophone de l'Union européenne, siège européen de nombreuses entreprises de la tech, avec Dublin et Cork comme grandes villes.", null, "Forte crise du logement : anticipe ta recherche.", "Pas de visa pour les citoyens européens ; l'euro est la monnaie."),
  "etats-unis": P("États-Unis", "États-Unis", "etats-unis", "Premier marché du monde, des grandes villes de la côte Est à la Californie. Un stage y est très formateur, mais demande de l'anticipation.", null, "Loyers élevés dans les grandes villes : la colocation est courante.", "Un stage passe en général par un visa J-1, à prévoir des semaines à l'avance."),
  "thailande": P("Thaïlande", "Asie du Sud-Est", "thailande", "Royaume d'Asie du Sud-Est, entre la métropole de Bangkok, les plages du sud et les montagnes du nord. Coût de la vie bas par rapport à l'Europe.", null, null, "Vérifie le visa adapté à un stage auprès de l'ambassade de Thaïlande."),
  "royaume-uni": P("Royaume-Uni", "Royaume-Uni", null, "Pays insulaire formé de l'Angleterre, de l'Écosse, du pays de Galles et de l'Irlande du Nord, hors de l'Union européenne depuis 2020.", null, null, "Un stage y demande en général un visa obtenu via un organisme sponsor agréé."),
  "indonesie": P("Indonésie", "Asie du Sud-Est", null, "Immense archipel de plus de 17 000 îles, dont Java, Bali et Lombok, au climat tropical.", null, null, "Vérifie le visa adapté à un stage auprès de l'ambassade avant de partir."),
  "biarritz": P("Biarritz", "Pays basque, France", null, "Station balnéaire de la côte basque, voisine d'Anglet et de Bayonne, connue pour ses plages et le surf.", "Bus de l'agglomération Bayonne-Anglet-Biarritz, gare de Biarritz et aéroport Biarritz Pays basque.", "Le marché le plus cher de la côte, surtout en saison : beaucoup d'étudiants logent à Bayonne ou à Anglet.", null),
  "saint-jean-de-luz": P("Saint-Jean-de-Luz", "Pays basque, France", null, "Port de pêche et station balnéaire du sud de la côte basque, à une quinzaine de kilomètres de l'Espagne.", "Gare TER et bus de la côte ; Hendaye et la frontière espagnole sont tout proches.", "Marché tendu et très saisonnier : pour un stage d'été, cherche ton logement tôt.", null),
  "bordeaux": P("Bordeaux", "Gironde, France", null, "Préfecture de la Gironde et grande ville de Nouvelle-Aquitaine, au bord de la Garonne, au cœur d'un vignoble réputé.", "Tram, bus et vélo ; gare Saint-Jean avec des TGV vers Paris en un peu plus de deux heures.", "Grande ville étudiante : résidences, colocations et petites surfaces, à chercher tôt avant la rentrée.", null),
  "norvege / groenland": P("Norvège et Groenland", "Arctique", "norvege-groenland", "Expéditions dans l'Arctique, entre fjords norvégiens, Spitzberg et côtes du Groenland.", null, null, "Sur un navire, la vie à bord fait partie du stage : rythme, quarts et espace partagé."),
};

// Libellés des notes de ville demandées dans le questionnaire.
export const CITY_SCORES = [["transport", "Transports"], ["cost", "Coût de la vie"], ["housing", "Se loger"], ["life", "Vie sociale"]];

// Stage en France : régions et villes (pages /france/...). `cities` : villes rattachées (forme slug).
// Une ville absente de ces listes est rangée par la zone de ses offres, sinon dans « Ailleurs en France ».
export const FR_REGIONS = [
  { slug: "pays-basque", name: "Pays basque", in: "au Pays basque", zone: null,
    intro: "La partie française du Pays basque, dans les Pyrénées-Atlantiques : l'agglomération Bayonne-Anglet-Biarritz, la côte jusqu'à Hendaye et les villages de l'intérieur.",
    cities: ["bayonne", "anglet", "biarritz", "bidart", "guethary", "saint-jean-de-luz", "ciboure", "urrugne", "hendaye", "saint-pee-sur-nivelle", "ustaritz", "cambo-les-bains", "espelette", "hasparren", "bardos", "bassussary", "arcangues", "boucau", "mouguerre", "saint-pierre-d-irube", "villefranque", "saint-jean-pied-de-port"] },
  { slug: "landes", name: "Landes", in: "dans les Landes", zone: null,
    intro: "Le département entre le Pays basque et la Gironde : la côte landaise (Capbreton, Hossegor, Seignosse…), la forêt, Dax et Mont-de-Marsan.",
    cities: ["capbreton", "soorts-hossegor", "hossegor", "seignosse", "labenne", "ondres", "tarnos", "benesse-maremne", "saint-geours-de-maremne", "saint-vincent-de-tyrosse", "hastingues", "peyrehorade", "moliets-et-maa", "messanges", "vieux-boucau-les-bains", "leon", "biscarrosse", "mimizan", "dax", "mont-de-marsan"] },
  { slug: "bearn-bigorre", name: "Béarn-Bigorre", in: "en Béarn-Bigorre", zone: "Béarn & Bigorre",
    intro: "Le Béarn autour de Pau, et la Bigorre autour de Tarbes et de Lourdes, au pied des Pyrénées.",
    cities: ["pau", "lescar", "billere", "jurancon", "bizanos", "serres-castet", "lons", "orthez", "oloron-sainte-marie", "arthez-de-bearn", "montfort", "tarbes", "lourdes", "bagneres-de-bigorre"] },
  { slug: "gironde", name: "Bordeaux et Gironde", in: "à Bordeaux et en Gironde", zone: null, main: "bordeaux",
    intro: "Bordeaux et sa métropole, le vignoble (Saint-Émilion, Médoc…) et le bassin d'Arcachon.",
    cities: ["bordeaux", "merignac", "pessac", "talence", "begles", "villenave-d-ornon", "gradignan", "le-bouscat", "cenon", "floirac", "lormont", "eysines", "blanquefort", "ambares-et-lagrave", "beychac-et-caillau", "saint-emilion", "libourne", "arcachon", "la-teste-de-buch"] },
];
// main : ville qui n'a pas de page à part, parce que sa région dirait la même chose (Bordeaux et la Gironde : 90 % du
// texte en commun, aucune des deux indexée par Google). Son nom renvoie à la page de la région (redirection dans vercel.json).
// Villes qui ont toujours leur page ; les autres en ont une dès 2 témoignages, ou 1 témoignage et 3 offres.
export const FR_CITY_PAGES = ["bayonne", "anglet", "biarritz", "bidart", "saint-jean-de-luz"];
