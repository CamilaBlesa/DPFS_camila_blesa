require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const db = require('./models');
const configAll = require('./config/config');
const { resolveCategoryId, syncMovieEditions } = require('../src/services/catalogService');

async function initDb() {
  const env = process.env.NODE_ENV || 'development';
  const cfg = configAll[env];

  const connection = await mysql.createConnection({
    host: cfg.host,
    port: cfg.port,
    user: cfg.username,
    password: cfg.password,
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${cfg.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await connection.end();

  await db.sequelize.sync();

  // Seed roles
  const [adminRole] = await db.Role.findOrCreate({ where: { name: 'admin' } });
  await db.Role.findOrCreate({ where: { name: 'customer' } });

  // Seed demo user
  await db.User.findOrCreate({
    where: { email: 'camila@camistar.com.ar' },
    defaults: {
      firstName: 'Camila',
      lastName: 'Blesa',
      email: 'camila@camistar.com.ar',
      password: bcrypt.hashSync('Camistar123', 10),
      avatar: 'default-avatar.svg',
      roleId: adminRole.id,
    },
  });

  // Seed editions
  const defaultEditions = [
    'Estándar HD (URL 7 días)',
    '4K Ilimitada (URL permanente)',
    'Pack Regalo (URL + Dedicatoria)',
  ];
  for (const name of defaultEditions) {
    await db.Edition.findOrCreate({ where: { name } });
  }

  // Seed movies from src/data/products.json if table is empty
  const movieCount = await db.Movie.count();
  if (movieCount === 0) {
    const raw = fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'products.json'), 'utf-8');
    const movies = JSON.parse(raw);
    for (const item of movies) {
      const categoryId = await resolveCategoryId(item.category);
      const created = await db.Movie.create({
        name: item.name,
        description: item.description,
        shortDesc: item.shortDesc || item.description.slice(0, 82),
        image: item.image || '',
        price: item.price,
        director: item.director || 'Equipo CamiStar',
        year: item.year || 2026,
        duration: item.duration || '110 min',
        rating: Number(item.rating) || 4.8,
        badge: item.badge || '4K · URL EMAIL',
        featured: Boolean(item.featured),
        categoryId,
      });
      await syncMovieEditions(created, item.editions);
    }
  }

  console.log(`Base de datos "${cfg.database}" inicializada y poblada con éxito ✓`);
  await db.sequelize.close();
}

initDb().catch((err) => {
  console.error('Error inicializando MySQL:', err.message);
  process.exit(1);
});
