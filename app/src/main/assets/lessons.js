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
  if (typeof module !== 'undefined') module.exports = lessons;
  else root.ChalkLessons = lessons;
})(typeof window !== 'undefined' ? window : globalThis);
