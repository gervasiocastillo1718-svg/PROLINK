import React, { useState } from 'react';
import {
  Check,
  Eye,
  FileText,
  Lock,
  Megaphone,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { AdBanner, BannerPosition, PaymentReceipt, PlanTier, ReceiptStatus } from '../types';
import { useProlink } from '../context/ProlinkContext';
import {
  formatDatePt,
  formatKz,
  getDaysRemaining,
  readFileAsDataUrl,
} from '../utils/format';

type AdminTab = 'receipts' | 'users' | 'banners';

export function AdminBackofficeView() {
  const {
    users,
    services,
    receipts,
    banners,
    currentUser,
    login,
    quickLoginById,
    approveReceipt,
    rejectReceipt,
    toggleUserSuspended,
    setUserPlanAdmin,
    saveBanner,
    toggleBannerActive,
    deleteBanner,
  } = useProlink();

  const [adminTab, setAdminTab] = useState<AdminTab>('receipts');
  const [receiptFilter, setReceiptFilter] = useState<'all' | ReceiptStatus>('pending');
  const [userSearch, setUserSearch] = useState('');
  const [previewReceipt, setPreviewReceipt] = useState<PaymentReceipt | null>(null);
  const [rejectModalReceipt, setRejectModalReceipt] = useState<PaymentReceipt | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Admin Login Gate state
  const [admEmail, setAdmEmail] = useState('admin@prolink.ao');
  const [admPass, setAdmPass] = useState('');
  const [admErr, setAdmErr] = useState('');

  // Banner editor state
  const [editingBannerId, setEditingBannerId] = useState<string | undefined>(undefined);
  const [bPartner, setBPartner] = useState('');
  const [bHeadline, setBHeadline] = useState('');
  const [bDesc, setBDesc] = useState('');
  const [bCta, setBCta] = useState('Saber mais');
  const [bUrl, setBUrl] = useState('https://prolink.ao');
  const [bPos, setBPos] = useState<BannerPosition>('top');
  const [bTone, setBTone] = useState<'emerald' | 'deep' | 'slate'>('emerald');
  const [bImage, setBImage] = useState('');
  const [bActive, setBActive] = useState(true);
  const [showBannerForm, setShowBannerForm] = useState(false);

  if (!currentUser || currentUser.role !== 'admin') {
    const handleAdminAuth = (e: React.FormEvent) => {
      e.preventDefault();
      setAdmErr('');
      const res = login(admEmail, admPass);
      if (!res.ok) {
        setAdmErr(res.message || 'Credenciais inválidas.');
      }
    };

    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#059669]">
              <Lock className="w-4 h-4" />
              <span>Área Restrita</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#064E3B]">
              Painel de Administração (Back-office)
            </h1>
            <p className="text-sm text-gray-600">
              Inicie sessão com uma conta de administrador para aprovar comprovativos, gerir utilizadores e configurar banners de parceiros.
            </p>
          </div>

          {admErr && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {admErr}
            </div>
          )}

          <form onSubmit={handleAdminAuth} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                E-mail de administrador
              </label>
              <input
                type="email"
                required
                value={admEmail}
                onChange={(e) => setAdmEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Palavra-passe
              </label>
              <input
                type="password"
                required
                value={admPass}
                onChange={(e) => setAdmPass(e.target.value)}
                placeholder="admin123"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#064E3B] hover:bg-[#053e2f] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Aceder ao Back-office
            </button>
          </form>

          <div className="pt-4 border-t border-gray-100 space-y-2">
            <p className="text-xs text-gray-500">
              Para demonstração imediata do painel administrativo:
            </p>
            <button
              type="button"
              onClick={() => quickLoginById('user-admin')}
              className="w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#064E3B] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Entrar como Administrador PROLINK (admin@prolink.ao)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = receipts.filter((r) => r.status === 'pending').length;
  const approvedCount = receipts.filter((r) => r.status === 'approved').length;
  const rejectedCount = receipts.filter((r) => r.status === 'rejected').length;

  const filteredReceipts = receipts.filter((r) =>
    receiptFilter === 'all' ? true : r.status === receiptFilter
  );

  const filteredUsers = users
    .filter((u) => u.role !== 'admin')
    .filter((u) => {
      const q = userSearch.trim().toLowerCase();
      if (!q) return true;
      return `${u.name} ${u.email} ${u.location} ${u.nif || ''}`.toLowerCase().includes(q);
    });

  const openNewBannerForm = () => {
    setEditingBannerId(undefined);
    setBPartner('');
    setBHeadline('');
    setBDesc('');
    setBCta('Saber mais');
    setBUrl('https://prolink.ao');
    setBPos('top');
    setBTone('emerald');
    setBImage('');
    setBActive(true);
    setShowBannerForm(true);
  };

  const openEditBannerForm = (b: AdBanner) => {
    setEditingBannerId(b.id);
    setBPartner(b.partnerName);
    setBHeadline(b.headline);
    setBDesc(b.description);
    setBCta(b.ctaText);
    setBUrl(b.targetUrl);
    setBPos(b.position);
    setBTone(b.accentTone);
    setBImage(b.imageUrl);
    setBActive(b.active);
    setShowBannerForm(true);
  };

  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setBImage(dataUrl);
    } catch {
      // ignore
    }
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    saveBanner({
      id: editingBannerId,
      partnerName: bPartner,
      headline: bHeadline,
      description: bDesc,
      ctaText: bCta,
      targetUrl: bUrl,
      position: bPos,
      imageUrl: bImage,
      accentTone: bTone,
      active: bActive,
    });
    setShowBannerForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & KPI Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
            <ShieldCheck className="w-4 h-4" />
            <span>Back-office PROLINK</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#064E3B]">
            Painel de Administração
          </h1>
        </div>

        {/* Section Tabs */}
        <div className="inline-flex items-center gap-1 p-1 bg-white border border-gray-200 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setAdminTab('receipts')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              adminTab === 'receipts'
                ? 'bg-[#059669] text-white'
                : 'text-gray-600 hover:text-[#064E3B]'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span className="tabular-nums">Comprovativos ({pendingCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('users')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              adminTab === 'users'
                ? 'bg-[#059669] text-white'
                : 'text-gray-600 hover:text-[#064E3B]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span className="tabular-nums">
              Utilizadores ({users.filter((u) => u.role !== 'admin').length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('banners')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              adminTab === 'banners'
                ? 'bg-[#059669] text-white'
                : 'text-gray-600 hover:text-[#064E3B]'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span className="tabular-nums">Publicidade ({banners.length})</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="text-xs text-gray-500">Faturas Pendentes</div>
          <div className="font-display text-2xl font-bold text-amber-600 mt-1">
            {pendingCount}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="text-xs text-gray-500">Faturas Aprovadas</div>
          <div className="font-display text-2xl font-bold text-[#059669] mt-1">
            {approvedCount}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="text-xs text-gray-500">Prestadores Ativos</div>
          <div className="font-display text-2xl font-bold text-[#064E3B] mt-1">
            {users.filter((u) => u.role !== 'admin' && u.planStatus === 'active').length}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="text-xs text-gray-500">Banners Parceiros Ativos</div>
          <div className="font-display text-2xl font-bold text-[#064E3B] mt-1">
            {banners.filter((b) => b.active).length}
          </div>
        </div>
      </div>

      {/* TAB 1: RECEIPTS */}
      {adminTab === 'receipts' && (
        <section className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-[#064E3B]">
              Validação de Faturas e Comprovativos
            </h2>
            <div className="inline-flex items-center gap-1 p-1 bg-[#F3F4F6] rounded-lg">
              {[
                { key: 'pending', label: `Pendentes (${pendingCount})` },
                { key: 'approved', label: `Aprovados (${approvedCount})` },
                { key: 'rejected', label: `Rejeitados (${rejectedCount})` },
                { key: 'all', label: 'Todos' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setReceiptFilter(t.key as 'all' | ReceiptStatus)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    receiptFilter === t.key
                      ? 'bg-white text-[#064E3B] shadow-xs'
                      : 'text-gray-600 hover:text-[#064E3B]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {filteredReceipts.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              Não existem comprovativos neste estado.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs text-gray-500">
                    <th className="py-3 pr-4 font-semibold">Prestador</th>
                    <th className="py-3 pr-4 font-semibold">Plano</th>
                    <th className="py-3 pr-4 font-semibold">Método / Ref.</th>
                    <th className="py-3 pr-4 font-semibold text-right">Valor</th>
                    <th className="py-3 pr-4 font-semibold">Comprovativo</th>
                    <th className="py-3 pr-4 font-semibold">Estado</th>
                    <th className="py-3 pl-4 font-semibold text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 tabular-nums">
                  {filteredReceipts.map((rec) => (
                    <tr key={rec.id} className="hover:bg-gray-50/70">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-[#064E3B]">{rec.userName}</div>
                        <div className="text-xs text-gray-500">
                          {rec.accountType === 'company' ? 'Empresa' : 'Pessoa Singular'} ·{' '}
                          {rec.userEmail}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-gray-700">
                        {rec.planTier === 'weekly' ? 'Semanal (7d)' : 'Mensal (30d)'}
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="text-gray-700">
                          {rec.paymentMethod === 'iban' ? 'IBAN' : 'Multicaixa Express'}
                        </div>
                        <div className="font-mono text-xs text-gray-500">{rec.referenceCode}</div>
                      </td>
                      <td className="py-3.5 pr-4 text-right font-semibold text-[#064E3B]">
                        {formatKz(rec.amountKz)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <button
                          type="button"
                          onClick={() => setPreviewReceipt(rec)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] hover:underline cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver ficheiro</span>
                        </button>
                      </td>
                      <td className="py-3.5 pr-4">
                        {rec.status === 'pending' ? (
                          <span className="text-xs font-semibold text-amber-600">
                            Aguardando validação
                          </span>
                        ) : rec.status === 'approved' ? (
                          <span className="text-xs font-semibold text-[#059669]">Aprovado</span>
                        ) : (
                          <span className="text-xs font-semibold text-red-600">Rejeitado</span>
                        )}
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        {rec.status === 'pending' ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => approveReceipt(rec.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Aprovar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectModalReceipt(rec);
                                setRejectReason('');
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Rejeitar</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">
                            {formatDatePt(rec.reviewedAt || rec.createdAt)}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: USERS */}
      {adminTab === 'users' && (
        <section className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-[#064E3B]">
              Gestão de Utilizadores e Planos
            </h2>
            <input
              type="search"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Filtrar por nome, e-mail ou NIF..."
              className="w-full sm:w-72 px-3.5 py-2 text-sm bg-[#F3F4F6] border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#059669]"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500">
                  <th className="py-3 pr-4 font-semibold">Conta</th>
                  <th className="py-3 pr-4 font-semibold">Tipo / Local</th>
                  <th className="py-3 pr-4 font-semibold">Plano</th>
                  <th className="py-3 pr-4 font-semibold text-right">Serviços</th>
                  <th className="py-3 pl-4 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 tabular-nums">
                {filteredUsers.map((u) => {
                  const srvCount = services.filter((s) => s.providerId === u.id).length;
                  const daysLeft = getDaysRemaining(u.planExpiresAt);
                  return (
                    <tr key={u.id} className="hover:bg-gray-50/70">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-[#064E3B]">{u.name}</div>
                        <div className="text-xs text-gray-500">{u.email}</div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="text-gray-700">
                          {u.accountType === 'company' ? 'Empresa' : 'Pessoa Singular'}
                        </div>
                        <div className="text-xs text-gray-500">{u.location}</div>
                      </td>
                      <td className="py-3.5 pr-4">
                        {u.planStatus === 'active' && daysLeft > 0 ? (
                          <div>
                            <span className="text-xs font-semibold text-[#059669]">
                              Ativo ({u.planTier === 'monthly' ? 'Mensal' : 'Semanal'})
                            </span>
                            <div className="text-xs text-gray-500">{daysLeft} dias restantes</div>
                          </div>
                        ) : u.planStatus === 'pending' ? (
                          <span className="text-xs font-semibold text-amber-600">
                            Aguardando validação
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500">Inativo</span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-medium text-[#064E3B]">
                        {srvCount}
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setUserPlanAdmin(u.id, 'weekly', true)}
                            className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-[#064E3B] rounded-md cursor-pointer"
                          >
                            +7d
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserPlanAdmin(u.id, 'monthly', true)}
                            className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-[#064E3B] rounded-md cursor-pointer"
                          >
                            +30d
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleUserSuspended(u.id)}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                              u.suspended
                                ? 'bg-[#059669] text-white'
                                : 'bg-red-50 text-red-700 hover:bg-red-100'
                            }`}
                          >
                            {u.suspended ? 'Reativar' : 'Suspender'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: PARTNER AD BANNERS */}
      {adminTab === 'banners' && (
        <section className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#064E3B]">
                Banners de Publicidade de Empresas Parceiras
              </h2>
              <p className="text-sm text-gray-600">
                Adicione ou edite campanhas patrocinadas exibidas no topo, barra lateral e entre resultados do feed.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewBannerForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Banner Parceiro</span>
            </button>
          </div>

          {showBannerForm && (
            <form
              onSubmit={handleSaveBanner}
              className="bg-white border border-[#059669] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#064E3B]">
                  {editingBannerId ? 'Editar Banner Parceiro' : 'Adicionar Novo Banner'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowBannerForm(false)}
                  className="text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Empresa Parceira
                  </label>
                  <input
                    type="text"
                    required
                    value={bPartner}
                    onChange={(e) => setBPartner(e.target.value)}
                    placeholder="Ex.: Banco BAI Empresas"
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Posição no Site
                  </label>
                  <select
                    value={bPos}
                    onChange={(e) => setBPos(e.target.value as BannerPosition)}
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#059669]"
                  >
                    <option value="top">Topo do Feed</option>
                    <option value="sidebar">Barra Lateral</option>
                    <option value="infeed">Entre Resultados de Pesquisa</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Título da Campanha
                  </label>
                  <input
                    type="text"
                    required
                    value={bHeadline}
                    onChange={(e) => setBHeadline(e.target.value)}
                    placeholder="Ex.: Crédito PME com taxas competitivas"
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descrição curta
                  </label>
                  <input
                    type="text"
                    required
                    value={bDesc}
                    onChange={(e) => setBDesc(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Texto do Botão (CTA)
                  </label>
                  <input
                    type="text"
                    required
                    value={bCta}
                    onChange={(e) => setBCta(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Link de Destino
                  </label>
                  <input
                    type="url"
                    required
                    value={bUrl}
                    onChange={(e) => setBUrl(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estilo Visual
                  </label>
                  <select
                    value={bTone}
                    onChange={(e) => setBTone(e.target.value as 'emerald' | 'deep' | 'slate')}
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#059669]"
                  >
                    <option value="emerald">Claro com destaque Esmeralda</option>
                    <option value="deep">Verde Escuro Institucional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Imagem do Banner (opcional)
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#F3F4F6] hover:bg-gray-200 border border-gray-300 rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Carregar imagem</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleBannerImageUpload}
                        className="hidden"
                      />
                    </label>
                    {bImage && (
                      <button
                        type="button"
                        onClick={() => setBImage('')}
                        className="text-xs text-red-600 hover:underline cursor-pointer"
                      >
                        Remover imagem
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bActive}
                  onChange={(e) => setBActive(e.target.checked)}
                  className="w-4 h-4 accent-[#059669]"
                />
                <span>Campanha ativa no site</span>
              </label>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Guardar Banner
                </button>
                <button
                  type="button"
                  onClick={() => setShowBannerForm(false)}
                  className="px-4 py-2.5 text-sm font-medium text-gray-600 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {banners.map((b) => (
              <div
                key={b.id}
                className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#059669]">
                      {b.position === 'top'
                        ? 'Topo'
                        : b.position === 'sidebar'
                        ? 'Barra Lateral'
                        : 'Entre Resultados'}
                    </span>
                    <span className={b.active ? 'font-semibold text-[#064E3B]' : 'text-gray-400'}>
                      {b.active ? 'Ativo' : 'Pausado'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-medium">{b.partnerName}</p>
                  <h3 className="font-display text-base font-bold text-[#064E3B]">{b.headline}</h3>
                  <p className="text-sm text-gray-600">{b.description}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditBannerForm(b)}
                      className="px-3 py-1.5 text-xs font-semibold bg-[#F3F4F6] hover:bg-gray-200 text-[#064E3B] rounded-lg cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBannerActive(b.id)}
                      className="px-3 py-1.5 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-[#064E3B] rounded-lg cursor-pointer"
                    >
                      {b.active ? 'Pausar' : 'Ativar'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBanner(b.id)}
                    aria-label="Apagar banner"
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Receipt Preview Modal */}
      {previewReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPreviewReceipt(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#064E3B]">
                  Comprovativo — {previewReceipt.userName}
                </h3>
                <p className="text-xs text-gray-500">
                  {previewReceipt.fileName} · {formatKz(previewReceipt.amountKz)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReceipt(null)}
                className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {previewReceipt.fileDataUrl && previewReceipt.fileType.startsWith('image/') ? (
              <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-50 max-h-[60vh] flex items-center justify-center">
                <img
                  src={previewReceipt.fileDataUrl}
                  alt={previewReceipt.fileName}
                  className="max-h-[58vh] object-contain"
                />
              </div>
            ) : (
              <div className="p-8 bg-[#F3F4F6] rounded-xl text-center space-y-3">
                <FileText className="w-10 h-10 text-[#059669] mx-auto" />
                <p className="text-sm font-medium text-[#064E3B]">{previewReceipt.fileName}</p>
                {previewReceipt.fileDataUrl && (
                  <a
                    href={previewReceipt.fileDataUrl}
                    download={previewReceipt.fileName}
                    className="inline-block px-4 py-2 bg-[#059669] text-white text-xs font-semibold rounded-lg"
                  >
                    Descarregar PDF
                  </a>
                )}
              </div>
            )}

            {previewReceipt.status === 'pending' && (
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    approveReceipt(previewReceipt.id);
                    setPreviewReceipt(null);
                  }}
                  className="px-4 py-2 bg-[#059669] text-white text-sm font-semibold rounded-lg cursor-pointer"
                >
                  Aprovar Fatura
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setRejectModalReceipt(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-[#064E3B]">
              Rejeitar Comprovativo
            </h3>
            <p className="text-sm text-gray-600">
              Indique o motivo da rejeição para que <strong>{rejectModalReceipt.userName}</strong> possa corrigir e enviar novamente.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Ex.: Comprovativo ilegível ou montante inferior ao plano selecionado."
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalReceipt(null)}
                className="px-4 py-2 text-sm text-gray-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  rejectReceipt(rejectModalReceipt.id, rejectReason);
                  setRejectModalReceipt(null);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                Confirmar Rejeição
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
