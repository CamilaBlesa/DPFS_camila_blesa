export default function CategoriesPanel({ countByCategory, totalMovies, lastUser }) {
  const entries = Object.entries(countByCategory || {});

  return (
    <article className="panel-card">
      <h2 className="panel-title">Películas por categoría</h2>

      {entries.length === 0 ? (
        <p className="dash-subtitle">Sin categorías registradas aún.</p>
      ) : (
        <div className="cat-list">
          {entries.map(([name, qty]) => {
            const pct = totalMovies > 0 ? Math.round((qty / totalMovies) * 100) : 0;
            return (
              <div key={name}>
                <div className="cat-row-head">
                  <span>{name}</span>
                  <span style={{ color: '#AD1457' }}>
                    {qty} {qty === 1 ? 'película' : 'películas'} ({pct}%)
                  </span>
                </div>
                <div className="cat-bar-track" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label={`${name}: ${qty} películas`}>
                  <div className="cat-bar-fill" style={{ inlineSize: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {lastUser && (
        <div className="user-highlight">
          <div>
            <span className="chip chip-strong" style={{ marginBottom: '0.35rem' }}>
              Último usuario registrado
            </span>
            <div style={{ fontWeight: 700 }}>
              {lastUser.firstName} {lastUser.lastName}
            </div>
            <div className="dash-subtitle">✉ {lastUser.email}</div>
          </div>
          <span className="chip">{lastUser.role}</span>
        </div>
      )}
    </article>
  );
}
