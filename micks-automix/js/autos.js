// =====================================================================
//  Micks AutoMix – Liste der echten Autos (ab Baujahr 2000)
// ---------------------------------------------------------------------
//  Maße in Metern (gerundete ca.-Werte aus öffentlichen Datenblättern).
//  form      = Karosserieform -> bestimmt die Silhouette im 3D-Modell
//              schraeg | limo | kombi | suv | coupe | super
//  lage      = wo der Motor sitzt: vorne | mitte | hinten | elektro
//  quer      = Motor quer eingebaut (typisch bei Frontantrieb)
//  motor     = Bauart + Zylinderzahl, daraus wird der 3D-Motor gebaut
//              art: reihe | v | boxer | w
//  energie   = benzin | hybrid | elektro
//  angetrieben = vorne | hinten | allrad
//
//  Neues Auto hinzufügen? Einfach einen weiteren Eintrag kopieren
//  und die Werte anpassen – der Rest passiert automatisch.
// =====================================================================

export const AUTOS = [
  {
    id: 'golf5', marke: 'Volkswagen', modell: 'Golf V', jahre: '2003–2008',
    form: 'schraeg', l: 4.20, b: 1.76, h: 1.48, tueren: 4, sitze: 5,
    lage: 'vorne', quer: true, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'vorne',
    motorText: '1.4–2.0 l Benziner oder TDI-Diesel, 4 Zylinder', antriebText: 'Frontantrieb',
  },
  {
    id: 'corsad', marke: 'Opel', modell: 'Corsa D', jahre: '2006–2014',
    form: 'schraeg', l: 4.00, b: 1.71, h: 1.49, tueren: 4, sitze: 5,
    lage: 'vorne', quer: true, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'vorne',
    motorText: '1.0–1.6 l, 3 oder 4 Zylinder', antriebText: 'Frontantrieb',
  },
  {
    id: 'focus2', marke: 'Ford', modell: 'Focus II', jahre: '2004–2011',
    form: 'schraeg', l: 4.34, b: 1.84, h: 1.50, tueren: 4, sitze: 5,
    lage: 'vorne', quer: true, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'vorne',
    motorText: '1.4–2.0 l, 4 Zylinder (ST: 2.5 l 5 Zylinder)', antriebText: 'Frontantrieb',
  },
  {
    id: 'prius2', marke: 'Toyota', modell: 'Prius II', jahre: '2003–2009',
    form: 'schraeg', l: 4.45, b: 1.73, h: 1.49, tueren: 4, sitze: 5,
    lage: 'vorne', quer: true, motor: { art: 'reihe', zyl: 4 }, energie: 'hybrid', angetrieben: 'vorne',
    motorText: '1.5 l Benziner + Elektromotor (Vollhybrid)', antriebText: 'Frontantrieb',
  },
  {
    id: 'e90', marke: 'BMW', modell: '3er (E90)', jahre: '2005–2012',
    form: 'limo', l: 4.52, b: 1.82, h: 1.42, tueren: 4, sitze: 5,
    lage: 'vorne', quer: false, motor: { art: 'reihe', zyl: 6 }, energie: 'benzin', angetrieben: 'hinten',
    motorText: 'z. B. 325i: 2.5 l Reihensechszylinder', antriebText: 'Hinterradantrieb',
  },
  {
    id: 'w204', marke: 'Mercedes-Benz', modell: 'C-Klasse (W204)', jahre: '2007–2014',
    form: 'limo', l: 4.58, b: 1.77, h: 1.45, tueren: 4, sitze: 5,
    lage: 'vorne', quer: false, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'hinten',
    motorText: 'z. B. C 200: 1.8 l 4 Zylinder mit Kompressor/Turbo', antriebText: 'Hinterradantrieb',
  },
  {
    id: 'model3', marke: 'Tesla', modell: 'Model 3', jahre: 'seit 2017',
    form: 'limo', l: 4.69, b: 1.85, h: 1.44, tueren: 4, sitze: 5,
    lage: 'elektro', quer: false, motor: null, energie: 'elektro', angetrieben: 'hinten',
    motorText: 'Elektromotor an der Hinterachse (Long Range: zusätzlich vorne)', antriebText: 'Hinterrad- oder Allradantrieb',
  },
  {
    id: 'a4b8', marke: 'Audi', modell: 'A4 Avant (B8)', jahre: '2008–2015',
    form: 'kombi', l: 4.70, b: 1.83, h: 1.44, tueren: 4, sitze: 5,
    lage: 'vorne', quer: false, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'vorne',
    motorText: '1.8–2.0 TFSI / 2.0 TDI, 4 Zylinder (auch V6)', antriebText: 'Frontantrieb (quattro: Allrad)',
  },
  {
    id: 'tiguan1', marke: 'Volkswagen', modell: 'Tiguan I', jahre: '2007–2016',
    form: 'suv', l: 4.43, b: 1.81, h: 1.69, tueren: 4, sitze: 5,
    lage: 'vorne', quer: true, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: '1.4 TSI bis 2.0 TDI, 4 Zylinder', antriebText: 'Front- oder Allradantrieb (4MOTION)',
  },
  {
    id: 'x5e70', marke: 'BMW', modell: 'X5 (E70)', jahre: '2006–2013',
    form: 'suv', l: 4.85, b: 1.93, h: 1.77, tueren: 4, sitze: 5,
    lage: 'vorne', quer: false, motor: { art: 'reihe', zyl: 6 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: 'z. B. xDrive30i: 3.0 l Reihensechszylinder (auch V8)', antriebText: 'Allradantrieb (xDrive)',
  },
  {
    id: '997', marke: 'Porsche', modell: '911 (997)', jahre: '2004–2012',
    form: 'coupe', l: 4.43, b: 1.81, h: 1.31, tueren: 2, sitze: 4,
    lage: 'hinten', quer: false, motor: { art: 'boxer', zyl: 6 }, energie: 'benzin', angetrieben: 'hinten',
    motorText: '3.6–3.8 l Sechszylinder-Boxer im Heck', antriebText: 'Hinterrad- oder Allradantrieb',
  },
  {
    id: 'r8', marke: 'Audi', modell: 'R8 (Typ 42)', jahre: '2006–2015',
    form: 'super', l: 4.43, b: 1.90, h: 1.25, tueren: 2, sitze: 2,
    lage: 'mitte', quer: false, motor: { art: 'v', zyl: 10 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: '4.2 l V8 oder 5.2 l V10 als Mittelmotor', antriebText: 'Allradantrieb (quattro)',
  },
  {
    id: 'veyron', marke: 'Bugatti', modell: 'Veyron 16.4', jahre: '2005–2015',
    form: 'super', l: 4.46, b: 2.00, h: 1.21, tueren: 2, sitze: 2,
    lage: 'mitte', quer: false, motor: { art: 'w', zyl: 16 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: '8.0 l W16 mit vier Turboladern, 1001 PS', antriebText: 'Allradantrieb',
  },
  {
    id: 'chiron', marke: 'Bugatti', modell: 'Chiron', jahre: '2016–2024',
    form: 'super', l: 4.54, b: 2.04, h: 1.21, tueren: 2, sitze: 2,
    lage: 'mitte', quer: false, motor: { art: 'w', zyl: 16 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: '8.0 l W16 mit vier Turboladern, 1500 PS', antriebText: 'Allradantrieb',
  },
];
