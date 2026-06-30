export type GrievanceCategory =
  | 'Potholes'
  | 'Sewage & Drainage'
  | 'Waterlogging'
  | 'Garbage Pile'
  | 'Street Light'
  | 'Water Disruption';

export type GrievanceStatus =
  | 'reported'
  | 'in_progress'
  | 'resolved' // Handled by gov, awaiting verification
  | 'verified' // Confirmed fixed by citizen before/after image check
  | 'rejected'; // Flagged as spam or false claim

export type HandlerLevel = 'ward' | 'zone' | 'commissioner' | 'state';

export interface EscalationLog {
  timestamp: string; // ISO string or simulated fast-forward date string
  level: HandlerLevel;
  action: string;
  comment: string;
  handlerName: string;
}

export interface ResolutionVerification {
  status: 'pending' | 'verified' | 'rejected';
  analysisText: string;
  verifiedAt?: string;
  afterImageAnalysis?: {
    matchPercentage: number;
    explanation: string;
    isFakeFix: boolean;
  };
}

export interface Grievance {
  id: string;
  title: string;
  description: string;
  category: GrievanceCategory;
  latitude: number;
  longitude: number;
  area: string; // e.g. Indiranagar, Koramangala
  reporterName: string;
  reporterPhone: string;
  reporterEmail: string;
  beforeImage: string; // Base64 or placeholder keyword
  status: GrievanceStatus;
  createdAt: string;
  updatedAt: string;
  trustScore: number; // 0-100 assessed by Gemini at intake
  claimVsImageAnalysis: string; // Text assessment from Gemini intake
  recommendedSeverity: 'low' | 'medium' | 'high' | 'critical';
  
  // SLA and Escalation
  slaDurationDays: number;
  daysElapsed: number; // dynamically incremented in demo mode
  isBreached: boolean;
  currentHandlerLevel: HandlerLevel;
  escalationLogs: EscalationLog[];
  
  // Resolution Verification
  afterImage?: string; // Base64 or placeholder uploaded by govt/citizen
  resolutionVerification?: ResolutionVerification;
}

export interface AreaStats {
  name: string;
  totalGrievances: number;
  resolvedGrievances: number;
  activeGrievances: number;
  averageResolutionDays: number;
  healthScore: number; // 0-100
  keyThreats: string[];
}

export interface SectorForecast {
  sector: string;
  riskLevel: 'low' | 'medium' | 'high';
  probability: number; // 0-100
  description: string;
  recommendedAction: string;
}

export interface CityForecast {
  lastUpdated: string;
  overallRisk: 'low' | 'medium' | 'high';
  sectors: SectorForecast[];
  monsoonIntensity: string; // e.g. "Heavy Rain Alert"
}
