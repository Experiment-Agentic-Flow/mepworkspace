import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props } from '@ngrx/store';

export const hcuiScaleChangeRequested = createAction(
    "[HcuiAppDrawings] Scale Change Requested",
    props<{ newScale: Scale; drawingId: string; scaleMultiplier: number }>()
);