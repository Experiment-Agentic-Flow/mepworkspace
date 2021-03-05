import { createAction, props, union } from '@ngrx/store';
import { ContentItem, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

export const estimateTakeoffError = createAction('[EstimateTakeoff] Error');

export const setActivateTakeoff = createAction(
  '[EstimateTakeoff] Set Activate Takeoff',
  props<{ activated: boolean }>()
);

export const toggleAddTakeoffItemSlider = createAction(
  '[EstimateTakeoff] Toggle Add to Takeoff Item Slider',
  props<{ opened: boolean }>()
);

export const setSelectedEstimateLineItem = createAction(
  '[EstimateTakeoff] Set Selected EstimateLineItem',
  props<{ item: EstimateLineItem, children?: EstimateLineItem[] }>()
);

export const setSelectedEstimateLineItemMeasureType = createAction(
    '[EstimateTakeoff] Set Selected EstimateLineItem Measure Type',
    props<{ measureType: string }>()
);

export const fetchLuckinsItemPrice = createAction(
  '[EstimateTakeoff] Fetch the Price for a Luckins Item',
  props<{ item: EstimateLineItem }>()
);

export const createEstimateLineItem = createAction(
  '[EstimateTakeoff] Create EstimateLineItem',
  props<{ item: EstimateLineItem }>()
);

export const createEstimateLineItemSuccess = createAction(
  '[EstimateTakeoff] Create EstimateLineItem Success',
  props<{ item: EstimateLineItem }>()
);

export const handleEstimateLineItemCreationWithWbs = createAction(
  '[EstimateTakeoff] Handle EstimateLineItem Creation With Wbs',
  props<{ item: EstimateLineItem, node: WbsNode }>()
);

export const buildWbsMetadataForEstimateLineItemCreation = createAction(
  '[EstimateTakeoff] Build Wbs Metadata For EstimateLineItem Creation',
  props<{ item: EstimateLineItem, node: WbsNode }>()
);
export const buildWbsMetadataForEstimateLineItemCreationSuccess = createAction(
  '[EstimateTakeoff] Build Wbs Metadata Success',
  props<{ item: EstimateLineItem }>()
);

export const resetSelectedEstimateLineItem = createAction('[EstimateTakeoff] Reset Selected EstimateLineItem');

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider,
  setSelectedEstimateLineItem,
  setSelectedEstimateLineItemMeasureType,
  estimateTakeoffError,
  resetSelectedEstimateLineItem,
  fetchLuckinsItemPrice,
  createEstimateLineItem,
  createEstimateLineItemSuccess,
  handleEstimateLineItemCreationWithWbs,
  buildWbsMetadataForEstimateLineItemCreation,
  buildWbsMetadataForEstimateLineItemCreationSuccess
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
