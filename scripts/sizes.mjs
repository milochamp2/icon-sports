// Tidies the size names on club and school products. Used by the importer and by live stock, so both match.

const SIZE_PLACEHOLDER = /choose|select/i;

// "MENS M", "kids10" and "MESN 5XL" -> "Men’s M", "Kids 10" and "Men’s 5XL".
function sizeName(raw) {
  let size = raw.trim().toUpperCase().replace(/^KDIS/, 'KIDS').replace(/^SIZE\s+/, '').replace(/^XX S$/, 'XXS').replace(/^SENIOR (LG|MED|S|XL)$/, (_, s) => 'SENIOR ' + ({ LG: 'L', MED: 'M' }[s] ?? s)).replace(/^MESN/, 'MENS').replace(/^(KIDS|JUNIOR|MENS|LADIES)(\d)/, '$1 $2')
    .replace(/\bX[- ]?SMALL\b/, 'XS').replace(/\bSMALL\b/, 'S').replace(/\bMEDIUM\b/, 'M').replace(/(\d?)X[- ]?LARGE\b/, '$1XL').replace(/\bLARGE\b/, 'L').replace(/^XX S$/, 'XXS');
  // "L/ WOMEN'S 12" -> "L / Women’s 12"
  size = size.replace(/\s*\/\s*WOMEN'?S/, ' / Women’s');
  return size.replace(/^MEN'?S/, 'Men’s').replace(/^(WOMEN'?S|WOMANS)/, 'Women’s').replace(/^(GIRLS|KIDS|LADIES|JUNIOR|SENIOR|ADULT|YOUTH|BABY)/, word => word[0] + word.slice(1).toLowerCase());
}
const SIZE_GROUPS = ['Baby', 'Girls', 'Junior', 'Kids', 'Youth', 'Senior', 'Adult', 'Men’s', 'Women’s', 'Ladies'];
const LETTERS = ['2XS', 'XS', 'S', 'S/M', 'M', 'L', 'L/XL', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL', '7XL', '8XL'];
function sizeRank(size) {
  const group = SIZE_GROUPS.findIndex(name => size.startsWith(name));
  const rest = group < 0 ? size : size.slice(SIZE_GROUPS[group].length).trim();
  // "M 7-11" and "M / Women’s 10" sort as M.
  const letter = LETTERS.indexOf(LETTERS.includes(rest) ? rest : rest.split(' ')[0]);
  // Letter sizes without a group sit with the men’s sizes.
  return (group < 0 ? SIZE_GROUPS.indexOf('Men’s') : group) * 1000 + (letter < 0 ? 100 + (parseInt(rest, 10) || 0) : letter);
}
const isSize = value => /^(mens|mesn|men's|women|womans|kids|junior|ladies|baby|\d*x*-?(small|large)|medium)/i.test(value);
/** Club pages file some sizes under "Name", "Colour" or "Quantity"; put them back under Size. */
export function tidySizes(detail) {
  const misfiled = detail.options.filter(option => option.name !== 'Size' && option.values.every(isSize));
  const hasSize = detail.options.some(option => option.name === 'Size');
  const renamed = new Set(misfiled.map(option => option.name));
  // The bag sets the quantity, so a "Quantity" dropdown is dropped unless it really holds the sizes.
  const options = detail.options.filter(option => misfiled.includes(option) ? !hasSize : option.name !== 'Quantity').map(option => {
    if (option.name !== 'Size' && !misfiled.includes(option)) return option;
    const values = [...new Set(option.values.filter(value => !SIZE_PLACEHOLDER.test(value)).map(sizeName))].sort((a, b) => sizeRank(a) - sizeRank(b));
    return { name: 'Size', values };
  });
  // Prices and stock per size, named the same way as the options above.
  const variants = detail.variants.filter(variant => !Object.values(variant.options).some(value => SIZE_PLACEHOLDER.test(value))).map(({ options: chosen, ...rest }) => ({
    ...rest,
    options: Object.fromEntries(Object.entries(chosen).filter(([name]) => renamed.has(name) ? !hasSize : name !== 'Quantity')
      .map(([name, value]) => name === 'Size' || renamed.has(name) ? ['Size', sizeName(value)] : [name, value])),
  }));
  return { options, variants };
}
