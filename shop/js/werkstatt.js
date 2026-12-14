/* =========================================================
   Kikis Spaßwerkstatt: Witz des Tages und Ausredengenerator
   Alles läuft direkt im Browser, ohne Internet und ohne KI.
   Neue Witze oder Ausreden einfach in die Listen schreiben.
   ========================================================= */
const WERKSTATT = {
  de: {
    witzTitel: 'Witz des Tages', witzKnopf: 'Noch ein Witz 😄',
    ausredeTitel: 'Ausredengenerator', ausredeKnopf: 'Neue Ausrede 🎲',
    ausredeText: 'Für alle, denen gerade keine gute Ausrede einfällt. Nur zum Spaß!',
    witze: [
      ['Warum hat Percy ein Stehohr und ein Schlappohr?', 'Mit dem einen hört er „Leckerli!“, mit dem anderen überhört er „Komm her!“.'],
      ['Warum ist Alfi beim Verstecken nicht zu schlagen?', 'Einen weißen Hund auf einem weißen Sofa findet einfach niemand.'],
      ['Warum trägt Mick seine Brille sogar im Bett?', 'Damit er seine Träume schärfer sieht.'],
      ['Warum fragt Mick immer Joti, ob es regnet?', 'Joti merkt es als Erster, er ist ja am nächsten an den Wolken.'],
      ['Wie lange braucht Kiki für ihren Lolli?', 'Kommt drauf an, ob Percy hilft.'],
      ['Warum ist Biskoti nie schlecht gelaunt?', 'Er hat immer einen Keks im Speicher.'],
      ['Was ist orange und wandert durch den Wald?', 'Eine Wanderine.'],
      ['Was sitzt im Dschungel und schummelt?', 'Mogli.'],
      ['Warum war das Mathebuch so traurig?', 'Weil es so viele Probleme hatte.'],
      ['Was macht Biskoti, wenn er müde ist?', 'Er geht in den Sparmodus und träumt von Keksen.'],
      ['Warum können Geister so schlecht lügen?', 'Weil man durch sie hindurchsehen kann.'],
      ['Was ist grün und klopft an die Tür?', 'Ein Klopfsalat.'],
      ['Was sagt der große Stift zum kleinen Stift?', 'Wachsmalstift!'],
      ['Was ist ein Keks unter einem Baum?', 'Ein schattiges Plätzchen.'],
      ['Wie nennt man einen Bumerang, der nicht zurückkommt?', 'Stock.'],
      ['Treffen sich zwei Magnete.', 'Sagt der eine: „Was soll ich heute bloß anziehen?“'],
      ['Was liegt am Strand und spricht undeutlich?', 'Eine Nuschel.'],
    ],
    ausreden: [
      "Ich bin zu spät, weil Percy auf meinen Schuhen eingeschlafen ist und so süß geschnarcht hat, dass ich ihn nicht wecken wollte.",
      "Meine Hausaufgaben sind weg, weil Biskoti sie für Altpapier gehalten und ordentlich recycelt hat.",
      "Ich konnte nicht aufräumen, weil Alfi in meinem Wäschekorb ein Nickerchen gemacht hat.",
      "Ich habe deinen Anruf verpasst, weil Alfi mein Handy unter das Sofa getragen hat.",
      "Ich bin zu spät, weil ich Kiki beim Lolli geholfen habe und der einfach nicht kleiner wurde.",
      "Ich habe keinen Kuchen mitgebracht, weil Percy ihn so lange angeschaut hat, bis ich schwach geworden bin.",
      "Ich konnte nicht früher schreiben, weil Biskoti die Tastatur geputzt hat, Taste für Taste.",
      "Mein Zimmer ist nicht unordentlich, das ist ein Kunstwerk, und Künstler darf man nicht stören.",
      "Ich bin zu spät, weil Mick seine Brille gesucht hat, und die saß die ganze Zeit auf seiner Nase.",
      "Ich trage keine Socken, weil Alfi sie alle als Kuscheltiere adoptiert hat.",
      "Ich habe den Abwasch nicht gemacht, weil Biskoti gesagt hat, Roboter brauchen auch mal Feierabend.",
    ],
  },
  en: {
    witzTitel: 'Joke of the day', witzKnopf: 'Another joke 😄',
    ausredeTitel: 'Excuse generator', ausredeKnopf: 'New excuse 🎲',
    ausredeText: 'For everyone who just can\'t think of a good excuse. Just for fun!',
    witze: [
      ['Why does Percy have one floppy ear and one pointy ear?', 'One hears "Treat!", the other ignores "Come here!".'],
      ['Why is Alfi the champion of hide and seek?', 'Nobody can find a white dog on a white sofa.'],
      ['Why does Mick wear his glasses in bed?', 'So he can see his dreams more clearly.'],
      ['Why does Mick always ask Joti if it\'s raining?', 'Joti notices first, he\'s closest to the clouds.'],
      ['How long does it take Kiki to finish her lollipop?', 'Depends on whether Percy helps.'],
      ['Why is Biskoti never grumpy?', 'He always has a cookie saved in his memory.'],
      ['What do you call a fish with no eyes?', 'A fsh.'],
      ['Why did the teddy bear say no to dessert?', 'Because it was already stuffed.'],
      ['Why was the maths book so sad?', 'Because it had too many problems.'],
      ['What does Biskoti do when he is tired?', 'He switches to power saving mode and dreams of cookies.'],
      ['Why did the cookie go to the doctor?', 'Because it felt crummy.'],
      ['What do you call a dog magician?', 'A labracadabrador.'],
      ['Why can\'t a bicycle stand up by itself?', 'Because it is two tired.'],
      ['What do robots eat as a snack?', 'Micro chips.'],
      ['What do you call a sleeping dinosaur?', 'A dino snore.'],
      ['What do you call a boomerang that doesn\'t come back?', 'A stick.'],
      ['What has ears but cannot hear?', 'A cornfield.'],
    ],
    ausreden: [
      "Sorry I'm late, Percy fell asleep on my shoes and snored so sweetly that I couldn't wake him.",
      "My homework is gone, Biskoti thought it was scrap paper and recycled it very neatly.",
      "I couldn't tidy up, Alfi was taking a nap in my laundry basket.",
      "I missed your call, Alfi carried my phone under the sofa.",
      "Sorry I'm late, I was helping Kiki with her lollipop and it just wouldn't get any smaller.",
      "I didn't bring any cake, Percy looked at it for so long that I gave in.",
      "I couldn't write sooner, Biskoti was cleaning my keyboard, one key at a time.",
      "My room isn't messy, it's a work of art, and you must never disturb an artist.",
      "Sorry I'm late, Mick was looking for his glasses, and they were on his nose the whole time.",
      "I'm not wearing socks, Alfi adopted them all as cuddly toys.",
      "I didn't do the dishes, Biskoti said even robots need some time off.",
    ],
  },
  el: {
    witzTitel: 'Το ανέκδοτο της ημέρας', witzKnopf: 'Κι άλλο ανέκδοτο 😄',
    ausredeTitel: 'Γεννήτρια δικαιολογιών', ausredeKnopf: 'Νέα δικαιολογία 🎲',
    ausredeText: 'Για όσους δεν βρίσκουν τώρα καμία καλή δικαιολογία. Μόνο για πλάκα!',
    witze: [
      ['Γιατί ο Percy έχει ένα όρθιο κι ένα πεσμένο αυτί;', 'Με το ένα ακούει «Λιχουδιά!», με το άλλο δεν ακούει το «Έλα εδώ!».'],
      ['Γιατί ο Alfi κερδίζει πάντα στο κρυφτό;', 'Έναν άσπρο σκύλο σε άσπρο καναπέ δεν τον βρίσκει κανείς.'],
      ['Γιατί ο Mick φοράει τα γυαλιά του και στο κρεβάτι;', 'Για να βλέπει πιο καθαρά τα όνειρά του.'],
      ['Γιατί ο Mick ρωτάει πάντα τον Joti αν βρέχει;', 'Ο Joti το καταλαβαίνει πρώτος, είναι πιο κοντά στα σύννεφα.'],
      ['Πόση ώρα θέλει η Kiki για το γλειφιτζούρι της;', 'Εξαρτάται αν βοηθάει ο Percy.'],
      ['Γιατί ο Biskoti δεν είναι ποτέ κακόκεφος;', 'Έχει πάντα ένα μπισκότο στη μνήμη του.'],
      ['Τι έχει δόντια αλλά δεν δαγκώνει;', 'Η χτένα.'],
      ['Τι ανεβαίνει και κατεβαίνει χωρίς να κουνιέται;', 'Η σκάλα.'],
      ['Γιατί ήταν λυπημένο το βιβλίο των μαθηματικών;', 'Γιατί είχε πάρα πολλά προβλήματα.'],
      ['Τι κάνει ο Biskoti όταν κουράζεται;', 'Μπαίνει σε λειτουργία εξοικονόμησης και ονειρεύεται μπισκότα.'],
      ['Γιατί τα φαντάσματα λένε τόσο άσχημα ψέματα;', 'Γιατί βλέπεις μέσα από αυτά.'],
      ['Πώς λέγεται ένα μπούμερανγκ που δεν γυρίζει πίσω;', 'Ξύλο.'],
      ['Τι είπε ο ένας τοίχος στον άλλο;', 'Θα βρεθούμε στη γωνία!'],
    ],
    ausreden: [
      "Συγγνώμη που άργησα, ο Percy αποκοιμήθηκε πάνω στα παπούτσια μου και ροχάλιζε τόσο γλυκά που δεν ήθελα να τον ξυπνήσω.",
      "Τα μαθήματά μου χάθηκαν, ο Biskoti τα πέρασε για παλιά χαρτιά και τα ανακύκλωσε πολύ προσεκτικά.",
      "Δεν μπόρεσα να συμμαζέψω, ο Alfi κοιμόταν μέσα στο καλάθι με τα ρούχα μου.",
      "Έχασα το τηλεφώνημά σου, ο Alfi πήρε το κινητό μου και το πήγε κάτω από τον καναπέ.",
      "Συγγνώμη που άργησα, βοηθούσα την Kiki με το γλειφιτζούρι της και αυτό δεν έλεγε να μικρύνει.",
      "Δεν έφερα κέικ, ο Percy το κοίταζε τόσο πολύ που στο τέλος υποχώρησα.",
      "Δεν σου έγραψα νωρίτερα, ο Biskoti καθάριζε το πληκτρολόγιό μου, πλήκτρο πλήκτρο.",
      "Το δωμάτιό μου δεν είναι ακατάστατο, είναι έργο τέχνης, και τους καλλιτέχνες δεν τους ενοχλούμε.",
      "Συγγνώμη που άργησα, ο Mick έψαχνε τα γυαλιά του, κι αυτά ήταν όλη την ώρα στη μύτη του.",
      "Δεν φοράω κάλτσες, ο Alfi τις υιοθέτησε όλες για λούτρινα ζωάκια.",
      "Δεν έπλυνα τα πιάτα, ο Biskoti είπε ότι και τα ρομπότ χρειάζονται λίγη ξεκούραση.",
    ],
  },
};

