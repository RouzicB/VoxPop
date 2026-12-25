// Strips the Figma component-set background from an exported motif SVG and keeps
// only the variant group (with its clip path). Usage: node scripts/clean-motif.mjs <file.svg>...
import fs from 'node:fs';
for (const file of process.argv.slice(2)) {
  const s = fs.readFileSync(file, 'utf8');
  const head = s.match(/^<svg[^>]*>/)[0];
  const start = s.indexOf('<g id="Motif=');
  const defs = s.indexOf('<defs>');
  if (start < 0 || defs < 0) { console.log('skip', file); continue; }
  let body = s.slice(start, defs).trimEnd();
  // drop the closing tags of the two wrapper groups ("Motifs · identité visuelle" and "Motif")
  for (let i = 0; i < 2; i++) body = body.replace(/<\/g>\s*$/, '').trimEnd();
  const tail = s.slice(defs).replace(/<\/svg>\s*$/, '');
  const out = `${head}\n${body.replace(/ id="[^"]*"/g, '')}\n${tail}</svg>\n`;
  fs.writeFileSync(file, out);
  console.log('ok', file, out.length);
}
