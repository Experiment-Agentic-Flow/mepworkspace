// this is a minimal Estimate Item used by 
export interface EstimateItem {
  id: string; 
  estimateId: string;
  description: string;
  takeoffId: string;
  childItems: EstimateItem[];
}
