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
u30 🧲|a magnet|einen Magneten>ein Magnet|un aimant|un imán|mıknatıs|магнит`.trim().split('\n').map(r => { const [h, ...w] = r.split('|'), [id, pic] = h.split(' '); return { id, pic, img: `img/${id}.webp`, w }; });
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
  const D = { LIB, LEGACY, word, published };
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.Data = D;
})(typeof self !== 'undefined' ? self : this);
