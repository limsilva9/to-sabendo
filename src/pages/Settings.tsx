import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { Theme } from '../lib/storage';
import { InterestPicker } from '../components/Onboarding';
import { InstallCard } from '../components/InstallPrompt';
import { VoiceSettings } from './Listen';
import { SectionHeader } from '../components/ui';

function Card({ children }: { children: React.ReactNode }) {
  return <section className="rounded-3xl bg-surface p-5 sm:p-6">{children}</section>;
}

export default function Settings() {
  const { prefs, setPrefs, favorites } = useApp();
  const themes: { v: Theme; l: string }[] = [
    { v: 'light', l: 'Claro' },
    { v: 'dark', l: 'Escuro' },
    { v: 'system', l: 'Automático' },
  ];
  const reset = () => {
    if (!confirm('Apagar preferências e favoritos deste aparelho? Essa ação não pode ser desfeita.')) return;
    localStorage.removeItem('tosabendo:prefs');
    localStorage.removeItem('tosabendo:favorites');
    location.href = '/';
  };
  return (
    <div className="space-y-6">
      <h1 className="pt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Ajustes</h1>
      <Card>
        <SectionHeader title="Aparência" />
        <div className="inline-flex rounded-full bg-surface-2 p-1">
          {themes.map((t) => (
            <button key={t.v} onClick={() => setPrefs({ theme: t.v })} className={`rounded-full px-4 py-2 text-sm font-semibold ${prefs.theme === t.v ? 'bg-ink text-bg' : ''}`}>{t.l}</button>
          ))}
        </div>
      </Card>
      <Card>
        <SectionHeader title="Seus interesses" subtitle="Definem as prateleiras do início e os slides do resumo" />
        <InterestPicker value={prefs.interests} onChange={(interests) => setPrefs({ interests })} />
      </Card>
      <Card>
        <SectionHeader title="Áudio" subtitle="Leitura com a voz nativa do aparelho (Web Speech API)" />
        <VoiceSettings />
      </Card>
      <Card>
        <SectionHeader title="Instalar no celular" />
        <InstallCard />
      </Card>
      <Card>
        <SectionHeader title="Sobre o Tô sabendo" />
        <div className="space-y-3 text-sm text-muted">
          <p className="font-display text-lg font-bold text-ink">Porque estar informado não precisa ser chato.</p>
          <p>Tudo o que acontece no Brasil, no mundo e na internet em um só lugar. Notícias atualizadas, tendências, curiosidades e entretenimento para você ler, ouvir e entender, do seu jeito.</p>
          <p>As notícias vêm de feeds RSS públicos e APIs gratuitas, coletados automaticamente de hora em hora. Mostramos título, um resumo curto e <b>sempre o link para a fonte original</b>. Não usamos inteligência artificial para escrever, resumir ou inventar conteúdo.</p>
          <p>Preferências e favoritos ficam salvos só neste aparelho. Não há login, anúncios ou rastreamento.</p>
          <p><Link to="/fontes" className="font-semibold text-coral">Ver fontes e status das integrações →</Link></p>
        </div>
      </Card>
      <Card>
        <SectionHeader title="Dados locais" />
        <p className="mb-3 text-sm text-muted">{favorites.length} favorito(s) salvos neste aparelho.</p>
        <button onClick={reset} className="rounded-full border border-rose-500/50 px-4 py-2 text-sm font-semibold text-rose-500 hover:bg-rose-500/10">Apagar dados deste aparelho</button>
      </Card>
    </div>
  );
}
