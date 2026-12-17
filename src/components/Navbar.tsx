import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types';
import { useProlink } from '../context/ProlinkContext';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export function Navbar({ currentView, onNavigate }: NavbarProps) {
  const { currentUser } = useProlink();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { view: AppView; label: string }[] = [
    { view: 'feed', label: 'Explorar' },
    { view: 'plans', label: 'Planos' },
    { view: 'publish', label: 'Publicar' },
    ...(currentUser ? [{ view: 'settings' as AppView, label: 'Conta' }] : []),
    { view: 'admin', label: 'Administração' },
  ];

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('feed')}
          className="font-display text-xl font-bold tracking-tight text-[#064E3B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#059669]"
        >
          PROLINK
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-gray-600"
        >
          {navItems.map((item) => {
            const active = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#059669] ${
                  active
                    ? 'text-[#064E3B] font-semibold'
                    : 'text-gray-600 hover:text-[#059669]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-[#059669]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={() => handleNav('settings')}
              className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 max-w-[200px] truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
            >
              <span className="truncate">{currentUser.name}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('auth')}
              className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
            >
              Entrar
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#064E3B] hover:bg-gray-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const active = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-50 text-[#064E3B] font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-gray-100">
            {currentUser ? (
              <button
                type="button"
                onClick={() => handleNav('settings')}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#059669] rounded-lg text-center"
              >
                {currentUser.name}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('auth')}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#059669] rounded-lg text-center"
              >
                Entrar ou Criar Conta
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
