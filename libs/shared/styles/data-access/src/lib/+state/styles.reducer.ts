import * as stylesActions from './styles.actions';
import { createReducer, on, Action } from '@ngrx/store';

export const STYLES_FEATURE_KEY = 'styles';
export interface StylesState {
  styles: any;
  stylesLoaded: boolean;
  error: boolean;
  popupVisible: boolean
}

export const initialState: StylesState = {
  styles: [],
  stylesLoaded: false,
  error: false,
  popupVisible: false
};

export interface StylesPartialState {
  readonly [STYLES_FEATURE_KEY]: StylesState;
}

const stylesReducer = createReducer(
  initialState,
  on(stylesActions.loadStylesSuccess, (state, action) => {
    return {
      ...state,
      styles: action.payload,
      stylesLoaded: true
    };
  }),

  on(stylesActions.loadStylesError, (state) => {
    return {
      ...state,
      error: true
    };
  }),

  on(stylesActions.toggleCreateStyleDialog, (state, action) => {
    return {
      ...state,
      popupVisible: action.payload
    }
  })
);

export function reducer(state: StylesState | undefined, action: Action) {
  return stylesReducer(state, action);
}