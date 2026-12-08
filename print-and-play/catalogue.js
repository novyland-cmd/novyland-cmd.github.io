import { createBadges, createCover, createElement, gameText } from '../jeux/catalogue-elements.js';

const catalogueUrl = 'https://novyland-studio-api.novyland.workers.dev/api/public/catalogue/pnp';
const catalogueStatus = document.querySelector('#print-play-status');
const catalogueGames = document.querySelector('#print-play-games');
const formatPrice = new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' });

function productUrl(value) {
  const address = gameText(value);
  if (!/^https:\/\//i.test(address)) return null;
  try {
    const url = new URL(address);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function createEditionCard(game) {
  if (game?.pnp_enabled !== true || game.pnp_status !== 'available') return null;

  const title = gameText(game.pnp_title);
  const href = productUrl(game.pnp_payhip_url);
  const price = game.pnp_price;
  if (!title || !href || !Number.isFinite(price) || price < 0) return null;

  const card = createElement('li', 'catalogue-card');
  card.append(createCover(game), createElement('h3', 'catalogue-card-title', title));

  const description = gameText(game.pnp_description) || gameText(game.subtitle);
  if (description) card.append(createElement('p', 'catalogue-card-description', description));

  const version = gameText(game.pnp_version);
  const pages = game.pnp_pages;
  const details = [
    version ? `Version ${version}` : '',
    Number.isInteger(pages) && pages > 0 ? `${pages} ${pages === 1 ? 'page' : 'pages'} à imprimer` : '',
    gameText(game.pnp_print_format)
  ].filter(Boolean);
  const badges = createBadges(game, details);
  if (badges) card.append(badges);

  const link = createElement('a', 'button catalogue-card-link', 'Voir sur Payhip');
  link.href = href;
  link.setAttribute('aria-label', `Voir ${title} sur Payhip`);
  card.append(createElement('p', 'print-play-price', price === 0 ? 'Gratuit' : formatPrice.format(price)), link);
  return card;
}

async function loadCatalogue({ restoreFocus = false } = {}) {
  catalogueStatus.textContent = 'Chargement du catalogue…';

  try {
    const response = await fetch(catalogueUrl, { credentials: 'omit' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const games = await response.json();
    if (!Array.isArray(games)) throw new Error('Format de catalogue inattendu');

    const cards = games.map(createEditionCard).filter(Boolean);
    catalogueGames.replaceChildren(...cards);
    catalogueGames.hidden = cards.length === 0;
    catalogueStatus.textContent = cards.length ? '' : 'Aucun jeu Print & Play n’est disponible pour le moment.';
    if (restoreFocus && cards.length) catalogueGames.querySelector('a').focus();
  } catch {
    catalogueStatus.textContent = 'Le catalogue est temporairement indisponible.';
    const retry = createElement('button', 'catalogue-retry', 'Réessayer');
    retry.type = 'button';
    retry.addEventListener('click', () => loadCatalogue({ restoreFocus: true }));
    catalogueStatus.append(' ', retry);
    if (restoreFocus) retry.focus();
  }
}

loadCatalogue();
