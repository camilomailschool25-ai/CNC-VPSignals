import React, { useState, useRef } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { generateAvatar } from '../services/geminiService';
import { 
  Globe, Moon, Sun, Bell, Shield, FileText, BarChart2, TrendingUp, Lock, Trash2, 
  Smartphone, Mail, Layout, MousePointer, CheckCircle, AlertTriangle, Volume2, 
  Clock, Zap, Target, Activity, BellRing, Camera, Wand2, Edit3, Save, X, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

interface SectionProps {
  title: string;
  children?: React.ReactNode;
}

const Section = ({ title, children }: SectionProps) => (
  <div className="mb-8 animate-fade-in">
    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 px-2">{title}</h3>
    <div className="bg-cnc-800 rounded-xl border border-cnc-700 overflow-hidden transition-colors duration-300 shadow-sm">
      {children}
    </div>
  </div>
);

interface RowProps {
  icon: any;
  label: string;
  right: React.ReactNode;
  description?: string;
}

const Row = ({ icon: Icon, label, right, description }: RowProps) => (
  <div className="flex items-center justify-between p-4 border-b border-cnc-700 last:border-0 hover:bg-cnc-700/30 transition-colors">
    <div className="flex items-center space-x-3 flex-1">
      <div className="p-2 bg-cnc-900 rounded-lg text-gray-500 dark:text-gray-400 border border-cnc-700/50">
        <Icon size={18} />
      </div>
      <div className="flex flex-col">
        <span className="font-medium text-slate-900 dark:text-gray-200 block text-sm">{label}</span>
        {description && <span className="text-[10px] text-gray-500 uppercase tracking-wide mt-0.5">{description}</span>}
      </div>
    </div>
    <div className="pl-4 shrink-0">{right}</div>
  </div>
);

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
  <button 
    onClick={onChange}
    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 border border-transparent focus:outline-none ${checked ? 'bg-cnc-500' : 'bg-cnc-900 border-cnc-700'}`}
  >
    <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform duration-200 shadow-sm ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
  </button>
);

const SettingsPage = () => {
  const { 
    language, setLanguage, 
    theme, setTheme, 
    t,
    chartConfig, setChartConfig,
    notificationConfig, setNotificationConfig,
    tradingConfig, setTradingConfig,
    securityConfig, setSecurityConfig
  } = useSettings();
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'app'>('profile');

  // Profile Edit States
  const [isEditing, setIsEditing] = useState(false);
  const [bioInput, setBioInput] = useState(user?.bio || "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [avatarPrompt, setAvatarPrompt] = useState("");
  const [showGenModal, setShowGenModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const timezones = [
    { label: 'UTC (London)', value: 'Etc/UTC' },
    { label: 'EST (New York)', value: 'America/New_York' },
    { label: 'JST (Tokyo)', value: 'Asia/Tokyo' },
    { label: 'CET (Paris)', value: 'Europe/Paris' },
    { label: 'WET (Lisbon)', value: 'Europe/Lisbon' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateProfile({ avatar: reader.result as string });
        toast.success("Avatar updated");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateAvatar = async () => {
    if (!avatarPrompt) return;
    setIsGenerating(true);
    try {
      const img = await generateAvatar(avatarPrompt);
      updateProfile({ avatar: img });
      toast.success("AI Avatar created!");
      setShowGenModal(false);
    } catch (e) {
      toast.error("Generation failed. Try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const saveBio = () => {
    updateProfile({ bio: bioInput });
    setIsEditing(false);
    toast.success("Profile saved");
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 px-4 md:px-0">
      
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
         <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 md:mb-0">{t.settings}</h1>
         <div className="bg-cnc-800 p-1 rounded-lg border border-cnc-700 flex">
            <button 
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wide transition-all ${activeTab === 'profile' ? 'bg-cnc-500 text-cnc-900' : 'text-gray-500 hover:text-white'}`}
            >
              Profile & Stats
            </button>
            <button 
              onClick={() => setActiveTab('app')}
              className={`px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wide transition-all ${activeTab === 'app' ? 'bg-cnc-500 text-cnc-900' : 'text-gray-500 hover:text-white'}`}
            >
              App Preferences
            </button>
         </div>
      </div>

      {activeTab === 'profile' && (
        <div className="animate-fade-in space-y-8">
           {/* Profile Card */}
           <div className="bg-cnc-800 border border-cnc-700 p-6 md:p-8 flex flex-col md:flex-row items-start gap-8 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3">
                 <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${user?.isVip ? 'border-yellow-500 text-yellow-500' : 'border-gray-600 text-gray-500'}`}>
                    {user?.isVip ? 'VIP PRO' : 'STARTER'}
                 </span>
              </div>
              
              {/* Avatar Section */}
              <div className="relative group">
                <div className="w-24 h-24 bg-cnc-900 rounded-full flex items-center justify-center text-3xl font-bold border-2 border-cnc-700 overflow-hidden shadow-lg">
                   {user?.avatar ? (
                     <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                   ) : (
                     <span>{user?.name.charAt(0)}</span>
                   )}
                </div>
                
                {/* Hover Actions */}
                <div className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                   <button onClick={() => fileInputRef.current?.click()} className="p-1.5 bg-cnc-500 rounded-full hover:bg-white transition-colors" title="Upload">
                      <Camera size={14} className="text-black" />
                   </button>
                   <button onClick={() => setShowGenModal(true)} className="p-1.5 bg-indigo-500 rounded-full hover:bg-indigo-400 transition-colors" title="Generate AI">
                      <Wand2 size={14} className="text-white" />
                   </button>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
              </div>

              {/* Info Section */}
              <div className="flex-1 w-full text-center md:text-left">
                 <h2 className="text-2xl font-bold mb-1">{user?.name}</h2>
                 <p className="text-gray-500 text-sm font-mono mb-4">{user?.email}</p>
                 
                 {/* Bio */}
                 <div className="relative group/bio">
                    {isEditing ? (
                      <div className="flex gap-2">
                        <textarea 
                          value={bioInput}
                          onChange={(e) => setBioInput(e.target.value)}
                          className="w-full bg-cnc-900 border border-cnc-700 rounded p-2 text-sm focus:border-cnc-500 outline-none"
                          rows={2}
                          placeholder="Tell us about your trading style..."
                        />
                        <div className="flex flex-col gap-2">
                          <button onClick={saveBio} className="p-2 bg-cnc-500 text-black rounded hover:bg-cnc-600"><Save size={14}/></button>
                          <button onClick={() => setIsEditing(false)} className="p-2 bg-cnc-700 text-white rounded hover:bg-cnc-600"><X size={14}/></button>
                        </div>
                      </div>
                    ) : (
                      <div className="relative p-3 bg-cnc-900/50 border border-dashed border-cnc-700 rounded-lg min-h-[60px] cursor-pointer hover:border-cnc-500 transition-colors" onClick={() => setIsEditing(true)}>
                        <p className="text-sm text-gray-400 italic">
                          {user?.bio || "Click to add a bio..."}
                        </p>
                        <Edit3 size={12} className="absolute top-2 right-2 text-gray-600 opacity-0 group-hover/bio:opacity-100 transition-opacity" />
                      </div>
                    )}
                 </div>

                 <div className="flex items-center justify-center md:justify-start gap-4 mt-6 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Smartphone size={12}/> {user?.phone || 'N/A'}</span>
                    <span className="flex items-center gap-1"><Shield size={12} className={user?.isVerified ? "text-emerald-500" : "text-gray-500"}/> {user?.isVerified ? "Verified" : "Unverified"}</span>
                 </div>
              </div>
           </div>

           {/* Stats Section (Existing) */}
           {user?.stats ? (
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-cnc-800 border border-cnc-700 p-4 rounded-xl text-center">
                   <div className="text-gray-500 text-[10px] uppercase font-bold mb-1">Win Rate</div>
                   <div className="text-2xl font-mono font-bold text-emerald-500">{user.stats.winRate}%</div>
                </div>
                <div className="bg-cnc-800 border border-cnc-700 p-4 rounded-xl text-center">
                   <div className="text-gray-500 text-[10px] uppercase font-bold mb-1">Total Trades</div>
                   <div className="text-2xl font-mono font-bold text-white">{user.stats.totalTrades}</div>
                </div>
                <div className="bg-cnc-800 border border-cnc-700 p-4 rounded-xl text-center">
                   <div className="text-gray-500 text-[10px] uppercase font-bold mb-1">Profit Factor</div>
                   <div className="text-2xl font-mono font-bold text-white">{user.stats.profitFactor.toFixed(2)}</div>
                </div>
                <div className="bg-cnc-800 border border-cnc-700 p-4 rounded-xl text-center">
                   <div className="text-gray-500 text-[10px] uppercase font-bold mb-1">Est. PnL</div>
                   <div className="text-2xl font-mono font-bold text-emerald-500">+${user.stats.netPnL}</div>
                </div>
             </div>
           ) : (
             <div className="bg-cnc-800 border border-cnc-700 p-8 rounded-xl text-center text-gray-500">
               <Activity size={32} className="mx-auto mb-2 opacity-50"/>
               <p>No trading statistics available yet.</p>
             </div>
           )}

           <Section title="Alert Preferences">
              <Row 
                icon={Target} 
                label="Entry Alerts" 
                description="Notify when price hits entry zone"
                right={<Toggle checked={true} onChange={() => {}} />} 
              />
              <Row 
                icon={Activity} 
                label="Volatility Alerts" 
                description="High volatility detected on watchlist"
                right={<Toggle checked={false} onChange={() => {}} />} 
              />
           </Section>
        </div>
      )}

      {activeTab === 'app' && (
        <div className="animate-fade-in">
          {/* General App Preferences */}
          <Section title="General">
            <Row 
              icon={Globe} 
              label={t.language}
              right={
                <div className="flex bg-cnc-900 rounded-lg p-1 border border-cnc-700">
                  {(['en', 'pt', 'fr'] as const).map((lang) => (
                    <button 
                      key={lang}
                      onClick={() => setLanguage(lang)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${language === lang ? 'bg-cnc-700 text-slate-900 dark:text-white shadow' : 'text-gray-500'}`}
                    >
                      {lang.toUpperCase()}
                    </button>
                  ))}
                </div>
              }
            />
            <Row 
              icon={theme === 'dark' ? Moon : Sun} 
              label={t.theme}
              right={
                <div className="flex bg-cnc-900 rounded-lg p-1 border border-cnc-700">
                  <button 
                    onClick={() => setTheme('light')}
                    className={`p-1.5 rounded-md transition-all ${theme === 'light' ? 'bg-cnc-700 text-yellow-500 shadow' : 'text-gray-500'}`}
                  >
                    <Sun size={14} />
                  </button>
                  <button 
                    onClick={() => setTheme('dark')}
                    className={`p-1.5 rounded-md transition-all ${theme === 'dark' ? 'bg-cnc-700 text-blue-400 shadow' : 'text-gray-500'}`}
                  >
                    <Moon size={14} />
                  </button>
                </div>
              }
            />
          </Section>

          {/* Chart Configuration */}
          <Section title={t.chart_settings}>
            <Row 
              icon={BarChart2} 
              label={t.chart_style}
              right={
                <select 
                  value={chartConfig.style}
                  onChange={(e) => setChartConfig({ ...chartConfig, style: e.target.value })}
                  className="bg-cnc-900 border border-cnc-700 text-slate-900 dark:text-white text-xs rounded-lg focus:ring-cnc-500 focus:border-cnc-500 block p-2 outline-none uppercase font-bold"
                >
                  <option value="1">Candles</option>
                  <option value="0">Bars</option>
                  <option value="2">Line</option>
                  <option value="3">Area</option>
                  <option value="8">Heikin Ashi</option>
                </select>
              }
            />
            <Row 
              icon={Clock} 
              label="Timezone"
              right={
                <select 
                  value={chartConfig.timezone}
                  onChange={(e) => setChartConfig({ ...chartConfig, timezone: e.target.value })}
                  className="bg-cnc-900 border border-cnc-700 text-slate-900 dark:text-white text-xs rounded-lg focus:ring-cnc-500 focus:border-cnc-500 block p-2 outline-none uppercase font-bold"
                >
                  {timezones.map(tz => (
                    <option key={tz.value} value={tz.value}>{tz.label}</option>
                  ))}
                </select>
              }
            />
            <Row 
              icon={Layout} 
              label={t.show_toolbar}
              right={<Toggle checked={chartConfig.showToolbar} onChange={() => setChartConfig({...chartConfig, showToolbar: !chartConfig.showToolbar})} />}
            />
            <Row 
              icon={Zap} 
              label="Auto-Analyze"
              description="Trigger analysis automatically when changing pair"
              right={<Toggle checked={chartConfig.autoAnalyze} onChange={() => setChartConfig({...chartConfig, autoAnalyze: !chartConfig.autoAnalyze})} />}
            />
          </Section>

          {/* Trading Strategy Defaults */}
          <Section title={t.trading_pref}>
            <Row 
              icon={MousePointer} 
              label={t.default_lot}
              right={
                <input 
                  type="number" 
                  step="0.01"
                  value={tradingConfig.defaultLotSize}
                  onChange={(e) => setTradingConfig({ ...tradingConfig, defaultLotSize: parseFloat(e.target.value) || 0 })}
                  className="w-20 bg-cnc-900 border border-cnc-700 rounded-lg px-2 py-1 text-xs text-center text-slate-900 dark:text-white outline-none focus:border-cnc-500"
                />
              }
            />
            <Row 
              icon={TrendingUp} 
              label={t.default_risk}
              right={
                <div className="relative flex items-center">
                  <input 
                    type="number" 
                    step="0.1"
                    value={tradingConfig.defaultRiskPercent}
                    onChange={(e) => setTradingConfig({ ...tradingConfig, defaultRiskPercent: parseFloat(e.target.value) || 0 })}
                    className="w-20 bg-cnc-900 border border-cnc-700 rounded-lg px-2 py-1 text-xs text-center text-slate-900 dark:text-white outline-none focus:border-cnc-500 pr-6"
                  />
                  <span className="absolute right-2 text-gray-500 text-xs">%</span>
                </div>
              }
            />
          </Section>

          {/* Security */}
          <Section title={t.security}>
            <Row 
              icon={Lock} 
              label={t.two_factor}
              right={
                <Toggle 
                  checked={securityConfig.twoFactor} 
                  onChange={() => {
                      setSecurityConfig({...securityConfig, twoFactor: !securityConfig.twoFactor});
                      if (!securityConfig.twoFactor) toast.success("2FA Enabled");
                      else toast("2FA Disabled");
                  }} 
                />
              }
            />
            <button 
              onClick={() => toast.error("Support will contact you regarding account deletion.")}
              className="w-full flex items-center p-4 bg-rose-500/5 hover:bg-rose-500/10 transition-colors cursor-pointer group border-t border-cnc-700"
            >
                <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500 group-hover:bg-rose-500 group-hover:text-white transition-colors mr-3">
                  <Trash2 size={18} />
                </div>
                <span className="font-medium text-rose-500 text-sm">{t.delete_account}</span>
            </button>
          </Section>
        </div>
      )}

      {/* AI Avatar Modal */}
      {showGenModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
           <div className="bg-cnc-800 w-full max-w-md border border-cnc-700 rounded-2xl p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="font-bold flex items-center gap-2"><Wand2 size={16}/> AI Avatar Generator</h3>
                 <button onClick={() => setShowGenModal(false)}><X size={20}/></button>
              </div>
              <p className="text-sm text-gray-400 mb-4">Describe your trading persona.</p>
              
              <textarea 
                className="w-full bg-cnc-900 border border-cnc-700 rounded-lg p-3 text-sm focus:border-cnc-500 outline-none mb-4"
                rows={3}
                placeholder="e.g. A cyberpunk fox wearing sunglasses trading bitcoin..."
                value={avatarPrompt}
                onChange={(e) => setAvatarPrompt(e.target.value)}
              />

              <button 
                onClick={handleGenerateAvatar}
                disabled={isGenerating || !avatarPrompt}
                className="w-full py-3 bg-cnc-500 hover:bg-cnc-600 text-black font-bold rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="animate-spin"/> : "Generate"}
              </button>
           </div>
        </div>
      )}

    </div>
  );
};

export default SettingsPage;