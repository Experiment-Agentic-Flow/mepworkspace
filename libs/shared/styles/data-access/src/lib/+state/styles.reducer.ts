import * as stylesActions from './styles.actions';
import { createReducer, on, Action } from '@ngrx/store';
import { Style } from '@hcworkspace/data-models/estimate-models';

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

const defaultStyle: Style = { id: 'default', name: 'Default', pointStyle: null, linePattern: 'Solid', pointSize: 10, strokeWidth: 7, highlighterWidth: 20, pointColor: '#00437b', fillColor: '#009ad9', lineColor: '#00437b', highlighterColor: '#ffff00', transparency: 0 };

const stylesReducer = createReducer(
  initialState,
  on(stylesActions.loadStylesSuccess, (state, action) => {
    const allStyles = [defaultStyle, ...action.payload];
    return {
      ...state,
      styles: allStyles,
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