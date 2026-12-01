import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { viteSingleFile } from 'vite-plugin-singlefile';
const LANGUE = process.env.VITE_LANGUE || 'fr';
const STATIQUE = process.env.VITE_STATIQUE === '1';
const TITRES = {
  fr: 'Casser le nouveau standard de chiffrement demanderait au moins mille fois plus de qubits que casser RSA',
  es: 'Romper el nuevo estándar de cifrado exigiría al menos mil veces más cúbits que romper RSA',
  it: 'Violare il nuovo standard di crittografia richiederebbe almeno mille volte più qubit che violare RSA'
};
const langue = () => ({
  name: 'langue',
  transformIndexHtml: (html) => html.replace('<html lang="fr">', `<html lang="${LANGUE}">`).replace(/<title>.*<\/title>/, `<title>${TITRES[LANGUE]}</title>`)
});
export default defineConfig({
  plugins: [svelte(), viteSingleFile(), langue()],
  build: { outDir: 'dist-' + LANGUE + (STATIQUE ? '-statique' : ''), target: 'es2019', cssCodeSplit: false, assetsInlineLimit: 100000000 }
});
