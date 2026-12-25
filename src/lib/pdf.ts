// Tiny one-page PDF writer (Helvetica, WinAnsi) used for the downloadable "fiche PDF".
const WIN: Record<string, number> = { '’': 0x92, '‘': 0x91, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97, '…': 0x85, 'œ': 0x9c, 'Œ': 0x8c, '€': 0x80, '·': 0xb7 };

function octets(s: string): string {
  let out = '';
  for (const ch of s.replace(/ | /g, ' ')) {
    const code = WIN[ch] ?? ch.charCodeAt(0);
    const c = code > 255 ? 0x3f : code;
    if (c === 0x28 || c === 0x29 || c === 0x5c) out += '\\' + String.fromCharCode(c);
    else if (c < 32 || c > 126) out += '\\' + c.toString(8).padStart(3, '0');
    else out += String.fromCharCode(c);
  }
  return out;
}

function couper(texte: string, max: number): string[] {
  const lignes: string[] = [];
  let l = '';
  for (const mot of texte.split(' ')) {
    if ((l + ' ' + mot).trim().length > max) {
      lignes.push(l.trim());
      l = mot;
    } else l += ' ' + mot;
  }
  if (l.trim()) lignes.push(l.trim());
  return lignes;
}

/** Blocks: [size, bold, text]. */
export function pdf(blocs: [number, boolean, string][]): Blob {
  let y = 790;
  let flux = '';
  for (const [taille, gras, texte] of blocs) {
    if (!texte) { y -= taille; continue; }
    for (const l of couper(texte, Math.floor(1000 / taille))) {
      flux += `BT /${gras ? 'F2' : 'F1'} ${taille} Tf 56 ${y} Td (${octets(l)}) Tj ET\n`;
      y -= taille * 1.45;
    }
    y -= taille * 0.4;
  }
  const objets = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${flux.length} >>\nstream\n${flux}endstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  ];
  let doc = '%PDF-1.4\n';
  const positions: number[] = [];
  objets.forEach((o, i) => {
    positions.push(doc.length);
    doc += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = doc.length;
  doc += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n${positions.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}`;
  doc += `trailer\n<< /Size ${objets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const bytes = new Uint8Array(doc.length);
  for (let i = 0; i < doc.length; i++) bytes[i] = doc.charCodeAt(i) & 0xff;
  return new Blob([bytes], { type: 'application/pdf' });
}
