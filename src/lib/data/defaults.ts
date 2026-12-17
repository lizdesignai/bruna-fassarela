export type LinkActionType = "drawer_lead" | "whatsapp" | "external";
export type LeadStatus = "new" | "contacted" | "scheduled" | "archived";
export type AnalyticsEventType =
  | "page_view"
  | "link_click"
  | "drawer_open"
  | "lead_submit";

export interface PublicProfile {
  id: string;
  displayName: string;
  roleTitle: string;
  headline: string;
  subheadline: string;
  bio: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  portraitUrl: string;
  cityLabel: string;
}

export interface PublicLink {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  url: string;
  actionType: LinkActionType;
  icon: string;
  badge: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface LeadRecord {
  id: string;
  name: string;
  phone: string;
  interest: string;
  patientProfile: string;
  notes: string | null;
  status: LeadStatus;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsOverview {
  totalViews: number;
  totalClicks: number;
  totalDrawerOpens: number;
  totalLeads: number;
  conversionRate: number;
  clicksByLink: Array<{
    slug: string;
    title: string;
    clicks: number;
  }>;
  topSources: Array<{
    source: string;
    count: number;
  }>;
  dailySeries: Array<{
    date: string;
    views: number;
    clicks: number;
    leads: number;
  }>;
}

export const WHATSAPP_OFFICIAL_NUMBER = "5575999250303";

export const DEFAULT_PROFILE: PublicProfile = {
  id: "default",
  displayName: "Dra. Bruna Fassarela",
  roleTitle: "Esteticista Integrativa",
  headline: "Para se olhar com outros olhos.",
  subheadline: "Sua essência é única, e o seu cuidado também.",
  bio: "Enfermagem desde 2005. Estética integrativa e estética auricular com técnica, ética e naturalidade.",
  whatsappNumber: WHATSAPP_OFFICIAL_NUMBER,
  whatsappDefaultMessage:
    "Olá, Dra. Bruna! Vim pela sua página e gostaria de agendar uma avaliação personalizada.",
  portraitUrl: "/img/bruna-portrait.jpg",
  cityLabel: "Atendimento Humanizado · Estética Integrativa",
};

export const DEFAULT_LINKS: PublicLink[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    slug: "agendar-avaliacao",
    title: "Agendar Avaliação Personalizada",
    subtitle: "Pré-atendimento guiado em 3 passos · Estética Auricular e Integrativa",
    url: "#pre-atendimento",
    actionType: "drawer_lead",
    icon: "sparkles",
    badge: "Atendimento",
    isFeatured: true,
    isActive: true,
    sortOrder: 0,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    slug: "whatsapp-direto",
    title: "Conversar pelo WhatsApp",
    subtitle: "Tire dúvidas diretamente com a equipe da Dra. Bruna",
    url: "https://wa.me/5575999250303?text=Ol%C3%A1%2C%20Dra.%20Bruna!%20Vim%20pelo%20link%20da%20bio%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es.",
    actionType: "whatsapp",
    icon: "message-circle",
    badge: null,
    isFeatured: false,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    slug: "instagram-oficial",
    title: "Instagram · @dra.brunafassarela",
    subtitle: "Rotina clínica, orientações e resultados naturais",
    url: "https://www.instagram.com/dra.brunafassarela/",
    actionType: "external",
    icon: "instagram",
    badge: null,
    isFeatured: false,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    slug: "google-localizacao",
    title: "Localização & Avaliações no Google",
    subtitle: "Como chegar ao consultório e relatos de pacientes",
    url: "https://share.google/rsXOseJg4Vwl0v5Ec",
    actionType: "external",
    icon: "map-pin",
    badge: null,
    isFeatured: false,
    isActive: true,
    sortOrder: 3,
  },
];

export const SPECIALTIES = [
  {
    id: "estetica-auricular",
    interestValue: "Estética Auricular (Adulto)",
    tag: "Especialidade",
    title: "Estética Auricular",
    audience: "Adultos e crianças a partir de 7 anos",
    description:
      "Cuidado especializado para a harmonia das orelhas — incluindo otomodelação e procedimentos auriculares conduzidos com rigor técnico e acolhimento.",
  },
  {
    id: "estetica-integrativa",
    interestValue: "Estética Integrativa",
    tag: "Visão Integral",
    title: "Estética Integrativa",
    audience: "Cuidado individualizado e naturalidade",
    description:
      "Protocolos construídos a partir da escuta e da sua saúde como um todo — respeitando traços, limites e escolhas conscientes.",
  },
] as const;

export const BRAND_PILLARS = [
  {
    id: "cuidado",
    label: "Cuidado",
    summary: "Presença genuína em cada etapa",
    description:
      "Ouvir, compreender expectativas e estar presente em cada etapa. Cuidar vai além da realização de um procedimento.",
  },
  {
    id: "etica",
    label: "Ética",
    summary: "Discernimento e verdade clínica",
    description:
      "Agir com responsabilidade, respeitar limites e indicar apenas aquilo que realmente faz sentido para cada paciente.",
  },
  {
    id: "individualidade",
    label: "Individualidade",
    summary: "Beleza sem padrões impostos",
    description:
      "Não existe uma única forma de beleza. Cada pessoa tem suas características e desejos, que merecem ser respeitados.",
  },
] as const;

export const INTEREST_OPTIONS = [
  {
    value: "Estética Auricular (Adulto)",
    label: "Estética Auricular (Adulto)",
    hint: "Avaliação técnica, otomodelação e cuidados auriculares personalizados",
    patientProfile: "adulto",
  },
  {
    value: "Estética Auricular Infantil (+7 anos)",
    label: "Estética Auricular Infantil (+7 anos)",
    hint: "Cuidado gentil, respeitando o ritmo e o bem-estar da criança",
    patientProfile: "infantil",
  },
  {
    value: "Estética Integrativa",
    label: "Estética Integrativa",
    hint: "Protocolos personalizados com visão clínica e natural",
    patientProfile: "adulto",
  },
  {
    value: "Tirar uma Dúvida",
    label: "Tirar uma Dúvida Inicial",
    hint: "Conversa acolhedora antes de decidir pelo melhor caminho",
    patientProfile: "geral",
  },
] as const;

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanPhone = phoneDigits.replace(/\D/g, "") || WHATSAPP_OFFICIAL_NUMBER;
  const normalizedPhone = cleanPhone.startsWith("55")
    ? cleanPhone
    : `55${cleanPhone}`;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
