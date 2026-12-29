// Contenu pour apprendre. SOURCE : leçons et rythmes écrits pour ce projet ;
// mélodies traditionnelles ou du domaine public, transcrites pour ce projet.

export const LESSONS = [
  { id: 'do', title: 'Ton premier accord : Do', seq: ['C', 'C', 'C', 'C'], text: 'Pose l’annulaire (3e doigt) sur la corde du bas, à la 3e case. Appuie juste derrière la petite barre de métal, puis gratte les 4 cordes avec le pouce.', tip: 'Si une corde « bzz », appuie un peu plus près de la barre.' },
  { id: 'lam', title: 'La mineur, un seul doigt', seq: ['Am', 'Am', 'Am', 'Am'], text: 'Pose le majeur (2e doigt) sur la corde du haut, à la 2e case. Les trois autres cordes sonnent à vide.', tip: 'Arrondis le doigt pour ne pas toucher la corde d’à côté.' },
  { id: 'do-lam', title: 'Passer de Do à La mineur', seq: ['C', 'Am', 'C', 'Am', 'C', 'Am'], text: 'Les lumières changent dès que tu as joué l’accord. Va lentement, le bon geste compte plus que la vitesse.', tip: 'Prépare le doigt suivant en l’air pendant que l’accord résonne.' },
  { id: 'fa', title: 'Fa, avec deux doigts', seq: ['F', 'F', 'Am', 'F', 'Am', 'F'], text: 'Garde le majeur comme pour La mineur, et ajoute l’index à la 1re case de la corde de Mi (la 3e en partant du haut).', tip: 'De La mineur à Fa, le majeur ne bouge pas !' },
  { id: 'sol7', title: 'Sol 7, le petit triangle', seq: ['G7', 'G7', 'C', 'G7', 'C', 'G7'], text: 'L’index à la 1re case de la corde de Mi, le majeur à la 2e case de la corde de Do, l’annulaire à la 2e case de la corde de La.', tip: 'Pose d’abord l’index, puis les deux autres ensemble.' },
  { id: 'boucle', title: 'Quatre accords, mille chansons', seq: ['C', 'Am', 'F', 'G7', 'C', 'Am', 'F', 'G7'], text: 'Do, La mineur, Fa, Sol 7 : beaucoup de chansons utilisent cette suite, toujours dans le même ordre.', tip: 'Chante par-dessus, même n’importe quoi : ça aide à garder le rythme.' },
  { id: 'sol', title: 'Sol majeur', seq: ['G', 'G', 'C', 'G', 'C', 'G'], text: 'L’index à la 2e case de la corde de Do, le majeur à la 2e case de la corde de La, l’annulaire à la 3e case de la corde de Mi.', tip: 'Ça dessine un triangle, un peu plus loin que Sol 7.' },
  { id: 'rem', title: 'Ré mineur', seq: ['Dm', 'Dm', 'F', 'Dm', 'F', 'Dm'], text: 'Pars de Fa et ajoute l’annulaire à la 2e case de la corde de Do. L’index et le majeur restent en place.', tip: 'Fa et Ré mineur n’ont qu’un doigt de différence.' },
  { id: 'mim', title: 'Mi mineur', seq: ['Em', 'Em', 'G', 'Em', 'G', 'Em'], text: 'Un escalier : l’index à la 2e case de la corde de La, le majeur à la 3e case de la corde de Mi, l’annulaire à la 4e case de la corde de Do.', tip: 'Pose l’index en premier, il guide les autres.' },
  { id: 'grande', title: 'La grande boucle', seq: ['C', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'G'], text: 'Tous les accords que tu connais, à la suite. Après ça, tu peux jouer la plupart des chansons de ta liste.', tip: 'Recommence en essayant de ne plus regarder tes doigts.' },
];

// Huit croches (ou six à trois temps) : B = bas, H = haut, - = on laisse sonner
export const RHYTHMS = [
  { id: 'simple', name: 'Tout en bas', beats: 4, p: 'B-B-B-B-', hint: 'Un coup vers le bas à chaque temps.' },
  { id: 'allerretour', name: 'Aller-retour', beats: 4, p: 'BHBHBHBH', hint: 'La main monte et descend sans s’arrêter.' },
  { id: 'ballade', name: 'Ballade', beats: 4, p: 'B-BHB-BH', hint: 'Bas, bas-haut, bas, bas-haut.' },
  { id: 'iles', name: 'Rythme des îles', beats: 4, p: 'B-BH-HBH', hint: 'Le plus connu au ukulélé. Au milieu, la main descend sans toucher les cordes.' },
  { id: 'valse', name: 'Valse', beats: 3, p: 'B-BHBH', hint: 'Trois temps, en appuyant un peu le premier.' },
];

