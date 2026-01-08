import React, { useState } from 'react';
import { MarketAnalysis } from '../types';
import { useSettings } from '../context/SettingsContext';
import { ArrowUpRight, ArrowDownRight, Minus, Target, Shield, Activity, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

interface SignalCardProps {
  analysis?: MarketAnalysis;
  loading?: boolean;
}

const SignalCard: React.FC<SignalCardProps> = ({ analysis, loading }) => {
  const { t } = useSettings();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!analysis) return;

    const timestamp = new Date().toLocaleString();
    const text = `🚨 *CNC SIGNAL* 🚨\n\n` +
      `📅 ${timestamp}\n` +
      `💱 PAIR: ${analysis.pair}\n` +
      `📊 TF: ${analysis.timeframe}\n` +
      `📢 SIGNAL: ${analysis.signal}\n` +
      `🎯 ENTRY: ${analysis.entryPrice.toFixed(5)}\n` +
      `🛑 SL: ${analysis.stopLoss.toFixed(5)}\n` +
      `💰 TP1: ${analysis.takeProfit[0].toFixed(5)}\n` +
      `💰 TP2: ${analysis.takeProfit[1].toFixed(5)}\n` +
      `💰 TP3: ${analysis.takeProfit[2].toFixed(5)}\n\n` +
      `📝 Logic: ${analysis.reasoning}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Analysis copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="border border-cnc-700 bg-cnc-800 p-8 animate-pulse">
        <div className="h-6 w-1/3 bg-cnc-700 mb-6"></div>
        <div className="grid grid-cols-3 gap-4 mb-8">
           <div className="h-16 bg-cnc-700"></div>
           <div className="h-16 bg-cnc-700"></div>
           <div className="h-16 bg-cnc-700"></div>
        </div>
        <div className="h-24 bg-cnc-700"></div>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="border border-cnc-700 bg-cnc-800 p-8 animate-fade-in relative overflow-hidden group">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
         <h1 className="text-9xl font-bold tracking-tighter">{analysis.signal}</h1>
      </div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-8">
           <div>
              <div className="flex items-center gap-3 mb-2">
                 <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">{analysis.pair}</span>
                 <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">/</span>
                 <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">{analysis.timeframe}</span>
              </div>
              <div className="flex items-center gap-4">
                 {analysis.signal === 'BUY' && <ArrowUpRight size={48} className="text-emerald-500" />}
                 {analysis.signal === 'SELL' && <ArrowDownRight size={48} className="text-rose-500" />}
                 {analysis.signal === 'WAIT' && <Minus size={48} className="text-gray-500" />}
                 <h2 className="text-5xl font-bold tracking-tighter">
                   {analysis.signal}
                 </h2>
              </div>
           </div>
           
           <div className="flex flex-col items-end gap-4">
              <div className="text-right">
                <div className="text-[10px] uppercase font-bold text-gray-500 mb-1">Confidence</div>
                <div className="text-3xl font-mono font-bold">{analysis.confidence}%</div>
              </div>
              
              <button 
                onClick={handleCopy}
                className="flex items-center gap-2 px-3 py-1.5 bg-cnc-900 border border-cnc-700 hover:border-cnc-500 text-xs font-bold uppercase tracking-wider transition-all rounded hover:text-cnc-500"
              >
                {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy Signal"}
              </button>
           </div>
        </div>

        {analysis.signal !== 'WAIT' && (
           <>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="border border-cnc-700 p-4 bg-cnc-900">
                   <div className="text-[10px] uppercase font-bold text-gray-500 mb-2 flex items-center gap-2">
                     <Activity size={12} /> Entry
                   </div>
                   <div className="text-xl font-mono font-bold">{analysis.entryPrice.toFixed(5)}</div>
                </div>
                <div className="border border-rose-900/50 p-4 bg-rose-900/5">
                   <div className="text-[10px] uppercase font-bold text-rose-500 mb-2 flex items-center gap-2">
                     <Shield size={12} /> Stop Loss
                   </div>
                   <div className="text-xl font-mono font-bold text-rose-500">{analysis.stopLoss.toFixed(5)}</div>
                </div>
                <div className="border border-emerald-900/50 p-4 bg-emerald-900/5">
                   <div className="text-[10px] uppercase font-bold text-emerald-500 mb-2 flex items-center gap-2">
                     <Target size={12} /> Target 1
                   </div>
                   <div className="text-xl font-mono font-bold text-emerald-500">{analysis.takeProfit[0].toFixed(5)}</div>
                </div>
             </div>

             <div className="border-t border-cnc-700 pt-6">
                <p className="font-mono text-sm leading-relaxed text-gray-400">
                  <span className="text-cnc-500 font-bold">Reasoning: </span> 
                  {analysis.reasoning}
                </p>
                
                <div className="flex gap-4 mt-4 text-xs font-mono text-gray-500">
                   <span>RSI: {analysis.indicators.rsi}</span>
                   <span>MACD: {analysis.indicators.macd}</span>
                   <span>Trend: {analysis.indicators.trend}</span>
                </div>
             </div>
           </>
        )}

        {analysis.signal === 'WAIT' && (
           <div className="border-t border-cnc-700 pt-6">
              <p className="font-mono text-sm leading-relaxed text-gray-400">{analysis.reasoning}</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default SignalCard;