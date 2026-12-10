export default function MetricsRow({
  totalMovies,
  totalUsers,
  totalCategories,
  latestPrice,
}) {
  const cards = [
    {
      label: 'Total de películas',
      value: totalMovies,
      foot: 'Títulos digitales activos en catálogo',
      accent: false,
    },
    {
      label: 'Usuarios registrados',
      value: totalUsers,
      foot: 'Miembros del Club CamiStar',
      accent: true,
    },
    {
      label: 'Categorías / Géneros',
      value: totalCategories,
      foot: 'Secciones temáticas disponibles',
      accent: false,
    },
    {
      label: 'Último estreno',
      value: latestPrice ? `$ ${Number(latestPrice).toLocaleString('es-AR')}` : '—',
      foot: 'Precio ARS de la última película',
      accent: true,
    },
  ];

  return (
    <section className="kpi-grid" aria-label="Totales generales">
      {cards.map((card) => (
        <article
          key={card.label}
          className={`kpi-card ${card.accent ? 'is-accent' : ''}`}
        >
          <span className="kpi-label">{card.label}</span>
          <p className="kpi-value">{card.value}</p>
          <span className="kpi-foot">{card.foot}</span>
        </article>
      ))}
    </section>
  );
}
