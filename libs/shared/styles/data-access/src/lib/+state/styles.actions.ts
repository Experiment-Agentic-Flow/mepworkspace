import { createAction, props } from '@ngrx/store';
import { Style } from "@hcworkspace/data-models/estimate-models";

export enum StylesActionTypes {
  loadStyles = '[Styles] Load Styles',
  loadStylesSuccess = '[Styles] Load Styles Success',
  loadStylesError = '[Styles] Load Styles Failure',

  toggleCreateStyleDialog = '[Styles] Toggle Create Style Dialog'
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

export const toggleCreateStyleDialog = createAction(
  StylesActionTypes.toggleCreateStyleDialog,
  props<{ payload: boolean }>()
);