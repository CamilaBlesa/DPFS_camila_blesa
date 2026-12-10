import { useState } from 'react';

export default function ProductsTable({ products }) {
  const [query, setQuery] = useState('');

  const filtered = (products || []).filter((movie) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [movie.name, movie.category, movie.director]
      .filter(Boolean)
      .some((val) => val.toLowerCase().includes(q));
  });

  return (
    <section className="panel-card" aria-labelledby="catalog-list-heading">
      <div className="table-toolbar">
        <h2 id="catalog-list-heading" className="panel-title" style={{ margin: 0 }}>
          Listado completo de películas ({filtered.length})
        </h2>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="dash-subtitle" style={{ margin: 0 }}>Filtrar:</span>
          <input
            type="search"
            className="dash-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título, género o director..."
          />
        </label>
      </div>

      <div tabIndex="0" role="region" aria-labelledby="products-table-caption" className="table-wrapper">
        <table>
          <caption id="products-table-caption">
            Catálogo actual conectado a MySQL vía GET /api/products
          </caption>
          <thead>
            <tr>
              <th>Película</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Ediciones / Pases</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((movie) => (
              <tr key={movie.id}>
                <th>{movie.name}</th>
                <td><span className="chip">{movie.category}</span></td>
                <td>
                  <strong style={{ color: '#AD1457' }}>
                    $ {Number(movie.price).toLocaleString('es-AR')}
                  </strong>
                </td>
                <td>{(movie.editions || []).length} formatos</td>
                <td>
                  <a className="dash-btn dash-btn-secondary" href={`/products/${movie.id}`}>
                    Ver detalle
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
