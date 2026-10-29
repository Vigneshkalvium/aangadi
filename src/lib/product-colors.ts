export const productColors: Record<string, string> = {
  Red: '#ff0000', Blue: '#0000ff', Green: '#008000', Black: '#25242b', White: '#ffffff',
  Yellow: '#ffff00', Orange: '#ffa500', Pink: '#ffc0cb', Purple: '#800080', Brown: '#a52a2a',
  Grey: '#808080', Gray: '#808080', Beige: '#f5f5dc', Sandal: '#d2b48c', Sand: '#d2bda0',
  Maroon: '#800000', Navy: '#000080', 'Navy Blue': '#000080', Teal: '#008080',
  Indigo: '#4b0082', Lavender: '#e6e6fa', Peach: '#ffdab9', Mint: '#98ff98', Sage: '#9caf88',
  Olive: '#808000', Cream: '#fffdd0', Gold: '#ffd700', Silver: '#c0c0c0', Coral: '#ff7f50',
  Magenta: '#ff00ff', Turquoise: '#40e0d0', 'Light Blue': '#add8e6', 'Dark Blue': '#00008b',
  'Light Green': '#90ee90', 'Dark Green': '#006400', 'Light Pink': '#ffb6c1',
  'Nude Blush': '#eac5b3', Ivory: '#f4f1e9', Mocha: '#9b6e5d', 'Blush Pink': '#ddb5b1',
  Nude: '#d6bda3', 'Sky Blue': '#cce2eb', 'Dusty Rose': '#c89898', 'Pastel Blue': '#aec6cf',
};
const normalize = (name: string) => name.trim().toLowerCase().replace(/[\s_-]+/g, ' ');
const colors = new Map(Object.entries(productColors).map(([name,hex]) => [normalize(name),hex]));
export function productColorHex(name: string, custom?: string): string | undefined {
  if (custom && /^#[a-f0-9]{6}$/i.test(custom)) return custom;
  if (/^#[a-f0-9]{6}$/i.test(name.trim())) return name.trim();
  return colors.get(normalize(name));
}
export function productColorBackground(name: string, custom?: string) {
  const hex=productColorHex(name,custom);
  if(hex)return hex;
  if (/assorted|multi|&|\//i.test(name)) return 'linear-gradient(135deg,#ec8d98 0% 33%,#8bbac5 33% 66%,#e8ca86 66%)';
  return 'repeating-linear-gradient(135deg,#eef0f0 0 5px,#c9cece 5px 10px)';
}