// Notes : A-G, b = bémol, ' = octave du dessus, :n = durée en temps (1 par défaut)
export const MELODIES = [
  { id: 'lune', title: 'Au clair de la lune', bpm: 100, n: "F F F G A:2 G:2 F A G G F:4 F F F G A:2 G:2 F A G G F:4 G G G G D:2 D:2 G F E D C:4 F F F G A:2 G:2 F A G G F:4" },
  { id: 'maman', title: 'Ah ! vous dirai-je, maman', bpm: 100, n: 'C C G G A A G:2 F F E E D D C:2 G G F F E E D:2 G G F F E E D:2 C C G G A A G:2 F F E E D D C:2' },
  { id: 'jacques', title: 'Frère Jacques', bpm: 100, n: "F G A F F G A F A Bb C':2 A Bb C':2 C':.5 D':.5 C':.5 Bb:.5 A F C':.5 D':.5 C':.5 Bb:.5 A F F C F:2 F C F:2" },
  { id: 'joie', title: 'Hymne à la joie', bpm: 100, n: 'E E F G G F E D C C D E E:1.5 D:.5 D:2 E E F G G F E D C C D E D:1.5 C:.5 C:2' },
  { id: 'tabac', title: 'J’ai du bon tabac', bpm: 110, n: 'C D E C D:2 D E F:2 F:2 E:2 E:2 C D E C D:2 D E F:2 G:2 C:4' },
  { id: 'saints', title: 'Oh When the Saints', bpm: 120, n: 'C E F G:5 C E F G:5 C E F G:2 E:2 C:2 E:2 D:5 E E D C:3 C E:2 G G F:4 E F G:2 E:2 C:2 D:2 C:4' },
  { id: 'anniv', title: 'Joyeux anniversaire', bpm: 90, n: "C:.75 C:.25 D C F E:2 C:.75 C:.25 D C G F:2 C:.75 C:.25 C' A F E D:2 Bb:.75 Bb:.25 A F G F:2" },
];
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function parseMelody(txt) {
  return txt.split(' ').map((tok) => {
    const m = tok.match(/^([A-G])(b?)('?)(?::([\d.]+))?$/);
    if (!m) throw new Error('Note illisible : ' + tok);
    const midi = 60 + PC[m[1]] - (m[2] ? 1 : 0) + (m[3] ? 12 : 0);
    const string = midi >= 69 ? 3 : midi >= 64 ? 2 : 1; // cordes La, Mi, Do
    return { midi, dur: +(m[4] || 1), string, fret: midi - [67, 60, 64, 69][string] };
  });
}

// Lettres de 3 × 4 lumières pour les messages défilants (une ligne par corde)
const F = { A: '.x. x.x xxx x.x', B: 'xx. xxx x.x xxx', C: '.xx x.. x.. .xx', D: 'xx. x.x x.x xx.', E: 'xxx xx. x.. xxx', F: 'xxx x.. xx. x..', G: '.xx x.. x.x .xx', H: 'x.x x.x xxx x.x', I: 'x x x x', J: '..x ..x x.x .x.', K: 'x.x xx. xx. x.x', L: 'x.. x.. x.. xxx', M: 'x...x xx.xx x.x.x x...x', N: 'x..x xx.x x.xx x..x', O: '.x. x.x x.x .x.', P: 'xx. x.x xx. x..', Q: '.x. x.x x.x .xx', R: 'xx. x.x xx. x.x', S: '.xx x.. ..x xx.', T: 'xxx .x. .x. .x.', U: 'x.x x.x x.x xxx', V: 'x.x x.x x.x .x.', W: 'x...x x.x.x xx.xx x...x', X: 'x.x .x. .x. x.x', Y: 'x.x x.x .x. .x.', Z: 'xxx ..x .x. xxx', '!': 'x x . x', '♥': '.x.x. xxxxx .xxx. ..x..', ' ': '.. .. .. ..' };
export function textColumns(txt) {
  const cols = [];
  for (const ch of txt.toUpperCase().replace(/❤️?/g, '♥').normalize('NFD').replace(/[\u0300-\u036f]/g, '')) {
    const g = F[ch];
    if (!g) continue;
    const rows = g.split(' ');
    for (let c = 0; c < rows[0].length; c++) cols.push(rows.map((r) => r[c] === 'x'));
    cols.push([false, false, false, false]);
  }
  return cols;
}
