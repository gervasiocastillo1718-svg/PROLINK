import { AccountType, PlanTier, User } from '../types';

export const ANGOLA_LOCATIONS = [
  'Luanda — Ingombota',
  'Luanda — Talatona',
  'Luanda — Maianga',
  'Luanda — Kilamba Kiaxi',
  'Luanda — Viana',
  'Luanda — Cacuaco',
  'Luanda — Belas',
  'Benguela — Benguela',
  'Benguela — Lobito',
  'Huambo — Huambo',
  'Huíla — Lubango',
  'Cabinda — Cabinda',
  'Namibe — Moçâmedes',
  'Cuanza Sul — Sumbe',
  'Malanje — Malanje',
  'Uíge — Uíge',
];

export const SERVICE_CATEGORIES = [
  'Construção',
  'Tecnologia',
  'Beleza',
  'Mecânica',
  'Design',
  'Eventos',
  'Consultoria',
  'Limpeza & Manutenção',
  'Educação',
];

export const PAYMENT_DETAILS = {
  iban: '005100003999284310135',
  multicaixa: '923815174',
  beneficiary: 'PROLINK Angola Serviços Digitais, Lda',
};

export function getPlanPriceKz(accountType: AccountType, planTier: PlanTier): number {
  if (accountType === 'personal') {
    return planTier === 'weekly' ? 2000 : 8000;
  }
  return planTier === 'weekly' ? 5000 : 20000;
}

export function getPlanDurationDays(planTier: PlanTier): number {
  return planTier === 'weekly' ? 7 : 30;
}

export function formatKz(amount: number): string {
  return `${new Intl.NumberFormat('pt-AO', {
    maximumFractionDigits: 0,
  }).format(amount)} Kz`;
}

export function formatDatePt(isoString: string | null): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('pt-AO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getDaysRemaining(expiresAt: string | null): number {
  if (!expiresAt) return 0;
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function isPlanActive(user: User | null): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.planStatus !== 'active') return false;
  return getDaysRemaining(user.planExpiresAt) > 0;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1000;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(String(reader.result));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => resolve(String(reader.result));
        img.src = String(reader.result);
      };
      reader.onerror = () => reject(new Error('Falha ao ler imagem.'));
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Falha ao ler ficheiro.'));
      reader.readAsDataURL(file);
    }
  });
}
