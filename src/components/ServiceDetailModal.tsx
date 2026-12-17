import React, { useState } from 'react';
import {
  Heart,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Star,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { ServicePost, User } from '../types';
import { useProlink } from '../context/ProlinkContext';
import { formatDatePt, formatKz } from '../utils/format';
import { AccountTypeLabel, Avatar, ServiceCoverImage } from './UiHelpers';

interface ServiceDetailModalProps {
  service: ServicePost;
  provider: User;
  onClose: () => void;
  onOpenProvider: (provider: User) => void;
  onRequireAuth: () => void;
}

export function ServiceDetailModal({
  service,
  provider,
  onClose,
  onOpenProvider,
  onRequireAuth,
}: ServiceDetailModalProps) {
  const { currentUser, toggleLike, toggleFollow, addComment } = useProlink();
  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [feedbackError, setFeedbackError] = useState('');

  const isLiked = currentUser ? service.likes.includes(currentUser.id) : false;
  const isFollowing = currentUser ? currentUser.following.includes(provider.id) : false;
  const isOwn = currentUser?.id === provider.id;

  const handleLike = () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    toggleLike(service.id);
  };

  const handleFollow = () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    toggleFollow(provider.id);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    const res = addComment(service.id, commentText, rating);
    if (!res.ok) {
      setFeedbackError(res.message || 'Erro ao enviar comentário.');
      return;
    }
    setFeedbackError('');
    setCommentText('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={service.title}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-gray-200 max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>{service.category}</span>
              <span aria-hidden="true">·</span>
              <span>{service.location}</span>
              <span aria-hidden="true">·</span>
              <span>Publicado em {formatDatePt(service.createdAt)}</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#064E3B] truncate mt-0.5">
              {service.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl overflow-hidden border border-gray-200">
                <ServiceCoverImage
                  src={service.images[0]}
                  title={service.title}
                  category={service.category}
                  className="aspect-[16/10] w-full"
                />
              </div>

              {service.images.length > 1 && (
                <div className="grid grid-cols-3 gap-3">
                  {service.images.slice(1).map((imgUrl, idx) => (
                    <img
                      key={idx}
                      src={imgUrl}
                      alt={`${service.title} ${idx + 2}`}
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover rounded-lg border border-gray-200"
                    />
                  ))}
                </div>
              )}

              <div className="space-y-2 pt-2">
                <h3 className="font-display text-base font-semibold text-[#064E3B]">
                  Descrição do Serviço
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {service.description}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#F3F4F6] rounded-xl p-5 space-y-3 border border-gray-200">
                <div className="text-xs text-gray-600 font-medium">Valor estimado</div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-2xl font-bold text-[#064E3B] tabular-nums">
                    {formatKz(service.priceKz)}
                  </span>
                  <span className="text-xs text-gray-500">{service.priceUnit}</span>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleLike}
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                      isLiked
                        ? 'bg-emerald-50 border-[#059669] text-[#064E3B]'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#059669] text-[#059669]' : ''}`} />
                    <span className="tabular-nums">Gostar ({service.likes.length})</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl p-5 border border-gray-200 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenProvider(provider)}
                    className="flex items-center gap-3 text-left group cursor-pointer"
                  >
                    <Avatar
                      name={provider.name}
                      src={provider.avatarUrl}
                      accountType={provider.accountType}
                      size="md"
                    />
                    <div>
                      <p className="font-display font-semibold text-[#064E3B] group-hover:text-[#059669] transition-colors">
                        {provider.name}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                        <AccountTypeLabel type={provider.accountType} />
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{provider.followers.length} seguidores</span>
                      </div>
                    </div>
                  </button>
                </div>

                {!isOwn && (
                  <button
                    type="button"
                    onClick={handleFollow}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                      isFollowing
                        ? 'bg-emerald-50 text-[#064E3B] border border-[#059669]/40 hover:bg-emerald-100'
                        : 'bg-[#059669] text-white hover:bg-[#047857]'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>A seguir prestador</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Seguir prestador</span>
                      </>
                    )}
                  </button>
                )}

                <div className="pt-3 border-t border-gray-100 space-y-2 text-sm text-gray-700">
                  <p className="text-xs font-semibold text-gray-500">Contactos diretos para contratação</p>
                  <a
                    href={`tel:${provider.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2.5 hover:text-[#059669] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#059669] shrink-0" />
                    <span className="tabular-nums">{provider.phone}</span>
                  </a>
                  <a
                    href={`mailto:${provider.email}`}
                    className="flex items-center gap-2.5 hover:text-[#059669] transition-colors truncate"
                  >
                    <Mail className="w-4 h-4 text-[#059669] shrink-0" />
                    <span className="truncate">{provider.email}</span>
                  </a>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>
                      {provider.address ? `${provider.address} · ${provider.location}` : provider.location}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Secção de Comentários e Avaliações */}
          <div className="pt-6 border-t border-gray-200 space-y-5">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#059669]" />
              <h3 className="font-display text-lg font-bold text-[#064E3B]">
                Dúvidas e Avaliações ({service.comments.length})
              </h3>
            </div>

            <form onSubmit={handleSubmitComment} className="bg-[#F3F4F6] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-gray-700">
                  Classificação (opcional):
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} estrelas`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= rating ? 'fill-amber-400 text-amber-500' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={
                    currentUser
                      ? 'Escreva uma dúvida, pedido de orçamento ou avaliação...'
                      : 'Inicie sessão para deixar um comentário ou avaliação'
                  }
                  className="flex-1 bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#059669]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Publicar</span>
                </button>
              </div>
              {feedbackError && (
                <p className="text-xs text-red-600 font-medium">{feedbackError}</p>
              )}
            </form>

            {service.comments.length === 0 ? (
              <p className="text-sm text-gray-500 py-2">
                Ainda não existem comentários neste serviço. Seja o primeiro a perguntar ou avaliar.
              </p>
            ) : (
              <div className="space-y-3">
                {service.comments.map((cmt) => (
                  <div
                    key={cmt.id}
                    className="bg-white border border-gray-200 rounded-xl p-4 flex items-start gap-3"
                  >
                    <Avatar
                      name={cmt.userName}
                      src={cmt.userAvatar}
                      accountType={cmt.userAccountType}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-semibold text-[#064E3B]">{cmt.userName}</span>
                          <span className="text-xs text-gray-400">·</span>
                          <span className="text-xs text-gray-500">{formatDatePt(cmt.createdAt)}</span>
                        </div>
                        {cmt.rating && (
                          <div className="flex items-center gap-0.5 text-xs text-amber-600 font-medium">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            <span className="tabular-nums">{cmt.rating}.0</span>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 mt-1 leading-relaxed">{cmt.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
