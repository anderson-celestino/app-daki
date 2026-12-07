export const categories = ['Móveis', 'Eletrodomésticos', 'Eletrônicos', 'Utensílios', 'Outros'];
export const conditions = ['Novo', 'Seminovo', 'Usado'];

const products = [
  ['sofa', 'Sofá 2 lugares retrátil', 650, 'Seminovo', 0, 'sofa', 'Centro', 'Mariana Ferreira',
    'Sofá retrátil e reclinável de 2 lugares, tecido suede cinza, em ótimo estado. Usado por 1 ano em apartamento. Retirada no Centro.'],
  ['consul', 'Geladeira Consul 340 L', 1350, 'Usado', 1, 'fridge', 'Centro', 'José Silva'],
  ['bike', 'Bicicleta aro 26', 380, 'Usado', 4, 'bike', 'Campus', 'José Silva'],
  ['notebook', 'Notebook 14 polegadas', 1100, 'Seminovo', 2, 'laptop', 'Centro', 'Ana Lima'],
  ['cama', 'Cama box solteiro', 420, 'Seminovo', 0, 'bed', 'Centro', 'Ana Lima'],
  ['frigobar', 'Frigobar 80 L', 520, 'Usado', 1, 'fridge', 'Centro', 'Mariana Ferreira'],
  ['brastemp', 'Geladeira Brastemp Frost Free', 2100, 'Seminovo', 1, 'fridge', 'Campus', 'Ana Lima'],
  ['electrolux', 'Geladeira Electrolux 430 L', 3299, 'Novo', 1, 'fridge', 'Centro', 'José Silva'],
  ['esmaltec', 'Geladeira Esmaltec 280 L', 980, 'Usado', 1, 'fridge', 'Centro', 'Mariana Ferreira'],
  ['mesa', 'Mesa de estudo', 180, 'Usado', 0, 'sofa', 'Centro', 'Lívia Ferreira'],
  ['ventilador', 'Ventilador de mesa', 90, 'Usado', 1, 'box', 'Campus', 'Lívia Ferreira'],
];

const pexels = ['Licença Pexels', 'https://www.pexels.com/license/'];
const shareAlike = (version) => [`CC BY-SA ${version}`, `https://creativecommons.org/licenses/by-sa/${version}/`];
const photoCredits = {
  sofa: ['Max Vakhtbovych', 'https://www.pexels.com/photo/comfortable-couch-in-light-room-6958125/', ...pexels],
  consul: ['Matti Blume', 'https://commons.wikimedia.org/wiki/File:Fridge_(2015-11-2720-18-380038~2).jpg', ...shareAlike('4.0')],
  bike: ['Allan Carvalho', 'https://www.pexels.com/photo/a-mountain-bike-parked-near-bushes-14471404/', ...pexels],
  notebook: ['Elizabeth K. Joseph', 'https://commons.wikimedia.org/wiki/File:ThinkPad_T480.jpg', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'],
  cama: ['Lisa Anna', 'https://www.pexels.com/photo/bedroom-with-a-single-bed-and-wooden-shelves-19878534/', ...pexels],
  frigobar: ['Kooltech', 'https://commons.wikimedia.org/wiki/File:Kooltech_Automatic_Minibar_40liter.jpg', 'Domínio público'],
  brastemp: ['Kskhh', 'https://commons.wikimedia.org/wiki/File:A_Samsung_Refrigerator.jpg', ...shareAlike('4.0')],
  electrolux: ['Pavel Ševela', 'https://commons.wikimedia.org/wiki/File:Refrigerator_Liebherr_Comfort.jpg', ...shareAlike('3.0')],
  esmaltec: ['Almanaque Lusofonista', 'https://commons.wikimedia.org/wiki/File:Geladeira_da_ESMALTEC_do_Cear%C3%A1.JPG', 'CC BY 3.0 BR', 'https://creativecommons.org/licenses/by/3.0/br/'],
  mesa: ['Leticia Curvelo', 'https://www.pexels.com/photo/cozy-minimalist-home-office-with-wooden-desk-28668434/', ...pexels],
  ventilador: ['Couch-scratching-cats', 'https://commons.wikimedia.org/wiki/File:Small_Desk_Fan_1.jpg', 'Domínio público'],
};

export const catalog = products.map(([id, title, price, condition, category, art, place, seller, description]) => {
  const [author, source, license, licenseUrl] = photoCredits[id];
  return {
    id, title, price, condition, category: categories[category], art, place, seller,
    description: description || 'Produto disponível em Itapajé. Combine a retirada com o vendedor.',
    images: [`./images/${id}.webp`],
    photoCredit: { author, source, license, licenseUrl },
  };
});

const paths = {
  home: '<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cart: '<path d="M2 3h3l3 13h11l3-10H6"/><circle cx="9" cy="21" r="1"/><circle cx="18" cy="21" r="1"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  heart: '<path d="M12 20S3 14 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1C21 14 12 20 12 20z"/>',
  bell: '<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 21h4"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
  filter: '<path d="M3 6h7m4 0h7M3 12h12m4 0h2M3 18h3m4 0h11M10 4v4m5 2v4M6 16v4"/>',
  back: '<path d="m14 5-7 7 7 7M7 12h13"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  camera: '<path d="M3 7h5l2-3h4l2 3h5v13H3z"/><circle cx="12" cy="13" r="3"/>',
  chat: '<path d="M21 11a9 9 0 0 1-9 9 9 9 0 0 1-4-.9L3 21l1.6-5A9 9 0 1 1 21 11z"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  phone: '<path d="m5 3 4 4-2 3a14 14 0 0 0 7 7l3-2 4 4-2 2C10 22 2 14 3 5z"/>',
  tag: '<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1"/>',
  edit: '<path d="m4 16 12-12 4 4L8 20H4zM14 6l4 4"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  exit: '<path d="M10 4H4v16h6m-1-8h12m-4-4 4 4-4 4"/>',
  sofa: '<path d="M5 11V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M5 19v2m14-2v2M5 19a3 3 0 0 1-3-3v-3a2 2 0 1 1 4 0v2h12v-2a2 2 0 1 1 4 0v3a3 3 0 0 1-3 3z"/>',
  fridge: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M6 9h12m-9-4v2m0 5v3"/>',
  bike: '<circle cx="5" cy="17" r="4"/><circle cx="19" cy="17" r="4"/><path d="m5 17 5-8 4 8H5m9 0 3-9h-2m-7 1h4"/><circle cx="14" cy="4" r="1"/>',
  laptop: '<path d="M5 5h14v11H5zM5 16l-3 3v1h20v-1l-3-3"/>',
  bed: '<path d="M3 4v16m18-9v9M3 17h18M3 13h18M6 8h5v5H6z"/>',
  box: '<path d="m3 7 9-5 9 5v10l-9 5-9-5zm0 0 9 5 9-5m-9 5v10M7 5l10 5"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.box}</svg>`;
}
