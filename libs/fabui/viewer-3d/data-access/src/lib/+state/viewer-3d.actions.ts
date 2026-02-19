import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { createAction, props } from '@ngrx/store';

export const getBillOfMaterials = createAction('[FabBillOfMaterials] Get Bill Of Materials');
export const getBillOfMaterialsSuccess = createAction(
  '[Bill Of Materials] Get Bill Of Materials Success',
  props<{
    billOfMaterials: BOMItem[];
  }>()
);
export const getBillOfMaterialsFailure = createAction('[FabBillOfMaterials] Get Bill Of Materials Failure', props<{ error: any }>());
