import React from 'react';
import { Building2, Mail, MapPin, Phone, UserCheck, UserPlus, X } from 'lucide-react';
import { ServicePost, User } from '../types';
import { useProlink } from '../context/ProlinkContext';
import { formatKz } from '../utils/format';
import { AccountTypeLabel, Avatar, ServiceCoverImage } from './UiHelpers';

interface ProviderProfileModalProps {
  provider: User;
  services: ServicePost[];
  onClose: () => void;
  onSelectService: (service: ServicePost) => void;
  onRequireAuth: () => void;
}

export function ProviderProfileModal({
  provider,
  services,
  onClose,
  onSelectService,
  onRequireAuth,
}: ProviderProfileModalProps) {
  const { currentUser, toggleFollow } = useProlink();
  const isFollowing = currentUser ? currentUser.following.includes(provider.id) : false;
  const isOwn = currentUser?.id === provider.id;

  const handleFollow = () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    toggleFollow(provider.id);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Perfil de ${provider.name}`}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-gray-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <Avatar
              name={provider.name}
              src={provider.avatarUrl}
              accountType={provider.accountType}
              size="xl"
            />
            <div className="space-y-1.5">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#064E3B]">
                {provider.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                <AccountTypeLabel type={provider.accountType} />
                <span aria-hidden="true">·</span>
                <span>{provider.location}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#064E3B] tabular-nums">
                  {provider.followers.length} seguidores
                </span>
              </div>
              <p className="text-sm text-gray-700">
                {provider.accountType === 'company' ? provider.sector : provider.profession}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar perfil"
            className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F3F4F6] p-4 rounded-xl border border-gray-200">
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#059669]" />
                <span className="tabular-nums">{provider.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#059669]" />
                <span className="truncate">{provider.email}</span>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-700">
              {provider.nif && (
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#059669]" />
                  <span className="font-mono text-xs">NIF: {provider.nif}</span>
                </div>
              )}
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                <span>{provider.address || provider.location}</span>
              </div>
            </div>
          </div>

          {!isOwn && (
            <button
              type="button"
              onClick={handleFollow}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                isFollowing
                  ? 'bg-emerald-50 text-[#064E3B] border border-[#059669]/40 hover:bg-emerald-100'
                  : 'bg-[#059669] text-white hover:bg-[#047857]'
              }`}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>A seguir ({provider.followers.length})</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Seguir prestador ({provider.followers.length})</span>
                </>
              )}
            </button>
          )}

          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-[#064E3B]">
              Serviços publicados ({services.length})
            </h3>
            {services.length === 0 ? (
              <p className="text-sm text-gray-500">
                Este prestador ainda não publicou serviços.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => onSelectService(srv)}
                    className="text-left bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-[#059669] transition-colors cursor-pointer"
                  >
                    <ServiceCoverImage
                      src={srv.images[0]}
                      title={srv.title}
                      category={srv.category}
                      className="aspect-[16/9] w-full"
                    />
                    <div className="p-4 space-y-1">
                      <div className="text-xs text-gray-500">
                        {srv.category} · {srv.location}
                      </div>
                      <p className="font-display font-semibold text-[#064E3B] line-clamp-1">
                        {srv.title}
                      </p>
                      <p className="text-sm font-bold text-[#059669] tabular-nums">
                        {formatKz(srv.priceKz)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
