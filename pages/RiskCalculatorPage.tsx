import React from 'react';
import RiskCalculator from '../components/RiskCalculator';
import { useSettings } from '../context/SettingsContext';

const RiskCalculatorPage = () => {
  const { t } = useSettings();
  
  return (
    <div className="max-w-4xl mx-auto py-8 px-6 animate-fade-in">
       <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{t.risk_calculator || "Risk Calculator"}</h1>
          <p className="text-gray-500 mt-2">Calculate your position size and risk management parameters precisely.</p>
       </div>
       <div className="h-auto">
         <RiskCalculator />
       </div>
    </div>
  );
};

export default RiskCalculatorPage;