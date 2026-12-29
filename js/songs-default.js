// Chansons d'exemple : chansons traditionnelles du domaine public.
// SOURCE : paroles traditionnelles (domaine public) ; accords écrits pour ce projet.

export const DEFAULT_SONGS = [
  {
    id: 'demo-clair-lune',
    title: 'Au clair de la lune',
    artist: 'Traditionnel',
    bpm: 80,
    beats: 4,
    text: `{title: Au clair de la lune}
{artist: Traditionnel}
[C]Au clair de la [G]lune, [C]mon ami Pier[G]rot
[C]Prête-moi ta [G]plume, [C]pour écrire un [G]mot[C]
[G]Ma chandelle est [Dm]morte, [G]je n'ai plus de [C]feu
[C]Ouvre-moi ta [G]porte, [C]pour l'amour de [G]Dieu[C]`,
  },
  {
    id: 'demo-frere-jacques',
    title: 'Frère Jacques',
    artist: 'Traditionnel',
    bpm: 90,
    beats: 4,
    text: `{title: Frère Jacques}
{artist: Traditionnel}
[C]Frère Jacques, [G]frère [C]Jacques
[C]Dormez-vous ? [G]Dormez-[C]vous ?
[C]Sonnez les ma[G]tines, [C]sonnez les ma[G]tines
[C]Ding, ding, [G]dong ! [C]Ding, ding, [G]dong ![C]`,
  },
  {
    id: 'demo-claire-fontaine',
    title: 'À la claire fontaine',
    artist: 'Traditionnel',
    bpm: 85,
    beats: 3,
    text: `{title: À la claire fontaine}
{artist: Traditionnel}
{comment: Exemple au format « accords au-dessus des paroles »}
C                    G
À la claire fontaine, m'en allant promener
C                F         G       C
J'ai trouvé l'eau si belle que je m'y suis baigné

Refrain
C         F        C       G
Il y a longtemps que je t'aime
C      F      G      C
Jamais je ne t'oublierai`,
  },
  {
    id: 'demo-avignon',
    title: 'Sur le pont d’Avignon',
    artist: 'Traditionnel',
    bpm: 100,
    beats: 2,
    text: `[C]Sur le pont d'Avi[G7]gnon, [C]on y danse, [G7]on y danse
[C]Sur le pont d'Avi[G7]gnon, [C]on y danse tous [G7]en [C]rond
[C]Les beaux messieurs font comme ça
Et puis en[G7]core comme [C]ça`,
  },
  {
    id: 'demo-souris',
    title: 'Une souris verte',
    artist: 'Traditionnel',
    bpm: 100,
    beats: 4,
    text: `[C]Une souris verte qui courait dans l'[G7]herbe
Je l'attrape par la queue, je la montre à ces mes[C]sieurs
[C]Ces messieurs me disent : trempez-la dans l'[G7]huile
Trempez-la dans l'eau, ça fera un escargot tout [C]chaud`,
  },
  {
    id: 'demo-saints',
    title: 'Oh When the Saints',
    artist: 'Traditionnel',
    bpm: 110,
    beats: 4,
    text: `Oh when the [C]saints go marching in
Oh when the saints go marching [G7]in
Oh Lord I [C]want to be [C7]in that [F]number
When the [C]saints go [G7]marching [C]in`,
  },
  {
    id: 'demo-amazing',
    title: 'Amazing Grace',
    artist: 'John Newton (1779)',
    bpm: 80,
    beats: 3,
    text: `A[C]mazing grace, how [F]sweet the [C]sound
That saved a wretch like [G]me
I [C]once was lost, but [F]now am [C]found
Was blind, but [G]now I [C]see`,
  },
];
