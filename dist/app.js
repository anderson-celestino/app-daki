import { catalog, categories, conditions, icon } from './catalog.js';

const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const status = document.querySelector('#status');
const storageKey = 'daki-mvp-v1';
const sessionKey = 'daki-session';
const guestName = 'Visitante';
const initial = { products: [], favorites: [], cart: [], profile: null, orders: [] };
let data = initial;
let session = '';
try {
  data = { ...initial, ...JSON.parse(localStorage.getItem(storageKey)) };
  // Anúncios criados pelo modo visitante antigo usavam o nome do protótipo.
  data.products = data.products.map(item => item.owner === 'guest' && item.seller === 'Lívia Ferreira'
    ? { ...item, seller: guestName } : item);
  session = sessionStorage.getItem(sessionKey) || localStorage.getItem(sessionKey) || '';
} catch {
  // The catalog is still available when browser storage is disabled.
}

let query = '';
let category = '';
let condition = '';
let sort = false;
let profileTab = 'mine';
let photo = 0;
let statusTimer;
let route = '';
let activeId = '';
const escape = value => String(value ?? '').replace(/[&<>"']/g,
  char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const currency = (value, cents = false) => new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL', minimumFractionDigits: cents || value % 1 ? 2 : 0,
}).format(value);
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const products = () => [...data.products, ...catalog];
const product = id => products().find(item => item.id === id);
const activeProfile = () => session === 'profile' ? data.profile : null;
const initials = name => name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();

function save(next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
    data = next;
    return true;
  } catch {
    notify('Não foi possível salvar. Verifique o espaço disponível neste navegador.');
    return false;
  }
}

function setSession(value, remember = false) {
  session = value;
  profileTab = 'mine';
  try {
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
    if (value) (remember ? localStorage : sessionStorage).setItem(sessionKey, value);
  } catch {
    notify('Esta sessão será mantida apenas enquanto a página estiver aberta.');
  }
}

function notify(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  status.classList.add('visible');
  statusTimer = setTimeout(() => status.classList.remove('visible'), 3200);
}

function go(target, replace = false) {
  if (dialog.open) dialog.close();
  const hash = '#' + target;
  if (location.hash !== hash) history[replace ? 'replaceState' : 'pushState']({
    previous: location.hash.slice(1) || route,
  }, '', hash);
  photo = 0;
  render(true);
}

const navigation = [
  ['inicio', 'home', 'Início'], ['busca', 'search', 'Buscar'],
  ['anunciar', 'plus', 'Anunciar'], ['carrinho', 'cart', 'Carrinho'], ['perfil', 'user', 'Perfil'],
];
const button = (label, target, variant = 'primary') =>
  `<button type="button" class="button ${variant}" data-go="${escape(target)}">${label}</button>`;
const iconButton = (label, name, action, extra = '') =>
  `<button type="button" class="icon-button ${extra}" data-action="${action}" aria-label="${label}">${icon(name)}</button>`;
const toolbar = (title = '', fallback = 'inicio') =>
  `<header class="toolbar">${iconButton('Voltar', 'back', 'back:' + fallback)}${title ? `<h1>${title}</h1>` : ''}</header>`;
const emptyState = (message, symbol, action = '') =>
  `<div class="empty"><span>${icon(symbol)}</span><p>${message}</p>${action}</div>`;
const nav = (desktopOnly = false) => `<nav class="site-nav${desktopOnly ? ' desktop-only' : ''}" aria-label="Menu principal">
  <div class="nav-inner"><button class="nav-brand" data-go="inicio" aria-label="Dakí, início">${logo()}</button>
  <div class="nav-links">${navigation.map(([target, image, label]) =>
  `<button data-go="${target}" ${route === target ? 'aria-current="page"' : ''}>
    <span class="${image === 'plus' ? 'plus' : ''}">${icon(image)}</span>${label}</button>`).join('')}</div></div></nav>`;
