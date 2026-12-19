import { Download, Share } from 'lucide-react';
import { useEffect, useState } from 'react';

interface BIPEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

export function InstallCard() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const standalone = typeof window !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone);
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  if (standalone) return <p className="text-sm text-muted">✅ O Tô sabendo já está instalado neste aparelho.</p>;
  return (
    <div className="space-y-3 text-sm">
      {evt && (
        <button onClick={async () => { await evt.prompt(); setEvt(null); }} className="brand-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold text-white">
          <Download className="size-4" /> Instalar o app
        </button>
      )}
      {ios ? (
        <p className="text-muted">No iPhone/iPad: abra no <b>Safari</b>, toque em <Share className="inline size-4" /> <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</p>
      ) : !evt ? (
        <p className="text-muted">No Android (Chrome): menu ⋮ → <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>. No computador, use o ícone de instalação na barra de endereço.</p>
      ) : null}
    </div>
  );
}
