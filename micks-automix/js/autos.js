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
//  stil      = typische Merkmale: grill (quer | niere | singleframe |
//              lamellen | hufeisen | einlaesse | keiner), licht (rechteck |
//              rund | schmal), ruecklicht, sideblade, motorGlas, lufthutzen, cLinie
//  profil    = (optional) eigene Seitenlinie für genau dieses Modell
//  verformung = (optional) eigene Rundungen, z. B. rundV = wie rund die Front von oben ist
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
    stil: { grill: 'quer' },
    profil: { pts: [[0, .35], [.01, .49], [.05, .57], [.27, .66], [.44, .96], [.51, 1], [.70, .985], [.82, .95], [.92, .88], [.955, .70], [1, .52], [1, .31]], cowl: .27, wsTop: .44, roofEnd: .82, rgEnd: .94, gurt: .68, vorne: .205, hinten: .18 },
  },
  {
    id: 'corsad', marke: 'Opel', modell: 'Corsa D', jahre: '2006–2014',
    form: 'schraeg', l: 4.00, b: 1.71, h: 1.49, tueren: 4, sitze: 5,
    lage: 'vorne', quer: true, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'vorne',
    motorText: '1.0–1.6 l, 3 oder 4 Zylinder', antriebText: 'Frontantrieb',
    stil: { grill: 'quer' },
    profil: { pts: [[0, .36], [.015, .50], [.06, .58], [.23, .66], [.41, .95], [.50, 1], [.66, .98], [.76, .93], [.88, .84], [.95, .68], [1, .52], [1, .33]], cowl: .23, wsTop: .41, roofEnd: .76, rgEnd: .90, gurt: .67, vorne: .20, hinten: .17, rad: .30 }, verformung: { rundV: .24, rundH: .20 },
  },
  {
    id: 'focus2', marke: 'Ford', modell: 'Focus II', jahre: '2004–2011',
    form: 'schraeg', l: 4.34, b: 1.84, h: 1.50, tueren: 4, sitze: 5,
    lage: 'vorne', quer: true, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'vorne',
    motorText: '1.4–2.0 l, 4 Zylinder (ST: 2.5 l 5 Zylinder)', antriebText: 'Frontantrieb',
    stil: { grill: 'quer' },
    profil: { pts: [[0, .35], [.01, .49], [.05, .57], [.28, .66], [.44, .96], [.51, 1], [.70, .985], [.80, .95], [.91, .86], [.96, .66], [1, .50], [1, .32]], cowl: .28, wsTop: .44, roofEnd: .80, rgEnd: .93, gurt: .67, vorne: .207, hinten: .185 },
  },
  {
    id: 'prius2', marke: 'Toyota', modell: 'Prius II', jahre: '2003–2009',
    form: 'schraeg', l: 4.45, b: 1.73, h: 1.49, tueren: 4, sitze: 5,
    lage: 'vorne', quer: true, motor: { art: 'reihe', zyl: 4 }, energie: 'hybrid', angetrieben: 'vorne',
    motorText: '1.5 l Benziner + Elektromotor (Vollhybrid)', antriebText: 'Frontantrieb',
    stil: { grill: 'quer' },
    profil: { pts: [[0, .34], [.01, .47], [.04, .54], [.20, .64], [.38, .93], [.46, 1], [.56, .99], [.86, .76], [.97, .72], [1, .58], [1, .31]], cowl: .20, wsTop: .40, roofEnd: .56, rgEnd: .86, gurt: .67, vorne: .205, hinten: .19 }, verformung: { rundV: .28, endV: .8 },
  },
  {
    id: 'e90', marke: 'BMW', modell: '3er (E90)', jahre: '2005–2012',
    form: 'limo', l: 4.52, b: 1.82, h: 1.42, tueren: 4, sitze: 5,
    lage: 'vorne', quer: false, motor: { art: 'reihe', zyl: 6 }, energie: 'benzin', angetrieben: 'hinten',
    motorText: 'z. B. 325i: 2.5 l Reihensechszylinder', antriebText: 'Hinterradantrieb',
    stil: { grill: 'niere' },
    profil: { pts: [[0, .37], [.01, .50], [.05, .58], [.33, .67], [.48, .96], [.54, 1], [.68, .985], [.82, .74], [.97, .72], [1, .58], [1, .35]], cowl: .33, wsTop: .48, roofEnd: .68, rgEnd: .82, gurt: .69, vorne: .17, hinten: .22 },
  },
  {
    id: 'w204', marke: 'Mercedes-Benz', modell: 'C-Klasse (W204)', jahre: '2007–2014',
    form: 'limo', l: 4.58, b: 1.77, h: 1.45, tueren: 4, sitze: 5,
    lage: 'vorne', quer: false, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'hinten',
    motorText: 'z. B. C 200: 1.8 l 4 Zylinder mit Kompressor/Turbo', antriebText: 'Hinterradantrieb',
    stil: { grill: 'lamellen' },
    profil: { pts: [[0, .38], [.01, .51], [.05, .59], [.31, .67], [.46, .96], [.52, 1], [.69, .985], [.81, .76], [.97, .74], [1, .60], [1, .36]], cowl: .31, wsTop: .46, roofEnd: .69, rgEnd: .81, gurt: .69, vorne: .175, hinten: .22 }, verformung: { rundV: .14, rundH: .14 },
  },
  {
    id: 'model3', marke: 'Tesla', modell: 'Model 3', jahre: 'seit 2017',
    form: 'limo', l: 4.69, b: 1.85, h: 1.44, tueren: 4, sitze: 5,
    lage: 'elektro', quer: false, motor: null, energie: 'elektro', angetrieben: 'hinten',
    motorText: 'Elektromotor an der Hinterachse (Long Range: zusätzlich vorne)', antriebText: 'Hinterrad- oder Allradantrieb',
    stil: { grill: 'keiner', schwarzeSaeulen: true },
    profil: { pts: [[0, .35], [.01, .46], [.05, .53], [.28, .63], [.44, .95], [.52, 1], [.66, .97], [.86, .73], [.97, .71], [1, .57], [1, .33]], cowl: .28, wsTop: .44, roofEnd: .66, rgEnd: .86, gurt: .66, vorne: .18, hinten: .21 }, verformung: { rundV: .26, endV: .8 },
  },
  {
    id: 'a4b8', marke: 'Audi', modell: 'A4 Avant (B8)', jahre: '2008–2015',
    form: 'kombi', l: 4.70, b: 1.83, h: 1.44, tueren: 4, sitze: 5,
    lage: 'vorne', quer: false, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'vorne',
    motorText: '1.8–2.0 TFSI / 2.0 TDI, 4 Zylinder (auch V6)', antriebText: 'Frontantrieb (quattro: Allrad)',
    stil: { grill: 'singleframe' },
    profil: { pts: [[0, .36], [.01, .49], [.05, .57], [.30, .66], [.44, .96], [.51, 1], [.72, .98], [.86, .95], [.94, .84], [.98, .68], [1, .52], [1, .34]], cowl: .30, wsTop: .44, roofEnd: .86, rgEnd: .96, gurt: .69, vorne: .19, hinten: .21 },
  },
  {
    id: 'tiguan1', marke: 'Volkswagen', modell: 'Tiguan I', jahre: '2007–2016',
    form: 'suv', l: 4.43, b: 1.81, h: 1.69, tueren: 4, sitze: 5,
    lage: 'vorne', quer: true, motor: { art: 'reihe', zyl: 4 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: '1.4 TSI bis 2.0 TDI, 4 Zylinder', antriebText: 'Front- oder Allradantrieb (4MOTION)',
    stil: { grill: 'quer' },
    profil: { pts: [[0, .41], [.01, .55], [.05, .63], [.26, .69], [.40, .96], [.47, 1], [.86, .98], [.94, .89], [.98, .70], [1, .54], [1, .39]], cowl: .26, wsTop: .40, roofEnd: .86, rgEnd: .95, gurt: .69, vorne: .20, hinten: .21 }, verformung: { rundV: .14, rundH: .10 },
  },
  {
    id: 'x5e70', marke: 'BMW', modell: 'X5 (E70)', jahre: '2006–2013',
    form: 'suv', l: 4.85, b: 1.93, h: 1.77, tueren: 4, sitze: 5,
    lage: 'vorne', quer: false, motor: { art: 'reihe', zyl: 6 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: 'z. B. xDrive30i: 3.0 l Reihensechszylinder (auch V8)', antriebText: 'Allradantrieb (xDrive)',
    stil: { grill: 'niere' },
    profil: { pts: [[0, .42], [.01, .56], [.05, .64], [.30, .70], [.43, .97], [.50, 1], [.88, .98], [.96, .87], [1, .68], [1, .41]], cowl: .30, wsTop: .43, roofEnd: .88, rgEnd: .96, gurt: .70, vorne: .175, hinten: .22, rad: .38 },
  },
  {
    id: '997', marke: 'Porsche', modell: '911 (997)', jahre: '2004–2012',
    form: 'coupe', l: 4.43, b: 1.81, h: 1.31, tueren: 2, sitze: 4,
    lage: 'hinten', quer: false, motor: { art: 'boxer', zyl: 6 }, energie: 'benzin', angetrieben: 'hinten',
    motorText: '3.6–3.8 l Sechszylinder-Boxer im Heck', antriebText: 'Hinterrad- oder Allradantrieb',
    stil: { grill: 'einlaesse', licht: 'rund', ruecklicht: 'schmal' },
    profil: { pts: [[0, .31], [.02, .43], [.08, .53], [.19, .60], [.30, .64], [.43, .94], [.51, 1], [.59, .99], [.72, .87], [.86, .72], [.95, .64], [1, .54], [1, .31]], cowl: .30, wsTop: .43, roofEnd: .59, rgEnd: .80, gurt: .66, vorne: .235, hinten: .235 }, verformung: { rundV: .30, endV: 1.0, rundH: .30, endH: 1.0, th: .26 },
  },
  {
    id: 'r8', marke: 'Audi', modell: 'R8 (Typ 42)', jahre: '2006–2015',
    form: 'super', l: 4.43, b: 1.90, h: 1.25, tueren: 2, sitze: 2,
    lage: 'mitte', quer: false, motor: { art: 'v', zyl: 10 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: '4.2 l V8 oder 5.2 l V10 als Mittelmotor', antriebText: 'Allradantrieb (quattro)',
    stil: { grill: 'singleframe', licht: 'schmal', ruecklicht: 'schmal', sideblade: true, motorGlas: true },
    profil: { pts: [[0, .26], [.015, .37], [.07, .48], [.19, .62], [.30, .63], [.44, .93], [.50, 1], [.57, .99], [.68, .86], [.86, .78], [.97, .76], [1, .62], [1, .30]], cowl: .30, wsTop: .44, roofEnd: .57, rgEnd: .86, gurt: .63, vorne: .225, hinten: .175 },
  },
  {
    id: 'veyron', marke: 'Bugatti', modell: 'Veyron 16.4', jahre: '2005–2015',
    form: 'super', l: 4.46, b: 2.00, h: 1.21, tueren: 2, sitze: 2,
    lage: 'mitte', quer: false, motor: { art: 'w', zyl: 16 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: '8.0 l W16 mit vier Turboladern, 1001 PS', antriebText: 'Allradantrieb',
    stil: { grill: 'hufeisen', licht: 'schmal', ruecklicht: 'schmal', lufthutzen: true },
    profil: { pts: [[0, .28], [.02, .40], [.08, .52], [.22, .62], [.33, .64], [.45, .93], [.53, 1], [.63, .97], [.78, .82], [.92, .72], [1, .62], [1, .28]], cowl: .33, wsTop: .45, roofEnd: .63, rgEnd: .78, gurt: .62, vorne: .21, hinten: .18 }, verformung: { rundV: .30, rundH: .24, endH: .9 },
  },
  {
    id: 'chiron', marke: 'Bugatti', modell: 'Chiron', jahre: '2016–2024',
    form: 'super', l: 4.54, b: 2.04, h: 1.21, tueren: 2, sitze: 2,
    lage: 'mitte', quer: false, motor: { art: 'w', zyl: 16 }, energie: 'benzin', angetrieben: 'allrad',
    motorText: '8.0 l W16 mit vier Turboladern, 1500 PS', antriebText: 'Allradantrieb',
    stil: { grill: 'hufeisen', licht: 'schmal', ruecklicht: 'leiste', lufthutzen: true, cLinie: true },
    profil: { pts: [[0, .30], [.02, .44], [.09, .55], [.24, .63], [.32, .62], [.44, .92], [.51, 1], [.60, .98], [.76, .80], [.90, .74], [1, .66], [1, .30]], cowl: .32, wsTop: .44, roofEnd: .60, rgEnd: .76, gurt: .62, vorne: .21, hinten: .19 },
  },
];
