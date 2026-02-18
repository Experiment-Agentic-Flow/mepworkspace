import { TypicalDefinition } from '@hcworkspace/hcui/takeoff/typicals/model';

/**
 * Interface for the 'EditTypicalRequest' data
 */
export interface EditTypicalRequest {  
  estimateId?: string;
  editTypicalData?: TypicalDefinition, 
  annotationGroupIdsToDelete?: string[] 
}
