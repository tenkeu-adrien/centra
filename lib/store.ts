import { useSyncExternalStore } from 'react';
import type { Client, Entry, EntryType, Product, Settings } from './types';

const ENTRIES_KEY = 'gestion360_entries';
const SETTINGS_KEY = 'gestion360_settings';
const PRODUCTS_KEY = 'gestion360_products';
const CLIENTS_KEY = 'gestion360_clients';

const DEFAULT_SETTINGS: Settings = {
  businessName: 'Centra',
  currency: 'FCFA',
  dailyGoal: 0,
};

const EMPTY_ENTRIES: Entry[] = [];
const EMPTY_PRODUCTS: Product[] = [];
const EMPTY_CLIENTS: Client[] = [];

const listeners = new Set<() => void>();

let entriesCache: Entry[] | null = null;
let settingsCache: Settings | null = null;
let productsCache: Product[] | null = null;
let clientsCache: Client[] | null = null;

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getEntriesSnapshot(): Entry[] {
  if (entriesCache === null) entriesCache = read<Entry[]>(ENTRIES_KEY, EMPTY_ENTRIES);
  return entriesCache;
}

function getSettingsSnapshot(): Settings {
  if (settingsCache === null) settingsCache = read<Settings>(SETTINGS_KEY, DEFAULT_SETTINGS);
  return settingsCache;
}

function getProductsSnapshot(): Product[] {
  if (productsCache === null) productsCache = read<Product[]>(PRODUCTS_KEY, EMPTY_PRODUCTS);
  return productsCache;
}

function getClientsSnapshot(): Client[] {
  if (clientsCache === null) clientsCache = read<Client[]>(CLIENTS_KEY, EMPTY_CLIENTS);
  return clientsCache;
}

function writeEntries(next: Entry[]) {
  entriesCache = next;
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(next));
  emit();
}

function writeProducts(next: Product[]) {
  productsCache = next;
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(next));
  emit();
}

function writeClients(next: Client[]) {
  clientsCache = next;
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(next));
  emit();
}

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function emit() {
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === ENTRIES_KEY) {
      entriesCache = e.newValue ? (JSON.parse(e.newValue) as Entry[]) : EMPTY_ENTRIES;
      emit();
    } else if (e.key === SETTINGS_KEY) {
      settingsCache = e.newValue ? (JSON.parse(e.newValue) as Settings) : DEFAULT_SETTINGS;
      emit();
    } else if (e.key === PRODUCTS_KEY) {
      productsCache = e.newValue ? (JSON.parse(e.newValue) as Product[]) : EMPTY_PRODUCTS;
      emit();
    } else if (e.key === CLIENTS_KEY) {
      clientsCache = e.newValue ? (JSON.parse(e.newValue) as Client[]) : EMPTY_CLIENTS;
      emit();
    }
  });
}

export function getEntries(): Entry[] {
  return getEntriesSnapshot();
}

export function useEntries(): Entry[] {
  return useSyncExternalStore(subscribe, getEntriesSnapshot, () => EMPTY_ENTRIES);
}

export function addEntry(data: {
  type: EntryType;
  amount: number;
  category: string;
  note: string;
  date: string;
  extra?: Record<string, string>;
}): Entry {
  const entry: Entry = {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    ...data,
  };
  writeEntries([entry, ...getEntries()]);
  return entry;
}

export function deleteEntry(id: string) {
  writeEntries(getEntries().filter((e) => e.id !== id));
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettingsSnapshot, () => DEFAULT_SETTINGS);
}

export function saveSettings(s: Settings) {
  settingsCache = s;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  emit();
}

export function useProducts(): Product[] {
  return useSyncExternalStore(subscribe, getProductsSnapshot, () => EMPTY_PRODUCTS);
}

export function getProducts(): Product[] {
  return getProductsSnapshot();
}

export function addProduct(data: Omit<Product, 'id' | 'createdAt'>): Product {
  const product: Product = { id: crypto.randomUUID(), createdAt: Date.now(), ...data };
  writeProducts([...getProducts(), product]);
  return product;
}

export function updateProduct(id: string, patch: Partial<Product>) {
  writeProducts(getProducts().map((p) => (p.id === id ? { ...p, ...patch } : p)));
}

export function deleteProduct(id: string) {
  writeProducts(getProducts().filter((p) => p.id !== id));
}

export function useClients(): Client[] {
  return useSyncExternalStore(subscribe, getClientsSnapshot, () => EMPTY_CLIENTS);
}

export function addClient(name: string, phone: string): Client {
  const client: Client = { id: crypto.randomUUID(), name, phone, createdAt: Date.now() };
  writeClients([...getClientsSnapshot(), client]);
  return client;
}

export function deleteClient(id: string) {
  writeClients(getClientsSnapshot().filter((c) => c.id !== id));
}

export function exportCSV() {
  const rows = [
    ['Type', 'Date', 'Catégorie', 'Montant', 'Note', 'Produit', 'Projet', 'Type projet', 'Mission', 'Client'],
    ...getEntriesSnapshot().map((e) => [
      e.type === 'entree' ? 'Entrée' : 'Dépense',
      e.date,
      e.category,
      String(e.amount),
      e.note,
      e.extra?.produit ?? '',
      e.extra?.projet ?? '',
      e.extra?.type_projet ?? '',
      e.extra?.statut ?? '',
      e.extra?.client ?? '',
    ]),
  ];
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))
    .join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gestion360-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportJSON() {
  const data = {
    app: 'gestion-360',
    exportedAt: new Date().toISOString(),
    settings: getSettingsSnapshot(),
    entries: getEntriesSnapshot(),
    products: getProductsSnapshot(),
    clients: getClientsSnapshot(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gestion360-export-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function resetAll() {
  entriesCache = EMPTY_ENTRIES;
  settingsCache = DEFAULT_SETTINGS;
  productsCache = EMPTY_PRODUCTS;
  clientsCache = EMPTY_CLIENTS;
  localStorage.removeItem(ENTRIES_KEY);
  localStorage.removeItem(SETTINGS_KEY);
  localStorage.removeItem(PRODUCTS_KEY);
  localStorage.removeItem(CLIENTS_KEY);
  emit();
}
