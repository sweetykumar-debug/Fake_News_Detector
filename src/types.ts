export interface AnalysisRecord {
  id: string;
  text: string;
  isFake: boolean;
  confidence: number;
  explanation: string;
  credibilityScore: number;
  keywords: string[];
  timestamp: number;
}

export interface User {
  id: string;
  email: string;
  username: string;
}
