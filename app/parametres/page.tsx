'use client';

import { useState } from 'react';
import {
  Settings,
  Download,
  Trash2,
  Save,
  ShieldCheck,
  FileSpreadsheet,
  Users,
  Phone,
  Plus,
  Check,
  Target,
} from 'lucide-react';
import {
  useSettings,
  saveSettings,
  exportJSON,
  exportCSV,
  resetAll,
  useClients,
  addClient,
  deleteClient,
} from '@/lib/store';
import PageHeader from '@/components/PageHeader';
import InstallButton from '@/components/InstallButton';

const CURRENCIES = ['FCFA', '€', '$', 'MAD', 'GNF', 'NGN', 'GHS', 'CDF'];

export default function ParametresPage() {
  const settings = useSettings();
  const clients = useClients();
  const [name, setName] = useState(settings.businessName);
  const [currency, setCurrency] = useState(settings.currency);
  const [dailyGoal, setDailyGoal] = useState(settings.dailyGoal ? String(settings.dailyGoal) : '');
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [confirmClient, setConfirmClient] = useState<string | null>(null);

  const save = () => {
    const goal = parseFloat(dailyGoal.replace(',', '.')) || 0;
    saveSettings({
      businessName: name.trim() || 'Centra',
      currency: currency.trim() || 'FCFA',
      dailyGoal: goal > 0 ? goal : 0,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const reset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    resetAll();
    setConfirmReset(false);
    setName('Centra');
    setCurrency('FCFA');
    setDailyGoal('');
  };

  const submitClient = () => {
    if (!clientName.trim()) return;
    addClient(clientName.trim(), clientPhone.trim());
    setClientName('');
    setClientPhone('');
  };

  const onDeleteClient = (id: string) => {
    if (confirmClient === id) {
      deleteClient(id);
      setConfirmClient(null);
      return;
    }
    setConfirmClient(id);
    setTimeout(() => setConfirmClient((c) => (c === id ? null : c)), 3000);
  };

  return (
    <div className="pb-10">
      <PageHeader title="Réglages" subtitle="Votre boutique et vos données" icon={Settings} />

      <div className="space-y-4 px-5 pt-4">
        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="mb-3 text-sm font-semibold text-ink">Votre boutique</p>
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">
                Nom de la boutique
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Centra"
                className="w-full rounded-2xl border border-line bg-card2 px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Devise</label>
              <div className="flex flex-wrap gap-2">
                {CURRENCIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      currency === c
                        ? 'border-brand bg-brand/10 text-brand'
                        : 'border-line bg-card2 text-muted'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-line bg-card2 px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
                <Target className="h-3.5 w-3.5" /> Objectif de vente journalier (
                {currency.trim() || 'FCFA'})
              </label>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                placeholder="0 = désactivé"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(e.target.value)}
                className="w-full rounded-2xl border border-line bg-card2 px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
              />
            </div>
            <button
              onClick={save}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition-all active:scale-[0.98] ${
                saved ? 'bg-up/20 text-up' : 'bg-brand text-bg'
              }`}
            >
              <Save className="h-4 w-4" />
              {saved ? 'Enregistré ✓' : 'Enregistrer'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
            <Users className="h-4 w-4 text-brand" /> Mes clients
          </p>
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Nom du client"
              className="min-w-0 flex-1 rounded-2xl border border-line bg-card2 px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
            />
            <input
              type="tel"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="Téléphone"
              className="min-w-0 flex-1 rounded-2xl border border-line bg-card2 px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
            />
            <button
              onClick={submitClient}
              aria-label="Ajouter un client"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand text-bg active:scale-95"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
          {clients.length === 0 ? (
            <p className="text-xs text-muted">
              Aucun client enregistré. Ajoutez vos clients web ou vos bons acheteurs : ils seront
              proposés dans le formulaire « Développement web ».
            </p>
          ) : (
            <div className="space-y-2">
              {clients.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-2xl bg-card2 px-3 py-2.5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand">
                    <Users className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{c.name}</p>
                    {c.phone && (
                      <p className="flex items-center gap-1 text-xs text-muted">
                        <Phone className="h-3 w-3" /> {c.phone}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => onDeleteClient(c.id)}
                    aria-label="Supprimer le client"
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      confirmClient === c.id ? 'bg-down text-bg' : 'text-muted active:bg-line'
                    }`}
                  >
                    {confirmClient === c.id ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="mb-3 text-sm font-semibold text-ink">Application</p>
          <div className="space-y-3">
            <InstallButton />
            <button
              onClick={exportJSON}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-card2 py-3 text-sm font-bold text-ink transition-colors active:bg-line"
            >
              <Download className="h-4 w-4" />
              Sauvegarde complète (JSON)
            </button>
            <button
              onClick={exportCSV}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-card2 py-3 text-sm font-bold text-ink transition-colors active:bg-line"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Export des opérations (CSV / Excel)
            </button>
            <button
              onClick={reset}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition-colors ${
                confirmReset
                  ? 'bg-down text-bg'
                  : 'border border-down/40 bg-down/10 text-down active:bg-down/20'
              }`}
            >
              <Trash2 className="h-4 w-4" />
              {confirmReset ? 'Confirmer la suppression ?' : 'Effacer toutes les données'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 px-2 pb-4">
          <ShieldCheck className="h-4 w-4 shrink-0 text-muted" />
          <p className="text-[11px] leading-relaxed text-muted">
            Vos données restent sur votre appareil. Elles ne sont envoyées à aucun serveur.
            Pensez à exporter régulièrement une sauvegarde.
          </p>
        </div>
      </div>
    </div>
  );
}
