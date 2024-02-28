import { createAction, props } from '@ngrx/store';
import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

export const initSharedGraphicalTakeoff = createAction('[SharedGraphicalTakeoff Page] Init');

export const migrateCompanyStyles = createAction('[SharedGraphicalTakeoff Page] Migrate Company Styles', props<{ jobId: string, industry: DiscriminatorIndustry }>());
export const migrateCompanyStylesSuccess = createAction('[SharedGraphicalTakeoff Page] Migrate Company Styles Success');
export const migrateCompanyStylesFailure = createAction('[SharedGraphicalTakeoff Page] Migrate Company Styles Failure');
export const restoreAnnotationGroupInCanvas = createAction('[SharedGraphicalTakeoff Page] Restore Annotation Group In Canvas', props<{ groupId: string }>());

/** @deprecated generated code //TODO: replace or remove */
export const loadSharedGraphicalTakeoffSuccess = createAction(
  '[SharedGraphicalTakeoff/API] Load SharedGraphicalTakeoff Success',
  props<{ sharedGraphicalTakeoff: SharedGraphicalTakeoffEntity[] }>()
);

/** @deprecated generated code //TODO: replace or remove */
export const loadSharedGraphicalTakeoffFailure = createAction(
  '[SharedGraphicalTakeoff/API] Load SharedGraphicalTakeoff Failure',
  props<{ error: any }>()
);

export const toggleRenameCurrentDrawingForm = createAction(
  '[SharedGraphicalTakeoff Page] Toggle rename current drawing window',
  (showRenameCurrentDrawingForm: boolean) => ({ showRenameCurrentDrawingForm })
);

export const toggleAddImageWithoutConnectPopup = createAction(
  '[SharedGraphicalTakeoff Page] Toggle Add Image Without Connect Popup',
  (showAddImageNoProjectPopup: boolean) => ({ showAddImageNoProjectPopup })
);
