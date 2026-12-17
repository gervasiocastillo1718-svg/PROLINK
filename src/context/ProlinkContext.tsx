import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AdBanner,
  BannerPosition,
  NotificationSettings,
  PaymentMethod,
  PaymentReceipt,
  PlanTier,
  ServicePost,
  User,
} from '../types';
import { SEED_BANNERS, SEED_RECEIPTS, SEED_SERVICES, SEED_USERS } from '../data/seed';
import { getPlanDurationDays, getPlanPriceKz } from '../utils/format';

const STORAGE_KEY = 'prolink_marketplace_v1';

interface PersistedState {
  users: User[];
  services: ServicePost[];
  receipts: PaymentReceipt[];
  banners: AdBanner[];
  currentUserId: string | null;
}

export interface RegisterPersonalInput {
  name: string;
  phone: string;
  email: string;
  password: string;
  location: string;
  profession: string;
  avatarUrl?: string;
}

export interface RegisterCompanyInput {
  name: string;
  nif: string;
  sector: string;
  address: string;
  location: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  password: string;
}

export interface CreateServiceInput {
  title: string;
  description: string;
  category: string;
  priceKz: number;
  priceUnit: string;
  location: string;
  images: string[];
}

export interface SubmitReceiptInput {
  planTier: PlanTier;
  paymentMethod: PaymentMethod;
  referenceCode: string;
  fileName: string;
  fileType: string;
  fileDataUrl: string;
}

export interface BannerInput {
  id?: string;
  partnerName: string;
  headline: string;
  description: string;
  ctaText: string;
  targetUrl: string;
  position: BannerPosition;
  imageUrl: string;
  accentTone: 'emerald' | 'deep' | 'slate';
  active: boolean;
}

interface ActionResult {
  ok: boolean;
  message?: string;
}

interface ProlinkContextValue {
  users: User[];
  services: ServicePost[];
  receipts: PaymentReceipt[];
  banners: AdBanner[];
  currentUser: User | null;
  login: (email: string, password: string) => ActionResult;
  quickLoginById: (userId: string) => void;
  logout: () => void;
  registerPersonal: (input: RegisterPersonalInput) => ActionResult;
  registerCompany: (input: RegisterCompanyInput) => ActionResult;
  updateProfile: (updates: Partial<User>) => ActionResult;
  changePassword: (currentPassword: string, newPassword: string) => ActionResult;
  updateNotifications: (settings: NotificationSettings) => void;
  createService: (input: CreateServiceInput) => ActionResult;
  deleteService: (serviceId: string) => void;
  toggleFollow: (providerId: string) => ActionResult;
  toggleLike: (serviceId: string) => ActionResult;
  addComment: (serviceId: string, text: string, rating?: number) => ActionResult;
  submitPaymentReceipt: (input: SubmitReceiptInput) => ActionResult;
  approveReceipt: (receiptId: string) => void;
  rejectReceipt: (receiptId: string, reason: string) => void;
  toggleUserSuspended: (userId: string) => void;
  setUserPlanAdmin: (userId: string, tier: PlanTier | null, active: boolean) => void;
  saveBanner: (input: BannerInput) => void;
  toggleBannerActive: (bannerId: string) => void;
  deleteBanner: (bannerId: string) => void;
  resetDemoData: () => void;
}

const ProlinkContext = createContext<ProlinkContextValue | undefined>(undefined);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.users) && Array.isArray(parsed.services)) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed state
  }
  return {
    users: SEED_USERS,
    services: SEED_SERVICES,
    receipts: SEED_RECEIPTS,
    banners: SEED_BANNERS,
    currentUserId: null,
  };
}