function image(item, index = 0, eager = false) {
  const source = item.images[index];
  const variant = !source ? ' art-illustration' : item.photoCredit ? ' art-catalog' : '';
  const alt = eager ? (item.photoCredit ? 'Foto ilustrativa de ' : 'Foto de ') + item.title : '';
  return `<div class="art${variant} art-${escape(item.art)}">${source
    ? `<img src="${escape(source)}" alt="${escape(alt)}" loading="${eager ? 'eager' : 'lazy'}">`
    : icon(item.art)}</div>`;
}

function photoAttribution(credit) {
  if (!credit) return '';
  const { author, source, license, licenseUrl } = credit;
  return `<p class="photo-credit">Foto ilustrativa · <a href="${escape(source)}" target="_blank" rel="noopener noreferrer">${escape(author)}</a>
    · ${licenseUrl ? `<a href="${escape(licenseUrl)}" target="_blank" rel="noopener noreferrer">${escape(license)}</a>`
      : escape(license)} · Redimensionada</p>`;
}
const badge = value => `<span class="badge ${normalize(value)}">${escape(value)}</span>`;
const favorite = item => `<button class="icon-button favorite ${data.favorites.includes(item.id) ? 'selected' : ''}"
  aria-label="Favoritar ${escape(item.title)}" aria-pressed="${data.favorites.includes(item.id)}"
  data-action="favorite:${item.id}">${icon('heart')}</button>`;
const chips = (values, active, action, all = 'Todas') => [['', all], ...values.map(value => [value, value])]
  .map(([value, label]) => `<button class="chip ${active === value ? 'selected' : ''}" aria-pressed="${active === value}"
    data-action="${action}:${escape(value)}">${escape(label)}</button>`).join('');

function card(item, compact = false) {
  return `<article class="card ${compact ? 'compact' : ''}">
    <button class="product-link" data-go="produto/${item.id}">
      ${image(item)}
      <span class="product-copy"><strong>${escape(item.title)}</strong>
      <b>${currency(item.price)}</b><small>${badge(item.condition)} <span class="location">${icon('pin')} ${escape(item.place)}</span></small></span>
    </button>${compact ? '' : favorite(item)}
  </article>`;
}

function searchBox(onHome = false) {
  if (onHome) return `<button class="search-box" data-go="busca">${icon('search')} Buscar móveis, eletros, bike...</button>`;
  return `<form class="search-box" id="search" role="search">${icon('search')}
    <input name="query" type="search" aria-label="Buscar produtos" value="${escape(query)}"
      placeholder="Buscar móveis, eletros, bike..." autocomplete="off">
    ${iconButton('Limpar busca', 'close', 'clear')}</form>`;
}

function home() {
  const person = activeProfile();
  const firstName = person?.name.split(' ')[0];
  const items = products().filter(item => !category || item.category === category);
  return `${nav()}<section class="content home">
    <header class="home-header"><div><h1>${person ? 'Olá, ' + escape(firstName) : 'Olá, visitante!'}</h1>
      <small class="location">${icon('pin')} Itapajé, CE</small></div>
      ${person ? iconButton('Notificações', 'bell', 'notice') : ''}
      <button class="avatar${person ? '' : ' guest-avatar'}" aria-label="${person ? 'Abrir perfil' : 'Perfil de visitante'}" data-go="perfil">
        ${person ? escape(firstName[0]) : icon('user')}</button>
    </header>
    <aside class="promo"><div><h2>Mudou para Itapajé?</h2>
      <p>Monte sua casa com móveis e eletros seminovos.</p>
      <button class="chip" data-action="promo">Ver seminovos ${icon('next')}</button></div>
      <span class="promo-art">${icon('sofa')}</span></aside>
    <div class="section-heading"><h2>Recém-publicados</h2><button class="text-button more" data-action="all">Ver tudo ${icon('next')}</button></div>
    <div class="search-line">${searchBox(true)}${iconButton('Abrir filtros', 'filter', 'home-filter', 'navy')}</div>
    <div class="chips">${chips(categories, category, 'category', 'Tudo')}</div>
    <div class="grid">${items.map(item => card(item)).join('') ||
      emptyState('Nenhum anúncio nesta categoria.', 'box',
        '<button class="text-button" data-action="category:">Ver todas as categorias</button>')}</div>
  </section>`;
}

