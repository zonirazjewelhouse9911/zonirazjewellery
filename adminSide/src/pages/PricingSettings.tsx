import React, { useState, useEffect } from 'react';
import { Loader2, RefreshCw, Plus, Trash2, TrendingUp, Sparkles, Receipt, Coins } from 'lucide-react';
import { cachedFetch, invalidateCache } from '../lib/apiCache';

interface RatesData {
  gold_rate_24k: number;
  diamond_rate: number;
  diamond_rate_ij_si: number;
  diamond_rate_gh_vs: number;
  diamond_rate_ef_vvs: number;
  diamond_rate_fg_si: number;
  custom_diamond_rates?: Record<string, number>;
  gemstone_rate: number;
  silver_coin_rate_10g: number;
  gst_percent: number;
}

const PricingSettings: React.FC = () => {
  const [rates, setRates] = useState<RatesData>({
    gold_rate_24k: 0,
    diamond_rate: 0,
    diamond_rate_ij_si: 0,
    diamond_rate_gh_vs: 0,
    diamond_rate_ef_vvs: 0,
    diamond_rate_fg_si: 0,
    custom_diamond_rates: {},
    gemstone_rate: 0,
    silver_coin_rate_10g: 0,
    gst_percent: 3
  });

  const [customPurityInput, setCustomPurityInput] = useState('');
  const [customPriceInput, setCustomPriceInput] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch active daily rates
  const fetchRates = async (forceRefresh = false) => {
    setLoading(true);
    try {
      const data = await cachedFetch('/api/jewellery-pricing', { forceRefresh, ttlMs: 120000 });
      if (data && data.success && data.data) {
        setRates({
          gold_rate_24k: data.data.gold_rate_24k || 0,
          diamond_rate: data.data.diamond_rate || 0,
          diamond_rate_ij_si: data.data.diamond_rate_ij_si || 0,
          diamond_rate_gh_vs: data.data.diamond_rate_gh_vs || 0,
          diamond_rate_ef_vvs: data.data.diamond_rate_ef_vvs || 0,
          diamond_rate_fg_si: data.data.diamond_rate_fg_si || 0,
          custom_diamond_rates: data.data.custom_diamond_rates || {},
          gemstone_rate: data.data.gemstone_rate || 0,
          silver_coin_rate_10g: data.data.silver_coin_rate_10g || 0,
          gst_percent: data.data.gst_percent !== undefined ? data.data.gst_percent : 3
        });
      }
    } catch (error) {
      console.error('Failed to load daily rates:', error);
      setMessage({ type: 'error', text: 'Failed to fetch current daily rates.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const handleAddCustomPurity = () => {
    const name = customPurityInput.trim();
    if (!name) return;
    const price = parseFloat(customPriceInput) || 0;
    const currentMap = { ...(rates.custom_diamond_rates || {}) };
    currentMap[name] = price;
    setRates(prev => ({
      ...prev,
      custom_diamond_rates: currentMap
    }));
    setCustomPurityInput('');
    setCustomPriceInput('');
  };

  const handleRemoveCustomPurity = (name: string) => {
    const currentMap = { ...(rates.custom_diamond_rates || {}) };
    delete currentMap[name];
    setRates(prev => ({
      ...prev,
      custom_diamond_rates: currentMap
    }));
  };

  const handleInputChange = (field: keyof RatesData, value: string) => {
    const numValue = value === '' ? 0 : Number(value);
    setRates(prev => ({
      ...prev,
      [field]: numValue
    }));
  };

  const handleUpdateRates = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/jewellery-pricing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(rates)
      });
      const data = await res.json();
      if (data.success) {
        invalidateCache('/api/jewellery-pricing');
        invalidateCache('/api/admin/products');
        invalidateCache('/api/admin/coins');
        invalidateCache('/api/coins');
        const coinsCount = data.data?.recalculatedCoinsCount || 0;
        setMessage({
          type: 'success',
          text: `Rates successfully updated! Recalculated ${data.data.recalculatedCount} products${coinsCount > 0 ? ` and ${coinsCount} silver coins` : ''} in the database.`
        });
      } else {
        setMessage({
          type: 'error',
          text: data.message || 'Failed to update rates.'
        });
      }
    } catch (error) {
      console.error('Failed to save daily rates:', error);
      setMessage({ type: 'error', text: 'Network connection failed. Could not save rates.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-3xl">
      {/* Title Header */}
      <div>
        <span className="text-[10px] uppercase tracking-[0.4em] font-black text-slate-500">Pricing Settings</span>
        <h1 className="text-3xl sm:text-4.5xl font-serif font-bold text-[#12100e] mt-1 sm:mt-2">Daily Jewellery Pricing</h1>
        <p className="text-sm text-slate-500 mt-2 max-w-xl">
          Configure daily metal and diamond pricing benchmarks. Setting rates here triggers an automatic background recalculation of all catalog items.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/60 shadow-sm">
          <Loader2 className="animate-spin text-[#5d463c]" size={32} />
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold">Fetching rates ledger...</span>
        </div>
      ) : (
        <form onSubmit={handleUpdateRates} className="space-y-6">
          {/* Rates Cards Grid */}
          <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm space-y-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <h2 className="font-serif text-lg font-bold text-[#12100e] flex items-center gap-2">
                <TrendingUp className="text-[#C5A880]" size={20} />
                <span>Daily Pricing Benchmarks</span>
              </h2>
              <button 
                type="button"
                onClick={() => fetchRates(true)}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                title="Refresh rates"
              >
                <RefreshCw size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Gold Rate Input */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-black text-slate-400 block">
                  24K Gold Rate (₹ / Gram) *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">₹</span>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={rates.gold_rate_24k || ''}
                    onChange={e => handleInputChange('gold_rate_24k', e.target.value)}
                    className="w-full bg-[#f8f9fa] border border-slate-200 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-2xl py-4 pl-8 pr-6 text-sm text-slate-800 font-bold transition-all"
                  />
                </div>
              </div>

              {/* GST Percent Input */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-black text-slate-400 block">
                  Tax / GST Rate (%)
                </label>
                <div className="relative">
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">%</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    placeholder="3.0"
                    value={rates.gst_percent}
                    onChange={e => handleInputChange('gst_percent', e.target.value)}
                    className="w-full bg-[#f8f9fa] border border-slate-200 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-2xl py-4 pl-6 pr-10 text-sm text-slate-800 font-bold transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Individual Diamond Quality Rates */}
            <div className="border-t border-slate-100 pt-6 space-y-6">
              <h3 className="text-xs uppercase tracking-widest font-black text-slate-500">Individual Diamond Quality Rates (₹ / Carat)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* IJ-SI Rate Input */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-black text-slate-400 block">
                    IJ-SI Rate
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={rates.diamond_rate_ij_si || ''}
                      onChange={e => handleInputChange('diamond_rate_ij_si', e.target.value)}
                      className="w-full bg-[#f8f9fa] border border-slate-200 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-2xl py-4 pl-8 pr-6 text-sm text-slate-800 font-bold transition-all"
                    />
                  </div>
                </div>

                {/* GH-VS Rate Input */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-black text-slate-400 block">
                    GH-VS Rate
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={rates.diamond_rate_gh_vs || ''}
                      onChange={e => handleInputChange('diamond_rate_gh_vs', e.target.value)}
                      className="w-full bg-[#f8f9fa] border border-slate-200 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-2xl py-4 pl-8 pr-6 text-sm text-slate-800 font-bold transition-all"
                    />
                  </div>
                </div>

                {/* EF-VVS Rate Input */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-black text-slate-400 block">
                    EF-VVS Rate
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={rates.diamond_rate_ef_vvs || ''}
                      onChange={e => handleInputChange('diamond_rate_ef_vvs', e.target.value)}
                      className="w-full bg-[#f8f9fa] border border-slate-200 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-2xl py-4 pl-8 pr-6 text-sm text-slate-800 font-bold transition-all"
                    />
                  </div>
                </div>

                {/* FG-SI Rate Input */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-black text-slate-400 block">
                    FG-SI Rate
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={rates.diamond_rate_fg_si || ''}
                      onChange={e => handleInputChange('diamond_rate_fg_si', e.target.value)}
                      className="w-full bg-[#f8f9fa] border border-slate-200 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-2xl py-4 pl-8 pr-6 text-sm text-slate-800 font-bold transition-all"
                    />
                  </div>
                </div>

                {/* Render Custom Daily Diamond Purities */}
                {Object.keys(rates.custom_diamond_rates || {}).map(purityName => {
                  const val = rates.custom_diamond_rates?.[purityName] || 0;
                  return (
                    <div key={purityName} className="space-y-2 relative group">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] uppercase tracking-widest font-black text-slate-500 flex items-center gap-1.5">
                          <span>{purityName} Rate</span>
                          <span className="text-[8px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full">Manual</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomPurity(purityName)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                          title="Remove Daily Purity"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">₹</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={val || ''}
                          onChange={e => {
                            const newRate = e.target.value === '' ? 0 : Number(e.target.value);
                            const updatedMap = { ...(rates.custom_diamond_rates || {}) };
                            updatedMap[purityName] = newRate;
                            setRates(prev => ({ ...prev, custom_diamond_rates: updatedMap }));
                          }}
                          className="w-full bg-[#f8f9fa] border border-slate-200 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-2xl py-4 pl-8 pr-6 text-sm text-slate-800 font-bold transition-all"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Manual Diamond Purity Form */}
              <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-5 space-y-3 mt-4">
                <label className="text-[10px] uppercase tracking-[0.25em] font-black text-[#5d463c] block">
                  + Add Manual Diamond Purity Daily Benchmark Rate
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="text"
                    placeholder="Purity Name (e.g. VVS1, FL, VS2, IF, D-VVS1)"
                    value={customPurityInput}
                    onChange={e => setCustomPurityInput(e.target.value)}
                    className="flex-1 bg-white border border-slate-200 rounded-xl py-3 px-4 text-xs text-slate-800 focus:ring-1 focus:ring-[#5d463c]/50 focus:border-[#5d463c] transition-all shadow-sm"
                  />
                  <div className="relative w-full sm:w-48">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      step="500"
                      placeholder="Rate / Carat (e.g. 95000)"
                      value={customPriceInput}
                      onChange={e => setCustomPriceInput(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-7 pr-3 text-xs font-bold text-slate-800 focus:ring-1 focus:ring-[#5d463c]/50 focus:border-[#5d463c] transition-all shadow-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCustomPurity}
                    disabled={!customPurityInput.trim()}
                    className="flex items-center justify-center space-x-2 px-6 py-3 bg-[#5d463c] hover:bg-[#4c3931] text-[#efe7e5] rounded-xl font-bold text-[11px] uppercase tracking-wider transition-all disabled:opacity-40 shadow-sm cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add Purity</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Silver Coins Price Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#12100e] flex items-center gap-2">
                  <Coins className="text-slate-500" size={20} />
                  <span>Silver Coins Price</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter the daily 10 gm silver rate. All Silver Coins (10g, 20g, 50g, etc.) will automatically recalculate by weight.
                </p>
              </div>
              <span className="text-[10px] uppercase tracking-widest font-black px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                999 Fine Silver
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-black text-slate-400 block">
                  Silver Coin Rate (₹ / 10 Grams)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="e.g. 2050"
                    value={rates.silver_coin_rate_10g || ''}
                    onChange={e => handleInputChange('silver_coin_rate_10g', e.target.value)}
                    className="w-full bg-[#f8f9fa] border border-slate-200 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-2xl py-4 pl-8 pr-6 text-sm text-slate-800 font-bold transition-all"
                  />
                </div>
                {rates.silver_coin_rate_10g > 0 && (
                  <p className="text-[11px] font-semibold text-slate-500 pl-1">
                    Per Gram Rate: <strong className="text-[#5d463c]">₹{(rates.silver_coin_rate_10g / 10).toLocaleString('en-IN', { maximumFractionDigits: 2 })} / gm</strong>
                  </p>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2.5">
                <div className="text-[10px] uppercase tracking-widest font-black text-slate-400">
                  Live Weight Breakdown Preview (Excl. GST)
                </div>
                {rates.silver_coin_rate_10g > 0 ? (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {[10, 20, 50].map(w => (
                      <div key={w} className="bg-white border border-slate-200/70 rounded-xl p-2.5 text-center">
                        <div className="text-[10px] font-bold text-slate-400">{w} gm</div>
                        <div className="text-xs font-extrabold text-[#12100e] mt-0.5">
                          ₹{Math.round((rates.silver_coin_rate_10g / 10) * w).toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    Enter 10 gm silver rate to preview calculated coin prices (existing coin prices remain unchanged if left 0).
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Messages Alert */}
          {message && (
            <div className={`p-5 rounded-2xl flex items-start gap-3 border shadow-sm animate-in slide-in-from-top duration-300 ${
              message.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700' 
                : 'bg-red-500/10 border-red-500/20 text-red-700'
            }`}>
              {message.type === 'success' ? (
                <Sparkles className="shrink-0 text-emerald-600 mt-0.5" size={18} />
              ) : (
                <Receipt className="shrink-0 text-red-600 mt-0.5" size={18} />
              )}
              <div className="text-xs font-bold leading-relaxed">{message.text}</div>
            </div>
          )}

          {/* Action Row */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-10 py-4 bg-[#5d463c] hover:bg-[#4c3931] text-[#efe7e5] font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all duration-300 shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  <span>Recalculating Catalog...</span>
                </>
              ) : (
                <span>Update Rates & Recalculate</span>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default PricingSettings;
