// Textes du graphique en trois langues. La langue est choisie à la compilation (VITE_LANGUE = fr, es ou it).
// Données : Cloudflare (1er décembre 2026), Craig Gidney / Google Quantum AI (arXiv:2505.15917, mai 2025),
// Atom Computing (communiqué du 24 octobre 2023).
export const LANGUES = {
  fr: {
    titre: 'La nouvelle attaque exige au moins mille fois plus de qubits que pour casser RSA',
    chapo: 'Nombre de qubits nécessaires pour casser le chiffrement RSA-2048 et pour mener la nouvelle attaque d’Anthropic contre le standard post-quantique ML-KEM, comparé aux ordinateurs quantiques actuels. Échelle logarithmique : chaque graduation multiplie par 1 000.',
    cle: ['Qubits physiques', 'Qubits logiques (chacun exige de nombreux qubits physiques)'],
    mille: '1\u00a0000',
    axe: ['1', '1 000', '1 million', '1 milliard', '1 000 milliards'],
    colonnes: [
      { nom: 'Ordinateurs quantiques actuels', valeur: '≈ 1 000', sous: 'record annoncé : 1 180' },
      { nom: 'Casser RSA-2048', valeur: '< 1 million', sous: 'en moins d’une semaine (estimation 2025)' },
      { nom: 'Nouvelle attaque contre ML-KEM', valeur: 'plusieurs milliards', sous: 'au minimum, selon Cloudflare' }
    ],
    source: 'Sources : Cloudflare (1er décembre 2026), Craig Gidney / Google Quantum AI (mai 2025), Atom Computing (octobre 2023) · Graphique : Le Grand Continent',
    aria: 'Graphique en colonnes sur une échelle logarithmique. Les ordinateurs quantiques actuels comptent environ 1 000 qubits physiques (record annoncé : 1 180). Casser RSA-2048 en demanderait moins d’un million. La nouvelle attaque contre ML-KEM exigerait au minimum plusieurs milliards de qubits logiques, selon Cloudflare.'
  },
  es: {
    titre: 'El nuevo ataque exige al menos mil veces más cúbits que romper RSA',
    chapo: 'Número de cúbits necesarios para romper el cifrado RSA-2048 y para llevar a cabo el nuevo ataque de Anthropic contra el estándar poscuántico ML-KEM, comparado con los ordenadores cuánticos actuales. Escala logarítmica: cada marca multiplica por 1.000.',
    cle: ['Cúbits físicos', 'Cúbits lógicos (cada uno requiere numerosos cúbits físicos)'],
    mille: '1.000',
    axe: ['1', '1.000', '1 millón', '1.000 millones', '1 billón'],
    colonnes: [
      { nom: 'Ordenadores cuánticos actuales', valeur: '≈ 1.000', sous: 'récord anunciado: 1.180' },
      { nom: 'Romper RSA-2048', valeur: '< 1 millón', sous: 'en menos de una semana (estimación de 2025)' },
      { nom: 'Nuevo ataque contra ML-KEM', valeur: 'varios miles de millones', sous: 'como mínimo, según Cloudflare' }
    ],
    source: 'Fuentes: Cloudflare (1 de diciembre de 2026), Craig Gidney / Google Quantum AI (mayo de 2025), Atom Computing (octubre de 2023) · Gráfico: El Grand Continent',
    aria: 'Gráfico de columnas en escala logarítmica. Los ordenadores cuánticos actuales tienen unos 1.000 cúbits físicos (récord anunciado: 1.180). Romper RSA-2048 requeriría menos de un millón. El nuevo ataque contra ML-KEM exigiría como mínimo varios miles de millones de cúbits lógicos, según Cloudflare.'
  },
  it: {
    titre: 'Il nuovo attacco richiede almeno mille volte più qubit che per violare RSA',
    chapo: 'Numero di qubit necessari per violare la cifratura RSA-2048 e per condurre il nuovo attacco di Anthropic contro lo standard post-quantistico ML-KEM, rispetto ai computer quantistici attuali. Scala logaritmica: ogni tacca moltiplica per 1.000.',
    cle: ['Qubit fisici', 'Qubit logici (ognuno richiede numerosi qubit fisici)'],
    mille: '1.000',
    axe: ['1', '1.000', '1 milione', '1 miliardo', '1.000 miliardi'],
    colonnes: [
      { nom: 'Computer quantistici attuali', valeur: '≈ 1.000', sous: 'record annunciato: 1.180' },
      { nom: 'Violare RSA-2048', valeur: '< 1 milione', sous: 'in meno di una settimana (stima del 2025)' },
      { nom: 'Nuovo attacco contro ML-KEM', valeur: 'diversi miliardi', sous: 'come minimo, secondo Cloudflare' }
    ],
    source: 'Fonti: Cloudflare (1º dicembre 2026), Craig Gidney / Google Quantum AI (maggio 2025), Atom Computing (ottobre 2023) · Grafico: Il Grand Continent',
    aria: 'Grafico a colonne su scala logaritmica. I computer quantistici attuali hanno circa 1.000 qubit fisici (record annunciato: 1.180). Violare RSA-2048 ne richiederebbe meno di un milione. Il nuovo attacco contro ML-KEM richiederebbe come minimo diversi miliardi di qubit logici, secondo Cloudflare.'
  }
};
export const LANGUE = (import.meta.env.VITE_LANGUE || 'fr');
export const T = LANGUES[LANGUE] || LANGUES.fr;