function searchResults() {
  const term = normalize(query.trim());
  const items = products().filter(item =>
    (!term || normalize([item.title, item.description, item.category, item.id === 'frigobar' ? 'geladeira' : ''].join(' ')).includes(term))
    && (!category || item.category === category) && (!condition || item.condition === condition));
  if (sort) items.sort((a, b) => a.price - b.price);
  return `<div class="section-heading"><small>${items.length} ${items.length === 1 ? 'resultado' : 'resultados'} em Itapajé</small>
    <button class="text-button" data-action="sort" aria-pressed="${sort}">${sort ? 'Mais recentes' : 'Menor preço'}</button></div>
    <div class="list">${items.map(item => card(item, true)).join('') ||
      emptyState('Nenhum produto encontrado.', 'search', '<button class="text-button" data-action="all">Limpar filtros e busca</button>')}</div>`;
}

function search() {
  return `${nav()}<section class="content search-screen">
    ${toolbar('Buscar produtos')}
    <div class="search-line">${searchBox()}</div>
    <div class="chips"><button class="chip navy" data-action="filter">${icon('filter')} Filtros</button>
      ${chips(conditions, condition, 'condition')}</div>
    ${category ? `<button class="text-button" data-action="category:">${escape(category)} ×</button>` : ''}
    <div id="results">${searchResults()}</div></section>`;
}

function sellerRow(item) {
  return `<button class="seller" data-action="chat:${item.id}"><span class="avatar">${escape(initials(item.seller))}</span>
    <span><strong>${escape(item.seller)}</strong><small>${escape(item.title)}</small></span>
    <span class="seller-icon">${icon('chat')}</span></button>`;
}

function details(item) {
  return `${nav(true)}<section class="screen product-screen">
    <div class="detail-photo">${image(item, photo, true)}<div class="detail-actions">
      ${iconButton('Voltar', 'back', 'back:inicio')}${favorite(item)}</div>
      ${item.images.length > 1 ? `<div class="dots">${item.images.map((_, index) =>
        `<button data-action="photo:${index}" aria-label="Foto ${index + 1}" aria-pressed="${photo === index}"></button>`).join('')}</div>` : ''}
      ${photoAttribution(item.photoCredit)}
    </div>
    <div class="content detail"><h1>${escape(item.title)}</h1>
      <div class="price-line"><b>${currency(item.price, true)}</b>${badge(item.condition)}</div>
      <small class="location">${icon('pin')} ${escape(item.place)}, Itapajé</small>
      <h2>Descrição</h2><p>${escape(item.description)}</p>${sellerRow(item)}</div>
    <footer class="actions"><button class="button outline" data-action="chat:${item.id}">Conversar</button>
      <button class="button primary" data-action="add:${item.id}">${data.cart.includes(item.id) ? 'Ver carrinho' : 'Ao carrinho'}</button></footer>
  </section>`;
}

const cartItems = () => data.cart.map(product).filter(Boolean);
const countLabel = count => `${count} ${count === 1 ? 'item' : 'itens'}`;
const total = items => currency(items.reduce((sum, item) => sum + Math.round(item.price * 100), 0) / 100, true);
function cart() {
  const items = cartItems();
  return `${nav()}<section class="content screen cart-screen">${toolbar('Meu carrinho')}
    <small>${countLabel(items.length)} de ${new Set(items.map(item => item.seller)).size} vendedores de Itapajé</small>
    <div class="list">${items.map(item => `<div class="cart-row">${card(item, true)}
      ${iconButton('Remover ' + escape(item.title), 'close', 'remove:' + item.id)}</div>`).join('') ||
      emptyState('Seu carrinho está vazio.', 'cart', button('Explorar produtos', 'inicio', 'outline'))}</div>
    ${items.length ? `<div class="push"><div class="summary"><h2>Resumo do pedido</h2>
      <div><small>Subtotal (${countLabel(items.length)})</small><strong>${total(items)}</strong></div>
      <div><small>Taxa da plataforma</small><strong>Grátis</strong></div>
      <div class="total"><strong>Total</strong><b>${total(items)}</b></div></div>
      ${button('Finalizar compra', 'finalizar')}</div>` : ''}</section>`;
}

