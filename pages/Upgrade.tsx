import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { Check, Crown, Zap, X, CreditCard, Smartphone, Wallet, Lock, CheckCircle, Loader2, ArrowLeft, ShieldCheck, ExternalLink } from 'lucide-react';
import { AppRoute } from '../types';
import toast from 'react-hot-toast';

interface UpgradeProps {
  navigate: (route: AppRoute) => void;
}

type PaymentStatus = 'idle' | 'processing' | 'action_required' | 'success' | 'error';
type PaymentMethod = 'stripe' | 'card' | 'apple' | 'google' | 'mbway';

const Upgrade: React.FC<UpgradeProps> = ({ navigate }) => {
  const { upgradeToVip, user } = useAuth();
  const { t } = useSettings();
  
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('stripe');
  const [status, setStatus] = useState<PaymentStatus>('idle');
  
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [zip, setZip] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [timer, setTimer] = useState(240);

  useEffect(() => {
    let interval: any;
    if (status === 'action_required' && selectedMethod === 'mbway') {
      interval = setInterval(() => {
        setTimer((prev) => prev > 0 ? prev - 1 : 0);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status, selectedMethod]);

  const resetForm = () => {
    setStatus('idle');
    setTimer(240);
    setCardNumber('');
    setExpiry('');
    setCvc('');
    setZip('');
    setPhoneNumber('');
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const handleMBWayPayment = () => {
    const phoneRegex = /^(9[1236]\d{7}|2\d{8})$/;
    if (!phoneRegex.test(phoneNumber.replace(/\s/g, ''))) {
      toast.error("Invalid number");
      setStatus('idle');
      return;
    }
    setStatus('processing');
    setTimeout(() => {
      setStatus('action_required');
      toast.custom((t) => (
        <div className="bg-cnc-900 border border-cnc-700 p-4 flex gap-3 shadow-xl">
           <Smartphone />
           <div><p className="font-bold">MB WAY</p><p className="text-xs">Confirm €11.00</p></div>
        </div>
      ), { duration: 4000 });
      setTimeout(handleSuccess, 5000);
    }, 2000);
  };

  const handleCardPayment = () => {
    if (cardNumber.length < 16 || expiry.length < 5 || cvc.length < 3) {
      toast.error("Please check card details");
      return;
    }
    setStatus('processing');
    // Simulate Processing Delay
    setTimeout(() => {
        handleSuccess();
    }, 2500);
  };

  const handleStripeRedirect = () => {
    setStatus('processing');
    toast.loading("Redirecting to Stripe Checkout...");
    
    setTimeout(() => {
        // In a production app, this would be a real Stripe Payment Link or Session URL
        // We use a demo link here to satisfy the "go to the link" requirement
        window.location.href = "https://checkout.stripe.com/c/pay/test_demo_link"; 
    }, 1500);
  };

  const handleSuccess = () => {
    setStatus('success');
    setTimeout(() => {
        upgradeToVip();
        navigate(AppRoute.DASHBOARD);
    }, 2000);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMethod === 'mbway') handleMBWayPayment();
    else if (selectedMethod === 'card') handleCardPayment();
    else if (selectedMethod === 'stripe') handleStripeRedirect();
    else { setStatus('processing'); setTimeout(handleSuccess, 2000); }
  };

  const renderPaymentContent = () => {
    if (status === 'success') {
      return (
        <div className="p-12 flex flex-col items-center justify-center h-[400px] text-center animate-fade-in">
          <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
             <CheckCircle size={40} className="text-white" />
          </div>
          <h3 className="text-2xl font-bold uppercase tracking-wider text-slate-900 dark:text-white">Approved</h3>
          <p className="text-gray-500 font-mono mt-2">Redirecting to Dashboard...</p>
        </div>
      );
    }

    if (status === 'action_required') {
       return (
         <div className="p-12 flex flex-col items-center justify-center h-[400px] text-center animate-fade-in">
            <Smartphone size={48} className="animate-pulse text-cnc-500 mb-4" />
            <h3 className="text-xl font-bold">Check Smartphone</h3>
            <p className="text-sm text-gray-500 mt-2 font-mono">{phoneNumber}</p>
            <div className="mt-6 font-mono text-2xl text-slate-900 dark:text-white">{Math.floor(timer/60)}:{(timer%60).toString().padStart(2,'0')}</div>
         </div>
       );
    }

    return (
      <div className="p-6">
         <div className="mb-6 border-b border-cnc-700 pb-4 flex justify-between items-end">
            <div>
               <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Product</div>
               <div className="text-lg font-bold text-slate-900 dark:text-white">VIP Membership</div>
            </div>
            <div className="text-2xl font-mono text-slate-900 dark:text-white">€11.00</div>
         </div>

         <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-5 gap-2">
               {[
                 { id: 'stripe', icon: ShieldCheck, label: 'Stripe' },
                 { id: 'card', icon: CreditCard, label: 'Card' },
                 { id: 'apple', icon: Wallet, label: 'Apple' },
                 { id: 'google', icon: Wallet, label: 'Google' },
                 { id: 'mbway', icon: Smartphone, label: 'MB WAY' }
               ].map(m => (
                  <button 
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMethod(m.id as any)}
                    className={`p-2 border flex flex-col items-center justify-center gap-1 transition-all rounded-lg ${
                        selectedMethod === m.id 
                        ? 'bg-cnc-500 text-cnc-900 border-cnc-500 shadow-md transform scale-105' 
                        : 'bg-cnc-900 border-cnc-700 hover:border-cnc-500 text-gray-400'
                    }`}
                  >
                     <m.icon size={18} />
                     <span className="text-[9px] font-bold uppercase">{m.label}</span>
                  </button>
               ))}
            </div>

            {selectedMethod === 'stripe' && (
               <div className="bg-cnc-900 border border-cnc-700 rounded-lg p-8 text-center space-y-4 animate-fade-in">
                  <div className="w-16 h-16 bg-[#635BFF]/10 rounded-full flex items-center justify-center mx-auto ring-1 ring-[#635BFF]/30">
                     <ShieldCheck size={32} className="text-[#635BFF]" />
                  </div>
                  <div>
                     <h3 className="font-bold text-slate-900 dark:text-white text-lg">Secure Checkout</h3>
                     <p className="text-xs text-gray-500 mt-2 max-w-xs mx-auto leading-relaxed">
                        You will be redirected to the official Stripe checkout page to complete your payment securely.
                     </p>
                  </div>
                  <div className="pt-2">
                     <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#635BFF]/5 border border-[#635BFF]/20">
                        <Lock size={10} className="text-[#635BFF]" />
                        <span className="text-[10px] text-gray-500">Processed by <span className="font-bold text-[#635BFF]">Stripe</span></span>
                     </div>
                  </div>
               </div>
            )}

            {selectedMethod === 'card' && (
               <div className="space-y-4 animate-fade-in">
                  <div className="bg-white dark:bg-[#0A0A0C] border border-cnc-700 rounded-lg p-4 shadow-inner space-y-4">
                      <div className="relative">
                          <label className="text-[10px] uppercase font-bold text-gray-500 mb-1 block">Card Information</label>
                          <div className="relative">
                             <input 
                                type="text" 
                                placeholder="0000 0000 0000 0000" 
                                className="w-full bg-transparent border-b border-gray-200 dark:border-gray-800 py-2 text-slate-900 dark:text-white font-mono placeholder-gray-600 focus:border-cnc-500 outline-none transition-colors"
                                required 
                                value={cardNumber}
                                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                maxLength={19}
                             />
                             <div className="absolute right-0 top-2 flex gap-1">
                                <CreditCard size={20} className="text-gray-400"/>
                             </div>
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <input 
                              type="text" 
                              placeholder="MM / YY" 
                              className="w-full bg-transparent border-b border-gray-200 dark:border-gray-800 py-2 text-slate-900 dark:text-white font-mono placeholder-gray-600 focus:border-cnc-500 outline-none transition-colors"
                              required 
                              maxLength={5}
                              value={expiry}
                              onChange={(e) => {
                                  let v = e.target.value.replace(/\D/g, '');
                                  if (v.length >= 2) v = v.substring(0,2) + ' / ' + v.substring(2);
                                  setExpiry(v);
                              }}
                            />
                         </div>
                         <div>
                            <input 
                              type="text" 
                              placeholder="CVC" 
                              className="w-full bg-transparent border-b border-gray-200 dark:border-gray-800 py-2 text-slate-900 dark:text-white font-mono placeholder-gray-600 focus:border-cnc-500 outline-none transition-colors"
                              required 
                              maxLength={3}
                              value={cvc}
                              onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
                            />
                         </div>
                      </div>
                      
                      <div>
                          <input 
                             type="text" 
                             placeholder="ZIP Code" 
                             className="w-full bg-transparent border-b border-gray-200 dark:border-gray-800 py-2 text-slate-900 dark:text-white font-mono placeholder-gray-600 focus:border-cnc-500 outline-none transition-colors"
                             required 
                             value={zip}
                             onChange={(e) => setZip(e.target.value)}
                          />
                      </div>
                  </div>
               </div>
            )}
            
            {selectedMethod === 'mbway' && (
                <div className="bg-cnc-900 border border-cnc-700 rounded-lg p-4 animate-fade-in">
                    <label className="text-[10px] uppercase font-bold text-gray-500 mb-1 block">Phone Number</label>
                    <input 
                      type="tel" 
                      placeholder="9xx xxx xxx" 
                      className="w-full bg-transparent border-b border-cnc-700 py-2 text-slate-900 dark:text-white font-mono text-lg outline-none focus:border-cnc-500" 
                      required 
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)} 
                    />
                </div>
            )}

            <button 
                type="submit" 
                disabled={status === 'processing'} 
                className={`w-full py-4 font-bold uppercase tracking-widest text-xs flex justify-center items-center gap-2 rounded-lg transition-all ${
                    status === 'processing' 
                    ? 'bg-cnc-700 text-gray-400 cursor-not-allowed' 
                    : selectedMethod === 'stripe'
                        ? 'bg-[#635BFF] hover:bg-[#5349E0] text-white shadow-lg shadow-indigo-500/20'
                        : 'bg-cnc-500 text-cnc-900 hover:bg-cnc-600 shadow-lg shadow-cnc-500/20'
                }`}
            >
               {status === 'processing' ? <Loader2 className="animate-spin" size={16} /> : (
                   selectedMethod === 'stripe' ? (
                       <>
                         <span>Proceed to Stripe</span>
                         <ExternalLink size={14} />
                       </>
                   ) : `Pay €11.00`
               )}
            </button>
         </form>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-6">
       <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4 text-slate-900 dark:text-white">Unleash Potential.</h1>
          <p className="text-gray-500 uppercase tracking-widest text-sm">Professional Tools for Professional Traders</p>
       </div>

       <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free */}
          <div className="border border-cnc-700 p-8 flex flex-col opacity-60 hover:opacity-100 transition-opacity rounded-2xl">
             <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">Basic</h3>
             <div className="text-4xl font-mono font-bold mb-8 text-slate-900 dark:text-white">€0</div>
             <ul className="space-y-4 mb-8 flex-1">
                <li className="flex gap-3 text-sm text-gray-500"><Check size={16} /> 3 Daily Analysis</li>
                <li className="flex gap-3 text-sm text-gray-500"><Check size={16} /> Standard Indicators</li>
             </ul>
             <button className="w-full py-4 border border-cnc-700 text-xs font-bold uppercase tracking-widest cursor-default rounded-lg">Current Plan</button>
          </div>

          {/* VIP */}
          <div className="border border-cnc-500 bg-cnc-800 p-8 flex flex-col relative transform hover:-translate-y-2 transition-transform duration-300 shadow-2xl rounded-2xl">
             <div className="absolute top-0 right-0 bg-cnc-500 text-cnc-900 text-[10px] font-bold px-3 py-1 uppercase rounded-bl-lg rounded-tr-lg">Recommended</div>
             <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">PRO</h3>
             <div className="text-4xl font-mono font-bold mb-8 text-slate-900 dark:text-white">€11<span className="text-lg text-gray-500 font-normal">/mo</span></div>
             <ul className="space-y-4 mb-8 flex-1">
                <li className="flex gap-3 text-sm text-slate-700 dark:text-gray-300"><Check size={16} className="text-cnc-500" /> Unlimited AI Analysis</li>
                <li className="flex gap-3 text-sm text-slate-700 dark:text-gray-300"><Check size={16} className="text-cnc-500" /> Full M1-D1 Access</li>
                <li className="flex gap-3 text-sm text-slate-700 dark:text-gray-300"><Check size={16} className="text-cnc-500" /> Priority Processing</li>
             </ul>
             <button 
               onClick={() => setShowPaymentModal(true)}
               className="w-full py-4 bg-cnc-500 hover:bg-cnc-600 text-cnc-900 font-bold uppercase tracking-widest text-xs rounded-lg shadow-lg shadow-cnc-500/20"
             >
               Upgrade Now
             </button>
          </div>
       </div>

       {showPaymentModal && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-cnc-800 w-full max-w-lg border border-cnc-700 shadow-2xl rounded-2xl overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-cnc-700 bg-cnc-900/50">
                   <h2 className="font-bold uppercase tracking-wider flex gap-2 items-center text-slate-900 dark:text-white"><ShieldCheck size={18} className="text-emerald-500"/> Secure Checkout</h2>
                   <button onClick={() => { setShowPaymentModal(false); resetForm(); }} className="text-gray-500 hover:text-white"><X size={20} /></button>
                </div>
                {renderPaymentContent()}
             </div>
          </div>
       )}
    </div>
  );
};

export default Upgrade;