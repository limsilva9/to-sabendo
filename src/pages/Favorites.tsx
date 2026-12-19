import { Headphones } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { usePlayer } from '../context/PlayerContext';
import { NewsRow } from '../components/NewsCard';
import { EmptyState } from '../components/ui';

export default function Favorites() {
  const { favorites } = useApp();
  const player = usePlayer();
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3 pt-2">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Favoritos</h1>
          <p className="text-sm text-muted">Salvos só neste aparelho · {favorites.length} notícia{favorites.length === 1 ? '' : 's'}</p>
        </div>
        {player.supported && favorites.length > 0 && (
          <button onClick={() => player.playQueue(favorites)} className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-bold text-bg"><Headphones className="size-4" /> Ouvir favoritos</button>
        )}
      </header>
      {favorites.length === 0 ? (
        <EmptyState title="Nenhum favorito ainda" message="Toque no ícone de marcador em qualquer notícia para salvar aqui e ler (ou ouvir) depois.">
          <Link to="/" className="font-semibold text-coral">Ir para o início</Link>
        </EmptyState>
      ) : (
        <div className="space-y-1">{favorites.map((i) => <NewsRow key={i.id} item={i} />)}</div>
      )}
    </div>
  );
}
