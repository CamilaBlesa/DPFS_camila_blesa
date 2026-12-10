export default function LastMovieCard({ movie }) {
  if (!movie) {
    return (
      <article className="panel-card">
        <h2 className="panel-title">Última película agregada</h2>
        <p className="dash-subtitle">Todavía no hay películas cargadas en la base de datos.</p>
      </article>
    );
  }

  return (
    <article className="panel-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', gap: '0.5rem', flexWrap: 'wrap' }}>
        <h2 className="panel-title" style={{ margin: 0 }}>Última película creada ★</h2>
        <span className="chip chip-strong">ID #{movie.id}</span>
      </div>

      <div className="last-movie-body">
        <div className="last-poster">
          <span className="chip chip-strong" style={{ alignSelf: 'flex-start' }}>
            {movie.badge || '4K · URL EMAIL'}
          </span>
          {movie.imageUrl ? (
            <img src={movie.imageUrl} alt={`Afiche de ${movie.name}`} />
          ) : (
            <div style={{ paddingBlock: '1.5rem' }}>
              <div style={{ fontSize: '1.8rem' }}>▶</div>
              <small>{movie.name}</small>
            </div>
          )}
          <span className="chip" style={{ alignSelf: 'flex-start' }}>
            ★ {movie.rating || '4.9'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span className="chip">{movie.category}</span>
            <span className="chip">{movie.year || 2026}</span>
            <span className="chip">{movie.duration || '110 min'}</span>
          </div>

          <h3 style={{ margin: 0, fontSize: '1.3rem', color: '#2B1420' }}>{movie.name}</h3>
          <p className="dash-subtitle" style={{ margin: 0 }}>
            Dirección: <strong>{movie.director || 'Equipo CamiStar'}</strong> · Precio:{' '}
            <strong style={{ color: '#AD1457' }}>
              $ {Number(movie.price).toLocaleString('es-AR')} ARS
            </strong>
          </p>

          <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.5 }}>
            {movie.description}
          </p>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {(movie.editions || []).map((ed) => (
              <span key={ed} className="chip">{ed}</span>
            ))}
          </div>

          <div style={{ marginTop: '0.35rem' }}>
            <a className="dash-btn dash-btn-primary" href={`/products/${movie.id}`}>
              Ver ficha en la tienda →
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
