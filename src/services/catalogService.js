const db = require('../../database/models');

function formatMovie(movieInstance) {
  if (!movieInstance) return null;
  const plain = typeof movieInstance.get === 'function' ? movieInstance.get({ plain: true }) : movieInstance;
  return {
    id: plain.id,
    name: plain.name,
    description: plain.description,
    shortDesc: plain.shortDesc || '',
    image: plain.image || '',
    category: plain.category?.name || 'Comedia',
    editions: Array.isArray(plain.editions) ? plain.editions.map((e) => e.name) : [],
    price: Number(plain.price),
    director: plain.director || 'Equipo CamiStar',
    year: plain.year || 2026,
    duration: plain.duration || '110 min',
    rating: String(plain.rating || '4.8'),
    badge: plain.badge || '4K · URL EMAIL',
    featured: Boolean(plain.featured),
  };
}

function normalizeEditionNames(rawEditions) {
  if (Array.isArray(rawEditions) && rawEditions.length > 0) return rawEditions;
  if (typeof rawEditions === 'string' && rawEditions.trim()) return [rawEditions.trim()];
  return ['4K Ilimitada (URL permanente)'];
}

async function resolveCategoryId(categoryName) {
  const cleanName = (categoryName || 'Comedia').trim();
  const slug = cleanName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-');

  const [category] = await db.Category.findOrCreate({
    where: { name: cleanName },
    defaults: { name: cleanName, slug },
  });
  return category.id;
}

async function syncMovieEditions(movie, rawEditions) {
  const names = normalizeEditionNames(rawEditions);
  const editionRecords = [];
  for (const name of names) {
    const [edition] = await db.Edition.findOrCreate({ where: { name } });
    editionRecords.push(edition);
  }
  await movie.setEditions(editionRecords);
}

function toSafeUser(userInstance) {
  if (!userInstance) return null;
  const plain = typeof userInstance.get === 'function' ? userInstance.get({ plain: true }) : userInstance;
  return {
    id: plain.id,
    firstName: plain.firstName,
    lastName: plain.lastName,
    email: plain.email,
    avatar: plain.avatar || 'default-avatar.svg',
    role: plain.role?.name || 'customer',
  };
}

module.exports = {
  formatMovie,
  resolveCategoryId,
  syncMovieEditions,
  toSafeUser,
};
