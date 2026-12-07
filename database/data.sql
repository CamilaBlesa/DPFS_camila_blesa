-- CamiStar ★ — Datos iniciales (Seed Data) para camistar_db
USE camistar_db;

INSERT INTO roles (id, name) VALUES
  (1, 'admin'),
  (2, 'customer');

-- Usuario admin demo: camila@camistar.com.ar / Clave: Camistar123
INSERT INTO users (id, first_name, last_name, email, password, avatar, role_id) VALUES
  (1, 'Camila', 'Blesa', 'camila@camistar.com.ar', '$2b$10$fKZEn.bQ8yEOlouw6/z7B.mWNZ2YaYsynXJIRPntKtm5PfYHHT4qS', 'default-avatar.svg', 1);

INSERT INTO categories (id, name, slug) VALUES
  (1, 'Comedia', 'comedia'),
  (2, 'Romance', 'romance'),
  (3, 'Musicales', 'musicales'),
  (4, 'Drama', 'drama'),
  (5, 'Animación', 'animacion'),
  (6, 'Clásicos Rosa', 'clasicos-rosa');

INSERT INTO editions (id, name) VALUES
  (1, 'Estándar HD (URL 7 días)'),
  (2, '4K Ilimitada (URL permanente)'),
  (3, 'Pack Regalo (URL + Dedicatoria)');

INSERT INTO movies (id, name, description, short_desc, image, price, director, year, duration, rating, badge, featured, category_id) VALUES
  (1, 'Barbie: Edición Coleccionista', 'Vivir en Barbieland significa ser perfecto en un lugar perfecto... hasta que una crisis existencial lleva a Barbie y Ken a explorar el mundo real en una aventura llena de humor, música y color rosa.', 'Link privado 4K + subtítulos enviados al instante.', '', 3900.00, 'Greta Gerwig', 2023, '114 min', 4.9, '4K · URL EMAIL', 1, 1),
  (2, 'La La Land (Remaster)', 'Mia, una aspirante a actriz, y Sebastian, un músico de jazz apasionado, luchan por alcanzar sus sueños en Los Ángeles mientras viven un romance inolvidable lleno de música y color.', 'Incluye audio original 5.1 y acceso permanente.', '', 2800.00, 'Damien Chazelle', 2016, '128 min', 4.9, 'HD · MÁS VENDIDA', 1, 3),
  (3, 'Mean Girls: Pink Classics', 'Cady Heron se muda a un nuevo instituto y descubre las reglas no escritas de Las Plásticas en esta comedia icónica llena de frases memorables y miércoles de rosa.', 'Versión restaurada lista para reproducir desde tu mail.', '', 2500.00, 'Mark Waters', 2004, '97 min', 4.8, '4K · ESTRENO', 1, 1),
  (4, 'Legalmente Rubia', 'Elle Woods decide ingresar a la facultad de Derecho de Harvard para demostrar su talento y demostrarle al mundo que el estilo y la inteligencia siempre van de la mano.', 'Pase digital ilimitado + link regalable para amigas.', '', 2400.00, 'Robert Luketic', 2001, '96 min', 4.8, '4K · PACK', 1, 1),
  (5, 'Orgullo y Prejuicio', 'Elizabeth Bennet y el señor Darcy protagonizan una historia de encuentros, malentendidos y romance en la campiña inglesa con fotografía luminosa.', 'Edición especial con enlace directo al reproductor.', '', 2600.00, 'Joe Wright', 2005, '129 min', 4.9, '4K · ROMANCE', 0, 2),
  (6, 'Ni Idea (Clueless)', 'Cher Horowitz es la reina fashionista de Beverly Hills y disfruta haciendo de celestina entre sus amigos mientras descubre qué quiere realmente para su vida.', 'Clásico noventoso con audio latino y original.', '', 2200.00, 'Amy Heckerling', 1995, '97 min', 4.7, 'HD · CULT', 0, 6),
  (7, 'Your Name (Kimi no Na wa)', 'Dos jóvenes desconocidos comienzan a intercambiar sus cuerpos de manera misteriosa y forjan un vínculo que trasciende el tiempo y la distancia.', 'Calidad cristalina 4K enviada directo a tu casilla.', '', 3200.00, 'Makoto Shinkai', 2016, '106 min', 5.0, '4K · ANIME', 0, 5),
  (8, 'Mujercitas (Little Women)', 'Las cuatro hermanas March persiguen sus sueños artísticos, familiares y personales con una puesta visual cálida dirigida por Greta Gerwig.', 'Dirigida por Greta Gerwig · Acceso sin vencimiento.', '', 3100.00, 'Greta Gerwig', 2019, '135 min', 4.8, '4K · DRAMA', 0, 4);

INSERT INTO movie_editions (movie_id, edition_id) VALUES
  (1, 1), (1, 2), (1, 3),
  (2, 1), (2, 2),
  (3, 1), (3, 2), (3, 3),
  (4, 1), (4, 2),
  (5, 1), (5, 2),
  (6, 1), (6, 3),
  (7, 1), (7, 2),
  (8, 1), (8, 2);
