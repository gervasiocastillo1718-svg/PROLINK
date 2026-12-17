import React, { useState } from 'react';
import { Building2, Upload, User as UserIcon } from 'lucide-react';
import { AppView } from '../types';
import { useProlink } from '../context/ProlinkContext';
import { ANGOLA_LOCATIONS, readFileAsDataUrl } from '../utils/format';

interface AuthViewProps {
  onSuccess: (nextView?: AppView) => void;
}

type AuthTab = 'login' | 'personal' | 'company';

export function AuthView({ onSuccess }: AuthViewProps) {
  const { login, registerPersonal, registerCompany, quickLoginById, users } = useProlink();
  const [tab, setTab] = useState<AuthTab>('login');
  const [error, setError] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Personal state
  const [pName, setPName] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pPassword, setPPassword] = useState('');
  const [pLocation, setPLocation] = useState(ANGOLA_LOCATIONS[0]);
  const [pProfession, setPProfession] = useState('');
  const [pAvatar, setPAvatar] = useState('');

  // Company state
  const [cName, setCName] = useState('');
  const [cNif, setCNif] = useState('');
  const [cSector, setCSector] = useState('');
  const [cAddress, setCAddress] = useState('');
  const [cLocation, setCLocation] = useState(ANGOLA_LOCATIONS[0]);
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cLogo, setCLogo] = useState('');
  const [cPassword, setCPassword] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(loginEmail, loginPassword);
    if (!res.ok) {
      setError(res.message || 'Não foi possível entrar.');
      return;
    }
    onSuccess('feed');
  };

  const handlePersonalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (pPassword.length < 6) {
      setError('A palavra-passe deve ter pelo menos 6 caracteres.');
      return;
    }
    const res = registerPersonal({
      name: pName,
      phone: pPhone,
      email: pEmail,
      password: pPassword,
      location: pLocation,
      profession: pProfession,
      avatarUrl: pAvatar,
    });
    if (!res.ok) {
      setError(res.message || 'Erro ao criar conta pessoal.');
      return;
    }
    onSuccess('plans');
  };

  const handleCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (cPassword.length < 6) {
      setError('A palavra-passe deve ter pelo menos 6 caracteres.');
      return;
    }
    const res = registerCompany({
      name: cName,
      nif: cNif,
      sector: cSector,
      address: cAddress,
      location: cLocation,
      email: cEmail,
      phone: cPhone,
      avatarUrl: cLogo,
      password: cPassword,
    });
    if (!res.ok) {
      setError(res.message || 'Erro ao criar conta de empresa.');
      return;
    }
    onSuccess('plans');
  };

  const handleAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setter(dataUrl);
    } catch {
      setError('Não foi possível carregar a imagem selecionada.');
    }
  };

  const demoAccounts = [
    { id: 'user-kwanza-build', label: 'Empresa Ativa (Kwanza Build)' },
    { id: 'user-mateus', label: 'Pessoa Singular Ativa (Mateus)' },
    { id: 'user-catarina', label: 'Aguardando Validação (Catarina)' },
    { id: 'user-admin', label: 'Administrador PROLINK' },
  ].filter((d) => users.some((u) => u.id === d.id));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="border-b border-gray-200 p-6 sm:p-8 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#059669]">Acesso à Plataforma</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#064E3B]">
              {tab === 'login'
                ? 'Entrar na sua conta PROLINK'
                : tab === 'personal'
                ? 'Criar Conta Pessoal (Pessoa Singular)'
                : 'Criar Conta Empresa'}
            </h1>
            <p className="text-sm text-gray-600">
              {tab === 'login'
                ? 'Aceda para publicar serviços, seguir profissionais ou gerir o seu plano.'
                : tab === 'personal'
                ? 'Para profissionais liberais, técnicos e trabalhadores independentes em Angola.'
                : 'Para empresas registadas com NIF que pretendem divulgar serviços corporativos.'}
            </p>
          </div>

          {/* Segmented Tab Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F3F4F6] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'login'
                  ? 'bg-white text-[#064E3B] shadow-xs'
                  : 'text-gray-600 hover:text-[#064E3B]'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('personal');
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'personal'
                  ? 'bg-white text-[#064E3B] shadow-xs'
                  : 'text-gray-600 hover:text-[#064E3B]'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span>Pessoa Singular</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('company');
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'company'
                  ? 'bg-white text-[#064E3B] shadow-xs'
                  : 'text-gray-600 hover:text-[#064E3B]'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Conta Empresa</span>
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 font-medium"
            >
              {error}
            </div>
          )}

          {tab === 'login' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form onSubmit={handleLoginSubmit} className="lg:col-span-7 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    E-mail
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="exemplo@empresa.ao"
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Palavra-passe
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Iniciar Sessão
                </button>
              </form>

              <div className="lg:col-span-5 bg-[#F3F4F6] rounded-xl p-5 border border-gray-200 space-y-3">
                <p className="text-xs font-semibold text-[#064E3B]">
                  Acesso Rápido de Demonstração
                </p>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Entre instantaneamente num perfil pré-configurado para testar cada fluxo da plataforma:
                </p>
                <div className="space-y-2 pt-1">
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        quickLoginById(acc.id);
                        onSuccess(acc.id === 'user-admin' ? 'admin' : 'feed');
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-semibold text-[#064E3B] bg-white hover:bg-emerald-50 border border-gray-200 hover:border-[#059669] rounded-lg transition-colors cursor-pointer"
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'personal' && (
            <form onSubmit={handlePersonalSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nome completo
                </label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Ex.: António Manuel"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Número de telefone
                </label>
                <input
                  type="tel"
                  required
                  value={pPhone}
                  onChange={(e) => setPPhone(e.target.value)}
                  placeholder="+244 923 000 000"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={pEmail}
                  onChange={(e) => setPEmail(e.target.value)}
                  placeholder="nome@gmail.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Palavra-passe
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pPassword}
                  onChange={(e) => setPPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Província / Município
                </label>
                <select
                  value={pLocation}
                  onChange={(e) => setPLocation(e.target.value)}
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
                  Profissão / Área de atuação
                </label>
                <input
                  type="text"
                  required
                  value={pProfession}
                  onChange={(e) => setPProfession(e.target.value)}
                  placeholder="Ex.: Eletricista, Designer, Canalizador"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Foto de perfil (opcional)
                </label>
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#064E3B] bg-[#F3F4F6] hover:bg-gray-200 border border-gray-300 rounded-lg cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Carregar foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleAvatarUpload(e, setPAvatar)}
                      className="hidden"
                    />
                  </label>
                  {pAvatar && (
                    <img
                      src={pAvatar}
                      alt="Pré-visualização"
                      className="w-10 h-10 rounded-full object-cover border border-gray-300"
                    />
                  )}
                </div>
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Criar Conta Pessoal
                </button>
              </div>
            </form>
          )}

          {tab === 'company' && (
            <form onSubmit={handleCompanySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nome da empresa
                </label>
                <input
                  type="text"
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="Ex.: Horizonte Soluções, Lda"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  NIF (Número de Identificação Fiscal)
                </label>
                <input
                  type="text"
                  required
                  value={cNif}
                  onChange={(e) => setCNif(e.target.value)}
                  placeholder="Ex.: 5417000000"
                  className="w-full px-3.5 py-2.5 text-sm font-mono border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Setor de atividade
                </label>
                <input
                  type="text"
                  required
                  value={cSector}
                  onChange={(e) => setCSector(e.target.value)}
                  placeholder="Ex.: Engenharia, Tecnologia, Logística"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Província / Município
                </label>
                <select
                  value={cLocation}
                  onChange={(e) => setCLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#059669]"
                >
                  {ANGOLA_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Endereço físico
                </label>
                <input
                  type="text"
                  required
                  value={cAddress}
                  onChange={(e) => setCAddress(e.target.value)}
                  placeholder="Rua, Bairro, Edifício / Nº"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  E-mail corporativo
                </label>
                <input
                  type="email"
                  required
                  value={cEmail}
                  onChange={(e) => setCEmail(e.target.value)}
                  placeholder="geral@empresa.ao"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Telefone de contacto
                </label>
                <input
                  type="tel"
                  required
                  value={cPhone}
                  onChange={(e) => setCPhone(e.target.value)}
                  placeholder="+244 923 000 000"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Logótipo da empresa (opcional)
                </label>
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#064E3B] bg-[#F3F4F6] hover:bg-gray-200 border border-gray-300 rounded-lg cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Carregar logótipo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleAvatarUpload(e, setCLogo)}
                      className="hidden"
                    />
                  </label>
                  {cLogo && (
                    <img
                      src={cLogo}
                      alt="Logótipo"
                      className="w-10 h-10 rounded-full object-cover border border-gray-300"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Palavra-passe
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={cPassword}
                  onChange={(e) => setCPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Registar Empresa
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
