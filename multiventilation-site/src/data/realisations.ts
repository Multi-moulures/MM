// Photos de réalisations par produit (affichées sous la fiche).
type Ph = { src: string; w: number; h: number; fr: string; en: string };
export const realisations: Record<string, Ph[]> = {
  'persiennes-architecturales': [
    { src: '/img/realisations/persiennes-architecturales-toit.webp', w: 1105, h: 620, fr: 'Persiennes architecturales installées en écran d’équipements sur le toit d’un immeuble.', en: 'Architectural louvres installed as an equipment screen on a building roof.' },
    { src: '/img/realisations/persiennes-architecturales-toit-2.webp', w: 1400, h: 375, fr: 'Même projet, en cours d’installation : les persiennes dissimulent les équipements mécaniques du toit.', en: 'Same project, during installation: the louvres screen the rooftop mechanical equipment.' },
  ],
  'airm300-base-pignon': [
    { src: '/img/realisations/airm300-base-pignon-conduit-ventile.webp', w: 1400, h: 1050, fr: 'Conduit ventilé sur mesure installé sur le faîte à la place d’une faîtière traditionnelle, coiffé de deux AirM300 à base pignon. Tout l’ensemble a été fabriqué par Multi-Moulures et ajusté à la pente du toit.', en: 'Custom ventilated duct installed along the ridge in place of a traditional ridge vent, topped with two AirM300 gable base vents. The entire assembly was built by Multi-Moulures and fitted to the roof pitch.' },
  ],
  'col-de-cygne': [
    { src: '/img/realisations/col-de-cygne-sur-mesure-25x25.webp', w: 1400, h: 1050, fr: 'Col de cygne sur mesure à base de 25 x 25 po, en acier prépeint 26 ga. Les pliages en X sur les côtés rigidifient les panneaux et les empêchent de claquer au vent. En médaillon : le grillage pare-oiseaux riveté sur l’ouverture.', en: 'Custom gooseneck vent on a 25 x 25 in base, in prepainted 26 ga steel. The X breaks on the sides stiffen the panels and keep them from banging in the wind. Inset: the bird screen riveted over the opening.' },
  ],
};