function choice(name, value, title, copy, checked = false) {
  return `<label class="choice"><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}>
    <span><strong>${title}</strong><small>${copy}</small></span></label>`;
}

function checkout() {
  const items = cartItems();
  if (!items.length) return cart();
  return `${nav(true)}<form id="checkout" class="content screen">${toolbar('Finalizar compra', 'carrinho')}
    <p class="warning">${icon('shield')} Simulação do protótipo: nenhum pagamento real é feito.</p>
    <fieldset><legend>Retirada ou entrega</legend>
      ${choice('delivery', 'retirada', 'Retirar com o vendedor', 'Combine local e horário com o vendedor', true)}
      ${choice('delivery', 'entrega', 'Entrega combinada', 'Combine valor e prazo direto com o vendedor')}</fieldset>
    <fieldset><legend>Pagamento</legend>
      ${choice('payment', 'pix', 'Pix', 'Pague direto ao vendedor', true)}
      ${choice('payment', 'dinheiro', 'Dinheiro na retirada', 'Pague ao receber o produto')}</fieldset>
    <div class="push"><div class="summary total"><strong>Total (${countLabel(items.length)})</strong><b>${total(items)}</b></div>
      <button class="button primary" type="submit">Confirmar pedido</button></div>
    </form>`;
}

function success(title, copy, inner, actions, tone = '') {
  return `${nav(true)}<section class="content screen success"><div class="success-icon ${tone}">${icon('check')}</div>
    <h1>${title}</h1><p>${copy}</p><div class="list">${inner}</div><div class="push stacked">${actions}</div></section>`;
}

function confirmation() {
  const order = data.orders.find(item => item.id === activeId);
  if (!order) return cart();
  return success('Pedido confirmado!', 'Agora é só combinar a retirada com cada vendedor. Confira o produto antes de pagar.',
    order.items.map(id => product(id)).filter(Boolean).map(sellerRow).join(''),
    `<button class="button primary" data-action="chat">Conversar com vendedores</button>` +
    button('Voltar ao início', 'inicio', 'outline'), 'green');
}

function field(label, name, type, placeholder, lead, extra = '') {
  return `<label class="field"><span>${label}</span><span class="input-wrap">${icon(lead)}
    <input name="${name}" type="${type}" placeholder="${placeholder}" ${extra}></span></label>`;
}

function selectChips(name, items, selected) {
  return `<div class="chips form-chips">${items.map(value =>
    `<label class="chip"><input type="radio" name="${name}" value="${escape(value)}"
      ${selected === value ? 'checked' : ''}><span>${escape(value)}</span></label>`).join('')}</div>`;
}

function listing() {
  return `${nav(true)}<form id="listing" class="content screen">${toolbar('Anunciar produto')}
    <div class="listing-photos">
    <label class="upload">${icon('camera')}<strong>Adicionar fotos</strong><small>Até 5 imagens do produto</small>
      <input type="file" name="photos" aria-label="Adicionar fotos" aria-describedby="photos-status" accept="image/*" multiple></label>
    <small id="photos-status" aria-live="polite"></small></div>
    <div class="listing-fields">
    ${field('Título do anúncio', 'title', 'text', 'Ex.: Sofá 2 lugares retrátil', 'tag', 'required maxlength="80"')}
    ${field('Preço', 'price', 'text', 'R$ 0,00', 'tag', 'required inputmode="decimal" maxlength="13"')}
    <fieldset><legend>Estado de conservação</legend>${selectChips('condition', conditions, 'Seminovo')}</fieldset>
    <fieldset><legend>Categoria</legend>${selectChips('category', categories, 'Móveis')}</fieldset>
    <label class="field"><span>Descrição</span><span class="input-wrap">${icon('tag')}
      <textarea name="description" placeholder="Conte detalhes do produto..." required maxlength="500"></textarea></span></label>
    </div><div class="push"><button type="submit" class="button primary">Publicar anúncio</button></div></form>`;
}

