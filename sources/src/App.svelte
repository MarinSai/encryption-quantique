<script>
  import { onMount } from 'svelte';
  import { T } from './textes.js';

  // Échelle logarithmique de 1 à 10^12 qubits ; une graduation tous les ×1 000.
  const MAX = 12;
  const pct = (log) => (log / MAX) * 100;
  const GRADUATIONS = [0, 3, 6, 9, 12];
  const DECADES = [1, 2, 4, 5, 7, 8, 10, 11];
  const PAS = [1.5, 4.5, 7.5, 10.5];

  // Hauteurs en log10 :
  //  actuels  : record annoncé 1 180 qubits physiques (Atom Computing, 2023), ordre de grandeur « milliers » (Cloudflare, 2026)
  //  RSA-2048 : moins d'un million de qubits physiques bruités (Gidney, 2025) → borne supérieure, 10^6
  //  ML-KEM   : au moins plusieurs milliards de qubits logiques (Cloudflare, 2026) → 2 milliards, borne basse prudente
  const COLONNES = [
    { log: Math.log10(1180), type: 'actuels' },
    { log: 6, type: 'rsa' },
    { log: Math.log10(2e9), type: 'mlkem' }
  ].map((c, i) => ({ ...c, ...T.colonnes[i] }));

  let visible = false;
  let bloc;

  onMount(() => {
    const reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fige = new URLSearchParams(location.search).has('t');
    if (reduit || fige || !('IntersectionObserver' in window)) { visible = true; return; }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { visible = true; io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(bloc);
    return () => io.disconnect();
  });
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

  <figure class="graphe" class:visible role="img" aria-label={T.aria}>
    <div class="axe" aria-hidden="true">
      {#each GRADUATIONS as g, i}
        <span style="bottom:{pct(g)}%">{T.axe[i]}</span>
      {/each}
      {#each PAS as m}
        <em style="bottom:{pct(m)}%">×{T.mille}</em>
      {/each}
    </div>
    <div class="trace" aria-hidden="true">
 {#each DECADES as d}
        <i class="grille fine" style="bottom:{pct(d)}%"></i>
      {/each}
      {#each GRADUATIONS as g}
        <i class="grille" class:base={g === 0} style="bottom:{pct(g)}%"></i>
      {/each}
      <div class="colonnes">
        {#each COLONNES as c, i}
          <div class="colonne">
            <div class="barre {c.type}" style="height:{pct(c.log)}%;transition-delay:{i * 0.35}s"></div>
            <div class="etiquette" style="bottom:calc({pct(c.log)}% + 8px);transition-delay:{0.5 + i * 0.35}s">
              <b>{c.valeur}</b>
              <span>{c.sous}</span>
            </div>
          </div>
        {/each}
      </div>
    </div>
    <div class="noms" aria-hidden="true">
      {#each COLONNES as c}
        <p>{c.nom}</p>
      {/each}
    </div>
  </figure>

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

  .graphe{--axe:96px;--haut:340px;display:grid;grid-template-columns:var(--axe) minmax(0,1fr);grid-template-rows:var(--haut) auto;column-gap:10px;margin-top:4px}
  .axe{position:relative;grid-column:1;grid-row:1}
  .axe span{position:absolute;right:0;transform:translateY(50%);font-size:12px;line-height:1.15;color:var(--gris);text-align:right;font-variant-numeric:tabular-nums}
  .trace{position:relative;grid-column:2;grid-row:1}
  .grille{position:absolute;left:0;right:0;height:1px;background:#ececec}
  .grille{background:#e2e2e2}
  .grille.fine{background:repeating-linear-gradient(90deg,#efefef 0 3px,transparent 3px 6px)}
  .grille.base{background:#9a9aa0}
  .axe em{position:absolute;right:0;transform:translateY(50%);font-style:normal;font-size:11px;line-height:1;color:var(--rouge);font-weight:600;white-space:nowrap}
  .axe em::before{content:'';position:absolute;right:calc(100% + 4px);top:50%;width:1px;height:28px;margin-top:-14px;background:linear-gradient(var(--rouge),var(--rouge)) center/1px 100% no-repeat;opacity:.35}
  .colonnes{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
  .colonne{position:relative}

  .barre{position:absolute;bottom:0;left:50%;width:min(62%,120px);transform:translateX(-50%) scaleY(0);transform-origin:bottom;
         transition:transform .9s cubic-bezier(.25,.8,.3,1);will-change:transform;box-sizing:border-box}
  .visible .barre{transform:translateX(-50%) scaleY(1)}
  .barre.actuels{background:#9a9aa0}
  .barre.rsa{background:var(--rouge)}
  .barre.mlkem{border:1.5px solid var(--rouge);border-bottom:0;
               background:repeating-linear-gradient(45deg,var(--rouge) 0 2px,#fff 2px 6px)}

  .etiquette{position:absolute;left:4px;right:4px;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;
             opacity:0;transform:translateY(6px);transition:opacity .5s ease,transform .5s ease}
  .visible .etiquette{opacity:1;transform:none}
  .etiquette b{font-family:var(--titre);word-spacing:.12em;font-weight:700;font-size:20px;line-height:1.1;color:var(--encre);text-wrap:balance}
  .etiquette span{font-size:12.5px;line-height:1.25;color:var(--gris);text-wrap:balance;max-width:22ch}

  .noms{grid-column:2;grid-row:2;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding-top:9px}
  .noms p{font-size:13px;font-weight:600;line-height:1.25;text-align:center;padding:0 4px;text-wrap:balance}

  .source{font-size:12px;line-height:1.45;color:var(--gris);border-top:1px solid var(--filet);padding-top:10px}

  @media (max-width:600px){
    .bloc{gap:12px}
    .chapo{font-size:14px}
    .cle{gap:5px 14px;font-size:12px}
    .graphe{--axe:62px;--haut:330px;column-gap:6px}
    .axe span{font-size:11px}
    .axe em{font-size:10.5px}
    .barre{width:min(58%,120px)}
    .etiquette b{font-size:16px}
    .etiquette span{font-size:11.5px}
    .noms p{font-size:12px}
  }
  @media (prefers-reduced-motion: reduce){
    .barre,.etiquette{transition:none}
  }
</style>
