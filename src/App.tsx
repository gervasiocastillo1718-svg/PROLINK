import React, { useState } from 'react';
import { AppView } from './types';
import { ProlinkProvider } from './context/ProlinkContext';
import { Navbar } from './components/Navbar';
import { MarketplaceFeed } from './components/MarketplaceFeed';
import { PlansPaymentsView } from './components/PlansPaymentsView';
import { PublishServiceView } from './components/PublishServiceView';
import { AccountSettingsView } from './components/AccountSettingsView';
import { AdminBackofficeView } from './components/AdminBackofficeView';
import { AuthView } from './components/AuthView';
import { PAYMENT_DETAILS } from './utils/format';

function ProlinkShell() {
  const [currentView, setCurrentView] = useState<AppView>('feed');

  const navigate = (view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F4F6] text-[#111827]">
      <Navbar currentView={currentView} onNavigate={navigate} />

      <main className="flex-1">
        {currentView === 'feed' && <MarketplaceFeed onNavigate={navigate} />}
        {currentView === 'plans' && <PlansPaymentsView onNavigate={navigate} />}
        {currentView === 'publish' && <PublishServiceView onNavigate={navigate} />}
        {currentView === 'settings' && <AccountSettingsView onNavigate={navigate} />}
        {currentView === 'admin' && <AdminBackofficeView />}
        {currentView === 'auth' && (
          <AuthView onSuccess={(nextView) => navigate(nextView || 'feed')} />
        )}
      </main>

      <footer className="bg-[#064E3B] text-white border-t border-emerald-900 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <div className="font-display text-xl font-bold tracking-tight">PROLINK</div>
            <p className="text-sm text-emerald-100/90 leading-relaxed max-w-sm">
              Marketplace angolano que liga profissionais independentes e empresas verificadas a clientes em todas as províncias de Angola.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-semibold text-white">Plataforma</p>
            <ul className="space-y-1.5 text-emerald-100/90">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('feed')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Explorar Serviços
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('plans')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Planos e Pagamentos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('publish')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Publicar Serviço
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Painel de Administração
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="font-semibold text-white">Pagamentos Oficiais (Kz)</p>
            <div className="space-y-1 text-emerald-100/90 text-xs leading-relaxed">
              <div>
                IBAN: <span className="font-mono text-white">{PAYMENT_DETAILS.iban}</span>
              </div>
              <div>
                Multicaixa Express:{' '}
                <span className="font-mono text-white">{PAYMENT_DETAILS.multicaixa}</span>
              </div>
              <div>Luanda, República de Angola</div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-emerald-200/80">
            <span>© 2026 PROLINK Angola. Todos os direitos reservados.</span>
            <span>Marketplace de Serviços · Kz</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ProlinkProvider>
      <ProlinkShell />
    </ProlinkProvider>
  );
}
