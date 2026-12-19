import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { PlayerProvider } from './context/PlayerContext';
import { Layout } from './components/Layout';
import { Skeleton } from './components/ui';
import Home from './pages/Home';

const Category = lazy(() => import('./pages/Category'));
const Explore = lazy(() => import('./pages/Explore'));
const Trends = lazy(() => import('./pages/Trends'));
const Movies = lazy(() => import('./pages/Movies'));
const Listen = lazy(() => import('./pages/Listen'));
const Search = lazy(() => import('./pages/Search'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Settings = lazy(() => import('./pages/Settings'));
const Sources = lazy(() => import('./pages/Sources'));
const Invest = lazy(() => import('./pages/Invest'));

export default function App() {
  return (
    <AppProvider>
      <PlayerProvider>
        <BrowserRouter>
          <Suspense fallback={<Skeleton className="m-8 h-80" />}>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="categoria/:slug" element={<Category />} />
                <Route path="explorar" element={<Explore />} />
                <Route path="tendencias" element={<Trends />} />
                <Route path="cinema" element={<Movies />} />
                <Route path="ouvir" element={<Listen />} />
                <Route path="buscar" element={<Search />} />
                <Route path="favoritos" element={<Favorites />} />
                <Route path="ajustes" element={<Settings />} />
                <Route path="fontes" element={<Sources />} />
                <Route path="investimentos" element={<Invest />} />
                <Route path="*" element={<Home />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </PlayerProvider>
    </AppProvider>
  );
}