function published(item) {
  return success('Anúncio publicado!', 'Seu produto já aparece na busca deste aparelho.', card(item, true),
    button('Ver meu anúncio', 'produto/' + item.id) + button('Anunciar outro produto', 'anunciar', 'outline'));
}

function profileScreen() {
  const person = activeProfile();
  const own = data.products.filter(item => item.owner === (person ? 'profile' : 'guest'));
  const favorites = data.favorites.map(product).filter(Boolean);
  if (!person) return guestProfile(own, favorites);
  const items = profileTab === 'mine' ? own : favorites;
  return `${nav()}<section class="content profile"><header class="profile-header">
    <span class="avatar large">${escape(initials(person.name))}</span><div><h1>${escape(person.name)}</h1><small>Itapajé, CE</small></div>
    ${iconButton('Editar perfil', 'edit', 'edit-profile')}</header>
    <div class="stats"><div><b>${own.length}</b>Anúncios</div>
    <div><b>${favorites.length}</b>Favoritos</div><div><b>0</b>Vendidos</div></div>
    <div class="tabs"><button data-action="tab:mine" aria-pressed="${profileTab === 'mine'}">Meus anúncios</button>
    <button data-action="tab:favorites" aria-pressed="${profileTab === 'favorites'}">Favoritos</button></div>
    <div class="list">${items.map(item => card(item, true)).join('') ||
      (profileTab === 'mine' ? emptyState('Você ainda não publicou anúncios.', 'tag', button('Anunciar produto', 'anunciar', 'outline'))
        : emptyState('Você ainda não tem favoritos.', 'heart', button('Buscar produtos', 'busca', 'outline')))}</div>
    ${profileLinks('Sair')}</section>`;
}

function profileLinks(exitLabel) {
  return `<div class="profile-links">
    <button data-action="help">${icon('chat')} Ajuda e suporte ${icon('next')}</button>
    <button data-action="privacy">${icon('shield')} Termos e privacidade ${icon('next')}</button>
    <button data-action="logout">${icon('exit')} ${exitLabel}</button>
  </div>`;
}

function guestProfile(own, favorites) {
  return `${nav()}<section class="content profile guest-profile">
    <header class="profile-header">
      <span class="avatar large guest-avatar">${icon('user')}</span>
      <div><h1>Modo visitante</h1><small>Itapajé, CE</small></div>
    </header>
    <div class="guest-sidebar">
      <section class="guest-account">
        <h2>Sua conta no Dakí</h2>
        <p>Entre ou crie uma conta para usar seu nome e editar seu perfil.</p>
        <div class="stacked">${button('Entrar', 'login')}${button('Criar conta', 'cadastro', 'outline')}</div>
      </section>
      ${profileLinks('Sair do modo visitante')}
    </div>
    <section class="guest-activity">
      <h2>Favoritos deste aparelho</h2>
      <div class="list">${favorites.map(item => card(item, true)).join('') ||
        emptyState('Você ainda não tem favoritos.', 'heart', button('Buscar produtos', 'busca', 'outline'))}</div>
      ${own.length ? `<h2>Anúncios como visitante</h2><div class="list">${own.map(item => card(item, true)).join('')}</div>` : ''}
    </section>
    </section>`;
}

const logo = () => `<span class="logo" aria-label="Dakí">dak<span class="logo-i">ı</span></span>`;
function splash() {
  return `<section class="screen splash brand-art"><i></i><i></i><i></i><div>${logo()}
    <p>Tudo de Itapajé em um só lugar</p></div></section>`;
}

