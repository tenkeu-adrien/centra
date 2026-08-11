export type EntryType = 'entree' | 'depense';

export interface Entry {
  id: string;
  type: EntryType;
  amount: number;
  category: string;
  note: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
  extra?: Record<string, string>;
}

export interface Settings {
  businessName: string;
  currency: string;
  dailyGoal: number;
}

export type ProductCategory = 'tablette' | 'pc' | 'accessoire' | 'autre';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  buyPrice: number;
  sellPrice: number;
  qty: number;
  alertAt: number;
  createdAt: number;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  createdAt: number;
}
