import {
  Smartphone,
  Laptop,
  Cable,
  Wrench,
  Code,
  HandCoins,
  Plus,
  Package,
  Truck,
  Car,
  Home,
  Lightbulb,
  Megaphone,
  Globe,
  Ellipsis,
  CircleDollarSign,
  type LucideIcon,
} from 'lucide-react';
import type { Entry, EntryType, ProductCategory } from './types';

export interface ExtraOption {
  value: string;
  label: string;
}

export interface ExtraFieldDef {
  key: string;
  type: 'text' | 'select';
  label: string;
  placeholder?: string;
  options?: ExtraOption[];
}

export interface Category {
  id: string;
  label: string;
  color: string;
  icon: LucideIcon;
  extraFields?: ExtraFieldDef[];
}

export const PROJECT_TYPES: ExtraOption[] = [
  { value: 'web', label: 'App web' },
  { value: 'mobile', label: 'App mobile' },
  { value: 'site', label: 'Site web' },
  { value: 'autre', label: 'Autre' },
];

export const PROJECT_STATUS: ExtraOption[] = [
  { value: 'nouveau', label: 'Nouveau' },
  { value: 'continuation', label: 'Continuation' },
];

export const PRODUCT_CATEGORIES: {
  id: ProductCategory;
  label: string;
  icon: LucideIcon;
  color: string;
  entryCategory: string;
}[] = [
  { id: 'tablette', label: 'Tablette', icon: Smartphone, color: '#34d399', entryCategory: 'vente_tablette' },
  { id: 'pc', label: 'PC', icon: Laptop, color: '#2dd4bf', entryCategory: 'vente_pc' },
  { id: 'accessoire', label: 'Accessoire', icon: Cable, color: '#38bdf8', entryCategory: 'vente_accessoire' },
  { id: 'autre', label: 'Autre', icon: Package, color: '#94a3b8', entryCategory: 'autre_entree' },
];

export function getProductCategory(id: ProductCategory) {
  return (
    PRODUCT_CATEGORIES.find((c) => c.id === id) ?? {
      id: 'autre' as ProductCategory,
      label: 'Autre',
      icon: Package,
      color: '#94a3b8',
      entryCategory: 'autre_entree',
    }
  );
}

export const CATEGORIES: Record<EntryType, Category[]> = {
  entree: [
    {
      id: 'vente_tablette',
      label: 'Vente tablette',
      color: '#34d399',
      icon: Smartphone,
      extraFields: [
        {
          key: 'produit',
          type: 'text',
          label: 'Marque / modèle',
          placeholder: 'Ex : Samsung Galaxy Tab, iPad…',
        },
      ],
    },
    {
      id: 'vente_pc',
      label: 'Vente PC',
      color: '#2dd4bf',
      icon: Laptop,
      extraFields: [
        {
          key: 'produit',
          type: 'text',
          label: 'Marque / modèle',
          placeholder: 'Ex : HP, Dell, Lenovo…',
        },
      ],
    },
    {
      id: 'vente_accessoire',
      label: 'Accessoire',
      color: '#38bdf8',
      icon: Cable,
      extraFields: [
        {
          key: 'produit',
          type: 'text',
          label: 'Accessoire vendu',
          placeholder: 'Ex : écouteurs, chargeur, coque…',
        },
      ],
    },
    {
      id: 'reparation',
      label: 'Réparation',
      color: '#a78bfa',
      icon: Wrench,
      extraFields: [
        {
          key: 'produit',
          type: 'text',
          label: 'Appareil réparé',
          placeholder: 'Ex : iPhone 11, HP Pavilion…',
        },
      ],
    },
    {
      id: 'dev_web',
      label: 'Développement web',
      color: '#818cf8',
      icon: Code,
      extraFields: [
        {
          key: 'projet',
          type: 'text',
          label: 'Nom du projet',
          placeholder: 'Ex : site vitrine, app de vente…',
        },
        {
          key: 'type_projet',
          type: 'select',
          label: 'Type de projet',
          options: PROJECT_TYPES,
        },
        {
          key: 'statut',
          type: 'select',
          label: 'Type de mission',
          options: PROJECT_STATUS,
        },
      ],
    },
    { id: 'acompte', label: 'Acompte', color: '#fbbf24', icon: HandCoins },
    { id: 'autre_entree', label: 'Autre', color: '#94a3b8', icon: Plus },
  ],
  depense: [
    {
      id: 'achat_stock',
      label: 'Achat stock',
      color: '#fb7185',
      icon: Package,
      extraFields: [
        {
          key: 'produit',
          type: 'text',
          label: 'Produit acheté',
          placeholder: 'Ex : 5 tablettes Samsung, 10 chargeurs…',
        },
      ],
    },
    {
      id: 'fournisseur',
      label: 'Fournisseur',
      color: '#f472b6',
      icon: Truck,
      extraFields: [
        {
          key: 'produit',
          type: 'text',
          label: 'Fournisseur / produit',
          placeholder: 'Ex : grossiste PC, boutique accessoires…',
        },
      ],
    },
    { id: 'transport', label: 'Transport', color: '#fb923c', icon: Car },
    { id: 'loyer', label: 'Loyer', color: '#c084fc', icon: Home },
    { id: 'electricite', label: 'Électricité', color: '#facc15', icon: Lightbulb },
    { id: 'marketing', label: 'Marketing', color: '#22d3ee', icon: Megaphone },
    { id: 'internet', label: 'Internet', color: '#60a5fa', icon: Globe },
    { id: 'divers', label: 'Divers', color: '#94a3b8', icon: Ellipsis },
  ],
};

export function getCategory(type: EntryType, id: string): Category {
  return (
    CATEGORIES[type].find((c) => c.id === id) ?? {
      id,
      label: id,
      color: '#94a3b8',
      icon: CircleDollarSign,
    }
  );
}

export function extraSummary(entry: Entry): { title?: string; chips: string[] } {
  const extra = entry.extra;
  if (!extra || Object.keys(extra).length === 0) return { chips: [] };
  const chips: string[] = [];
  const type = PROJECT_TYPES.find((o) => o.value === extra.type_projet)?.label;
  const status = PROJECT_STATUS.find((o) => o.value === extra.statut)?.label;
  if (type) chips.push(type);
  if (status) chips.push(status);
  if (extra.client) chips.push(`Client : ${extra.client}`);
  return { title: extra.projet || extra.produit || undefined, chips };
}