function welcome() {
  return `<section class="screen welcome"><div class="brand-art"><i></i><i></i><i></i>${logo()}</div>
    <div class="content welcome-copy"><h1>Compre e venda<br>em Itapajé</h1>
      <p>Móveis, eletrodomésticos e muito mais, de vendedores da sua cidade, num só lugar.</p>
      <div class="push stacked">${button('Criar conta', 'cadastro')}${button('Já tenho conta', 'login', 'outline')}
        <button class="text-button" type="button" data-action="guest">Explorar como visitante</button>
        <small>Versão demonstrativa com dados armazenados neste aparelho.</small></div></div></section>`;
}

function auth(register = false) {
  return `<form id="${register ? 'register' : 'login'}" class="content screen auth">
    ${toolbar('', session === 'guest' ? 'perfil' : 'boas-vindas')}${register ? '' : logo()}
    <h1>${register ? 'Crie sua conta' : 'Bem-vindo de volta!'}</h1>
    <p>${register ? 'Leva menos de um minuto' : 'Entre para ver e anunciar produtos em Itapajé'}</p>
    ${register ? field('Nome completo', 'name', 'text', 'Digite seu nome completo aqui...', 'user', 'required maxlength="60" autocomplete="name"') : ''}
    ${field('E-mail', 'email', 'email', 'Digite seu e-mail aqui...', 'mail', 'required maxlength="100" autocomplete="email"')}
    ${register ? field('Telefone', 'phone', 'tel', 'Digite seu número de telefone...', 'phone', 'maxlength="24" autocomplete="tel"') : ''}
    ${field('Senha', 'password', 'password', 'Digite sua senha aqui...', 'lock',
      register ? 'required minlength="6" maxlength="128" autocomplete="new-password"' : 'required maxlength="128" autocomplete="current-password"')}
    ${register ? `<fieldset><legend>Como pretende usar o Dakí?</legend>${selectChips('role', ['Comprar', 'Vender'], 'Comprar')}</fieldset>`
      : `<div class="login-options"><label><input type="checkbox" name="remember"> Lembrar-me</label>
      <button class="text-button" data-action="password" type="button">Esqueci minha senha</button></div>`}
    <p class="form-error" role="alert"></p>
    <div class="push stacked"><button class="button primary" type="submit">${register ? 'Criar conta' : 'Entrar'}</button>
      ${register ? '' : '<button class="button outline" type="button" data-action="guest">Explorar como visitante</button>'}
      <small>${register ? 'Já tem conta?' : 'Não tem conta?'} <button class="text-button" type="button"
        data-go="${register ? 'login' : 'cadastro'}">${register ? 'Entrar' : 'Cadastre-se'}</button></small></div></form>`;
}

