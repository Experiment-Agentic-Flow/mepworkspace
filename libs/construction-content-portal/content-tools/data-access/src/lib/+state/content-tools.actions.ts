import { createAction, props } from "@ngrx/store";
import { EditComponentDetailsModel } from '@hcworkspace/construction-content-portal/content-tools/model';

export const loaded = createAction('[ContentTools Page] Loaded', props<{ EditComponentDetails: EditComponentDetailsModel }>());

export const handleRowClickEditComponent = createAction('[ContentTools Page] HandleRowClickEditComponent', props<{ EditComponentDetails: EditComponentDetailsModel }>());
