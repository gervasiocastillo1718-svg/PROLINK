import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Clock,
  KeyRound,
  LogOut,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppView } from '../types';
import { useProlink } from '../context/ProlinkContext';
import {
  ANGOLA_LOCATIONS,
  formatDatePt,
  formatKz,
  getDaysRemaining,
  isPlanActive,
  readFileAsDataUrl,
} from '../utils/format';
import { AccountTypeLabel, Avatar } from './UiHelpers';

interface AccountSettingsViewProps {
  onNavigate: (view: AppView) => void;
}

export function AccountSettingsView({ onNavigate }: AccountSettingsViewProps) {
  const {
    currentUser,
    services,
    updateProfile,
    changePassword,
    updateNotifications,
    deleteService,
    logout,
  } = useProlink();

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#064E3B]">
          Inicie sessão para aceder às definições
        </h1>
        <button
          type="button"
          onClick={() => onNavigate('auth')}
          className="px-5 py-2.5 bg-[#059669] text-white text-sm font-semibold rounded-lg cursor-pointer"
        >
          Entrar na PROLINK
        </button>
      </div>
    );
  }

  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone);
  const [location, setLocation] = useState(currentUser.location);
  const [profession, setProfession] = useState(currentUser.profession || '');
  const [nif, setNif] = useState(currentUser.nif || '');
  const [sector, setSector] = useState(currentUser.sector || '');
  const [address, setAddress] = useState(currentUser.address || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl);
  const [profileMsg, setProfileMsg] = useState('');

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const daysLeft = getDaysRemaining(currentUser.planExpiresAt);
  const planIsActive = isPlanActive(currentUser);
  const myServices = services.filter((s) => s.providerId === currentUser.id);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setAvatarUrl(dataUrl);
      updateProfile({ avatarUrl: dataUrl });
      setProfileMsg('Fotografia / logótipo atualizado.');
    } catch {
      setProfileMsg('Erro ao carregar imagem.');
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateProfile({
      name,
      phone,
      location,
      avatarUrl,
      ...(currentUser.accountType === 'personal'
        ? { profession }
        : { nif, sector, address }),
    });
    setProfileMsg(res.message || 'Perfil guardado.');
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      setPwdMsg({ ok: false, text: 'As novas palavras-passe não coincidem.' });
      return;
    }
    const res = changePassword(currentPwd, newPwd);
    setPwdMsg({ ok: res.ok, text: res.message || '' });
    if (res.ok) {
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Summary */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Avatar
            name={currentUser.name}
            src={avatarUrl}
            accountType={currentUser.accountType}
            size="xl"
          />
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-[#064E3B]">
              {currentUser.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
              <AccountTypeLabel type={currentUser.accountType} />
              <span aria-hidden="true">·</span>
              <span>{currentUser.email}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{currentUser.followers.length} seguidores</span>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] hover:underline cursor-pointer pt-1">
              <Upload className="w-3.5 h-3.5" />
              <span>
                {currentUser.accountType === 'company' ? 'Alterar logótipo' : 'Alterar foto'}
              </span>
              <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
            </label>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            onNavigate('feed');
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Terminar sessão</span>
        </button>
      </div>

      {/* Advertising Plan Status */}
      <section className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#064E3B]">
              Estado do Plano de Publicidade
            </h2>
            <p className="text-sm text-gray-600">
              A publicação de novos serviços requer um plano semanal ou mensal validado.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('plans')}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {planIsActive ? 'Gerir / Renovar Plano' : 'Ativar Plano Agora'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-gray-100">
          <div className="bg-[#F3F4F6] rounded-xl p-4">
            <div className="text-xs text-gray-500">Estado atual</div>
            <div className="mt-1 flex items-center gap-2 font-semibold text-sm">
              {planIsActive ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                  <span className="text-[#064E3B]">Ativo</span>
                </>
              ) : currentUser.planStatus === 'pending' ? (
                <>
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span className="text-amber-700">Aguardando validação</span>
                </>
              ) : currentUser.planStatus === 'rejected' ? (
                <>
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span className="text-red-700">Comprovativo rejeitado</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-700">Inativo</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-[#F3F4F6] rounded-xl p-4">
            <div className="text-xs text-gray-500">Plano contratado</div>
            <div className="mt-1 font-semibold text-sm text-[#064E3B]">
              {currentUser.planTier === 'weekly'
                ? 'Plano Semanal (7 dias)'
                : currentUser.planTier === 'monthly'
                ? 'Plano Mensal (30 dias)'
                : 'Nenhum selecionado'}
            </div>
          </div>

          <div className="bg-[#F3F4F6] rounded-xl p-4">
            <div className="text-xs text-gray-500">Validade e dias restantes</div>
            <div className="mt-1 font-semibold text-sm text-[#064E3B] tabular-nums">
              {planIsActive
                ? `${daysLeft} ${daysLeft === 1 ? 'dia restante' : 'dias restantes'} (até ${formatDatePt(
                    currentUser.planExpiresAt
                  )})`
                : '0 dias restantes'}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Edit Profile */}
        <form
          onSubmit={handleProfileSave}
          className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-[#064E3B]">
            Dados do Perfil
          </h2>

          {profileMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-[#064E3B]">
              {profileMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {currentUser.accountType === 'company' ? 'Nome da empresa' : 'Nome completo'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Província / Município
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#059669]"
              >
                {ANGOLA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {currentUser.accountType === 'personal' ? (
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Profissão / Área de atuação
                </label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">NIF</label>
                  <input
                    type="text"
                    value={nif}
                    onChange={(e) => setNif(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Setor de atividade
                  </label>
                  <input
                    type="text"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Endereço físico
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>
              </>
            )}
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Guardar Alterações
          </button>
        </form>

        {/* Password & Notifications */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handlePasswordSave}
            className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#059669]" />
              <h2 className="font-display text-lg font-bold text-[#064E3B]">
                Alterar Palavra-passe
              </h2>
            </div>

            {pwdMsg && (
              <div
                className={`p-3 rounded-lg text-xs font-medium border ${
                  pwdMsg.ok
                    ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {pwdMsg.text}
              </div>
            )}

            <input
              type="password"
              required
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder="Palavra-passe atual"
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="Nova palavra-passe (mín. 6)"
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder="Confirmar nova palavra-passe"
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#064E3B] hover:bg-[#053e2f] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Atualizar Palavra-passe
            </button>
          </form>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#059669]" />
              <h2 className="font-display text-lg font-bold text-[#064E3B]">
                Gerir Notificações
              </h2>
            </div>
            <div className="space-y-3 text-sm">
              {[
                { key: 'comments', label: 'Novos comentários nos meus serviços' },
                { key: 'followers', label: 'Novos seguidores no perfil' },
                { key: 'planAlerts', label: 'Alertas de validação e expiração de plano' },
                { key: 'partnerUpdates', label: 'Oportunidades de empresas parceiras' },
              ].map((item) => {
                const k = item.key as keyof typeof currentUser.notifications;
                return (
                  <label
                    key={item.key}
                    className="flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="text-gray-700">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={currentUser.notifications[k]}
                      onChange={(e) =>
                        updateNotifications({
                          ...currentUser.notifications,
                          [k]: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#059669] rounded"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* User's Published Services */}
      <section className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#064E3B]">
            Os Meus Serviços Publicados ({myServices.length})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('publish')}
            className="text-sm font-semibold text-[#059669] hover:underline cursor-pointer"
          >
            + Novo serviço
          </button>
        </div>

        {myServices.length === 0 ? (
          <p className="text-sm text-gray-500">
            Ainda não publicou nenhum serviço na plataforma.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {myServices.map((srv) => (
              <div
                key={srv.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-[#064E3B]">{srv.title}</p>
                  <p className="text-xs text-gray-500">
                    {srv.category} · {srv.location} ·{' '}
                    <span className="font-semibold text-[#059669] tabular-nums">
                      {formatKz(srv.priceKz)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteService(srv.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remover</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
