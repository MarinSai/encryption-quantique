import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { viteSingleFile } from 'vite-plugin-singlefile';
const LANGUE = process.env.VITE_LANGUE || 'fr';
const STATIQUE = process.env.VITE_STATIQUE === '1';
const TITRES = {
  fr: 'Qubits nécessaires pour casser RSA-2048 et pour la nouvelle attaque contre ML-KEM',
  es: 'Cúbits necesarios para romper RSA-2048 y para el nuevo ataque contra ML-KEM',
  it: 'Qubit necessari per violare RSA-2048 e per il nuovo attacco contro ML-KEM'
};
const langue = () => ({
  name: 'langue',
  transformIndexHtml: (html) => html.replace('<html lang="fr">', `<html lang="${LANGUE}">`).replace(/<title>.*<\/title>/, `<title>${TITRES[LANGUE]}</title>`)
});
export default defineConfig({
  plugins: [svelte(), viteSingleFile(), langue()],
  build: { outDir: 'dist-' + LANGUE + (STATIQUE ? '-statique' : ''), target: 'es2019', cssCodeSplit: false, assetsInlineLimit: 100000000 }
});