function render(move = false) {
  [route, activeId] = (location.hash.slice(1) || (session ? 'inicio' : 'splash')).split('/');
  const item = product(activeId);
  const screens = {
    splash, 'boas-vindas': welcome, login: auth, cadastro: () => auth(true), inicio: home,
    busca: search, produto: () => item ? details(item) : home(), carrinho: cart,
    finalizar: checkout, pedido: confirmation, anunciar: listing,
    publicado: () => item ? published(item) : listing(), perfil: profileScreen,
  };
  app.innerHTML = (Object.hasOwn(screens, route) ? screens[route] : home)();
  if (move) window.scrollTo(0, 0);
  if (route === 'splash') setTimeout(() => {
    if (route === 'splash') go('boas-vindas', true);
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600);
}

function showDialog(title, copy, content = '') {
  dialog.innerHTML = `<div class="section-heading"><h2 id="dialog-title">${title}</h2>
    ${iconButton('Fechar', 'close', 'dismiss')}</div>${copy ? `<p>${copy}</p>` : ''}${content}`;
  if (!dialog.open) dialog.showModal();
}

function showFilters() {
  showDialog('Filtros', '', `<form id="filters"><label class="field">Categoria
    <select name="category"><option value="">Todas</option>${categories.map(value =>
      `<option ${category === value ? 'selected' : ''}>${value}</option>`).join('')}</select></label>
    <label class="field">Estado de conservação
    <select name="condition"><option value="">Todos</option>${conditions.map(value =>
      `<option ${condition === value ? 'selected' : ''}>${value}</option>`).join('')}</select></label>
    <button class="button primary" type="submit">Aplicar filtros</button></form>`);
}

const messages = {
  notice: ['Notificações', 'Nenhuma notificação por enquanto.'],
  chat: ['Conversar', 'A conversa com vendedores fica para uma próxima versão.'],
  help: ['Ajuda e suporte', 'Esta é a demonstração acadêmica do Dakí. Para relatar uma dificuldade, fale com a equipe do projeto.'],
  privacy: ['Termos e privacidade', 'Os dados desta demonstração ficam neste navegador. Use informações fictícias durante a demonstração.'],
  password: ['Esqueci minha senha', 'A recuperação por e-mail fica para uma próxima versão. Você pode explorar o catálogo como visitante.'],
};

document.addEventListener('click', event => {
  const control = event.target.closest('button[data-go], button[data-action]');
  if (!control) return;
  event.preventDefault();
  if (control.dataset.go) {
    if (control.dataset.go === 'busca' && route === 'inicio') { query = ''; condition = ''; }
    if (control.dataset.go === 'inicio') category = '';
    go(control.dataset.go);
    return;
  }
  const [action, value] = control.dataset.action.split(':');
  switch (action) {
    case 'back': {
      if (route === 'produto' && history.state?.previous) history.back();
      else go(value);
      break;
    }
    case 'category': category = value; render(); break;
    case 'condition': condition = value; render(); break;
    case 'clear': {
      query = '';
      const input = app.querySelector('input[name=query]');
      input.value = '';
      input.focus();
      app.querySelector('#results').innerHTML = searchResults();
      break;
    }
    case 'sort': {
      sort = !sort;
      app.querySelector('#results').innerHTML = searchResults();
      app.querySelector('[data-action=sort]').focus();
      break;
    }
    case 'home-filter': query = ''; go('busca'); showFilters(); break;
    case 'filter': showFilters(); break;
    case 'dismiss': dialog.close(); break;
    case 'promo': query = ''; category = ''; condition = 'Seminovo'; go('busca'); break;
    case 'all': query = ''; category = ''; condition = ''; go('busca'); break;
    case 'favorite': {
      const favorites = data.favorites.includes(value)
        ? data.favorites.filter(id => id !== value) : [...data.favorites, value];
      if (save({ ...data, favorites })) {
        control.classList.toggle('selected', favorites.includes(value));
        control.setAttribute('aria-pressed', favorites.includes(value));
        notify(favorites.includes(value) ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
      }
      break;
    }
    case 'add':
      if (data.cart.includes(value) || save({ ...data, cart: [...data.cart, value] })) go('carrinho');
      break;
    case 'remove':
      if (save({ ...data, cart: data.cart.filter(id => id !== value) })) render();
      break;
    case 'photo': photo = Number(value); render(); app.querySelector(`[data-action="photo:${photo}"]`)?.focus(); break;
    case 'tab': profileTab = value; render(); app.querySelector(`[data-action="tab:${value}"]`)?.focus(); break;
    case 'guest': setSession('guest'); go('inicio'); break;
    case 'logout': setSession(''); go('boas-vindas'); break;
    case 'edit-profile':
      if (!activeProfile()) { go('perfil'); break; }
      showDialog('Editar perfil', '', `<form id="edit-profile">
        <label class="field">Nome completo<input name="name" required maxlength="60" value="${escape(activeProfile().name)}"></label>
        <button class="button primary" type="submit">Salvar</button></form>`);
      break;
    default: if (Object.hasOwn(messages, action)) showDialog(...messages[action]);
  }
});

app.addEventListener('input', event => {
  if (event.target.name !== 'query') return;
  query = event.target.value;
  app.querySelector('#results').innerHTML = searchResults();
});

app.addEventListener('change', event => {
  if (event.target.name !== 'photos') return;
  const count = event.target.files.length;
  event.target.setCustomValidity(count > 5 ? 'Selecione até 5 imagens.' : '');
  app.querySelector('#photos-status').textContent = count ? `${count} foto(s) selecionada(s)` : '';
});

async function resize(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 720 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.72);
  } finally {
    bitmap.close();
  }
}

