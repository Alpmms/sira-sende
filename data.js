/* Card library in six languages, and the published sequences. */
(function (root) {
  /* id picture | en | de (object case) | fr | es | tr | ru (nominative>accusative when they differ) */
  const LIB = `
k1 🍌|a banana|eine Banane|une banane|un plátano|muz|банан
k2 🍎|an apple|einen Apfel|une pomme|una manzana|elma|яблоко
k3 🍊|an orange|eine Orange|une orange|una naranja|portakal|апельсин
k5 🍅|a tomato|eine Tomate|une tomate|un tomate|domates|помидор
k6 🥔|a potato|eine Kartoffel|une pomme de terre|una patata|patates|картофелина>картофелину
k7 🧅|an onion|eine Zwiebel|un oignon|una cebolla|soğan|луковица>луковицу
k8 🥕|a carrot|eine Karotte|une carotte|una zanahoria|havuç|морковка>морковку
k9 🐱|a cat|eine Katze|un chat|un gato|kedi|кошка>кошку
k10 🐶|a dog|einen Hund|un chien|un perro|köpek|собака>собаку
k11 🐟|a fish|einen Fisch|un poisson|un pez|balık|рыба>рыбу
k12 🐓|a rooster|einen Hahn|un coq|un gallo|horoz|петух>петуха
k13 🐰|a rabbit|einen Hasen>ein Hase|un lapin|un conejo|tavşan|кролик>кролика
k14 🦁|a lion|einen Löwen>ein Löwe|un lion|un león|aslan|лев>льва
k15 🚗|a car|ein Auto|une voiture|un coche|araba|машина>машину
k16 🚚|a truck|einen Lastwagen|un camion|un camión|kamyon|грузовик
k17 🚂|a train|einen Zug|un train|un tren|tren|поезд
k18 ✈️|a plane|ein Flugzeug|un avion|un avión|uçak|самолёт
k19 🚌|a bus|einen Bus|un bus|un autobús|otobüs|автобус
k20 🥁|a drum|eine Trommel|un tambour|un tambor|davul|барабан
k21 🎸|a guitar|eine Gitarre|une guitare|una guitarra|gitar|гитара>гитару
k23 👕|a T-shirt|ein T-Shirt|un t-shirt|una camiseta|tişört|футболка>футболку
k25 ✏️|a pencil|einen Bleistift|un crayon|un lápiz|kalem|карандаш
k26 ✂️|scissors|eine Schere|des ciseaux|unas tijeras|makas|ножницы
k28 🎒|a backpack|einen Rucksack|un sac à dos|una mochila|sırt çantası|рюкзак
k29 🥄|a spoon|einen Löffel|une cuillère|una cuchara|kaşık|ложка>ложку
k31 👒|a hat|einen Hut|un chapeau|un sombrero|şapka|шляпа>шляпу
k32 👓|glasses|eine Brille|des lunettes|unas gafas|gözlük|очки
k33 💍|a ring|einen Ring|une bague|un anillo|yüzük|кольцо
k34 ⚽|a ball|einen Ball|un ballon|una pelota|top|мяч
k35 🌳|a tree|einen Baum|un arbre|un árbol|ağaç|дерево
k36 🌸|a flower|eine Blume|une fleur|una flor|çiçek|цветок
k37 ☁️|a cloud|eine Wolke|un nuage|una nube|bulut|облако
k38 ☂️|an umbrella|einen Regenschirm|un parapluie|un paraguas|şemsiye|зонт
k39 🥚|an egg|ein Ei|un œuf|un huevo|yumurta|яйцо
k41 🔑|a key|einen Schlüssel|une clé|una llave|anahtar|ключ
k42 ⭐|a star|einen Stern|une étoile|una estrella|yıldız|звезда>звезду
k43 🚲|a bicycle|ein Fahrrad|un vélo|una bicicleta|bisiklet|велосипед
k44 🪑|a chair|einen Stuhl|une chaise|una silla|sandalye|стул
k45 🍓|a strawberry|eine Erdbeere|une fraise|una fresa|çilek|клубничка>клубничку
k46 🐘|an elephant|einen Elefanten>ein Elefant|un éléphant|un elefante|fil|слон>слона
u1 🥑|an avocado|eine Avocado|un avocat|un aguacate|avokado|авокадо
u38 🦚|a peacock|einen Pfau|un paon|un pavo real|tavus kuşu|павлин>павлина
u3 🦏|a rhino|ein Nashorn|un rhinocéros|un rinoceronte|gergedan|носорог>носорога
u4 🚊|a tram|eine Straßenbahn|un tramway|un tranvía|tramvay|трамвай
u5 🎷|a saxophone|ein Saxofon|un saxophone|un saxofón|saksafon|саксофон
u6 🥭|a mango|eine Mango|une mangue|un mango|mango|манго
u7 🐧|a penguin|einen Pinguin|un manchot|un pingüino|penguen|пингвин>пингвина
u8 🏗️|a crane|einen Kran|une grue|una grúa|vinç|подъёмный кран
u9 🎻|a violin|eine Geige|un violon|un violín|keman|скрипка>скрипку
u31 🌋|a volcano|einen Vulkan|un volcan|un volcán|yanardağ|вулкан
u11 🥥|a coconut|eine Kokosnuss|une noix de coco|un coco|hindistan cevizi|кокос
u12 🦈|a shark|einen Hai|un requin|un tiburón|köpek balığı|акула>акулу
u13 🚁|a helicopter|einen Hubschrauber|un hélicoptère|un helicóptero|helikopter|вертолёт
u14 ⛴️|a ferry|eine Fähre|un ferry|un transbordador|feribot|паром
u32 🔭|a telescope|ein Teleskop|un télescope|un telescopio|teleskop|телескоп
u33 🦔|a hedgehog|einen Igel|un hérisson|un erizo|kirpi|ёжик>ёжика
u17 🪗|an accordion|ein Akkordeon|un accordéon|un acordeón|akordeon|аккордеон
u18 🧭|a compass|einen Kompass|une boussole|una brújula|pusula|компас
u34 ⚓|an anchor|einen Anker|une ancre|un ancla|çapa|якорь
u35 🦞|a lobster|einen Hummer|un homard|una langosta|ıstakoz|омар>омара
u39 🐌|a snail|eine Schnecke|un escargot|un caracol|salyangoz|улитка>улитку
u22 🦩|a flamingo|einen Flamingo|un flamant rose|un flamenco|flamingo|фламинго
u23 🚡|a cable car|eine Seilbahn|un téléphérique|un teleférico|teleferik|канатная дорога>канатную дорогу
u24 🛶|a canoe|ein Kanu|un canoë|una canoa|kano|каноэ
u25 🪕|a banjo|ein Banjo|un banjo|un banjo|banço|банджо
u37 🦘|a kangaroo|ein Känguru|un kangourou|un canguro|kanguru|кенгуру
u27 🦦|an otter|einen Otter|une loutre|una nutria|su samuru|выдра>выдру
u28 🔬|a microscope|ein Mikroskop|un microscope|un microscopio|mikroskop|микроскоп
u29 🪂|a parachute|einen Fallschirm|un parachute|un paracaídas|paraşüt|парашют
u30 🧲|a magnet|einen Magneten>ein Magnet|un aimant|un imán|mıknatıs|магнит
k47 🍐|a pear|eine Birne|une poire|una pera|armut|груша>грушу
k48 🍋|a lemon|eine Zitrone|un citron|un limón|limon|лимон
k49 🍉|a watermelon|eine Wassermelone|une pastèque|una sandía|karpuz|арбуз
k50 🍪|a cookie|einen Keks|un biscuit|una galleta|kurabiye|печенье
k51 🫑|a pepper|eine Paprika|un poivron|un pimiento|biber|перец
k52 🍆|an eggplant|eine Aubergine|une aubergine|una berenjena|patlıcan|баклажан
k53 🐄|a cow|eine Kuh|une vache|una vaca|inek|корова>корову
k54 🐴|a horse|ein Pferd|un cheval|un caballo|at|лошадь
k55 🐑|a sheep|ein Schaf|un mouton|una oveja|koyun|овечка>овечку
k56 🦆|a duck|eine Ente|un canard|un pato|ördek|утка>утку
k57 🐻|a bear|einen Bären>ein Bär|un ours|un oso|ayı|медведь>медведя
k58 🐒|a monkey|einen Affen>ein Affe|un singe|un mono|maymun|обезьяна>обезьяну
k59 🦒|a giraffe|eine Giraffe|une girafe|una jirafa|zürafa|жираф>жирафа
k60 🐸|a frog|einen Frosch|une grenouille|una rana|kurbağa|лягушка>лягушку
k61 🐢|a turtle|eine Schildkröte|une tortue|una tortuga|kaplumbağa|черепаха>черепаху
k62 🦋|a butterfly|einen Schmetterling|un papillon|una mariposa|kelebek|бабочка>бабочку
k63 🐝|a bee|eine Biene|une abeille|una abeja|arı|пчела>пчелу
k64 🚜|a tractor|einen Traktor|un tracteur|un tractor|traktör|трактор
k65 🚒|a fire truck|ein Feuerwehrauto|un camion de pompiers|un camión de bomberos|itfaiye arabası|пожарная машина>пожарную машину
k66 ⛵|a sailboat|ein Segelboot|un voilier|un velero|yelkenli|парусник
k67 👗|a dress|ein Kleid|une robe|un vestido|elbise|платье
k68 🧥|a coat|einen Mantel|un manteau|un abrigo|palto|пальто
k69 👟|a shoe|einen Schuh|une chaussure|una zapatilla|ayakkabı|кроссовка>кроссовку
k70 🧣|a scarf|einen Schal|une écharpe|una bufanda|atkı|шарф
k71 📖|a book|ein Buch|un livre|un libro|kitap|книга>книгу
k72 🏠|a house|ein Haus|une maison|una casa|ev|дом
k73 🛏️|a bed|ein Bett|un lit|una cama|yatak|кровать
k74 🚪|a door|eine Tür|une porte|una puerta|kapı|дверь
k75 🪥|a toothbrush|eine Zahnbürste|une brosse à dents|un cepillo de dientes|diş fırçası|зубная щётка>зубную щётку
k76 🧸|a teddy bear|einen Teddybären>ein Teddybär|un ours en peluche|un osito de peluche|oyuncak ayı|плюшевый мишка>плюшевого мишку
u40 🥝|a kiwi|eine Kiwi|un kiwi|un kiwi|kivi|киви
u41 🍍|a pineapple|eine Ananas|un ananas|una piña|ananas|ананас
u42 🥐|a croissant|ein Croissant|un croissant|un cruasán|kruvasan|круассан
u43 🍄|a mushroom|einen Pilz|un champignon|una seta|mantar|гриб
u44 🐙|an octopus|einen Oktopus|une pieuvre|un pulpo|ahtapot|осьминог>осьминога
u45 🦓|a zebra|ein Zebra|un zèbre|una cebra|zebra|зебра>зебру
u46 🦛|a hippo|ein Nilpferd|un hippopotame|un hipopótamo|su aygırı|бегемот>бегемота
u47 🦥|a sloth|ein Faultier|un paresseux|un perezoso|tembel hayvan|ленивец>ленивца
u48 🦫|a beaver|einen Biber|un castor|un castor|kunduz|бобёр>бобра
u49 🦜|a parrot|einen Papagei|un perroquet|un loro|papağan|попугай>попугая
u50 🦢|a swan|einen Schwan|un cygne|un cisne|kuğu|лебедь>лебедя
u51 🦭|a seal|eine Robbe|un phoque|una foca|fok|тюлень>тюленя
u52 🐞|a ladybug|einen Marienkäfer|une coccinelle|una mariquita|uğur böceği|божья коровка>божью коровку
u53 🚀|a rocket|eine Rakete|une fusée|un cohete|roket|ракета>ракету
u54 🛰️|a satellite|einen Satelliten>ein Satellit|un satellite|un satélite|uydu|спутник
u55 🦎|a lizard|eine Eidechse|un lézard|una lagartija|kertenkele|ящерица>ящерицу
u56 🛴|a scooter|einen Roller|une trottinette|un patinete|skuter|самокат
u57 🛹|a skateboard|ein Skateboard|un skateboard|un monopatín|kaykay|скейтборд
u58 🩺|a stethoscope|ein Stethoskop|un stéthoscope|un estetoscopio|stetoskop|стетоскоп
u59 🧮|an abacus|einen Abakus|un boulier|un ábaco|abaküs|счёты
u60 🔨|a hammer|einen Hammer|un marteau|un martillo|çekiç|молоток
u61 🪛|a screwdriver|einen Schraubenzieher|un tournevis|un destornillador|tornavida|отвёртка>отвёртку
u62 🎺|a trumpet|eine Trompete|une trompette|una trompeta|trompet|труба>трубу
u63 🪈|a flute|eine Flöte|une flûte|una flauta|flüt|флейта>флейту
u64 🌵|a cactus|einen Kaktus|un cactus|un cactus|kaktüs|кактус
u65 ⛺|a tent|ein Zelt|une tente|una tienda de campaña|çadır|палатка>палатку
u66 🪜|a ladder|eine Leiter|une échelle|una escalera|merdiven|лестница>лестницу
u67 🏺|an amphora|eine Amphore|une amphore|un ánfora|amfora|амфора>амфору
u69 🐿️|a squirrel|ein Eichhörnchen|un écureuil|una ardilla|sincap|белка>белку`.trim().split('\n').map(r => { const [h, ...w] = r.split('|'), [id, pic] = h.split(' '); return { id, pic, img: `img/${id}.webp`, w }; });
  /* replaced in 0.4, kept so that older sessions still show their cards */
  const LEGACY = [['u2', '🎃', 'a pumpkin', 'einen Kürbis', 'une citrouille', 'una calabaza', 'balkabağı', 'тыква>тыкву'], ['u36', '🥦', 'a broccoli', 'einen Brokkoli', 'un brocoli', 'un brócoli', 'brokoli', 'брокколи']].map(([id, pic, ...w]) => ({ id, pic, w }));
  const L6 = ['en', 'de', 'fr', 'es', 'tr', 'ru'];
  /* returns {n: nominative phrase, a: phrase after "I see", word: bare name, pl: plural} */
  function word(c, lang) {
    if (c.own) { const n = c.own.n, a = c.own.a || n; return { n, a, word: n, pl: false }; }
    const x = c.w[L6.indexOf(lang)], [f, g] = x.split('>');
    if (lang === 'de') { const n = g || f.replace(/^einen /, 'ein '); return { n, a: f, word: n.replace(/^eine? /, ''), pl: false }; }
    if (lang === 'ru') return { n: f, a: g || f, word: f, pl: false };
    if (lang === 'tr') return { n: x, a: x, word: x, pl: false };
    const re = { en: /^an? /, fr: /^(une?|des) /, es: /^un(a|os|as)? / }[lang];
    return { n: x, a: x, word: x.replace(re, ''), pl: lang === 'en' ? !re.test(x) : /^(des|unos|unas) /.test(x) };
  }
  /* read off Figure 1 (doi:10.1002/bin.2069) and checked against the Results text; percentages approximate to the axis */
  const T = s => s.split(' ').map(x => { const [n, step, pct, g] = x.split(':'); return { x: +n, phase: 'training', step, pct: +pct, note: g }; });
  const Z = (xs, phase, v) => xs.map((x, i) => ({ x, phase, step: null, pct: v ? v[i] : 0 }));
  const published = [
    { code: 'Ethan', sessions: [...Z([1, 2, 7, 8, 9], 'baseline'), ...T('10:L4:80 11:L4:80 12:L4:80 13:L4:100 14:L3:40 15:L3:40 16:L4:100 17:L3:100 18:L2:60 27:L2:100 28:L1:100 31:IND:80 32:IND:100 35:IND:100 36:IND:100'), ...Z([37, 38], 'generalization', [100, 80]), ...Z([54, 55], 'maintenance', [80, 100])] },
    { code: 'Kevin', sessions: [...Z([3, 4, 5, 6, 23, 24, 29, 30, 39, 40], 'baseline'), ...T('41:L4:100 42:L3:0 43:L3:0 44:L4:100 45:L3:40 46:L3:0 49:L4:100 50:L3:20 51:L2:100:variation 52:L1:100 53:IND:100 56:IND:100 57:IND:80 58:IND:100'), ...Z([59, 60], 'generalization', [100, 80]), ...Z([79, 80], 'maintenance', [100, 100])] },
    { code: 'Sophia', sessions: [...Z([19, 20, 21, 22, 25, 26, 33, 34, 47, 48, 61, 62], 'baseline'), ...T('63:L4:100 64:L3:60 65:L2:20:error 66:L2:0 67:L3:20 68:L3:0 69:L4:100 70:L3:0 71:L2:100:variation 72:L1:100 73:IND:100 74:IND:80 75:IND:100 76:IND:100'), ...Z([77, 78], 'generalization', [100, 100]), ...Z([81, 82], 'maintenance', [100, 100])] }
  ];
  /* read off Figure 1 (doi:10.1002/bin.2046); approximate to the axis. ask = "What is this?", name = the card's name */
  const F = (base, pre, tr, gen, mnt) => { const q = (x, phase, a) => ({ x, phase, step: phase === 'training' ? 'fig' : null, ask: a[0], name: a[1], pct: a[0] + a[1] }), t0 = pre + 1, g = t0 + tr.length; return [...base.map(x => q(x, 'baseline', [0, 0])), q(pre, 'before', [0, 0]), ...tr.map((a, i) => q(t0 + i, 'training', a)), q(g, 'generalization', gen), ...mnt.map((a, i) => q(g + 1 + i, 'maintenance', a))]; };
  const mfi = [
    { code: 'Cem', said: 7, sessions: F([1, 2, 3], 4, [[100, 0], [100, 0], [60, 40], [40, 60], [0, 100], [0, 100], [0, 100]], [100, 0], [[100, 0], [80, 20], [80, 20]]) },
    { code: 'Omer', said: 6, sessions: F([1, 2, 3, 6, 9, 10, 11], 12, [[100, 0], [70, 30], [60, 40], [50, 50], [40, 60], [0, 100]], [100, 0], [[100, 0], [60, 40], [100, 0]]) },
    { code: 'Karan', said: 8, sessions: F([1, 2, 3, 6, 9, 12, 15, 16, 17], 18, [[100, 0], [100, 0], [70, 30], [60, 40], [40, 60], [20, 80], [0, 100], [0, 100], [0, 100]], [100, 0], [[100, 0], [80, 20], [70, 30]]) },
    { code: 'Murat', said: 11, sessions: F([1, 2, 3, 6, 9, 12, 15, 18, 21, 24, 27, 28, 29], 30, [[100, 0], [100, 0], [80, 20], [70, 30], [60, 40], [40, 60], [40, 60], [20, 80], [0, 90], [0, 90], [0, 100]], [100, 0], [[100, 0], [80, 20], [40, 60]]) }];
  /* Table 4, doi:10.1007/s10864-026-09626-x: per cent of 106 candidates who chose the fitting method; mean definition score, 4 to 20 */
  const teachers = [['du', 19, 6.57], ['ev', 14, 7.15], ['la', 5, 6.97], ['mt', 2, 6.88], ['pi', 1, 6.24], ['wi', 1, 7.03], ['ir', 0, 6.69]];
  const D = { LIB, LEGACY, word, published, mfi, teachers };
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.Data = D;
})(typeof self !== 'undefined' ? self : this);