export function ProlinkProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors gracefully
    }
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const login = (email: string, password: string): ActionResult => {
    const normalized = email.trim().toLowerCase();
    const found = state.users.find(
      (u) => u.email.trim().toLowerCase() === normalized && u.password === password
    );
    if (!found) {
      return { ok: false, message: 'E-mail ou palavra-passe incorretos.' };
    }
    if (found.suspended) {
      return {
        ok: false,
        message: 'Esta conta foi suspensa pela administração. Contacte o suporte.',
      };
    }
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    return { ok: true };
  };

  const quickLoginById = (userId: string) => {
    const found = state.users.find((u) => u.id === userId);
    if (!found || found.suspended) return;
    setState((prev) => ({ ...prev, currentUserId: found.id }));
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  };

  const registerPersonal = (input: RegisterPersonalInput): ActionResult => {
    const normalized = input.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.trim().toLowerCase() === normalized)) {
      return { ok: false, message: 'Já existe uma conta registada com este e-mail.' };
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      role: 'user',
      accountType: 'personal',
      name: input.name.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      password: input.password,
      location: input.location,
      profession: input.profession.trim(),
      avatarUrl: input.avatarUrl || '',
      followers: [],
      following: [],
      planStatus: 'inactive',
      planTier: null,
      planActivatedAt: null,
      planExpiresAt: null,
      suspended: false,
      notifications: {
        comments: true,
        followers: true,
        planAlerts: true,
        partnerUpdates: false,
      },
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      currentUserId: newUser.id,
    }));
    return { ok: true };
  };

  const registerCompany = (input: RegisterCompanyInput): ActionResult => {
    const normalized = input.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.trim().toLowerCase() === normalized)) {
      return { ok: false, message: 'Já existe uma empresa registada com este e-mail.' };
    }
    const newCompany: User = {
      id: `user-${Date.now()}`,
      role: 'user',
      accountType: 'company',
      name: input.name.trim(),
      nif: input.nif.trim(),
      sector: input.sector.trim(),
      address: input.address.trim(),
      location: input.location,
      email: input.email.trim(),
      phone: input.phone.trim(),
      avatarUrl: input.avatarUrl || '',
      password: input.password,
      followers: [],
      following: [],
      planStatus: 'inactive',
      planTier: null,
      planActivatedAt: null,
      planExpiresAt: null,
      suspended: false,
      notifications: {
        comments: true,
        followers: true,
        planAlerts: true,
        partnerUpdates: true,
      },
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [newCompany, ...prev.users],
      currentUserId: newCompany.id,
    }));
    return { ok: true };
  };

  const updateProfile = (updates: Partial<User>): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Sessão não iniciada.' };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              ...updates,
              id: u.id,
              role: u.role,
              accountType: u.accountType,
            }
          : u
      ),
    }));
    return { ok: true, message: 'Dados atualizados com sucesso.' };
  };

  const changePassword = (currentPassword: string, newPassword: string): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Sessão não iniciada.' };
    if (currentUser.password !== currentPassword) {
      return { ok: false, message: 'A palavra-passe atual está incorreta.' };
    }
    if (newPassword.length < 6) {
      return { ok: false, message: 'A nova palavra-passe deve ter pelo menos 6 caracteres.' };
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, password: newPassword } : u
      ),
    }));
    return { ok: true, message: 'Palavra-passe alterada com sucesso.' };
  };

  const updateNotifications = (settings: NotificationSettings) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, notifications: settings } : u
      ),
    }));
  };

  const createService = (input: CreateServiceInput): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Inicie sessão para publicar.' };
    const isActive =
      currentUser.role === 'admin' ||
      (currentUser.planStatus === 'active' &&
        currentUser.planExpiresAt !== null &&
        new Date(currentUser.planExpiresAt).getTime() > Date.now());

    if (!isActive) {
      return {
        ok: false,
        message: 'É necessário ter um plano de publicidade ativo para publicar serviços.',
      };
    }

    const post: ServicePost = {
      id: `srv-${Date.now()}`,
      providerId: currentUser.id,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      priceKz: input.priceKz,
      priceUnit: input.priceUnit.trim() || 'por serviço',
      location: input.location,
      images: input.images,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      services: [post, ...prev.services],
    }));
    return { ok: true, message: 'Serviço publicado na PROLINK!' };
  };

  const deleteService = (serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== serviceId),
    }));
  };

  const toggleFollow = (providerId: string): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: 'Inicie sessão para seguir prestadores.' };
    }
    if (currentUser.id === providerId) {
      return { ok: false, message: 'Não pode seguir a sua própria conta.' };
    }
    setState((prev) => {
      const isFollowing = currentUser.following.includes(providerId);
      return {
        ...prev,
        users: prev.users.map((u) => {
          if (u.id === currentUser.id) {
            return {
              ...u,
              following: isFollowing
                ? u.following.filter((id) => id !== providerId)
                : [...u.following, providerId],
            };
          }
          if (u.id === providerId) {
            return {
              ...u,
              followers: isFollowing
                ? u.followers.filter((id) => id !== currentUser.id)
                : [...u.followers, currentUser.id],
            };
          }
          return u;
        }),
      };
    });
    return { ok: true };
  };

  const toggleLike = (serviceId: string): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: 'Inicie sessão para gostar das publicações.' };
    }
    setState((prev) => ({
      ...prev,
      services: prev.services.map((srv) => {
        if (srv.id !== serviceId) return srv;
        const already = srv.likes.includes(currentUser.id);
        return {
          ...srv,
          likes: already
            ? srv.likes.filter((id) => id !== currentUser.id)
            : [...srv.likes, currentUser.id],
        };
      }),
    }));
    return { ok: true };
  };

  const addComment = (serviceId: string, text: string, rating?: number): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: 'Inicie sessão para comentar.' };
    }
    if (!text.trim()) {
      return { ok: false, message: 'Escreva uma mensagem antes de enviar.' };
    }
    setState((prev) => ({
      ...prev,
      services: prev.services.map((srv) => {
        if (srv.id !== serviceId) return srv;
        return {
          ...srv,
          comments: [
            ...srv.comments,
            {
              id: `cmt-${Date.now()}`,
              serviceId,
              userId: currentUser.id,
              userName: currentUser.name,
              userAvatar: currentUser.avatarUrl,
              userAccountType: currentUser.accountType,
              text: text.trim(),
              rating,
              createdAt: new Date().toISOString(),
            },
          ],
        };
      }),
    }));
    return { ok: true };
  };

  const submitPaymentReceipt = (input: SubmitReceiptInput): ActionResult => {
    if (!currentUser) {
      return { ok: false, message: 'Inicie sessão para enviar o comprovativo.' };
    }
    const amountKz = getPlanPriceKz(currentUser.accountType, input.planTier);
    const receipt: PaymentReceipt = {
      id: `rec-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      accountType: currentUser.accountType,
      planTier: input.planTier,
      amountKz,
      paymentMethod: input.paymentMethod,
      referenceCode: input.referenceCode.trim() || `REF-${Date.now().toString().slice(-6)}`,
      fileName: input.fileName,
      fileType: input.fileType,
      fileDataUrl: input.fileDataUrl,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      receipts: [receipt, ...prev.receipts],
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? { ...u, planStatus: 'pending', planTier: input.planTier }
          : u
      ),
    }));
    return {
      ok: true,
      message: 'Comprovativo enviado! A sua conta encontra-se "Aguardando validação".',
    };
  };

  const approveReceipt = (receiptId: string) => {
    const target = state.receipts.find((r) => r.id === receiptId);
    if (!target) return;
    const nowDate = new Date();
    const durationDays = getPlanDurationDays(target.planTier);
    const expiresDate = new Date(nowDate.getTime() + durationDays * 24 * 60 * 60 * 1000);

    setState((prev) => ({
      ...prev,
      receipts: prev.receipts.map((r) =>
        r.id === receiptId
          ? { ...r, status: 'approved', reviewedAt: nowDate.toISOString(), rejectionReason: undefined }
          : r
      ),
      users: prev.users.map((u) =>
        u.id === target.userId
          ? {
              ...u,
              planStatus: 'active',
              planTier: target.planTier,
              planActivatedAt: nowDate.toISOString(),
              planExpiresAt: expiresDate.toISOString(),
            }
          : u
      ),
    }));
  };

  const rejectReceipt = (receiptId: string, reason: string) => {
    const target = state.receipts.find((r) => r.id === receiptId);
    if (!target) return;
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      receipts: prev.receipts.map((r) =>
        r.id === receiptId
          ? {
              ...r,
              status: 'rejected',
              rejectionReason: reason.trim() || 'Comprovativo ilegível ou valor divergente.',
              reviewedAt: nowIso,
            }
          : r
      ),
      users: prev.users.map((u) =>
        u.id === target.userId
          ? {
              ...u,
              planStatus: u.planStatus === 'active' ? 'active' : 'rejected',
            }
          : u
      ),
    }));
  };

  const toggleUserSuspended = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId && u.role !== 'admin' ? { ...u, suspended: !u.suspended } : u
      ),
    }));
  };

  const setUserPlanAdmin = (userId: string, tier: PlanTier | null, active: boolean) => {
    const nowDate = new Date();
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== userId) return u;
        if (!active || !tier) {
          return {
            ...u,
            planStatus: 'inactive',
            planTier: null,
            planActivatedAt: null,
            planExpiresAt: null,
          };
        }
        const days = getPlanDurationDays(tier);
        return {
          ...u,
          planStatus: 'active',
          planTier: tier,
          planActivatedAt: nowDate.toISOString(),
          planExpiresAt: new Date(nowDate.getTime() + days * 24 * 60 * 60 * 1000).toISOString(),
        };
      }),
    }));
  };

  const saveBanner = (input: BannerInput) => {
    setState((prev) => {
      if (input.id) {
        return {
          ...prev,
          banners: prev.banners.map((b) =>
            b.id === input.id
              ? {
                  ...b,
                  partnerName: input.partnerName,
                  headline: input.headline,
                  description: input.description,
                  ctaText: input.ctaText,
                  targetUrl: input.targetUrl,
                  position: input.position,
                  imageUrl: input.imageUrl,
                  accentTone: input.accentTone,
                  active: input.active,
                }
              : b
          ),
        };
      }
      const created: AdBanner = {
        id: `ad-${Date.now()}`,
        partnerName: input.partnerName,
        headline: input.headline,
        description: input.description,
        ctaText: input.ctaText,
        targetUrl: input.targetUrl,
        position: input.position,
        imageUrl: input.imageUrl,
        accentTone: input.accentTone,
        active: input.active,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        banners: [created, ...prev.banners],
      };
    });
  };

  const toggleBannerActive = (bannerId: string) => {
    setState((prev) => ({
      ...prev,
      banners: prev.banners.map((b) => (b.id === bannerId ? { ...b, active: !b.active } : b)),
    }));
  };

  const deleteBanner = (bannerId: string) => {
    setState((prev) => ({
      ...prev,
      banners: prev.banners.filter((b) => b.id !== bannerId),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      users: SEED_USERS,
      services: SEED_SERVICES,
      receipts: SEED_RECEIPTS,
      banners: SEED_BANNERS,
      currentUserId: null,
    });
  };

  return (
    <ProlinkContext.Provider
      value={{
        users: state.users,
        services: state.services,
        receipts: state.receipts,
        banners: state.banners,
        currentUser,
        login,
        quickLoginById,
        logout,
        registerPersonal,
        registerCompany,
        updateProfile,
        changePassword,
        updateNotifications,
        createService,
        deleteService,
        toggleFollow,
        toggleLike,
        addComment,
        submitPaymentReceipt,
        approveReceipt,
        rejectReceipt,
        toggleUserSuspended,
        setUserPlanAdmin,
        saveBanner,
        toggleBannerActive,
        deleteBanner,
        resetDemoData,
      }}
    >
      {children}
    </ProlinkContext.Provider>
  );
}

export function useProlink() {
  const ctx = useContext(ProlinkContext);
  if (!ctx) {
    throw new Error('useProlink deve ser usado dentro de ProlinkProvider');
  }
  return ctx;
}
