<script>
  import { onMount, onDestroy } from 'svelte';
  import { T } from './textes.js';

  // Données (qubits) :
  //  0 · ordinateurs actuels : record annoncé de 1 180 qubits physiques (Atom Computing, 2023) ;
  //      « de l'ordre de milliers de qubits » (Cloudflare, 2026)
  //  1 · casser RSA-2048 : moins d'un million de qubits physiques (Gidney, 2025) → borne haute 10^6
  //  2 · nouvelle attaque contre ML-KEM : au moins plusieurs milliards de qubits logiques (Cloudflare, 2026)
  //      → 2 milliards, lecture basse de « plusieurs milliards »
  // La surface de chaque carré est proportionnelle au nombre de qubits : côté = racine carrée.
  const VALEURS = [1180, 1e6, 2e9];
  const COTES = VALEURS.map(Math.sqrt);
  const REMPLI = [0.62, 0.9, 0.9];                            // part de la scène occupée par le carré à chaque étape
  const LOGW = COTES.map((c, i) => Math.log(c / REMPLI[i]));  // largeur visible du monde, en log

  // Chronologie (secondes) : apparition, pause, zoom, pause, zoom.
  const PLAN = [
    { de: 0, a: 0.9, u0: -1, u1: 0 },
    { de: 0.9, a: 2.3, u0: 0, u1: 0 },
    { de: 2.3, a: 4.9, u0: 0, u1: 1 },
    { de: 4.9, a: 6.3, u0: 1, u1: 1 },
    { de: 6.3, a: 9.1, u0: 1, u1: 2 }
  ];
  const DUREE = 9.1;
  const doux = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  function uAuTemps(t) {
    for (const p of PLAN) if (t <= p.a) return p.u0 + (p.u1 - p.u0) * doux(Math.max(0, (t - p.de) / (p.a - p.de)));
    return 2;
  }

  const STATIQUE = import.meta.env.VITE_STATIQUE === '1';
  let u = STATIQUE ? 2 : -1;            // position continue : -1 = vide, 0, 1, 2 = étapes
  let t0 = null, temps = 0, enLecture = false, fini = false, raf = 0;
  let largeur = 0;
  let bloc;

  $: etroit = largeur > 0 && largeur < 600;
  $: hauteur = Math.round(etroit ? largeur * 1.02 : Math.min(largeur * 0.56, 560));
  $: marge = etroit ? 10 : 14;
  $: S = Math.max(10, hauteur - 2 * marge);
  $: x0 = marge;
  $: y0 = hauteur - marge;   // coin bas gauche, origine commune des carrés

  function logWde(v) {
    if (v <= 0) return LOGW[0];
    const i = Math.min(1, Math.floor(v));
    const f = Math.min(1, v - i);
    return LOGW[i] + (LOGW[i + 1] - LOGW[i]) * f;
  }
  $: W = Math.exp(logWde(u));
  $: cotes = COTES.map((c) => (c / W) * S);
  $: opac = [Math.max(0, Math.min(1, u + 1)), Math.max(0, Math.min(1, u)), Math.max(0, Math.min(1, u - 1))];
  $: proche = Math.round(Math.max(0, u));
  $: voirEtiquettes = Math.max(0, 1 - Math.abs(u - proche) * 7);
  $: etape = Math.max(0, Math.min(2, Math.floor(u + 0.03)));

  // Pas de valeurs intermédiaires : le compteur garde le chiffre sourcé de l'étape atteinte.
  $: compteur = T.colonnes[etape].valeur;

  const LIGNE = 16;
  const LARG = [8.3, 7.2, 6.3];   // largeur moyenne d'un caractère par ligne (nom, valeur, précision)
  function boite(lignes) {
    return { l: Math.max(...lignes.map((t, k) => t.length * LARG[k])) + 10, h: lignes.length * LIGNE + 6 };
  }
  $: etiquettes = cotes.map((s, i) => {
    if (opac[i] < 0.99 || i > proche) return null;
    const lignes = [T.colonnes[i].nom, T.colonnes[i].valeur].concat(etroit ? [] : [T.colonnes[i].sous]);
    const b = boite(lignes);
    if (i === proche) {
      // sur téléphone, le repère au-dessus de la scène suffit ; en version statique, étiquette dans le carré
      if (etroit) return STATIQUE ? { i, lignes, b, x: x0 + 14, y: y0 - s + 26, mode: 'boite' } : null;
      return { i, lignes, b, x: x0 + s + 18, y: y0 - s + 14, mode: 'grand' };
    }
    // plus le carré est grand, plus son étiquette est haute : ordre de grandeur respecté
    const r = i;
    const x = etroit ? x0 + 24 : x0 + cotes[proche] + 18;
    const bas = y0 - 8 - r * (b.h + 22);
    const y = bas - b.h + 16;
    // carré encore visible : le filet part de son coin supérieur droit pour ne pas le masquer ; sinon, d'un point au coin
    const visible = s >= 4;
    const fx = visible ? x0 + s : x0 + 1.5, fy = visible ? y0 - s : y0 - 1.5;
    const my = y - 5 + ((lignes.length - 1) * LIGNE) / 2;
    // le filet le plus bas longe d'abord le bas de la scène, l'autre monte d'abord : pas de croisement
    const pts = r === 0
      ? `${fx},${fy} ${x - 14},${fy} ${x - 14},${my} ${x - 6},${my}`
      : `${fx},${fy} ${fx},${my} ${x - 6},${my}`;
    return { i, lignes, b, x, y, mode: 'point', fx, fy, my, pts, r: visible ? 1.6 : 2.2 };
  }).filter(Boolean);

  function boucle(ts) {
    if (t0 === null) t0 = ts - temps * 1000;
    temps = (ts - t0) / 1000;
    if (temps >= DUREE) { temps = DUREE; u = 2; enLecture = false; fini = true; return; }
    u = uAuTemps(temps);
    raf = requestAnimationFrame(boucle);
  }
  function lire() { if (fini) { temps = 0; fini = false; } enLecture = true; t0 = null; cancelAnimationFrame(raf); raf = requestAnimationFrame(boucle); }
  function pause() { enLecture = false; cancelAnimationFrame(raf); }
  function bouton() { enLecture ? pause() : lire(); }

  function aller(i) {
    pause();
    const depart = u, debut = performance.now(), d = 900;
    const pas = (ts) => {
      const f = Math.min(1, (ts - debut) / d);
      u = depart + (i - depart) * doux(f);
      if (f < 1) raf = requestAnimationFrame(pas);
      else { temps = i === 2 ? DUREE : PLAN[i * 2 + 1].a; fini = i === 2; }
    };
    raf = requestAnimationFrame(pas);
  }

  onMount(() => {
    if (STATIQUE) return;
    const q = new URLSearchParams(location.search);
    if (q.has('t')) { temps = Math.min(DUREE, parseFloat(q.get('t')) || 0); u = uAuTemps(temps); fini = temps >= DUREE; return; }
    const reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduit || !('IntersectionObserver' in window)) { u = 2; temps = DUREE; fini = true; return; }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); lire(); }
    }, { threshold: 0.35 });
    io.observe(bloc);
    return () => io.disconnect();
  });
  onDestroy(() => cancelAnimationFrame(raf));

  const COULEURS = ['#9a9aa0', '#dd203c', 'url(#hachures)'];
