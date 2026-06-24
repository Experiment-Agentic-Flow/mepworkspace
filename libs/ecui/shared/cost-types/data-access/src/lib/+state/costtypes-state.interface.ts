import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';

export const COSTTYPES_FEATURE_KEY = 'costtypes';

/**
 * Interface for the 'Costtypes' data used in
 *  - CosttypesState, and
 *  - costtypesReducer
 *
 *  Note: replace if already defined in another module
 */

export interface CosttypesState {
  list: CostTypeDto[]; // list of Costtypes; analogous to a sql normalized table
  loaded: boolean; // has the Costtypes list been loaded
  error?: any; // last none error (if any)
  loadError?: any;
  created?: CostTypeDto;
  createdId?: string | number;
  updated?: CostTypeDto;
  updatedError?: { costType: CostTypeDto, error: string };
  duplicatedId?: string;
  duplicated? : CostTypeDto;
  restoredCostType? : CostTypeDto;
  restoredCostTypeId?: string;
  deletedCostTypeId?: string;
}

export interface CosttypesPartialState {
  readonly [COSTTYPES_FEATURE_KEY]: CosttypesState;
}
