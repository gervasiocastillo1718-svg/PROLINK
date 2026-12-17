import React, { useState } from 'react';
import { AlertCircle, Clock, Lock, Upload, X } from 'lucide-react';
import { AppView } from '../types';
import { useProlink } from '../context/ProlinkContext';
import {
  ANGOLA_LOCATIONS,
  SERVICE_CATEGORIES,
  getDaysRemaining,
  isPlanActive,
  readFileAsDataUrl,
} from '../utils/format';

interface PublishServiceViewProps {
  onNavigate: (view: AppView) => void;
}

export function PublishServiceView({ onNavigate }: PublishServiceViewProps) {
  const { currentUser, createService } = useProlink();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(SERVICE_CATEGORIES[0]);
  const [location, setLocation] = useState(currentUser?.location || ANGOLA_LOCATIONS[0]);
  const [priceKz, setPriceKz] = useState('');
  const [priceUnit, setPriceUnit] = useState('por serviço');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState('');

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center space-y-4">
          <Lock className="w-10 h-10 text-[#059669] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#064E3B]">
            Inicie sessão para publicar um serviço
          </h1>
          <p className="text-sm text-gray-600">
            Crie uma conta Pessoa Singular ou Conta Empresa para anunciar os seus serviços em Angola.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="px-6 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Entrar ou Registar
          </button>
        </div>
      </div>
    );
  }

  const active = isPlanActive(currentUser);
  const daysLeft = getDaysRemaining(currentUser.planExpiresAt);

  if (!active) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center space-y-5">
          {currentUser.planStatus === 'pending' ? (
            <>
              <Clock className="w-10 h-10 text-amber-600 mx-auto" />
              <h1 className="font-display text-2xl font-bold text-[#064E3B]">
                Conta Aguardando Validação
              </h1>
              <p className="text-sm text-gray-600 leading-relaxed">
                O seu comprovativo de pagamento foi recebido e está a ser verificado pela administração da PROLINK. Assim que for aprovado, a publicação de serviços será desbloqueada automaticamente.
              </p>
            </>
          ) : (
            <>
              <AlertCircle className="w-10 h-10 text-[#059669] mx-auto" />
              <h1 className="font-display text-2xl font-bold text-[#064E3B]">
                Plano de Publicidade Necessário
              </h1>
              <p className="text-sm text-gray-600 leading-relaxed">
                {currentUser.planStatus === 'rejected'
                  ? 'O seu último comprovativo foi rejeitado. Por favor envie um novo comprovativo válido na página de Planos e Pagamentos.'
                  : 'Para publicar anúncios de serviços na PROLINK é necessário contratar um Plano Semanal (7 dias) ou Plano Mensal (30 dias).'}
              </p>
            </>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('plans')}
              className="px-6 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Ir para Planos e Pagamentos
            </button>
            <button
              type="button"
              onClick={() => onNavigate('feed')}
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Voltar ao Feed
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      const urls = await Promise.all(files.slice(0, 3).map(readFileAsDataUrl));
      setImages((prev) => [...prev, ...urls].slice(0, 3));
    } catch {
      setError('Falha ao processar imagem.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const numericPrice = Number(priceKz);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Indique um preço válido em Kwanza (Kz).');
      return;
    }

    const res = createService({
      title,
      description,
      category,
      priceKz: numericPrice,
      priceUnit,
      location,
      images,
    });

    if (!res.ok) {
      setError(res.message || 'Erro ao publicar serviço.');
      return;
    }
    onNavigate('feed');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-medium text-[#064E3B]">
          Plano {currentUser.planTier === 'monthly' ? 'Mensal' : 'Semanal'} ativo
        </span>
        <span className="font-semibold text-[#059669] tabular-nums">
          {currentUser.role === 'admin' ? 'Acesso Administrativo' : `${daysLeft} dias restantes`}
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#064E3B]">
            Publicar Novo Serviço
          </h1>
          <p className="text-sm text-gray-600">
            Apresente o seu serviço com clareza, preço em Kz e imagens reais do trabalho.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Título do serviço
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex.: Instalação de Painéis Solares e Inversores Residenciais"
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#059669]"
            >
              {SERVICE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Localização de atendimento
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#059669]"
            >
              {ANGOLA_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Preço base (Kz)
            </label>
            <input
              type="number"
              min={100}
              required
              value={priceKz}
              onChange={(e) => setPriceKz(e.target.value)}
              placeholder="25000"
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Unidade de cobrança
            </label>
            <input
              type="text"
              value={priceUnit}
              onChange={(e) => setPriceUnit(e.target.value)}
              placeholder="por projeto / por hora / por dia"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Descrição detalhada
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explique o que está incluído, prazos médios de entrega e diferenciais do seu serviço..."
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Imagens do trabalho (até 3 fotos)
          </label>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#064E3B] bg-[#F3F4F6] hover:bg-gray-200 border border-gray-300 rounded-lg cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Adicionar fotografias</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>

          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-3 pt-2">
              {images.map((img, i) => (
                <div key={i} className="relative rounded-lg overflow-hidden border border-gray-200">
                  <img src={img} alt="Trabalho" className="aspect-[4/3] w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label="Remover imagem"
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/70 text-white rounded-full flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Publicar Serviço na PROLINK
          </button>
          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
