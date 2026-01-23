import { createAction, props } from '@ngrx/store';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

export const drawingVersionCreated = createAction(
  '[Drawings API Events] Drawing Version Created',
  props<{ activeVersionId: string; inactiveVersionId: string }>()
);

export const drawingSelected = createAction('[Drawings API Events] Drawing Selected', props<{ drawingId: string }>());

export const drawingsPageInitialized = createAction(
  '[Drawings] Drawings Page Initialized',
  props<{ estimateId: string }>()
);

export const drawingsPageDestroyed = createAction(
  '[Drawings] Drawings Page Destroyed',
  props<{ estimateId: string }>()
);

export const externalScaleChangeRequested = createAction(
  '[Drawings API Events] External Scale Change Requested',
  props<{ newScale: Scale; drawing: Drawing; scaleMultiplierRatio: number }>()
);
