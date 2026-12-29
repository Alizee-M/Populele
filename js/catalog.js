// Catalogue de chansons. SOURCE : airs et paroles du domaine public (traditionnels, ou auteurs
// et compositeurs morts depuis plus de 70 ans) ; accords simplifiés écrits pour ce projet.
// Un accord par mesure, répété s'il ne change pas, pour que le défilement automatique tombe juste.
// N'ajouter ici aucune chanson protégée : ce dépôt est public.

export const CATEGORIES = ['Comptines', 'Chansons d’autrefois', 'Noël', 'Du monde', 'Bruce Springsteen', 'Amy Winehouse'];
const C = 0, A = 1, N = 2, M = 3, S = 4, W = 5;

// [id, titre, auteur, catégorie, tempo, temps par mesure, rythme, texte]
const RAW = [
['demo-clair-lune', 'Au clair de la lune', 'Traditionnel', C, 90, 4, 'simple', `
[C]Au clair de la [G7]lune, [C]mon ami Pier[C]rot,
[C]Prête-moi ta [G7]plume [C]pour écrire un [C]mot.
[G]Ma chandelle est [Dm]morte, [G7]je n'ai plus de [G7]feu,
[C]Ouvre-moi ta [G7]porte, [C]pour l'amour de [C]Dieu.

[C]Au clair de la [G7]lune, [C]Pierrot répon[C]dit :
[C]Je n'ai pas de [G7]plume, [C]je suis dans mon [C]lit.
[G]Va chez la voi[Dm]sine, [G7]je crois qu'elle y [G7]est,
[C]Car dans sa cui[G7]sine [C]on bat le bri[C]quet.`],
['demo-frere-jacques', 'Frère Jacques', 'Traditionnel', C, 90, 4, 'simple', `
[C]Frère Jacques, [C]frère Jacques,
[C]Dormez-vous ? [C]Dormez-vous ?
[C]Sonnez les matines, [C]sonnez les matines,
[G7]Ding, dang, [C]dong ! [G7]Ding, dang, [C]dong !`],
['demo-avignon', 'Sur le pont d’Avignon', 'Traditionnel', C, 100, 2, 'simple', `
Refrain
[C]Sur le pont [C]d'Avignon, [G7]on y danse, [G7]on y danse,
[C]Sur le pont [C]d'Avignon, [G7]on y danse [C]tous en rond.

[C]Les beaux messieurs [C]font comme ça,
Et [C]puis en[G7]core comme [C]ça.

[C]Les belles dames [C]font comme ça,
Et [C]puis en[G7]core comme [C]ça.`],
['demo-souris', 'Une souris verte', 'Traditionnel', C, 100, 4, 'simple', `
[C]Une souris verte [C]qui courait dans [G7]l'herbe,
Je l'at[G7]trape par la queue, je la [C]montre à ces messieurs.
[C]Ces messieurs me disent : [C]trempez-la dans [G7]l'huile,
Trempez-[G7]la dans l'eau, ça fe[G7]ra un escargot tout [C]chaud.`],
['vous-dirai-je', 'Ah ! vous dirai-je, maman', 'Traditionnel', C, 100, 2, 'simple', `
[C]Ah ! vous [C]dirai-je, ma[F]man, [C]
[F]Ce qui [C]cause mon [G7]tour[C]ment ?
[C]Papa [F]veut que je rai[C]son[G7]ne
[C]Comme [F]une grande per[C]son[G7]ne ;
[C]Moi, je [C]dis que les bon[F]bons [C]
[F]Valent [C]mieux que la rai[G7]son.[C]`],
['alouette', 'Alouette, gentille alouette', 'Traditionnel (Québec)', C, 110, 2, 'allerretour', `
Refrain
[C]Alouette, [C]gentille alouette,
[G7]Alou[C]ette, je [G7]te plume[C]rai.

[C]Je te plumerai la [G7]tête, [C]je te plumerai la [G7]tête,
[G7]Et la tête, [G7]et la tête,
[G7]Alouette, [G7]alouette, [G7]ah !

[C]Je te plumerai le [G7]bec, [C]je te plumerai le [G7]bec,
[G7]Et le bec, [G7]et la tête,
[G7]Alouette, [G7]alouette, [G7]ah !`],
['bon-tabac', 'J’ai du bon tabac', 'Traditionnel', C, 110, 4, 'simple', `
[C]J'ai du bon ta[G7]bac dans ma [F]taba[C]tière,
[C]J'ai du bon ta[G7]bac, tu n'en [G7]auras [C]pas.
[G]J'en ai du fin [G]et du bien râpé,
[G]Mais ce n'est pas [G7]pour ton vilain nez.
[C]J'ai du bon ta[G7]bac dans ma [F]taba[C]tière,
[C]J'ai du bon ta[G7]bac, tu n'en [G7]auras [C]pas.`],
['petit-navire', 'Il était un petit navire', 'Traditionnel', C, 110, 2, 'allerretour', `
Il é[C]tait un petit na[C]vire, il é[G7]tait un petit na[C]vire,
Qui n'a[C]vait ja-ja-ja[F]mais navi[G7]gué, qui n'a[C]vait ja-ja-ja[G7]mais navi[C]gué,
O[C]hé, o[G7]hé !

Refrain
O[C]hé, ohé, mate[C]lot, mate[G7]lot navigue sur les [C]flots,
O[C]hé, ohé, mate[C]lot, mate[G7]lot navigue sur les [C]flots.

Il par[C]tit pour un long voy[C]age, il par[G7]tit pour un long voy[C]age,
Sur la [C]mer mé-mé-Médi[F]terra[G7]née, sur la [C]mer mé-mé-Médi[G7]terra[C]née,
O[C]hé, o[G7]hé !`],
['bergere', 'Il était une bergère', 'Traditionnel', C, 110, 2, 'allerretour', `
Il [C]était une ber[C]gère, et [G7]ron et ron, petit [C]patapon,
Il [C]était une ber[C]gère qui [F]gardait ses mou[G7]tons, ron [C]ron,
Qui [G7]gardait ses mou[C]tons.

Elle [C]fit un fro[C]mage, et [G7]ron et ron, petit [C]patapon,
Elle [C]fit un fro[C]mage du [F]lait de ses mou[G7]tons, ron [C]ron,
Du [G7]lait de ses mou[C]tons.`],
['choux', 'Savez-vous planter les choux ?', 'Traditionnel', C, 110, 2, 'allerretour', `
[C]Savez-vous plan[C]ter les choux, [G7]à la mode, [G7]à la mode,
[C]Savez-vous plan[C]ter les choux, [G7]à la mode de [C]chez nous ?

[C]On les plante a[C]vec le doigt, [G7]à la mode, [G7]à la mode,
[C]On les plante a[C]vec le doigt, [G7]à la mode de [C]chez nous.

[C]On les plante a[C]vec le pied, [G7]à la mode, [G7]à la mode,
[C]On les plante a[C]vec le pied, [G7]à la mode de [C]chez nous.`],
['dagobert', 'Le bon roi Dagobert', 'Traditionnel', C, 110, 2, 'allerretour', `
Le [C]bon roi Dago[C]bert a [G7]mis sa culotte à l'en[C]vers ;
Le [C]grand saint É[C]loi lui [G7]dit : « Ô mon [C]roi !
[G]Votre Majes[C]té est [G]mal culot[G7]tée. »
« C'est [C]vrai, lui dit le [F]roi, je [G7]vais la remettre à l'en[C]droit. »`],
['foret-lointaine', 'Dans la forêt lointaine', 'Traditionnel', C, 100, 4, 'simple', `
[C]Dans la forêt loin[C]taine, on en[G7]tend le cou[C]cou.
[C]Du haut de son grand [C]chêne, il ré[G7]pond au hi[C]bou :
[C]« Coucou, hibou, [G7]coucou, hibou, [G7]coucou, hibou, cou[C]cou !
[C]Coucou, hibou, [G7]coucou, hibou, [G7]coucou, hibou, cou[C]cou ! »`],
['fais-dodo', 'Fais dodo, Colas mon p’tit frère', 'Traditionnel', C, 80, 3, 'valse', `
[C]Fais do[C]do, [G7]Colas mon p'tit [C]frère,
[C]Fais do[C]do, [G7]t'auras du lo[C]lo.
Ma[C]man est en [C]haut, qui [G7]fait du gâ[C]teau,
Pa[C]pa est en [C]bas, qui [G7]fait du choco[C]lat.
[C]Fais do[C]do, [G7]Colas mon p'tit [C]frère,
[C]Fais do[C]do, [G7]t'auras du lo[C]lo.`],
['mere-michel', 'C’est la mère Michel', 'Traditionnel', C, 110, 2, 'allerretour', `
C'est [C]la mère Mi[C]chel qui [F]a perdu son [C]chat,
Qui [F]crie par la fe[C]nêtre à [G7]qui le lui ren[C]dra.
C'est [C]le père Lus[C]tucru qui [F]lui a répon[C]du :
« Al[F]lez, la mère Mi[C]chel, vot' [G7]chat n'est pas per[C]du ! »

Sur [C]l'air du trala[C]lalala, sur [F]l'air du trala[C]lalala,
Sur [F]l'air du tradé[C]ridéra, et [G7]tralala[C]la !`],
['cadet', 'Cadet Rousselle', 'Traditionnel', C, 110, 2, 'allerretour', `
[C]Cadet Rous[C]selle a trois mai[G7]sons, [C]
[C]Cadet Rous[C]selle a trois mai[G7]sons, [C]
Qui [G]n'ont ni poutres [G]ni chevrons, qui [G]n'ont ni poutres [G7]ni chevrons,
[C]C'est pour lo[C]ger les hiron[F]delles, [C]
Que [F]direz-vous d'Ca[C]det Rous[G7]selle ? [C]

Refrain
[C]Ah ! ah ! [C]ah ! oui, vrai[F]ment, [C]
[F]Cadet Rous[C]selle est [G7]bon en[C]fant !`],
['guilleri', 'Compère Guilleri', 'Traditionnel', C, 110, 2, 'allerretour', `
Il é[C]tait un p'tit [C]homme qui s'app'[G7]lait Guille[C]ri, cara[C]bi,
Il s'en [C]fut à la [C]chasse, à la [G7]chasse aux per[C]drix, cara[C]bi.

Refrain
Titi ca[C]rabi, toto ca[C]rabo, com[F]père Guille[C]ri,
Te lais'[C]ras-tu, te lais'[F]ras-tu, te lais'[G7]ras-tu mou[C]rir ?`],
['grand-cerf', 'Dans sa maison un grand cerf', 'Traditionnel', C, 110, 4, 'simple', `
[C]Dans sa maison un grand cerf [G7]regardait par la fenêtre
[G7]Un lapin venir à lui [C]et frapper ainsi :
[C]« Cerf, cerf, ouvre-moi ! [G7]Ou le chasseur me tuera ! »
[G7]« Lapin, lapin, entre et viens [C]me serrer la main. »`],
['p-tits-bateaux', 'Maman, les p’tits bateaux', 'Traditionnel', C, 100, 3, 'valse', `
Ma[C]man, les p'tits ba[C]teaux qui [G7]vont sur [C]l'eau ont-[G7]ils des [C]jambes ?
Mais [C]oui, mon gros bê[C]ta, s'ils [G7]n'en avaient [C]pas, ils [G7]n'march'raient [C]pas.`],
['promenons', 'Promenons-nous dans les bois', 'Traditionnel', C, 110, 2, 'allerretour', `
[C]Promenons-[C]nous dans les bois [G7]pendant que le [C]loup n'y est pas.
[C]Si le loup y [C]était, il [G7]nous mange[C]rait,
Mais [C]comme il n'y [C]est pas, il [G7]nous mang'ra [C]pas.
[C]Loup, y es-tu ? [G7]Que fais-tu ? [G7]M'entends-[C]tu ?`],

['demo-claire-fontaine', 'À la claire fontaine', 'Traditionnel', A, 90, 4, 'ballade', `
[C]À la claire fon[C]taine, m'en al[G]lant prome[G7]ner,
[C]J'ai trouvé l'eau si [F]belle que je [G7]m'y suis bai[C]gnée.

Refrain
[C]Il y a long[F]temps que je [C]t'aime, ja[G]mais je ne [G7]t'oublie[C]rai.

[C]Sous les feuilles d'un [C]chêne, je me [G]suis fait sé[G7]cher,
[C]Sur la plus haute [F]branche, un ros[G7]signol chan[C]tait.

Refrain
[C]Il y a long[F]temps que je [C]t'aime, ja[G]mais je ne [G7]t'oublie[C]rai.

[C]Chante, rossignol, [C]chante, toi qui [G]as le cœur [G7]gai,
[C]Tu as le cœur à [F]rire, moi je [G7]l'ai à pleu[C]rer.`],
['temps-cerises', 'Le temps des cerises', 'J.-B. Clément, A. Renard (1866)', A, 90, 3, 'valse', `
Quand [C]nous chante[C]rons le [G7]temps des ce[C]rises,
Et [C]gai rossi[C]gnol, et [G7]merle mo[C]queur
Se[F]ront tous en [C]fê[G7]te !
Les [G]belles au[G]ront la fo[D7]lie en [G]tête
Et [G7]les amou[G7]reux, du so[C]leil au [C]cœur !
Quand [C]nous chante[C]rons le [Dm]temps des ce[A7]rises,
Sif[Dm]flera bien [C]mieux le [G7]merle mo[C]queur !

Mais [C]il est bien [C]court, le [G7]temps des ce[C]rises,
Où [C]l'on s'en va [C]deux cueil[G7]lir en rê[C]vant
Des [F]pendants d'o[C]reil[G7]les...
Ce[G]rises d'a[G]mour aux [D7]robes pa[G]reilles,
Tom[G7]bant sous la [G7]feuille en [C]gouttes de [C]sang...
Mais [C]il est bien [C]court, le [Dm]temps des ce[A7]rises,
Pen[Dm]dants de co[C]rail qu'on [G7]cueille en rê[C]vant !`],
['plaisir-amour', 'Plaisir d’amour', 'Florian, Martini (1784)', A, 80, 3, 'valse', `
Plai[C]sir d'a[G7]mour ne [C]dure [F]qu'un mo[C]ment, [G7]
Cha[F]grin d'a[C]mour [G7]dure toute la [C]vie.

J'ai [C]tout quit[G7]té pour [C]l'ingra[F]te Syl[C]vie, [G7]
Elle [F]me quitte et [C]prend [G7]un autre a[C]mant.

Plai[C]sir d'a[G7]mour ne [C]dure [F]qu'un mo[C]ment, [G7]
Cha[F]grin d'a[C]mour [G7]dure toute la [C]vie.`],
['marches-palais', 'Aux marches du palais', 'Traditionnel', A, 85, 3, 'valse', `
Aux [C]marches du pa[G7]lais, aux [C]marches du pa[G7]lais,
Y a [C]une tant belle [F]fille, lon [G7]la,
Y a [C]une tant [G7]belle [C]fille.

Elle [C]a tant d'amou[G7]reux, elle [C]a tant d'amou[G7]reux,
Qu'elle [C]ne sait lequel [F]prendre, lon [G7]la,
Qu'elle [C]ne sait [G7]lequel [C]prendre.

C'est [C]un p'tit cordon[G7]nier, c'est [C]un p'tit cordon[G7]nier,
Qu'a [C]eu la préfé[F]rence, lon [G7]la,
Qu'a [C]eu la [G7]préfé[C]rence.`],
['blonde', 'Auprès de ma blonde', 'Traditionnel', A, 110, 2, 'allerretour', `
Dans [C]les jardins d'mon [C]père, les li[G7]las sont fleu[C]ris,
Dans [C]les jardins d'mon [C]père, les li[G7]las sont fleu[C]ris,
Tous [F]les oiseaux du [C]monde vien[G]nent y faire leurs [G7]nids.

Refrain
Au[C]près de ma [C]blonde, qu'il [F]fait bon, fait [C]bon, fait bon,
Au[C]près de ma [C]blonde, qu'il [G7]fait bon dor[C]mir !`],
['bon-vent', 'V’là l’bon vent', 'Traditionnel (Québec)', A, 120, 2, 'allerretour', `
Refrain
[Am]V'là l'bon vent, v'là [Am]l'joli vent, [Am]v'là l'bon vent, ma [E7]mie m'appelle,
[Am]V'là l'bon vent, v'là [Am]l'joli vent, [Am]v'là l'bon vent, ma [E7]mie m'at[Am]tend.

Der[Am]rière chez nous y [Am]a-t-un étang, der[Am]rière chez nous y [Am]a-t-un étang,
Trois [Am]beaux canards s'en [G]vont bai[Am]gnant.`],
['nirons-plus', 'Nous n’irons plus au bois', 'Traditionnel', A, 110, 2, 'allerretour', `
Nous [C]n'irons plus au [C]bois, les lau[G7]riers sont cou[C]pés,
La [C]belle que voi[C]là ira [G7]les ramas[C]ser.

Refrain
[C]Entrez dans la [C]danse, voyez [G7]comme on [C]danse,
[C]Sautez, dan[C]sez, embras[G7]sez qui vous vou[C]drez.`],
['coquelicot', 'Gentil coquelicot', 'Traditionnel', A, 110, 2, 'allerretour', `
J'ai [C]descendu dans [C]mon jardin, j'ai [G7]descendu dans [C]mon jardin,
[C]Pour y cueil[G7]lir du roma[C]rin.

Refrain
Gen[C]til coqu'li[F]cot, Mes[C]dames, gen[C]til coqu'li[G7]cot nou[C]veau !`],
['tambours', 'Trois jeunes tambours', 'Traditionnel', A, 110, 4, 'allerretour', `
Trois [C]jeunes tambours s'en revenaient de [C]guerre,
Trois [C]jeunes tambours s'en revenaient de [G7]guerre,
Et [G7]ri et ran, ran pata[C]plan,
S'en [G7]revenaient de [C]guerre.`],
['malbrough', 'Malbrough s’en va-t-en guerre', 'Traditionnel', A, 110, 2, 'allerretour', `
Mal[C]brough s'en va-t-en [C]guerre, mi[G7]ronton, mironton, mi[C]rontaine,
Mal[C]brough s'en va-t-en [C]guerre, ne [G7]sait quand revien[C]dra,
Ne [F]sait quand revien[C]dra, ne [F]sait quand revien[C]dra.`],
['pleure-jeannette', 'Ne pleure pas, Jeannette', 'Traditionnel', A, 110, 4, 'allerretour', `
Ne [C]pleure pas, Jeannette, tralala[F]lalalala[C]lala,
Ne [C]pleure pas, Jeannette, nous [G7]te marie[C]rons, nous [G7]te marie[C]rons.

A[C]vec le fils d'un prince, tralala[F]lalalala[C]lala,
A[C]vec le fils d'un prince ou [G7]celui d'un ba[C]ron, ou [G7]celui d'un ba[C]ron.`],
['table-ronde', 'Chevaliers de la Table ronde', 'Traditionnel', A, 120, 3, 'valse', `
Cheva[C]liers de la [C]Table [G7]ronde, goûtons [G7]voir si le [G7]vin est [C]bon,
Cheva[C]liers de la [C]Table [G7]ronde, goûtons [G7]voir si le [G7]vin est [C]bon.
Goûtons [C]voir, oui, oui, [C]oui, goûtons [F]voir, non, non, [C]non,
Goûtons [G7]voir si le [G7]vin est [C]bon.`],

['beau-sapin', 'Mon beau sapin', 'Traditionnel, L. Delcasso', N, 90, 3, 'valse', `
Mon [C]beau sa[C]pin, roi [G7]des fo[C]rêts, que [G7]j'aime ta ver[C]dure !
Mon [C]beau sa[C]pin, roi [G7]des fo[C]rêts, que [G7]j'aime ta ver[C]dure !
Quand [C]par l'hi[F]ver, bois [G7]et gué[C]rets
Sont [C]dépouil[G7]lés de [G7]leurs at[C]traits,
Mon [C]beau sa[C]pin, roi [G7]des fo[C]rêts, tu [G7]gardes ta pa[C]rure.`],
['divin-enfant', 'Il est né, le divin enfant', 'Traditionnel', N, 100, 2, 'allerretour', `
Refrain
[C]Il est né, le di[C]vin enfant, [C]jouez, hautbois, réson[G7]nez, musettes !
[C]Il est né, le di[C]vin enfant, [C]chantons tous son a[G7]vène[C]ment !

De[C]puis plus de quatre [G]mille ans, nous [C]le promettaient [G]les prophètes,
De[C]puis plus de quatre [G]mille ans, nous [C]attendions cet heu[G7]reux temps.`],
['anges-campagnes', 'Les anges dans nos campagnes', 'Traditionnel', N, 100, 4, 'ballade', `
[C]Les anges dans nos cam[C]pagnes ont enton[G7]né l'hymne des [C]cieux,
[C]Et l'écho de nos mon[C]tagnes redit ce [G7]chant mélodi[C]eux :

Refrain
[C]Glo[F]o[G]o[C]o[F]o[G]ria [C]in ex[F]celsis [C]De[G7]o,
[C]Glo[F]o[G]o[C]o[F]o[G]ria [C]in ex[F]celsis [C]De[G7]o.[C]`],
['boeuf-ane', 'Entre le bœuf et l’âne gris', 'Traditionnel', N, 80, 3, 'valse', `
[Am]Entre le [Am]bœuf et l'âne [E7]gris [Am]
[Am]Dort, dort, [Am]dort le petit [E7]fils. [Am]
[C]Mille anges di[G]vins, [C]mille séra[G]phins
[Am]Volent à l'en[Dm]tour de ce [Am]grand Dieu [E7]d'a[Am]mour.`],
['jingle-bells', 'Jingle Bells', 'J. Pierpont (1857)', N, 120, 4, 'iles', `
[C]Dashing through the snow, in a [C]one-horse open [F]sleigh,
[F]O'er the fields we [G7]go, [G7]laughing all the [C]way.
[C]Bells on bobtails ring, [C]making spirits [F]bright,
What [F]fun it is to [G7]ride and sing a [G7]sleighing song to[C]night, oh!

Refrain
[C]Jingle bells, [C]jingle bells, [C]jingle all the [C]way,
[F]Oh what fun it [C]is to ride in a [D7]one-horse open [G7]sleigh, hey!
[C]Jingle bells, [C]jingle bells, [C]jingle all the [C]way,
[F]Oh what fun it [C]is to ride in a [G7]one-horse open [C]sleigh.`],

['demo-saints', 'Oh When the Saints', 'Traditionnel', M, 120, 4, 'allerretour', `
Oh when the [C]saints [C]go marching [C]in, [C]
Oh when the [C]saints go [C]marching [G7]in, [G7]
Oh Lord I [C]want to [C7]be in that [F]number, [F]
When the [C]saints go [G7]marching [C]in. [C]`],
['demo-amazing', 'Amazing Grace', 'John Newton (1779)', M, 80, 3, 'valse', `
A[C]mazing [C]grace, how [F]sweet the [C]sound
That [C]saved a [C]wretch like [G]me, [G7]
I [C]once was [C7]lost, but [F]now am [C]found,
Was [C]blind, but [G7]now I [C]see. [C]`],
['susanna', 'Oh! Susanna', 'Stephen Foster (1848)', M, 120, 2, 'allerretour', `
Oh I [C]come from Ala[C]bama with my [C]banjo on my [G7]knee,
I'm [C]going to Loui[C]siana, my [C]true love [G7]for to [C]see.

Refrain
[F]Oh! Su[F]sanna, oh [C]don't you cry for [G7]me,
I [C]come from Ala[C]bama with my [C]banjo [G7]on my [C]knee.`],
['aloha-oe', 'Aloha ʻOe', 'Reine Liliʻuokalani (1878)', M, 80, 4, 'iles', `
Refrain
[F]Aloha ʻoe, a[C]loha ʻoe,
[G7]E ke onaona noho i ka [C]lipo, [C7]
[F]One fond embrace, a [C]hoʻi aʻe au,
[G7]Until we meet a[C]gain.`],
['bonnie', 'My Bonnie', 'Traditionnel (Écosse)', M, 110, 3, 'valse', `
My [C]Bonnie lies [F]over the [C]ocean, [C]
My [C]Bonnie lies [D7]over the [G7]sea, [G7]
My [C]Bonnie lies [F]over the [C]ocean, [C]
Oh [F]bring back my [G7]Bonnie to [C]me. [C]

Refrain
[C]Bring back, [F]bring back, oh [G7]bring back my Bonnie to [C]me, to me,
[C]Bring back, [F]bring back, oh [G7]bring back my Bonnie to [C]me.`],
['au-revoir', 'Auld Lang Syne', 'Robert Burns (1788)', M, 90, 4, 'ballade', `
Should [C]auld acquaintance [G7]be forgot, and [C]never brought to [F]mind?
Should [C]auld acquaintance [G7]be forgot, and [F]auld [G7]lang [C]syne?

Refrain
For [C]auld lang [G7]syne, my dear, for [C]auld lang [F]syne,
We'll [C]take a cup o' [G7]kindness yet, for [F]auld [G7]lang [C]syne.`],
['rising-sun', 'House of the Rising Sun', 'Traditionnel', M, 100, 3, 'valse', `
There [Am]is a [C]house in [D]New Or[F]leans
They [Am]call the [C]Rising [E7]Sun, [E7]
And it's [Am]been the [C]ruin of [D]many a poor [F]boy,
And [Am]God, I [E7]know I'm [Am]one. [E7]`],
['greensleeves', 'Greensleeves', 'Traditionnel (Angleterre)', M, 90, 3, 'valse', `
A[Am]las, my [Am]love, you [G]do me [G]wrong
To [Am]cast me [Am]off dis[E7]courteous[E7]ly,
And [Am]I have [Am]loved you [G]so [G]long,
De[Am]lighting [E7]in your [Am]company. [Am]

Refrain
[C]Green[C]sleeves was [G]all my [G]joy,
[Am]Green[Am]sleeves was [E7]my de[E7]light,
[C]Green[C]sleeves was my [G]heart of [G]gold,
And [Am]who but my [E7]lady green[Am]sleeves? [Am]`],
['riverside', 'Down by the Riverside', 'Traditionnel', M, 120, 4, 'allerretour', `
Gonna [C]lay down my sword and shield, [C]down by the riverside,
[G7]Down by the riverside, [C]down by the riverside,
Gonna [C]lay down my sword and shield, [C]down by the riverside,
And [G7]study war no [C]more.

Refrain
I ain't gonna [F]study war no more, I ain't gonna [C]study war no more,
I ain't gonna [G7]study war no [C]more.`],
];

