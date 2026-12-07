// =====================================================================
//  Micks AutoMix – Oberflächen-Muster (Leder, Stoff, Carbon, Holz …)
// ---------------------------------------------------------------------
//  Statt Bilddateien zu laden, "malen" wir die Muster selbst auf ein
//  unsichtbares <canvas>. Das spart Downloads und funktioniert offline.
// =====================================================================
import * as THREE from 'three';

function male(groesse, malFunktion, wiederholung = 3) {
  const c = document.createElement('canvas');
  c.width = c.height = groesse;
  malFunktion(c.getContext('2d'), groesse);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(wiederholung, wiederholung);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Leder: helle Fläche mit vielen kleinen dunklen "Poren"
export function leder() {
  return male(256, (g, s) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 3000; i++) {
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.13})`;
      g.beginPath(); g.arc(Math.random() * s, Math.random() * s, Math.random() * 2.4 + 0.4, 0, Math.PI * 2); g.fill();
    }
  });
}

// Stoff: gewebtes Karo-Muster aus feinen Fäden
export function stoff() {
  return male(128, (g, s) => {
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
      for (let x = 0; x < s; x += 4) {
        const hell = ((x + y) / 4) % 2 === 0;
        g.fillStyle = hell ? '#ffffff' : '#b9b9b9';
        g.fillRect(x, y, 4, 2);
        g.fillStyle = hell ? '#c4c4c4' : '#f2f2f2';
        g.fillRect(x, y + 2, 4, 2);
      }
    }
  }, 6);
}

// Alcantara: ganz feines, samtiges Rauschen
export function alcantara() {
  return male(256, (g, s) => {
    const bild = g.createImageData(s, s);
    for (let i = 0; i < bild.data.length; i += 4) {
      const v = 215 + Math.random() * 40;
      bild.data[i] = bild.data[i + 1] = bild.data[i + 2] = v; bild.data[i + 3] = 255;
    }
    g.putImageData(bild, 0, 0);
  });
}

// Carbon: das typische Köper-Geflecht (2x2)
export function carbon() {
  return male(128, (g, s) => {
    const z = 16;
    for (let y = 0; y < s; y += z) {
      for (let x = 0; x < s; x += z) {
        const quer = ((x / z + y / z) % 2) === 0;
        const grad = quer ? g.createLinearGradient(x, y, x + z, y) : g.createLinearGradient(x, y, x, y + z);
        grad.addColorStop(0, '#1a1a1a'); grad.addColorStop(0.5, '#4a4a4a'); grad.addColorStop(1, '#151515');
        g.fillStyle = grad; g.fillRect(x, y, z, z);
      }
    }
  }, 4);
}

// Holz: geschwungene Maserung
export function holz() {
  return male(256, (g, s) => {
    g.fillStyle = '#6b3d1f'; g.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      const welle = Math.sin(y * 0.05) * 8 + Math.sin(y * 0.013) * 20;
      g.strokeStyle = `rgba(${40 + Math.random() * 40},${20 + Math.random() * 15},5,${0.25 + Math.random() * 0.3})`;
      g.beginPath(); g.moveTo(0, y + welle * 0.1);
      for (let x = 0; x <= s; x += 16) g.lineTo(x, y + Math.sin((x + welle) * 0.03) * 3);
      g.stroke();
    }
  }, 2);
}

// Gebürstetes Aluminium: feine waagrechte Striche
export function alu() {
  return male(256, (g, s) => {
    g.fillStyle = '#bfc3c8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      g.strokeStyle = `rgba(${Math.random() < 0.5 ? 255 : 60},${Math.random() < 0.5 ? 255 : 60},${Math.random() < 0.5 ? 255 : 60},0.08)`;
      const y = Math.random() * s;
      g.beginPath(); g.moveTo(0, y); g.lineTo(s, y + Math.random() * 2); g.stroke();
    }
  }, 2);
}
