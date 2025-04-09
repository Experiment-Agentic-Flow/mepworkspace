// this is a minimal Estimate Item model with no dependencies to business logic classes
// It should be used for inter library communication
import { Pass } from '@hcworkspace/ecui/shared/estimates/model';

export interface EstimateItemModel {
  id: string; 
  estimateId: string;
  description: string;
  takeoffId: string;
  //childItems: EstimateItemModel[];
  passesByNumber: { [passNumberAsString: string]: Pass; };
}