async function passwordHash(password, salt) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const digest = await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', iterations: 210000, salt: new TextEncoder().encode(salt),
  }, material, 256);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

document.addEventListener('submit', async event => {
  const form = event.target;
  event.preventDefault();
  const values = new FormData(form);
  const get = name => String(values.get(name) ?? '').trim();
  if (form.id === 'search') return;
  if (form.id === 'filters') {
    category = get('category');
    condition = get('condition');
    go('busca');
    return;
  }
  if (form.id === 'edit-profile') {
    const person = activeProfile();
    if (!person) { go('perfil'); return; }
    if (!get('name')) { notify('Informe o nome completo.'); return; }
    if (save({ ...data, profile: { ...person, name: get('name') } })) {
      dialog.close();
      render();
    }
    return;
  }
  const submit = form.querySelector('button[type=submit]');
  if (submit?.disabled) return;
  if (submit) submit.disabled = true;
  try {
    if (form.id === 'listing') {
      const person = activeProfile();
      const input = get('price').replace(/\s/g, '').replace(/^R\$/i, '');
      const price = /^\d+(?:[.,]\d{1,2})?$/.test(input)
        ? Number(input.replace(',', '.'))
        : /^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(input)
          ? Number(input.replaceAll('.', '').replace(',', '.')) : NaN;
      if (!get('title') || !get('description') || !Number.isFinite(price) || price <= 0 || price > 99999999) {
        notify('Confira o título, a descrição e o preço do produto.');
        return;
      }
      const photos = values.getAll('photos').filter(file => file.size);
      if (photos.length > 5) { notify('Selecione até 5 imagens.'); return; }
      let images;
      try {
        images = await Promise.all(photos.map(resize));
      } catch {
        notify('Não foi possível abrir uma das fotos. Tente usar PNG ou JPEG.');
        return;
      }
      const arts = ['sofa', 'fridge', 'laptop', 'box', 'box'];
      const item = {
        id: crypto.randomUUID(), title: get('title'), description: get('description'), price,
        condition: get('condition'), category: get('category'), art: arts[categories.indexOf(get('category'))],
        seller: person?.name || guestName, place: 'Itapajé', owner: person ? 'profile' : 'guest', images,
      };
      if (save({ ...data, products: [item, ...data.products] })) go('publicado/' + item.id);
    } else if (form.id === 'checkout' && data.cart.length) {
      const order = { id: crypto.randomUUID(), items: [...data.cart], delivery: get('delivery'), payment: get('payment') };
      if (save({ ...data, orders: [order, ...data.orders], cart: [] })) go('pedido/' + order.id);
    } else if (form.id === 'register' || form.id === 'login') {
      const error = form.querySelector('.form-error');
      error.textContent = '';
      const email = get('email').toLowerCase();
      const password = String(values.get('password'));
      if (form.id === 'register') {
        if (!get('name')) { error.textContent = 'Informe o nome completo.'; return; }
        if (data.profile) { error.textContent = 'Já existe um perfil neste navegador. Entre com a conta cadastrada.'; return; }
        const salt = crypto.randomUUID();
        const hash = await passwordHash(password, salt);
        if (!save({ ...data, profile: { name: get('name'), email, phone: get('phone'), role: get('role'), salt, hash } })) return;
      } else {
        const account = data.profile;
        if (!account || account.email !== email || await passwordHash(password, account.salt) !== account.hash) {
          error.textContent = 'E-mail ou senha incorretos para a conta deste aparelho.';
          return;
        }
      }
      setSession('profile', values.has('remember'));
      go('inicio');
    }
  } catch {
    notify('A operação não pôde ser concluída. Tente novamente.');
  } finally {
    if (submit) submit.disabled = false;
  }
});

window.addEventListener('popstate', () => { photo = 0; render(true); });
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.warn);
