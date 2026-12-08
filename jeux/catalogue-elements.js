const coverPattern = /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/;

function positiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function formatRange(min, max, unit) {
  if (!positiveInteger(min)) return positiveInteger(max) ? `Jusqu’à ${max} ${unit}` : '';
  if (!positiveInteger(max)) return `Dès ${min} ${unit}`;
  if (min === max) return `${min} ${unit}`;
  return `${min} à ${max} ${unit}`;
}

export function createElement(tag, className, content) {
  const element = document.createElement(tag);
  element.className = className;
  if (content) element.textContent = content;
  return element;
}

export function createCover(game) {
  const cover = createElement('div', 'catalogue-card-cover');
  const placeholder = createElement('span', 'catalogue-cover-placeholder', 'Couverture indisponible');
  cover.append(placeholder);

  if (typeof game.cover === 'string' && coverPattern.test(game.cover)) {
    const image = createElement('img', 'catalogue-cover-image');
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => {
      image.remove();
      placeholder.hidden = false;
    }, { once: true });
    placeholder.hidden = true;
    image.src = game.cover;
    cover.append(image);
  }

  return cover;
}

export function createBadges(game, extra = []) {
  const details = [
    formatRange(game.min_players, game.max_players, game.min_players === 1 && game.max_players === 1 ? 'joueur' : 'joueurs'),
    formatRange(game.min_minutes, game.max_minutes, 'min'),
    positiveInteger(game.min_age) ? `${game.min_age} ans et +` : '',
    ...extra
  ].filter(Boolean);

  if (!details.length) return null;
  const badges = createElement('ul', 'catalogue-card-details');
  badges.setAttribute('role', 'list');
  badges.append(...details.map(detail => createElement('li', 'catalogue-card-detail', detail)));
  return badges;
}

export function gameText(value) {
  return typeof value === 'string' ? value.trim() : '';
}
