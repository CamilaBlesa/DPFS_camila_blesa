import { useEffect, useState } from 'react';
import MetricsRow from './components/MetricsRow';
import LastMovieCard from './components/LastMovieCard';
import CategoriesPanel from './components/CategoriesPanel';
import ProductsTable from './components/ProductsTable';

export default function App() {
  const [productsData, setProductsData] = useState({ count: 0, countByCategory: {}, products: [] });
  const [usersData, setUsersData] = useState({ count: 0, users: [] });
  const [lastMovie, setLastMovie] = useState(null);
  const [lastUser, setLastUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setErrorMsg('');
    try {
      const [prodRes, userRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/users'),
      ]);

      if (!prodRes.ok || !userRes.ok) {
        throw new Error('No pudimos leer los endpoints /api/products y /api/users. Verificá que MySQL 8.0 esté iniciado y hayas corrido npm run db:init.');
      }

      const prodJson = await prodRes.json();
      const userJson = await userRes.json();

      setProductsData(prodJson);
      setUsersData(userJson);

      const latestMovieSummary = prodJson.products?.[prodJson.products.length - 1];
      if (latestMovieSummary) {
        const detailRes = await fetch(latestMovieSummary.detail);
        if (detailRes.ok) setLastMovie(await detailRes.json());
      } else {
        setLastMovie(null);
      }

      const latestUserSummary = userJson.users?.[userJson.users.length - 1];
      if (latestUserSummary) {
        const uRes = await fetch(latestUserSummary.detail);
        if (uRes.ok) setLastUser(await uRes.json());
      } else {
        setLastUser(null);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const totalCategories = Object.keys(productsData.countByCategory || {}).length;

  return (
    <div className="dash-shell">
      <header className="dash-header">
        <div>
          <h1 className="dash-brand">CamiStar ★ — Dashboard</h1>
          <p className="dash-subtitle">
            Panel de métricas conectado en tiempo real a nuestras APIs REST + MySQL
          </p>
        </div>

        <div className="dash-header-actions">
          <button type="button" className="dash-btn dash-btn-secondary" onClick={loadDashboard}>
            ↻ Actualizar datos
          </button>
          <a className="dash-btn dash-btn-primary" href="/products/create">
            + Publicar película
          </a>
          <a className="dash-btn dash-btn-secondary" href="/">
            ← Volver a la tienda
          </a>
        </div>
      </header>

      {errorMsg && (
        <div className="dash-alert" role="alert">
          ❌ {errorMsg}
        </div>
      )}

      {loading ? (
        <p className="dash-subtitle">Cargando métricas de CamiStar ★...</p>
      ) : (
        <main>
          <MetricsRow
            totalMovies={productsData.count}
            totalUsers={usersData.count}
            totalCategories={totalCategories}
            latestPrice={lastMovie?.price}
          />

          <section className="panels-grid" aria-label="Resumen destacado">
            <LastMovieCard movie={lastMovie} />
            <CategoriesPanel
              countByCategory={productsData.countByCategory}
              totalMovies={productsData.count}
              lastUser={lastUser}
            />
          </section>

          <ProductsTable products={productsData.products} />
        </main>
      )}
    </div>
  );
}