</script>

<div class="bloc" bind:this={bloc}>
  <div class="tete">
    <h1>{T.titre}</h1>
    <p class="chapo">{T.chapo}</p>
  </div>

  <ul class="cle" aria-label="Clé de lecture">
    <li><svg width="18" height="14" aria-hidden="true"><rect x="0.5" y="0.5" width="17" height="13" fill="#6e6e73" stroke="#6e6e73"/></svg>{T.cle[0]}</li>
    <li><svg width="18" height="14" aria-hidden="true"><defs><pattern id="h-cle" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><line x1="0" y1="0" x2="0" y2="5" stroke="#6e6e73" stroke-width="2.2"/></pattern></defs><rect x="0.5" y="0.5" width="17" height="13" fill="url(#h-cle)" stroke="#6e6e73"/></svg>{T.cle[1]}</li>
  </ul>

  {#if !STATIQUE}
  <div class="repere">
    <div class="quand">
      <span class="jour">{T.colonnes[etape].nom}</span>
      <span class="net" class:gris={etape === 0}>{compteur}</span>
    </div>
    <button class="rejouer" on:click={bouton}>
      {#if enLecture}
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="2" width="3" height="10" fill="currentColor"/><rect x="8" y="2" width="3" height="10" fill="currentColor"/></svg>{T.pause}
      {:else if fini}
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M11.5 7a4.5 4.5 0 1 1-1.3-3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.6 1.4v3h-3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>{T.rejouer}
      {:else}
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M4 2.5l7 4.5-7 4.5z" fill="currentColor"/></svg>{T.lire}
      {/if}
    </button>
  </div>

  {/if}

  <div class="scene" bind:clientWidth={largeur} style="height:{hauteur || 300}px" role="img" aria-label={T.aria}>
    {#if largeur}
    <svg width={largeur} height={hauteur} viewBox="0 0 {largeur} {hauteur}" aria-hidden="true">
      <defs>
        <pattern id="hachures" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill="#fff"/><line x1="0" y1="0" x2="0" y2="7" stroke="#dd203c" stroke-width="2.2"/>
        </pattern>
      </defs>
      {#each [2, 1, 0] as i}
        {#if opac[i] > 0}
          <rect class="carre c{i}" x={x0} y={y0 - cotes[i]} width={cotes[i]} height={cotes[i]} fill={COULEURS[i]} opacity={opac[i]}/>
        {/if}
      {/each}

      <g class="textes" opacity={voirEtiquettes}>
        {#each etiquettes as e (e.i)}
          {#if e.mode === 'point'}
            <polyline class="filet fond" points={e.pts}/>
            <polyline class="filet" points={e.pts}/>
            <circle class="bout" cx={e.fx} cy={e.fy} r={e.r}/>
          {/if}
          {#if e.mode === 'point' || e.mode === 'boite'}
            <rect class="fond-etiquette" x={e.x - 5} y={e.y - 14} width={e.b.l} height={e.b.h} rx="2"/>
          {/if}
          {#each e.lignes as l, k}
            <text x={e.x} y={e.y + k * LIGNE + (k > 0 ? 3 : 0)}
                  class:nom={k === 0} class:valeur={k === 1} class:sous={k === 2}
                  class:rouge={k === 1 && e.i > 0}>{l}</text>
          {/each}
        {/each}
      </g>
    </svg>
    {/if}
  </div>

  {#if !STATIQUE}
  <div class="frise">
    <div class="fil"><i style="width:{Math.max(0, Math.min(2, u)) * 50}%"></i><b style="left:{Math.max(0, Math.min(2, u)) * 50}%"></b></div>
    <ol>
      {#each T.colonnes as c, i}
        <li style="left:{i * 50}%" class:premier={i === 0} class:dernier={i === 2}>
          <button class:passe={u >= i - 0.01} class:actif={etape === i} on:click={() => aller(i)} aria-label={T.aller(c.nom)}>
            <span class="grain"></span><span class="nom">{c.nom}</span>
          </button>
        </li>
      {/each}
    </ol>
  </div>

  {/if}

  <p class="source">{T.source}</p>
</div>

<style>
  .bloc{max-width:1040px;margin:0 auto;padding:6px var(--marge) 10px;display:flex;flex-direction:column;gap:14px}
  .tete{display:flex;flex-direction:column;gap:6px}
  h1{font-family:var(--titre);font-weight:700;font-size:clamp(21px,3.3vw,28px);line-height:1.16;text-wrap:balance}
  .chapo{font-size:15px;line-height:1.4;color:var(--gris);max-width:70ch}

  .cle{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;line-height:1.3;color:#3b3b40}
  .cle li{display:flex;align-items:center;gap:6px}
  .cle svg{flex:none;display:block}

  .repere{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:-4px;min-height:28px}
  .quand{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 14px}
  .jour{font-family:var(--titre);font-weight:700;font-size:22px;line-height:1.2}
  .net{font-size:14.5px;font-weight:600;color:var(--rouge);font-variant-numeric:tabular-nums}
  .net.gris{color:#4a4a4f}
  .rejouer{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:0 2px;border:0;background:none;font:inherit;font-size:13px;
           color:var(--gris);cursor:pointer;-webkit-tap-highlight-color:transparent}
  .rejouer:hover{color:var(--encre)}
  .rejouer svg{display:block}

  .scene{position:relative;line-height:0;overflow:hidden;background:#fff}
  .scene svg{display:block}
  .carre.c0,.carre.c1{stroke:#fff;stroke-width:1}
  .carre.c2{stroke:#dd203c;stroke-width:1.5}

  .textes text{font-family:var(--texte);fill:var(--encre);font-size:13px;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-opacity:.92;stroke-linejoin:round}
  .textes text.nom{font-family:var(--titre);font-weight:700;font-size:15px}
  .textes text.valeur{font-weight:600;fill:#4a4a4f}
  .textes text.valeur.rouge{fill:var(--rouge)}
  .textes text.sous{font-size:12px;fill:var(--gris)}
  .fond-etiquette{fill:#fff;fill-opacity:.94}
  .filet{fill:none;stroke:#141414;stroke-width:.8;stroke-linejoin:round}
  .filet.fond{stroke:#fff;stroke-opacity:.85;stroke-width:3}
  .bout{fill:#141414;stroke:#fff;stroke-width:1.2}

  .frise{position:relative;height:50px;margin:2px 13px 0}
  .fil{position:absolute;left:0;right:0;top:10px;height:1px;background:#cfcfcf}
  .fil i{position:absolute;left:0;top:-.5px;height:2px;background:var(--rouge);border-radius:1px}
  .fil b{position:absolute;top:.5px;width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;background:var(--rouge);box-shadow:0 0 0 5px rgba(221,32,60,.16)}
  .frise ol{list-style:none;position:absolute;left:0;right:0;top:0;height:100%}
  .frise li{position:absolute;top:0;transform:translateX(-50%)}
  .frise button{display:flex;flex-direction:column;align-items:center;gap:9px;padding:7px 6px 4px;min-height:46px;border:0;background:none;font:inherit;
                color:var(--gris);cursor:pointer;-webkit-tap-highlight-color:transparent}
  .grain{display:block;width:7px;height:7px;border-radius:50%;background:#fff;border:1.5px solid #b5b5b5}
  .frise button.passe .grain{background:var(--rouge);border-color:var(--rouge)}
  .nom{font-size:12.5px;line-height:1.2;white-space:nowrap}
  .frise button:hover .nom{color:var(--encre)}
  .frise button.actif .nom{color:var(--encre);font-weight:600}
  .frise li.premier{transform:translateX(-10px)}
  .frise li.premier button{align-items:flex-start}
  .frise li.dernier{transform:translateX(calc(-100% + 10px))}
  .frise li.dernier button{align-items:flex-end}

  button:focus-visible{outline:2px solid #1f4aa8;outline-offset:3px}
  .source{font-size:12px;line-height:1.45;color:var(--gris);border-top:1px solid var(--filet);padding-top:10px}

  @media (max-width:600px){
    .bloc{gap:12px}
    .chapo{font-size:14px}
    .cle{gap:5px 14px;font-size:12px}
    .quand{flex-direction:column;gap:1px;min-height:45px}
    .jour{font-size:19px}
    .net{font-size:13.5px}
    .frise .nom{font-size:11.5px;white-space:normal;text-align:center;max-width:9em}
    .frise li.premier .nom{text-align:left}
    .frise li.dernier .nom{text-align:right}
    .frise{height:58px}
  }
</style>
