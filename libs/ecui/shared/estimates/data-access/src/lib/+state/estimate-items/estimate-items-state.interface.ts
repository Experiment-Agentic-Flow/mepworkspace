import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import { EstimateError } from '../../models/model';

export const ESTIMATEITEMS_FEATURE_KEY = 'estimateItems';

/**
 * Interface for the 'EstimateItems' data used in
 *  - EstimateItemsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

export interface EstimateItemsState {
  item: any;
  error?: EstimateError; // last none error (if any)
  deletedEstimateItemId?: string;
  selectedEstimateItem: EstimateItemModel;
}

export interface EstimateItemsPartialState {
  readonly [ESTIMATEITEMS_FEATURE_KEY]: EstimateItemsState;
}