function werkstattZeichnen() {
  const w = WERKSTATT[SPRACHE] || WERKSTATT.de;
  // Jeden Tag ein anderer Witz, für alle gleich
  const tag = Math.floor(Date.now() / 86400000);
  let witzNr = tag % w.witze.length;
  const witzHtml = (n) => `<strong>${w.witze[n][0]}</strong><br>${w.witze[n][1]}`;
  // Fertige Ausreden, nie zweimal hintereinander dieselbe
  let letzte = -1;
  const ausrede = () => {
    let n;
    do { n = Math.floor(Math.random() * w.ausreden.length); } while (n === letzte && w.ausreden.length > 1);
    letzte = n;
    return w.ausreden[n];
  };
  const karte = (bild, titel, inhalt, knopf, id, unter = '') => `
    <article class="produkt werkstatt-karte">
      <div class="bild" aria-hidden="true"><img class="kopf" src="${bild}" alt=""></div>
      <h2>${titel}</h2>${unter}
      <p class="werkstatt-ausgabe" id="${id}" aria-live="polite">${inhalt}</p>
      <div class="aktionen"><button type="button" class="knopf klein" data-werkstatt="${id}">${knopf}</button></div>
    </article>`;
  const html = `<div class="produkte">
    ${karte('bilder/koepfe/mick-2.webp', w.witzTitel, witzHtml(witzNr), w.witzKnopf, 'witz')}
    ${karte('bilder/koepfe/alfi.webp', w.ausredeTitel, ausrede(), w.ausredeKnopf, 'ausrede', `<p class="steuer">${w.ausredeText}</p>`)}
  </div>`;
  setTimeout(() => {
    document.querySelectorAll('[data-werkstatt]').forEach((k) => k.addEventListener('click', () => {
      const ziel = document.getElementById(k.dataset.werkstatt);
      if (k.dataset.werkstatt === 'witz') { witzNr = (witzNr + 1) % w.witze.length; ziel.innerHTML = witzHtml(witzNr); }
      else ziel.textContent = ausrede();
      ziel.classList.remove('neu'); void ziel.offsetWidth; ziel.classList.add('neu');
    }));
  });
  return html;
}