// Grilles d'accords seules, sans paroles, simplifiées et souvent transposées pour le ukulélé.
// Suites d'accords vérifiées sur ukutabs.com et ukulele-tabs.com. « ton » : pour jouer avec le disque.
// Un accord = une mesure.
const GRIDS = [
['bs-hungry-heart', 'Hungry Heart', S, 110, 4, 'allerretour', 1, `
[Intro]
C Am Dm G
C Am Dm G
[Couplet]
C Am Dm G
C Am Dm G
C Am Dm G
C Am Dm G
[Refrain]
C Am Dm G
C Am Dm G
[Couplet]
C Am Dm G
C Am Dm G
C Am Dm G
C Am Dm G
[Refrain]
C Am Dm G
C Am Dm G
C Am Dm G
C C`],
['bs-on-fire', 'I’m on Fire', S, 90, 4, 'simple', 4, `
[Intro]
C C Am Am
[Couplet]
C C C C
F F Am Am
F G C C
[Couplet]
C C C C
F F Am Am
F G C C
[Pont]
Am Am C C
Am Am C C
F F C C
[Couplet]
C C C C
F F Am Am
F G C C
[Fin]
Am Am C C`],
['bs-dancing-dark', 'Dancing in the Dark', S, 145, 4, 'allerretour', -1, `
[Intro]
C Am C Am
C Am C Am
[Couplet]
C Am C Am
C Am C Am
F Dm F Dm
C Am C Am
G G
[Refrain]
G G F F
Dm F Dm F
C Am C Am
[Couplet]
C Am C Am
C Am C Am
F Dm F Dm
C Am C Am
G G
[Refrain]
G G F F
Dm F Dm F
C Am C Am
[Pont]
Am Am C C
F F G G
Am Am C C
F F G G
[Fin]
C Am C Am
C C`],
['bs-river', 'The River', S, 115, 4, 'ballade', 0, `
[Intro]
Em G D C
G Am G C
[Couplet]
Em G D C
Em G C G
C C G Em
Am G C C
[Refrain]
Em C D G
Em C D C
[Couplet]
Em G D C
Em G C G
C C G Em
Am G C C
[Refrain]
Em C D G
Em C D C`],
['bs-sunny-day', 'Waitin’ on a Sunny Day', S, 110, 4, 'iles', null, `
[Intro]
C Am C Am
C Am C G
[Couplet]
C Am F F
C G C Am
F F C G
[Refrain]
C Am F F
C G C Am
F F C G
[Couplet]
C Am F F
C G C Am
F F C G
[Refrain]
C Am F F
C G C Am
F F C G
C C`],
['bs-atlantic-city', 'Atlantic City', S, 108, 4, 'allerretour', -3, `
[Intro]
Am C F C
[Couplet]
Am C F C
Am C F C
Am C F C
Am C F G
[Refrain]
Am C F C
Am C F C
[Couplet]
Am C F C
Am C F C
Am C F C
Am C F G
[Refrain]
Am C F C
Am C F C`],
['bs-glory-days', 'Glory Days', S, 116, 4, 'allerretour', -3, `
[Intro]
C F C F
[Couplet]
C F C F
C F C F
G G F F
G G F G
[Refrain]
C F C F
C G C F
[Couplet]
C F C F
C F C F
G G F F
G G F G
[Refrain]
C F C F
C G C F
C F C C`],
['bs-philadelphia', 'Streets of Philadelphia', S, 90, 4, 'simple', 0, `
[Intro]
F F Am Am
[Couplet]
F F Am Am
F F Am Am
Bb F C C
[Couplet]
F F Am Am
F F Am Am
Bb F C C
[Pont]
Bb Dm Bb F
Am Bb C C
[Couplet]
F F Am Am
F F Am Am
Bb F C C
[Fin]
Bb F C F`],
['bs-born-usa', 'Born in the U.S.A.', S, 122, 4, 'simple', -1, `
[Intro]
C C F F
C C F F
[Refrain]
C C F F
C C F F
[Couplet]
C C F F
C C F F
[Refrain]
C C F F
C C F F
[Fin]
C C F C`],
['aw-valerie', 'Valerie', W, 106, 4, 'allerretour', 3, `
[Intro]
C Dm C Dm
[Couplet]
C Dm C Dm
C Dm C Dm
[Avant le refrain]
F Em F Em
F Em G G
[Refrain]
C Dm C Dm
[Couplet]
C Dm C Dm
C Dm C Dm
[Avant le refrain]
F Em F Em
F Em G G
[Refrain]
C Dm C Dm
C C`],
['aw-back-to-black', 'Back to Black', W, 122, 4, 'simple', 5, `
[Intro]
Am Dm F E7
[Couplet]
Am Dm F E7
Am Dm F E7
[Couplet]
Am Dm F E7
Am Dm F E7
[Refrain]
Am Dm F E7
Am Dm F E7
[Pont]
Am Dm C E7
Am Dm C E7
[Refrain]
Am Dm F E7
Am Dm F E7
Am Am`],
['aw-no-good', 'You Know I’m No Good', W, 100, 4, 'ballade', 0, `
[Couplet]
Dm Gm A Dm
Dm Gm A Dm
Dm Gm A Dm
Dm Gm A Dm
[Refrain]
Dm Am E7 Am
Dm Am E7 Am
[Pont]
Gm Gm E7 E7
F F E7 A
[Couplet]
Dm Gm A Dm
Dm Gm A Dm
[Refrain]
Dm Am E7 Am
Dm Am E7 Am`],
['aw-rehab', 'Rehab', W, 144, 4, 'allerretour', 0, `
[Refrain]
C7 C7 C7 C7
G7 F7 C7 F7
C7 C7
[Couplet]
Em Am F Ab
Em Am F Ab
[Refrain]
C7 C7 C7 C7
G7 F7 C7 F7
C7 C7
[Pont]
G7 G7 F7 F7
[Refrain]
C7 C7 C7 C7
G7 F7 C7 F7
C7 C7`],
['aw-losing-game', 'Love Is a Losing Game', W, 68, 4, 'ballade', 0, `
[Couplet]
C Dm7 F Cmaj7
C Dm7 F Cmaj7
[Refrain]
Em7 Dm7 F Cmaj7
C Dm7 F Cmaj7
[Couplet]
C Dm7 F Cmaj7
C Dm7 F Cmaj7
[Refrain]
Em7 Dm7 F Cmaj7
C Dm7 F Cmaj7
C C`],
];
const tonHint = (t) => (t == null ? '' : t === 0 ? 'Même tonalité que le disque. ' : `Pour jouer avec le disque : Tonalité ${t > 0 ? '+' : '−'}${Math.abs(t)}. `);
for (const [id, title, cat, bpm, beats, rhythm, ton, text] of GRIDS) RAW.push([id, title, CATEGORIES[cat], cat, bpm, beats, rhythm, `{comment: ${tonHint(ton)}Accords seuls, à jouer en chantant.}\n${text.trim()}`]);

export const CATALOG = RAW.map(([id, title, artist, cat, bpm, beats, rhythm, text]) => ({ id, title, artist, cat, bpm, beats, rhythm, transpose: 0, text: text.trim() }));
