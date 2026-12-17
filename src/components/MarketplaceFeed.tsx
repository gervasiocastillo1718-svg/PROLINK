import React, { useMemo, useState } from 'react';
import {
  Heart,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { AccountType, AppView, ServicePost, User } from '../types';
import { useProlink } from '../context/ProlinkContext';
import { HERO_IMAGE } from '../data/seed';
import { ANGOLA_LOCATIONS, SERVICE_CATEGORIES, formatKz } from '../utils/format';
import { AccountTypeLabel, AdBannerCard, Avatar, ServiceCoverImage } from './UiHelpers';
import { ServiceDetailModal } from './ServiceDetailModal';
import { ProviderProfileModal } from './ProviderProfileModal';

interface MarketplaceFeedProps {
  onNavigate: (view: AppView) => void;
}

export function MarketplaceFeed({ onNavigate }: MarketplaceFeedProps) {
  const {
    users,
    services,
    banners,
    currentUser,
    toggleLike,
    toggleFollow,
  } = useProlink();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [providerFilter, setProviderFilter] = useState<'all' | AccountType>('all');

  const [activeServiceId, setActiveServiceId] = useState<string | null>(null);
  const [activeProviderId, setActiveProviderId] = useState<string | null>(null);

  const userMap = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach((u) => map.set(u.id, u));
    return map;
  }, [users]);

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((srv) => {
      const provider = userMap.get(srv.providerId);
      if (!provider || provider.suspended) return false;

      if (selectedCategory !== 'all' && srv.category !== selectedCategory) return false;
      if (selectedLocation !== 'all' && srv.location !== selectedLocation) return false;
      if (providerFilter !== 'all' && provider.accountType !== providerFilter) return false;

      if (q) {
        const hay = `${srv.title} ${srv.description} ${srv.category} ${srv.location} ${provider.name} ${provider.profession || ''} ${provider.sector || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [services, userMap, query, selectedCategory, selectedLocation, providerFilter]);

  const topBanners = banners.filter((b) => b.active && b.position === 'top');
  const sidebarBanners = banners.filter((b) => b.active && b.position === 'sidebar');
  const infeedBanners = banners.filter((b) => b.active && b.position === 'infeed');

  const activeService = services.find((s) => s.id === activeServiceId) ?? null;
  const activeServiceProvider = activeService ? userMap.get(activeService.providerId) ?? null : null;
  const activeProvider = activeProviderId ? userMap.get(activeProviderId) ?? null : null;
  const activeProviderServices = activeProvider
    ? services.filter((s) => s.providerId === activeProvider.id)
    : [];

  const handleRequireAuth = () => {
    setActiveServiceId(null);
    setActiveProviderId(null);
    onNavigate('auth');
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedLocation('all');
    setProviderFilter('all');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Hero Split */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-6 py-2">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wide text-[#059669]">
                  Marketplace de Serviços em Angola
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#064E3B] leading-[1.12] text-balance">
                  Contrate profissionais e empresas de confiança perto de si.
                </h1>
                <p className="text-base text-gray-600 leading-relaxed max-w-xl">
                  Da engenharia civil à tecnologia, estética, mecânica e eventos — encontre prestadores verificados em Luanda, Benguela, Huambo e em todas as províncias, ou divulgue os seus serviços com planos acessíveis em Kwanza.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#explorar-servicos"
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap"
                >
                  Explorar Serviços
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('publish')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#064E3B] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publicar Serviço</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                <div>
                  <div className="font-display text-xl sm:text-2xl font-bold text-[#064E3B] tabular-nums">
                    {services.length}
                  </div>
                  <div className="text-xs text-gray-500">Serviços ativos</div>
                </div>
                <div>
                  <div className="font-display text-xl sm:text-2xl font-bold text-[#064E3B] tabular-nums">
                    {users.filter((u) => u.role !== 'admin').length}
                  </div>
                  <div className="text-xs text-gray-500">Prestadores registados</div>
                </div>
                <div>
                  <div className="font-display text-xl sm:text-2xl font-bold text-[#064E3B] tabular-nums">
                    2.000 Kz
                  </div>
                  <div className="text-xs text-gray-500">Planos a partir de</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-64 sm:h-80 lg:h-full rounded-2xl overflow-hidden border border-gray-200 bg-gray-100">
                <img
                  src={HERO_IMAGE}
                  alt="Equipa de profissionais angolanos em colaboração num projeto na PROLINK"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Partner Ad Banner */}
        {topBanners.map((banner) => (
          <AdBannerCard key={banner.id} banner={banner} />
        ))}

        {/* Advanced Search Bar */}
        <section
          id="explorar-servicos"
          aria-label="Pesquisa avançada de serviços"
          className="bg-white border border-gray-200 rounded-xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Procurar serviço, profissão ou empresa..."
                aria-label="Palavra-chave"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F3F4F6] border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div className="md:col-span-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Categoria"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F3F4F6] border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#059669]"
              >
                <option value="all">Todas as categorias</option>
                {SERVICE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                aria-label="Localização"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F3F4F6] border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#059669]"
              >
                <option value="all">Todas as províncias</option>
                {ANGOLA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div
              role="group"
              aria-label="Tipo de prestador"
              className="inline-flex items-center gap-1 p-1 bg-[#F3F4F6] rounded-lg"
            >
              {[
                { key: 'all', label: 'Todos os Prestadores' },
                { key: 'personal', label: 'Pessoa Singular' },
                { key: 'company', label: 'Empresa' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setProviderFilter(tab.key as 'all' | AccountType)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    providerFilter === tab.key
                      ? 'bg-white text-[#064E3B] shadow-xs'
                      : 'text-gray-600 hover:text-[#064E3B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="tabular-nums">
                {filteredServices.length}{' '}
                {filteredServices.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
              </span>
              {(query ||
                selectedCategory !== 'all' ||
                selectedLocation !== 'all' ||
                providerFilter !== 'all') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[#059669] hover:underline font-medium cursor-pointer"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Main Content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Feed Grid */}
          <div className="lg:col-span-8">
            {filteredServices.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-10 text-center space-y-3">
                <h3 className="font-display text-lg font-bold text-[#064E3B]">
                  Nenhum serviço encontrado com estes filtros
                </h3>
                <p className="text-sm text-gray-600 max-w-md mx-auto">
                  Experimente remover alguns filtros ou pesquisar por outra categoria ou município em Angola.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors cursor-pointer"
                >
                  Mostrar todos os serviços
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredServices.map((srv, index) => {
                  const provider = userMap.get(srv.providerId);
                  if (!provider) return null;
                  const isLiked = currentUser ? srv.likes.includes(currentUser.id) : false;
                  const isFollowing = currentUser
                    ? currentUser.following.includes(provider.id)
                    : false;
                  const isOwn = currentUser?.id === provider.id;

                  return (
                    <React.Fragment key={srv.id}>
                      <article className="group bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-150 hover:border-emerald-300 hover:-translate-y-0.5">
                        <div>
                          {/* Provider Header */}
                          <div className="p-4 flex items-center justify-between gap-3 border-b border-gray-100">
                            <button
                              type="button"
                              onClick={() => setActiveProviderId(provider.id)}
                              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                            >
                              <Avatar
                                name={provider.name}
                                src={provider.avatarUrl}
                                accountType={provider.accountType}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#064E3B] truncate hover:text-[#059669] transition-colors">
                                  {provider.name}
                                </p>
                                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                  <AccountTypeLabel type={provider.accountType} />
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    {provider.followers.length} seg.
                                  </span>
                                </div>
                              </div>
                            </button>

                            {!isOwn && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (!currentUser) {
                                    handleRequireAuth();
                                    return;
                                  }
                                  toggleFollow(provider.id);
                                }}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                  isFollowing
                                    ? 'bg-emerald-50 text-[#064E3B]'
                                    : 'text-[#059669] hover:bg-emerald-50'
                                }`}
                              >
                                {isFollowing ? (
                                  <>
                                    <UserCheck className="w-3.5 h-3.5" />
                                    <span>A seguir</span>
                                  </>
                                ) : (
                                  <>
                                    <UserPlus className="w-3.5 h-3.5" />
                                    <span>Seguir</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                          {/* Service Image */}
                          <button
                            type="button"
                            onClick={() => setActiveServiceId(srv.id)}
                            className="w-full text-left block cursor-pointer"
                          >
                            <ServiceCoverImage
                              src={srv.images[0]}
                              title={srv.title}
                              category={srv.category}
                              className="aspect-[4/3] w-full"
                            />
                          </button>

                          {/* Service Details */}
                          <div className="p-4 space-y-2">
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span className="font-medium text-[#059669]">{srv.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 truncate">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="truncate">{srv.location}</span>
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => setActiveServiceId(srv.id)}
                              className="text-left block w-full cursor-pointer"
                            >
                              <h3 className="font-display text-base font-bold text-[#064E3B] leading-snug line-clamp-2 hover:text-[#059669] transition-colors">
                                {srv.title}
                              </h3>
                            </button>

                            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                              {srv.description}
                            </p>
                          </div>
                        </div>

                        {/* Footer Price & Social Actions */}
                        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between gap-2 bg-gray-50/50">
                          <div>
                            <div className="font-display text-base font-bold text-[#064E3B] tabular-nums">
                              {formatKz(srv.priceKz)}
                            </div>
                            <div className="text-[11px] text-gray-500">{srv.priceUnit}</div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (!currentUser) {
                                  handleRequireAuth();
                                  return;
                                }
                                toggleLike(srv.id);
                              }}
                              aria-label="Gostar deste serviço"
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                isLiked
                                  ? 'bg-emerald-50 border-[#059669]/40 text-[#064E3B]'
                                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                              }`}
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${
                                  isLiked ? 'fill-[#059669] text-[#059669]' : ''
                                }`}
                              />
                              <span className="tabular-nums">{srv.likes.length}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setActiveServiceId(srv.id)}
                              aria-label="Comentários"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span className="tabular-nums">{srv.comments.length}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setActiveServiceId(srv.id)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Ver mais
                            </button>
                          </div>
                        </div>
                      </article>

                      {/* In-feed Partner Ad Banner after 2nd service card */}
                      {index === 1 &&
                        infeedBanners.map((banner) => (
                          <AdBannerCard key={banner.id} banner={banner} />
                        ))}
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sidebar: Partner Ads & Publish CTA */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#059669]">Para Prestadores</p>
                <h3 className="font-display text-lg font-bold text-[#064E3B]">
                  Divulgue o seu trabalho na PROLINK
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Ative um plano semanal ou mensal em Kwanza e receba pedidos de clientes em toda Angola.
                </p>
              </div>
              <div className="text-xs text-gray-600 space-y-1.5 pt-2 border-t border-gray-100 tabular-nums">
                <div className="flex justify-between">
                  <span>Pessoa Singular (7 dias)</span>
                  <span className="font-semibold text-[#064E3B]">2.000 Kz</span>
                </div>
                <div className="flex justify-between">
                  <span>Empresa (7 dias)</span>
                  <span className="font-semibold text-[#064E3B]">5.000 Kz</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('plans')}
                className="w-full py-2.5 px-4 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Ver Planos e Pagamentos
              </button>
            </div>

            {sidebarBanners.map((banner) => (
              <AdBannerCard key={banner.id} banner={banner} />
            ))}
          </aside>
        </div>
      </div>

      {/* Modals */}
      {activeService && activeServiceProvider && (
        <ServiceDetailModal
          service={activeService}
          provider={activeServiceProvider}
          onClose={() => setActiveServiceId(null)}
          onOpenProvider={(prov) => {
            setActiveServiceId(null);
            setActiveProviderId(prov.id);
          }}
          onRequireAuth={handleRequireAuth}
        />
      )}

      {activeProvider && (
        <ProviderProfileModal
          provider={activeProvider}
          services={activeProviderServices}
          onClose={() => setActiveProviderId(null)}
          onSelectService={(srv) => {
            setActiveProviderId(null);
            setActiveServiceId(srv.id);
          }}
          onRequireAuth={handleRequireAuth}
        />
      )}
    </div>
  );
}
