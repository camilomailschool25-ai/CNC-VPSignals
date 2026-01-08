import React, { useState, useEffect } from 'react';
import { Calculator, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const RiskCalculator = () => {
  const { tradingConfig } = useSettings();
  const [lotSize, setLotSize] = useState<number>(tradingConfig.defaultLotSize);
  const [entryPrice, setEntryPrice] = useState<string>('');
  const [stopLoss, setStopLoss] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState<string>('');
  const [isJpy, setIsJpy] = useState(false);
  
  const [results, setResults] = useState({
    riskUsd: 0,
    rewardUsd: 0,
    riskPips: 0,
    rewardPips: 0,
    ratio: 0
  });

  // Sync with global settings when they change
  useEffect(() => {
    setLotSize(tradingConfig.defaultLotSize);
  }, [tradingConfig.defaultLotSize]);

  useEffect(() => {
    calculate();
  }, [lotSize, entryPrice, stopLoss, takeProfit, isJpy]);

  const calculate = () => {
    const entry = parseFloat(entryPrice);
    const sl = parseFloat(stopLoss);
    const tp = parseFloat(takeProfit);

    if (!entry || !sl || !lotSize) {
      setResults({ riskUsd: 0, rewardUsd: 0, riskPips: 0, rewardPips: 0, ratio: 0 });
      return;
    }

    // Pip Multiplier: 100 for JPY pairs, 10000 for others
    const multiplier = isJpy ? 100 : 10000;
    
    // Calculate Pips
    const riskPips = Math.abs(entry - sl) * multiplier;
    const rewardPips = tp ? Math.abs(tp - entry) * multiplier : 0;

    // Approximate Value per Pip (Standard Lot $10/pip assumption for USD quote pairs)
    const valuePerPip = 10 * lotSize;

    const riskUsd = riskPips * valuePerPip;
    const rewardUsd = rewardPips * valuePerPip;

    const ratio = riskUsd > 0 ? rewardUsd / riskUsd : 0;

    setResults({
      riskUsd,
      rewardUsd,
      riskPips,
      rewardPips,
      ratio
    });
  };

  return (
    <div className="bg-cnc-800 rounded-2xl border border-cnc-700 p-6 shadow-lg h-full">
      <div className="flex items-center gap-2 mb-6 text-slate-900 dark:text-white">
        <Calculator className="text-cnc-500" size={24} />
        <h2 className="text-xl font-bold">Risk Calculator</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Asset Type</label>
            <div className="flex bg-cnc-900 p-1 rounded-lg border border-cnc-700">
              <button 
                onClick={() => setIsJpy(false)}
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${!isJpy ? 'bg-cnc-700 text-white shadow' : 'text-gray-500'}`}
              >
                Standard (EUR/USD)
              </button>
              <button 
                onClick={() => setIsJpy(true)}
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${isJpy ? 'bg-cnc-700 text-white shadow' : 'text-gray-500'}`}
              >
                JPY Pair (USD/JPY)
              </button>
            </div>
          </div>

          <div>
             <label className="block text-xs font-medium text-gray-500 mb-1">Lot Size</label>
             <input 
                type="number" 
                step="0.01"
                value={lotSize}
                onChange={(e) => setLotSize(parseFloat(e.target.value) || 0)}
                className="w-full bg-cnc-900 border border-cnc-700 rounded-lg px-3 py-2 text-white font-mono focus:border-cnc-500 outline-none"
             />
          </div>

          <div className="grid grid-cols-3 gap-3">
             <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Entry</label>
                <input 
                  type="number" 
                  step={isJpy ? "0.01" : "0.00001"}
                  placeholder={isJpy ? "150.00" : "1.0800"}
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  className="w-full bg-cnc-900 border border-cnc-700 rounded-lg px-2 py-2 text-sm text-white font-mono focus:border-cnc-500 outline-none"
                />
             </div>
             <div>
                <label className="block text-[10px] font-bold text-rose-500 uppercase mb-1">Stop Loss</label>
                <input 
                  type="number" 
                  step={isJpy ? "0.01" : "0.00001"}
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  className="w-full bg-cnc-900 border border-rose-900/50 rounded-lg px-2 py-2 text-sm text-white font-mono focus:border-rose-500 outline-none"
                />
             </div>
             <div>
                <label className="block text-[10px] font-bold text-emerald-500 uppercase mb-1">Take Profit</label>
                <input 
                  type="number" 
                  step={isJpy ? "0.01" : "0.00001"}
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                  className="w-full bg-cnc-900 border border-emerald-900/50 rounded-lg px-2 py-2 text-sm text-white font-mono focus:border-emerald-500 outline-none"
                />
             </div>
          </div>
        </div>

        {/* Results */}
        <div className="bg-cnc-900/50 rounded-xl p-4 border border-cnc-700 flex flex-col justify-center space-y-4">
           
           <div className="flex items-center justify-between p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                 <AlertCircle size={16} className="text-rose-500" />
                 <span className="text-sm text-gray-300">Potential Risk</span>
              </div>
              <div className="text-right">
                 <div className="text-lg font-bold text-rose-500">-${results.riskUsd.toFixed(2)}</div>
                 <div className="text-xs text-rose-400/70">{results.riskPips.toFixed(1)} pips</div>
              </div>
           </div>

           <div className="flex items-center justify-between p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                 <DollarSign size={16} className="text-emerald-500" />
                 <span className="text-sm text-gray-300">Potential Profit</span>
              </div>
              <div className="text-right">
                 <div className="text-lg font-bold text-emerald-500">+${results.rewardUsd.toFixed(2)}</div>
                 <div className="text-xs text-emerald-400/70">{results.rewardPips.toFixed(1)} pips</div>
              </div>
           </div>

           <div className="mt-2 pt-4 border-t border-cnc-700 flex justify-between items-center">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Risk/Reward Ratio</span>
              <div className="flex items-center gap-2">
                 <TrendingUp size={16} className={results.ratio >= 2 ? "text-emerald-500" : "text-yellow-500"} />
                 <span className={`text-xl font-bold font-mono ${results.ratio >= 2 ? "text-emerald-500" : "text-yellow-500"}`}>
                   1:{results.ratio.toFixed(2)}
                 </span>
              </div>
           </div>

        </div>
      </div>
    </div>
  );
};

export default RiskCalculator;