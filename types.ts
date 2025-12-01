
export interface ChartDataPoint {
  date: string;
  value: number;
}

export interface LitigationData {
  ticker: string;
  summaryTitle: string;
  setupEvent: {
    date: string;
    description: string;
    price: number;
  };
  disclosureEvent: {
    date: string;
    description: string;
    dropPercentage: string;
    price: number;
  };
  daysBetween: number;
  trendData: ChartDataPoint[];
}

export interface GeminiResponse {
  litigationData: LitigationData;
}
