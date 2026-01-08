import React, { useState, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import { X, ArrowRight, TrendingUp, Info } from 'lucide-react';

interface TourStep {
  id: string;
  titleKey: string;
  descKey: string;
  targetId?: string;
}

interface OnboardingTourProps {
  onFinish: () => void;
}

const OnboardingTour: React.FC<OnboardingTourProps> = ({ onFinish }) => {
  const { t } = useSettings();
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const steps: TourStep[] = [
    { id: 'welcome', titleKey: 'tour_welcome_title', descKey: 'tour_welcome_desc' },
    { id: 'pair', titleKey: 'tour_step1_title', descKey: 'tour_step1_desc', targetId: 'tour-pair' },
    { id: 'timeframe', titleKey: 'tour_step2_title', descKey: 'tour_step2_desc', targetId: 'tour-timeframe' },
    { id: 'analyze', titleKey: 'tour_step3_title', descKey: 'tour_step3_desc', targetId: 'tour-analyze' },
    { id: 'signals', titleKey: 'tour_step4_title', descKey: 'tour_step4_desc', targetId: 'tour-signals' },
  ];

  useEffect(() => {
    const targetId = steps[currentStep]?.targetId;
    if (targetId) {
      const element = document.getElementById(targetId);
      if (element) {
        setTargetRect(element.getBoundingClientRect());
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      setTargetRect(null);
    }
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onFinish();
    }
  };

  const handleSkip = () => {
    onFinish();
  };

  const step = steps[currentStep];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
      {/* Dark Backdrop with Spotlight */}
      <div className="absolute inset-0 bg-black/60 pointer-events-auto transition-all duration-500" />
      
      {/* Spotlight highlight */}
      {targetRect && (
        <div 
          className="absolute z-[101] bg-white/5 border-2 border-cnc-500 rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] transition-all duration-500 pointer-events-none"
          style={{
            top: targetRect.top - 8,
            left: targetRect.left - 8,
            width: targetRect.width + 16,
            height: targetRect.height + 16,
          }}
        />
      )}

      {/* Tooltip Card */}
      <div 
        className={`absolute z-[102] w-full max-w-sm bg-cnc-800 border border-cnc-700 rounded-2xl shadow-2xl p-6 pointer-events-auto animate-fade-in-up transition-all duration-500 ${
          targetRect ? 'mt-[200px]' : ''
        }`}
        style={targetRect ? { 
            top: Math.min(window.innerHeight - 300, targetRect.bottom + 20),
            left: Math.max(20, Math.min(window.innerWidth - 380, targetRect.left + (targetRect.width / 2) - 190))
        } : {}}
      >
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-cnc-500/20 rounded-lg text-cnc-500">
            {currentStep === 0 ? <TrendingUp size={24} /> : <Info size={24} />}
          </div>
          <button onClick={handleSkip} className="text-gray-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <h3 className="text-xl font-bold text-white mb-2">{t[step.titleKey]}</h3>
        <p className="text-gray-400 text-sm mb-6 leading-relaxed">
          {t[step.descKey]}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-1.5 rounded-full transition-all duration-300 ${i === currentStep ? 'w-6 bg-cnc-500' : 'w-1.5 bg-cnc-700'}`} 
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            {currentStep === 0 ? (
                <button 
                  onClick={handleSkip}
                  className="text-xs font-bold text-gray-500 hover:text-white"
                >
                  {t.tour_skip}
                </button>
            ) : null}
            <button 
              onClick={handleNext}
              className="bg-cnc-500 hover:bg-cnc-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 shadow-lg shadow-cnc-500/20 transition-all"
            >
              {currentStep === steps.length - 1 ? t.tour_finish : t.tour_next}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTour;