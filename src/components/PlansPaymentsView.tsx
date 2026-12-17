import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Upload,
} from 'lucide-react';
import { AppView, PaymentMethod, PlanTier } from '../types';
import { useProlink } from '../context/ProlinkContext';
import {
  PAYMENT_DETAILS,
  formatDatePt,
  formatKz,
  getDaysRemaining,
  getPlanPriceKz,
  isPlanActive,
  readFileAsDataUrl,
} from '../utils/format';

interface PlansPaymentsViewProps {
  onNavigate: (view: AppView) => void;
}

export function PlansPaymentsView({ onNavigate }: PlansPaymentsViewProps) {
  const { currentUser, receipts, submitPaymentReceipt } = useProlink();

  const [selectedPlan, setSelectedPlan] = useState<PlanTier>('weekly');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('multicaixa');
  const [referenceCode, setReferenceCode] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const accountType = currentUser?.accountType || 'personal';
  const amountToPay = getPlanPriceKz(accountType, selectedPlan);
  const active = isPlanActive(currentUser);
  const daysLeft = getDaysRemaining(currentUser?.planExpiresAt || null);

  const myReceipts = currentUser
    ? receipts.filter((r) => r.userId === currentUser.id)
    : [];

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setFileName(file.name);
      setFileType(file.type || 'image/jpeg');
      setFileDataUrl(dataUrl);
      setFeedback(null);
    } catch {
      setFeedback({ ok: false, text: 'Não foi possível ler o ficheiro selecionado.' });
    }
  };

  const handleSubmitReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onNavigate('auth');
      return;
    }
    if (!fileDataUrl || !fileName) {
      setFeedback({
        ok: false,
        text: 'Por favor anexe a imagem ou PDF do comprovativo de pagamento.',
      });
      return;
    }

    const res = submitPaymentReceipt({
      planTier: selectedPlan,
      paymentMethod,
      referenceCode,
      fileName,
      fileType,
      fileDataUrl,
    });

    setFeedback({
      ok: res.ok,
      text: res.message || '',
    });

    if (res.ok) {
      setReferenceCode('');
      setFileName('');
      setFileType('');
      setFileDataUrl('');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold text-[#059669]">Planos e Pagamentos</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B] text-balance">
          Ative a sua publicidade e comece a publicar serviços.
        </h1>
        <p className="text-base text-gray-600 leading-relaxed">
          Escolha o plano semanal ou mensal adequado ao seu tipo de conta, efetue o pagamento em Kwanzas (Kz) e envie o comprovativo para validação imediata pela nossa equipa.
        </p>
      </div>

      {/* Current User Status Banner */}
      {currentUser && (
        <div
          className={`rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            active
              ? 'bg-emerald-50 border-emerald-200'
              : currentUser.planStatus === 'pending'
              ? 'bg-amber-50 border-amber-200'
              : currentUser.planStatus === 'rejected'
              ? 'bg-red-50 border-red-200'
              : 'bg-white border-gray-200'
          }`}
        >
          <div className="flex items-start gap-3">
            {active ? (
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
            ) : currentUser.planStatus === 'pending' ? (
              <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-gray-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <p className="font-semibold text-sm text-[#064E3B]">
                {active
                  ? `Plano ${
                      currentUser.planTier === 'monthly' ? 'Mensal' : 'Semanal'
                    } ativo — ${daysLeft} ${
                      daysLeft === 1 ? 'dia restante' : 'dias restantes'
                    }`
                  : currentUser.planStatus === 'pending'
                  ? 'Estado da conta: Aguardando validação'
                  : currentUser.planStatus === 'rejected'
                  ? 'Comprovativo anterior rejeitado — envie um novo comprovativo'
                  : 'Estado da conta: Plano Inativo'}
              </p>
              <p className="text-xs text-gray-600">
                {active
                  ? `Publicação de serviços desbloqueada até ${formatDatePt(
                      currentUser.planExpiresAt
                    )}.`
                  : currentUser.planStatus === 'pending'
                  ? 'A nossa equipa está a validar o seu comprovativo. O desbloqueio ocorre imediatamente após aprovação no back-office.'
                  : `Conta registada como ${
                      currentUser.accountType === 'company' ? 'Empresa' : 'Pessoa Singular'
                    }.`}
              </p>
            </div>
          </div>

          {active && (
            <button
              type="button"
              onClick={() => onNavigate('publish')}
              className="px-4 py-2 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Publicar Serviço
            </button>
          )}
        </div>
      )}

      {/* Pricing Cards (Semanal & Mensal for both Pessoa Singular and Empresa) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Plano Semanal */}
        <div
          onClick={() => setSelectedPlan('weekly')}
          className={`bg-white rounded-2xl border p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors cursor-pointer ${
            selectedPlan === 'weekly'
              ? 'border-[#059669] ring-1 ring-[#059669]'
              : 'border-gray-200 hover:border-emerald-300'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#059669]">
                Plano Semanal · 7 dias de publicidade
              </span>
              {selectedPlan === 'weekly' && (
                <span className="text-xs font-semibold text-[#064E3B]">Selecionado</span>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#064E3B]">
              Ideal para campanhas rápidas
            </h2>
            <p className="text-sm text-gray-600">
              Publique serviços ilimitados no feed durante 7 dias consecutivos após confirmação do pagamento.
            </p>

            <div className="pt-4 border-t border-gray-100 space-y-3 tabular-nums">
              <div
                className={`flex items-center justify-between p-3 rounded-lg ${
                  accountType === 'personal' ? 'bg-emerald-50' : 'bg-[#F3F4F6]'
                }`}
              >
                <span className="text-sm font-medium text-gray-700">Pessoa Singular</span>
                <span className="font-display text-lg font-bold text-[#064E3B]">2.000 Kz</span>
              </div>
              <div
                className={`flex items-center justify-between p-3 rounded-lg ${
                  accountType === 'company' ? 'bg-emerald-50' : 'bg-[#F3F4F6]'
                }`}
              >
                <span className="text-sm font-medium text-gray-700">Empresa</span>
                <span className="font-display text-lg font-bold text-[#064E3B]">5.000 Kz</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedPlan('weekly')}
            className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              selectedPlan === 'weekly'
                ? 'bg-[#059669] text-white'
                : 'bg-[#F3F4F6] text-[#064E3B] hover:bg-emerald-50'
            }`}
          >
            Selecionar Plano Semanal
          </button>
        </div>

        {/* Plano Mensal */}
        <div
          onClick={() => setSelectedPlan('monthly')}
          className={`bg-white rounded-2xl border p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors cursor-pointer ${
            selectedPlan === 'monthly'
              ? 'border-[#059669] ring-1 ring-[#059669]'
              : 'border-gray-200 hover:border-emerald-300'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#059669]">
                Plano Mensal · 30 dias de publicidade (4× semanal)
              </span>
              {selectedPlan === 'monthly' && (
                <span className="text-xs font-semibold text-[#064E3B]">Selecionado</span>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#064E3B]">
              Presença contínua no mercado
            </h2>
            <p className="text-sm text-gray-600">
              Visibilidade máxima durante 30 dias completos para captar clientes recorrentes e contratos empresariais.
            </p>

            <div className="pt-4 border-t border-gray-100 space-y-3 tabular-nums">
              <div
                className={`flex items-center justify-between p-3 rounded-lg ${
                  accountType === 'personal' ? 'bg-emerald-50' : 'bg-[#F3F4F6]'
                }`}
              >
                <span className="text-sm font-medium text-gray-700">Pessoa Singular</span>
                <span className="font-display text-lg font-bold text-[#064E3B]">8.000 Kz</span>
              </div>
              <div
                className={`flex items-center justify-between p-3 rounded-lg ${
                  accountType === 'company' ? 'bg-emerald-50' : 'bg-[#F3F4F6]'
                }`}
              >
                <span className="text-sm font-medium text-gray-700">Empresa</span>
                <span className="font-display text-lg font-bold text-[#064E3B]">20.000 Kz</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedPlan('monthly')}
            className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              selectedPlan === 'monthly'
                ? 'bg-[#059669] text-white'
                : 'bg-[#F3F4F6] text-[#064E3B] hover:bg-emerald-50'
            }`}
          >
            Selecionar Plano Mensal
          </button>
        </div>
      </section>

      {/* Checkout: Payment Coordinates + Receipt Upload Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Payment Details */}
        <div className="lg:col-span-5 bg-[#064E3B] text-white rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-emerald-200">Dados de Pagamento Oficiais</p>
            <h2 className="font-display text-2xl font-bold">
              Efetue a transferência ou pagamento Express
            </h2>
            <p className="text-sm text-emerald-100 leading-relaxed">
              Transfira o montante exato correspondente ao seu plano e anexe o comprovativo no formulário ao lado.
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-white/10 rounded-xl p-4 space-y-1.5">
              <div className="text-xs text-emerald-200">Transferência Bancária (IBAN)</div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm sm:text-base font-semibold tracking-wider tabular-nums break-all">
                  {PAYMENT_DETAILS.iban}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('iban', PAYMENT_DETAILS.iban)}
                  aria-label="Copiar IBAN"
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors shrink-0 cursor-pointer"
                >
                  {copiedField === 'iban' ? (
                    <Check className="w-4 h-4 text-emerald-200" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="bg-white/10 rounded-xl p-4 space-y-1.5">
              <div className="text-xs text-emerald-200">Multicaixa Express</div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-lg font-semibold tracking-wider tabular-nums">
                  {PAYMENT_DETAILS.multicaixa}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('mcx', PAYMENT_DETAILS.multicaixa)}
                  aria-label="Copiar número Multicaixa Express"
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors shrink-0 cursor-pointer"
                >
                  {copiedField === 'mcx' ? (
                    <Check className="w-4 h-4 text-emerald-200" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/15 text-xs text-emerald-100 space-y-1">
            <div>Beneficiário: {PAYMENT_DETAILS.beneficiary}</div>
            <div className="tabular-nums">
              Valor a pagar ({accountType === 'company' ? 'Empresa' : 'Pessoa Singular'} —{' '}
              {selectedPlan === 'weekly' ? 'Semanal' : 'Mensal'}):{' '}
              <strong className="text-white">{formatKz(amountToPay)}</strong>
            </div>
          </div>
        </div>

        {/* Receipt Upload Form */}
        <form
          onSubmit={handleSubmitReceipt}
          className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#064E3B]">
              Enviar Fatura / Comprovativo de Pagamento
            </h2>
            <p className="text-sm text-gray-600">
              Aceitamos fotografia nítida, captura de ecrã ou documento PDF do comprovativo bancário.
            </p>
          </div>

          {!currentUser && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-[#064E3B]">
                Inicie sessão ou crie a sua conta para associar o comprovativo ao seu perfil.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="px-4 py-2 bg-[#059669] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Entrar / Registar
              </button>
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={`p-3.5 rounded-lg text-sm font-medium border ${
                feedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Plano escolhido
              </label>
              <select
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value as PlanTier)}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#059669]"
              >
                <option value="weekly">
                  Plano Semanal — 7 dias ({formatKz(getPlanPriceKz(accountType, 'weekly'))})
                </option>
                <option value="monthly">
                  Plano Mensal — 30 dias ({formatKz(getPlanPriceKz(accountType, 'monthly'))})
                </option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Método utilizado
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#059669]"
              >
                <option value="multicaixa">Multicaixa Express (923815174)</option>
                <option value="iban">Transferência Bancária (IBAN)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Número de referência ou talão (opcional)
            </label>
            <input
              type="text"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              placeholder="Ex.: MCX-8841209 ou TRF-202612"
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-gray-300 rounded-lg focus:outline-none focus:border-[#059669]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Anexar fatura / comprovativo (Imagem ou PDF)
            </label>
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 hover:border-[#059669] rounded-xl p-6 bg-[#F3F4F6]/60 cursor-pointer transition-colors">
              <Upload className="w-6 h-6 text-[#059669]" />
              <span className="text-sm font-semibold text-[#064E3B]">
                {fileName ? fileName : 'Clique para selecionar imagem ou PDF'}
              </span>
              <span className="text-xs text-gray-500">JPG, PNG ou PDF</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {fileDataUrl && fileType.startsWith('image/') && (
              <div className="mt-2 rounded-lg overflow-hidden border border-gray-200 max-h-48">
                <img
                  src={fileDataUrl}
                  alt="Pré-visualização do comprovativo"
                  className="w-full h-full object-contain bg-gray-50"
                />
              </div>
            )}

            {fileDataUrl && fileType === 'application/pdf' && (
              <div className="mt-2 flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-[#064E3B]">
                <FileText className="w-4 h-4 text-[#059669]" />
                <span>Documento PDF anexado: {fileName}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-6 bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Enviar Comprovativo para Validação ({formatKz(amountToPay)})
          </button>
        </form>
      </section>

      {/* Receipt History for Current User */}
      {currentUser && myReceipts.length > 0 && (
        <section className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#064E3B]">
            Histórico de Comprovativos Enviados
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500">
                  <th className="py-2.5 pr-4 font-semibold">Data</th>
                  <th className="py-2.5 pr-4 font-semibold">Plano</th>
                  <th className="py-2.5 pr-4 font-semibold">Método</th>
                  <th className="py-2.5 pr-4 font-semibold">Referência</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">Valor</th>
                  <th className="py-2.5 pl-4 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 tabular-nums">
                {myReceipts.map((rec) => (
                  <tr key={rec.id}>
                    <td className="py-3 pr-4 text-gray-600">{formatDatePt(rec.createdAt)}</td>
                    <td className="py-3 pr-4 font-medium text-[#064E3B]">
                      {rec.planTier === 'weekly' ? 'Semanal (7 dias)' : 'Mensal (30 dias)'}
                    </td>
                    <td className="py-3 pr-4 text-gray-600">
                      {rec.paymentMethod === 'iban' ? 'IBAN' : 'Multicaixa Express'}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-gray-600">
                      {rec.referenceCode}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-right text-[#064E3B]">
                      {formatKz(rec.amountKz)}
                    </td>
                    <td className="py-3 pl-4">
                      {rec.status === 'approved' ? (
                        <span className="text-xs font-semibold text-[#059669]">Aprovado</span>
                      ) : rec.status === 'pending' ? (
                        <span className="text-xs font-semibold text-amber-600">
                          Aguardando validação
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-red-600">
                          Rejeitado {rec.rejectionReason ? `— ${rec.rejectionReason}` : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
