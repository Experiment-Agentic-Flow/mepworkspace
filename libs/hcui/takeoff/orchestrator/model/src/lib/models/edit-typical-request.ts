import { TypicalDefinition } from '@hcworkspace/hcui/typicals/model';

/**
 * Interface for the 'EditTypicalRequest' data
 */
export interface EditTypicalRequest {
  editTypicalData: TypicalDefinition, 
  deletedLineItemIdsWithLinkedAnnotations: string[] 
}
