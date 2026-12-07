/* Offline examples are intentionally curated, not generated responses. */
(function(root) {
  'use strict';
  const step = (title, body, equation = '', kind = 'none', labels = []) => ({title, body, equation, diagram:{kind, labels}});
  const lessons = {
    en: {
      pythagoras: {
        title:'The triangle that adds up.', language:'en', summary:'A simple picture. Three sides. One beautifully useful rule.',
        steps:[
          step('Meet the right triangle', 'A right triangle has one 90° corner. The side opposite that corner is the longest: the hypotenuse.', '', 'triangle', ['a = 3','b = 4','c = ?']),
          step('A square on every side', 'Square the two shorter sides and add them. The result equals the square of the longest side. This rule works for right triangles only.', 'a² + b² = c²', 'triangle', ['a² = 9','b² = 16','c² = 25']),
          step('Make the numbers click', 'For sides 3 and 4: 9 + 16 = 25. Take the positive square root of 25. The missing length is 5, not 25!', '3² + 4² = 25 → c = 5', 'triangle', ['3','4','5']),
          step('A ladder, a wall, an aha', 'A ladder stands 3 m from a wall and reaches 4 m up. Ground and wall make a right angle, so the ladder is 5 m long.', '√(3² + 4²) = 5 m')
        ], quiz:{question:'The shorter sides are 6 and 8. How long is the hypotenuse?',answer:'6² + 8² = 36 + 64 = 100. The positive square root of 100 is 10. The hypotenuse is 10 units long.'}
      },
      photosynthesis: {
        title:'How a leaf makes lunch.', language:'en', summary:'Plants turn sunlight into stored energy. Let’s follow the ingredients.',
        steps:[
          step('A tiny solar kitchen', 'Plants do not eat soil. Their leaves use light energy to make sugar from water and carbon dioxide.', '', 'flow', ['Water + CO₂','Light energy','Sugar + oxygen']),
          step('Gather the ingredients', 'Roots take in water. Tiny leaf openings take in carbon dioxide from the air. Chlorophyll captures light energy inside chloroplasts.', '', 'flow', ['Roots: water','Leaves: CO₂','Chloroplasts']),
          step('Build, don’t just collect', 'Photosynthesis rearranges atoms into glucose, a sugar. Oxygen is released. Energy is stored in the sugar’s chemical bonds.', '6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂'),
          step('Why it matters to us', 'Plants use sugar for energy and growth. Their stored energy enters food chains, and the oxygen they release helps many living things breathe.', '', 'flow', ['Sunlight','Plants','Food chains'])
        ], quiz:{question:'Does most of a growing tree’s dry mass come from the soil?',answer:'No. Much of its dry mass comes from carbon dioxide in the air. The plant incorporates carbon into sugars and other molecules. Soil still supplies essential water and minerals.'}
      },
      water: {
        title:'One drop. A whole journey.', language:'en', summary:'The water cycle connects puddles, clouds, rivers, and oceans.',
        steps:[
          step('The sun starts a journey', 'Liquid water absorbs energy and evaporates into water vapour. It can evaporate even below boiling temperature.', '', 'flow', ['Sun’s energy','Liquid water','Water vapour']),
          step('A cloud takes shape', 'As moist air rises and cools, water vapour can condense into tiny liquid droplets or form ice crystals. Many of these together make a cloud.', '', 'flow', ['Air cools','Condensation','Cloud droplets']),
          step('Back down to Earth', 'Cloud droplets combine and grow. When they are heavy enough, they fall as precipitation: rain, snow, or other forms.', '', 'cycle', ['Evaporation','Condensation','Precipitation']),
          step('There is no finish line', 'Water collects in rivers, lakes, soil, and oceans. Some soaks underground; some returns to the air through plants. The journey continues.', '', 'flow', ['Rain','Rivers + soil','Ocean'])
        ], quiz:{question:'Is the water in a cloud mostly invisible water vapour?',answer:'A visible cloud is made of tiny liquid droplets and/or ice crystals. Water vapour is an invisible gas; you cannot see it directly.'}
      }
    },
    ro: {
      pythagoras: {
        title:'Triunghiul în care totul se leagă.', language:'ro', summary:'Trei laturi, un unghi drept și o regulă foarte utilă.',
        steps:[
          step('Un triunghi dreptunghic', 'Are un unghi de 90°. Latura opusă unghiului drept este cea mai lungă și se numește ipotenuză.', '', 'triangle', ['a = 3','b = 4','c = ?']),
          step('Câte un pătrat pe fiecare latură', 'Ridicăm la pătrat catetele și adunăm rezultatele. Obținem pătratul ipotenuzei. Regula este valabilă doar în triunghiuri dreptunghice.', 'a² + b² = c²', 'triangle', ['a² = 9','b² = 16','c² = 25']),
          step('Să calculăm împreună', 'Dacă laturile scurte sunt 3 și 4, atunci 9 + 16 = 25. Rădăcina pătrată pozitivă a lui 25 este 5. Lungimea căutată este 5!', '3² + 4² = 25 → c = 5', 'triangle', ['3','4','5']),
          step('O scară lângă un perete', 'Scara ajunge la 4 m înălțime, iar baza ei este la 3 m de perete. Peretele și solul formează un unghi drept. Scara are 5 m.', '√(3² + 4²) = 5 m')
        ], quiz:{question:'Catetele au lungimile 6 și 8. Cât măsoară ipotenuza?',answer:'6² + 8² = 36 + 64 = 100. Rădăcina pătrată pozitivă a lui 100 este 10. Ipotenuza măsoară 10 unități.'}
      },
      photosynthesis: {
        title:'Cum își pregătește frunza prânzul.', language:'ro', summary:'Plantele transformă energia luminii în energie chimică. Urmărim ingredientele.',
        steps:[
          step('O mică bucătărie solară', 'Plantele nu mănâncă pământ. Frunzele folosesc energia luminii pentru a produce zahăr din apă și dioxid de carbon.', '', 'flow', ['Apă + CO₂','Lumină','Zahăr + oxigen']),
          step('Adunăm ingredientele', 'Rădăcinile absorb apă. Prin mici orificii din frunze intră dioxidul de carbon din aer. Clorofila captează lumina în cloroplaste.', '', 'flow', ['Rădăcini: apă','Frunze: CO₂','Cloroplaste']),
          step('Atomii se rearanjează', 'Prin fotosinteză se formează glucoza, un zahăr, iar oxigenul este eliberat. Energia este stocată în legăturile chimice ale zahărului.', '6 CO₂ + 6 H₂O + lumină → C₆H₁₂O₆ + 6 O₂'),
          step('De ce contează pentru noi', 'Plantele folosesc zahărul pentru energie și creștere. Energia lor intră în lanțurile trofice, iar oxigenul ajută multe viețuitoare să respire.', '', 'flow', ['Lumină','Plante','Lanțuri trofice'])
        ], quiz:{question:'Cea mai mare parte a masei uscate a unui copac provine din sol?',answer:'Nu. O mare parte provine din dioxidul de carbon din aer: planta încorporează carbonul în zaharuri și alte molecule. Solul oferă totuși apă și minerale esențiale.'}
      },
      water: {
        title:'O picătură. O întreagă călătorie.', language:'ro', summary:'Circuitul apei leagă bălțile, norii, râurile și oceanele.',
        steps:[
          step('Soarele pornește călătoria', 'Apa lichidă absoarbe energie și se evaporă, devenind vapori de apă. Evaporarea are loc și sub temperatura de fierbere.', '', 'flow', ['Energia soarelui','Apă lichidă','Vapori de apă']),
          step('Se formează un nor', 'Aerul umed urcă și se răcește. Vaporii se pot condensa în picături minuscule sau pot forma cristale de gheață. Împreună, acestea formează norul.', '', 'flow', ['Aerul se răcește','Condensare','Picături în nor']),
          step('Înapoi pe Pământ', 'Picăturile se unesc și cresc. Când devin suficient de grele, cad sub formă de precipitații: ploaie, zăpadă și altele.', '', 'cycle', ['Evaporare','Condensare','Precipitații']),
          step('Fără linie de sosire', 'Apa ajunge în râuri, lacuri, sol și oceane. O parte pătrunde în subteran, alta revine în aer prin plante. Călătoria continuă.', '', 'flow', ['Ploaie','Râuri + sol','Ocean'])
        ], quiz:{question:'Un nor vizibil este alcătuit în principal din vapori invizibili?',answer:'Nu. Norul vizibil este alcătuit din picături foarte mici de apă și/sau cristale de gheață. Vaporii de apă sunt un gaz invizibil.'}
      }
    }
  };
  // More teaching, not smaller handwriting: examples and reasoning become separate fitted boards.
  const extensions = {
    en: {
      pythagoras: [
        step('What does “squared” mean?', 'Squaring means multiplying a number by itself. A square with sides 3 units long has an area of 3 × 3 = 9 square units. That is why we write 3² = 9. Imagine building a square outward from each side of the triangle: we are comparing those three areas, not adding the side lengths.', '3² = 3 × 3 = 9'),
        step('Another example: find a shorter side', 'Suppose a right triangle has a hypotenuse of 13 cm and one shorter side of 5 cm. First identify 13 as c because it is opposite the right angle. Start with 5² + b² = 13². Subtract 25 from both sides: b² = 169 − 25 = 144. The positive square root is 12, so the missing side is 12 cm. Check: 25 + 144 = 169.', 'b = √(13² − 5²) = 12 cm', 'triangle', ['5 cm','12 cm','13 cm']),
        step('Why we take the square root', 'In the 3–4 example, 25 is the AREA of the square on the longest side, not the length of that side. A length of 25 would create an area of 625! Taking √25 gives 5 and returns us from square units to ordinary length units. Although (−5)² is also 25, a physical length cannot be negative, so use the positive root.'),
        step('Check the idea before using it', 'The right-angle condition matters: do not apply this rule to every triangle. Find the longest side first and call it c; its square stands alone. Add squares when finding c, subtract when finding a shorter side, and then take a square root. Finally check the size: our 5-unit hypotenuse is longer than 3 or 4, but shorter than 3 + 4 = 7.')
      ],
      photosynthesis: [
        step('Food means stored chemical energy', 'A plant cannot walk to find food. It uses light energy to build glucose, a sugar containing stored chemical energy. Think of a leaf near a sunny window: light supplies the energy for making sugar, while air and water supply the material. Sunlight is not a substance that turns into the plant, and soil is not a ready-made supply of sugar.'),
        step('A worked example: count the molecules', 'The simplified balanced equation uses 6 molecules of carbon dioxide and 6 of water to make 1 molecule of glucose and 6 of oxygen. If the plant makes 2 glucose molecules, double every amount: 12 CO₂ and 12 H₂O give 2 glucose and 12 O₂. This is a ratio, not a growth-speed prediction: light, water, temperature and other conditions can limit the real rate.', '12 CO₂ + 12 H₂O → 2 C₆H₁₂O₆ + 12 O₂'),
        step('What changes at night?', 'Now compare the same leaf in daylight and darkness. In daylight it can photosynthesise when other conditions are suitable. In darkness there is no light energy for that process, but the plant still needs energy to live. It carries out cellular respiration, using stored sugar and oxygen to release usable energy. Plants respire during the day too; photosynthesis and respiration are different processes.'),
        step('Avoid the “plants eat soil” mistake', 'Roots do absorb water and essential mineral nutrients from soil. Those minerals help the plant function, but they are not the main source of the carbon in its sugars. That carbon comes from CO₂ in the air. Remember the three roles: light provides energy, water and CO₂ provide reactants, and glucose stores chemical energy. The plant can use glucose for respiration or building materials such as cellulose.')
      ],
      water: [
        step('Example: why a wet shirt dries', 'A wet shirt can dry without the water boiling. Some water molecules at its surface gain enough energy to escape into the air as invisible water vapour. Warmth supplies energy, wind carries moist air away, and spreading the shirt exposes more surface. The liquid water has changed state and location; it has not vanished from the world.'),
        step('Example: drops outside a cold glass', 'Put a cold drink in a dry glass. Drops can form on the OUTSIDE even though no water has leaked through the glass. Water vapour already in the nearby air cools at the cold surface and condenses into liquid. This is the same change of state involved in cloud formation, although cloud droplets form around tiny particles in cooling air.', 'water vapour → cooling → liquid drops'),
        step('Follow a measured amount of water', 'Imagine a shallow dish holding 100 mL of water. Later it holds 80 mL. If none was spilled, drunk or otherwise removed, the missing 20 mL evaporated into the air. It still exists as water vapour. Later that vapour may condense and fall elsewhere. In nature, runoff and water moving into soil add other routes, so always state the assumptions before doing this simple calculation.', '100 mL − 80 mL = 20 mL evaporated'),
        step('A cycle, not one identical journey', 'There is no compulsory starting point or fixed travel time. One drop may return to the air quickly; another may stay in groundwater or ice for years or much longer. Plants also release water vapour through transpiration. Water matter moves through repeating pathways, while energy enters mainly from the Sun. Remember: evaporation, condensation, precipitation, and collection or flow back toward storage.')
      ]
    },
    ro: {
      pythagoras: [
        step('Ce înseamnă „la pătrat”?', 'A ridica la pătrat înseamnă să înmulțești un număr cu el însuși. Un pătrat cu latura de 3 unități are aria 3 × 3 = 9 unități pătrate. De aceea scriem 3² = 9. Imaginează-ți câte un pătrat construit în exteriorul fiecărei laturi a triunghiului: comparăm ariile acestor pătrate, nu adunăm direct lungimile laturilor.', '3² = 3 × 3 = 9'),
        step('Alt exemplu: aflăm o catetă', 'Un triunghi dreptunghic are ipotenuza de 13 cm și o catetă de 5 cm. Alegem c = 13 fiindcă această latură este opusă unghiului drept. Pornim de la 5² + b² = 13². Scădem 25 din ambele părți: b² = 169 − 25 = 144. Rădăcina pozitivă este 12, deci cateta lipsă are 12 cm. Verificăm: 25 + 144 = 169.', 'b = √(13² − 5²) = 12 cm', 'triangle', ['5 cm','12 cm','13 cm']),
        step('De ce extragem rădăcina pătrată?', 'În exemplul cu 3 și 4, numărul 25 reprezintă ARIA pătratului construit pe ipotenuză, nu lungimea ipotenuzei. O latură de 25 ar produce o arie de 625! Calculând √25 = 5, revenim de la unități pătrate la unități de lungime. Și (−5)² este 25, dar o lungime nu poate fi negativă; alegem rădăcina pozitivă.'),
        step('Verifică înainte să aplici regula', 'Condiția unghiului drept este esențială: regula nu se aplică oricărui triunghi. Identifică ipotenuza, latura opusă unghiului drept, și noteaz-o cu c. Aduni pătratele când cauți ipotenuza; scazi când cauți o catetă. La final extragi rădăcina. Verifică și mărimea: ipotenuza de 5 este mai lungă decât 3 sau 4, dar mai scurtă decât 3 + 4 = 7.')
      ],
      photosynthesis: [
        step('Hrana înseamnă energie stocată', 'Planta nu poate pleca în căutarea hranei. Folosește energia luminii pentru a construi glucoză, un zahăr care stochează energie chimică. Gândește-te la o frunză lângă o fereastră însorită: lumina furnizează energia, iar aerul și apa furnizează materia. Lumina nu este o substanță care se transformă în plantă, iar solul nu este o rezervă de zahăr gata preparat.'),
        step('Exemplu calculat: numărăm moleculele', 'Ecuația simplificată folosește 6 molecule de dioxid de carbon și 6 de apă pentru a produce 1 moleculă de glucoză și 6 de oxigen. Pentru 2 molecule de glucoză dublăm toate cantitățile: 12 CO₂ și 12 H₂O dau 2 glucoză și 12 O₂. Acesta este un raport, nu o predicție a vitezei de creștere: lumina, apa, temperatura și alți factori pot limita ritmul real.', '12 CO₂ + 12 H₂O → 2 C₆H₁₂O₆ + 12 O₂'),
        step('Ce se schimbă noaptea?', 'Compară aceeași frunză ziua și noaptea. Ziua poate face fotosinteză dacă și celelalte condiții sunt potrivite. În întuneric lipsește energia luminii pentru acest proces, dar planta are în continuare nevoie de energie ca să trăiască. Prin respirație celulară folosește zahărul stocat și oxigenul pentru a elibera energie utilizabilă. Plantele respiră și ziua; respirația și fotosinteza sunt procese diferite.'),
        step('Evită ideea „plantele mănâncă sol”', 'Rădăcinile absorb apă și nutrienți minerali esențiali din sol. Mineralele ajută planta să funcționeze, dar nu sunt sursa principală a carbonului din zaharuri. Carbonul vine din CO₂ din aer. Reține rolurile: lumina furnizează energie, apa și CO₂ sunt reactanți, iar glucoza stochează energie chimică. Planta poate folosi glucoza pentru respirație sau pentru materiale de construcție precum celuloza.')
      ],
      water: [
        step('Exemplu: de ce se usucă un tricou?', 'Un tricou ud se poate usca fără ca apa să fiarbă. Unele molecule de la suprafață primesc suficientă energie pentru a trece în aer ca vapori invizibili. Căldura furnizează energie, vântul îndepărtează aerul umed, iar întinderea tricoului mărește suprafața expusă. Apa și-a schimbat starea și locul; nu a dispărut din lume.'),
        step('Exemplu: picături pe un pahar rece', 'Pune o băutură rece într-un pahar uscat. Pe EXTERIOR apar picături chiar dacă apa nu a trecut prin sticlă. Vaporii existenți în aerul din jur se răcesc la suprafața rece și se condensează în apă lichidă. Este aceeași schimbare de stare implicată în formarea norilor, unde picăturile apar în jurul unor particule foarte mici din aerul care se răcește.', 'vapori de apă → răcire → picături lichide'),
        step('Urmărește o cantitate măsurată', 'Imaginează-ți un vas puțin adânc cu 100 mL de apă. Mai târziu are 80 mL. Dacă apa nu a fost vărsată, băută sau îndepărtată altfel, cei 20 mL lipsă s-au evaporat. Apa există încă sub formă de vapori și poate apoi să se condenseze și să cadă în alt loc. În natură există și scurgere și infiltrare în sol; de aceea precizăm ipotezele înaintea unui calcul atât de simplu.', '100 mL − 80 mL = 20 mL evaporați'),
        step('Un circuit, nu o călătorie identică', 'Nu există un început obligatoriu sau o durată fixă. O picătură poate reveni repede în aer; alta poate rămâne în apă subterană sau gheață ani ori mult mai mult. Plantele eliberează și ele vapori prin transpirație. Materia, adică apa, circulă pe trasee care se repetă, iar energia vine în principal de la Soare. Reține: evaporare, condensare, precipitații și acumulare sau curgere spre rezervoare.')
      ]
    }
  };
  for (const locale of ['en','ro']) for (const topic of Object.keys(extensions[locale])) {
    const extra = extensions[locale][topic];
    lessons[locale][topic].steps.splice(1,0,extra[0]);
    lessons[locale][topic].steps.push(...extra.slice(1));
  }
  if (typeof module !== 'undefined') module.exports = lessons;
  else root.ChalkLessons = lessons;
})(typeof window !== 'undefined' ? window : globalThis);
