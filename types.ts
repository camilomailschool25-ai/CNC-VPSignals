export type SignalType = 'BUY' | 'SELL' | 'WAIT';

export interface TradingStats {
  winRate: number;
  totalTrades: number;
  profitFactor: number;
  netPnL: number;
  averageRiskReward: string;
  bestPair: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  isVerified: boolean;
  isVip: boolean;
  freeCreditsUsed: number;
  lastResetDate?: string;
  stats?: TradingStats;
  avatar?: string; // New field for profile picture (URL or base64)
  bio?: string;    // New field for user bio
}

export interface MarketAnalysis {
  pair: string;
  timeframe: string;
  signal: SignalType;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number[];
  riskRewardRatio: string;
  confidence: number; // 0-100
  reasoning: string;
  indicators: {
    rsi: number;
    macd: string; // "Bullish" | "Bearish"
    trend: string; // "Up" | "Down" | "Sideways"
  };
  timestamp: number;
  imageUrl?: string; // Optional chart screenshot
}

export interface NewsItem {
  title: string;
  source: string;
  time: string;
}

export enum Timeframe {
  M1 = 'M1',
  M5 = 'M5',
  M15 = 'M15',
  M30 = 'M30',
  H1 = 'H1',
  H4 = 'H4',
  D1 = 'D1',
}

export interface Translation {
  [key: string]: string;
}

export interface Translations {
  pt: Translation;
  en: Translation;
  fr: Translation;
}

export enum AppRoute {
  SPLASH = '/',
  LOGIN = '/login',
  REGISTER = '/register',
  DASHBOARD = '/dashboard',
  RISK_CALCULATOR = '/risk-calculator',
  HISTORY = '/history',
  SETTINGS = '/settings',
  UPGRADE = '/upgrade',
}