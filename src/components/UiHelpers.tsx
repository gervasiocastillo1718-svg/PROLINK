import React, { useState } from 'react';
import { ArrowUpRight, Briefcase, Building2, User as UserIcon, Wrench } from 'lucide-react';
import { AccountType, AdBanner } from '../types';
import { getInitials } from '../utils/format';

export function Avatar({
  name,
  src,
  accountType,
  size = 'md',
}: {
  name: string;
  src?: string;
  accountType: AccountType;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  }[size];

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClasses} rounded-full object-cover border border-gray-200 shrink-0 bg-white`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClasses} rounded-full shrink-0 flex items-center justify-center font-display font-semibold tracking-tight ${
        accountType === 'company'
          ? 'bg-[#064E3B] text-white'
          : 'bg-emerald-100 text-[#064E3B] border border-emerald-200'
      }`}
    >
      {getInitials(name)}
    </div>
  );
}

export function ServiceCoverImage({
  src,
  title,
  category,
  className = 'aspect-[4/3] w-full',
}: {
  src?: string;
  title: string;
  category: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (src && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-gray-100 ${className}`}>
        <img
          src={src}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  const Icon =
    category === 'Mecânica'
      ? Wrench
      : category === 'Construção'
      ? Building2
      : Briefcase;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#059669] flex flex-col justify-between p-5 text-white ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-emerald-100 tracking-wide">
          {category}
        </span>
        <Icon className="w-5 h-5 text-emerald-200/80" />
      </div>
      <div>
        <p className="font-display text-lg font-semibold leading-snug line-clamp-2 text-white">
          {title}
        </p>
      </div>
    </div>
  );
}

export function AdBannerCard({ banner }: { banner: AdBanner }) {
  const [imgError, setImgError] = useState(false);

  if (banner.position === 'top') {
    return (
      <aside
        aria-label={`Publicidade de ${banner.partnerName}`}
        className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                <span>Parceiro Patrocinado</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#064E3B] font-semibold">{banner.partnerName}</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#064E3B] leading-snug text-balance">
                {banner.headline}
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
                {banner.description}
              </p>
            </div>
            <div>
              <a
                href={banner.targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap"
              >
                <span>{banner.ctaText}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-5 min-h-[180px] relative bg-[#064E3B]">
            {banner.imageUrl && !imgError ? (
              <img
                src={banner.imageUrl}
                alt={banner.partnerName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full p-6 flex flex-col justify-end bg-gradient-to-br from-[#064E3B] to-[#059669] text-white">
                <p className="text-xs text-emerald-100">Campanha Oficial</p>
                <p className="font-display text-2xl font-bold mt-1">{banner.partnerName}</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    );
  }

  if (banner.position === 'sidebar') {
    const isDeep = banner.accentTone === 'deep';
    return (
      <aside
        aria-label={`Publicidade de ${banner.partnerName}`}
        className={`rounded-xl border overflow-hidden ${
          isDeep
            ? 'bg-[#064E3B] text-white border-[#064E3B]'
            : 'bg-white text-gray-900 border-gray-200'
        }`}
      >
        {banner.imageUrl && !imgError && (
          <div className="aspect-[16/9] w-full overflow-hidden bg-gray-100">
            <img
              src={banner.imageUrl}
              alt={banner.partnerName}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="p-5 space-y-3">
          <div
            className={`flex items-center gap-2 text-xs font-medium ${
              isDeep ? 'text-emerald-200' : 'text-gray-500'
            }`}
          >
            <span>Publicidade</span>
            <span aria-hidden="true">·</span>
            <span className={isDeep ? 'text-white font-semibold' : 'text-[#064E3B] font-semibold'}>
              {banner.partnerName}
            </span>
          </div>
          <h3
            className={`font-display text-lg font-bold leading-snug ${
              isDeep ? 'text-white' : 'text-[#064E3B]'
            }`}
          >
            {banner.headline}
          </h3>
          <p className={`text-sm leading-relaxed ${isDeep ? 'text-emerald-100' : 'text-gray-600'}`}>
            {banner.description}
          </p>
          <a
            href={banner.targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-1.5 w-full px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
              isDeep
                ? 'bg-white text-[#064E3B] hover:bg-emerald-50'
                : 'bg-[#059669] text-white hover:bg-[#047857]'
            }`}
          >
            <span>{banner.ctaText}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </aside>
    );
  }

  // infeed banner
  return (
    <aside
      aria-label={`Publicidade de ${banner.partnerName}`}
      className="col-span-full bg-white border border-emerald-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
    >
      <div className="flex items-start gap-4">
        {banner.imageUrl && !imgError ? (
          <img
            src={banner.imageUrl}
            alt={banner.partnerName}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-20 h-16 rounded-lg object-cover shrink-0 border border-gray-200"
          />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-[#059669]">
            <Building2 className="w-6 h-6" />
          </div>
        )}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>Espaço Patrocinado</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#064E3B]">{banner.partnerName}</span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-bold text-[#064E3B]">
            {banner.headline}
          </h3>
          <p className="text-sm text-gray-600">{banner.description}</p>
        </div>
      </div>
      <a
        href={banner.targetUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap shrink-0"
      >
        <span>{banner.ctaText}</span>
        <ArrowUpRight className="w-4 h-4" />
      </a>
    </aside>
  );
}

export function AccountTypeLabel({ type }: { type: AccountType }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-gray-600">
      {type === 'company' ? (
        <>
          <Building2 className="w-3.5 h-3.5 text-[#059669]" />
          <span>Empresa</span>
        </>
      ) : (
        <>
          <UserIcon className="w-3.5 h-3.5 text-[#059669]" />
          <span>Pessoa Singular</span>
        </>
      )}
    </span>
  );
}
