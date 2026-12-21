// Salsas are painted in their own colours, in the item sheet and the salsa bar.
/** The bowl colour for a salsa, by its name; anything unknown gets the house cobalt. */
export function salsaTone(name: string) {
  const n = name.toLowerCase();
  if (/verde|green|tomatillo/.test(n)) return 'tone-verde';
  if (/habanero|naranja|orange/.test(n)) return 'tone-habanero';
  if (/morita|chipotle|negra|macha/.test(n)) return 'tone-morita';
  if (/pico|cruda|mexicana/.test(n)) return 'tone-pico';
  if (/roja|red|arbol|árbol/.test(n)) return 'tone-roja';
  return 'tone-house';
}
