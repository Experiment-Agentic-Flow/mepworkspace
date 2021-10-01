import { createAction, props } from '@ngrx/store';
import { Style } from "@hcworkspace/data-models/estimate-models";

export enum StylesActionTypes {
  loadStyles = '[Styles] Load Styles',
  loadStylesSuccess = '[Styles] Load Styles Success',
  loadStylesError = '[Styles] Load Styles Failure',

  openCreateStyleDialog = '[Styles] Open Create Style Dialog',
  cancelCreateStyleDialog = '[Styles] Cancel Create Style Dialog',
}

export const loadStyles = createAction(
  StylesActionTypes.loadStyles
);

export const loadStylesSuccess = createAction(
  StylesActionTypes.loadStylesSuccess,
  props<{ payload: Style[] }>()
);

export const loadStylesError = createAction(
  StylesActionTypes.loadStylesError
);

export const openCreateStyleDialog = createAction(
  StylesActionTypes.openCreateStyleDialog
);

export const cancelCreateStyleDialog = createAction(
  StylesActionTypes.cancelCreateStyleDialog
);