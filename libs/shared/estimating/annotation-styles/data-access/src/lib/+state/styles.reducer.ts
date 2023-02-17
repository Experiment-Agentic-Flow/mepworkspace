import {
  LinePatternType,
  CIRCLE_STYLES,
  Style,
  IndustryType,
} from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as stylesActions from './styles.actions';

export const STYLES_FEATURE_KEY = 'styles';
export interface StylesState {
  styles: Style[];
  stylesLoaded: boolean;
  error: boolean;
  popupVisible: boolean;
  isStyleSaving: boolean;
  selectedStyleId: string;
  activeStyleId: string;
  layerIdForNewStyle: string;
  layerNameForNewStyle: string;
}

export const initialState: StylesState = {
  styles: [],
  stylesLoaded: false,
  error: false,
  popupVisible: false,
  isStyleSaving: false,
  selectedStyleId: null,
  activeStyleId: 'default',
  layerIdForNewStyle: null,
  layerNameForNewStyle: null,
};

export interface StylesPartialState {
  readonly [STYLES_FEATURE_KEY]: StylesState;
}

const defaultStyle: Style = {
  id: 'default',
  name: 'Default',
  pointStyle: CIRCLE_STYLES.circle,
  linePattern: LinePatternType.Solid,
  pointSize: 3,
  strokeWidth: 3,
  highlighterWidth: 20,
  pointColor: '#084a91',
  fillColor: '#084a91',
  lineColor: '#084a91',
  highlighterColor: '#ffff00',
  transparency: 0,
  // industries: [IndustryType.Mechanical, IndustryType.Electrical, IndustryType.HVAC, IndustryType.ICT],
};

const stylesReducer = createReducer(
  initialState,
  on(stylesActions.loadStylesSuccess, (state, action) => {
    const existingDefaultStyle = action.payload.find(
      (style) => style.name?.toLocaleLowerCase() === defaultStyle.name.toLocaleLowerCase()
    );
    const allStyles = !existingDefaultStyle ? [defaultStyle, ...action.payload] : [...action.payload];

    allStyles.forEach((style) => {
      style.opacity = transparencyToOpacity(style.transparency);
      return style;
    });

    allStyles.sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'));

    return {
      ...state,
      styles: allStyles,
      stylesLoaded: true,
      activeStyleId: existingDefaultStyle?.id || defaultStyle.id,
    };
  }),

  on(stylesActions.loadStylesError, (state) => {
    return {
      ...state,
      error: true,
    };
  }),

  on(stylesActions.toggleCreateStyleDialog, (state, action) => {
    return {
      ...state,
      popupVisible: action.payload,
      layerIdForNewStyle: null,
      layerNameForNewStyle: null,
    };
  }),

  on(stylesActions.toggleCreateStyleForLayerDialog, (state, action) => {
    return {
      ...state,
      popupVisible: action.toggleDialog,
      layerIdForNewStyle: action.layerId,
      layerNameForNewStyle: action.layerName,
    };
  }),

  on(stylesActions.createStyle, (state) => {
    return {
      ...state,
      isStyleSaving: true,
    };
  }),

  on(stylesActions.createStyleSuccess, (state, action) => {
    action.style.opacity = transparencyToOpacity(action.style.transparency);
    return {
      ...state,
      styles: [...state.styles, action.style],
      popupVisible: false,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.createStyleError, (state) => {
    return {
      ...state,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.createStyleForNewLayerSuccess, (state, action) => {
    action.style.opacity = transparencyToOpacity(action.style.transparency);
    return {
      ...state,
      styles: [...state.styles, action.style],
      popupVisible: false,
      isStyleSaving: false,
      layerIdForNewStyle: null,
      layerNameForNewStyle: null,
    };
  }),

  on(stylesActions.createStyleForNewLayerError, (state) => {
    return {
      ...state,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.setActiveStyle, (state, action) => {
    return {
      ...state,
      activeStyleId: action.styleId,
    };
  }),

  on(stylesActions.resetActiveStyle, (state) => {
    //resetting active style will check for default style in the list of styles
    const existingDefaultStyle = state.styles.find(
      (style) => style.name.toLocaleLowerCase() === defaultStyle.name.toLocaleLowerCase()
    );
    return {
      ...state,
      activeStyleId: existingDefaultStyle?.id || defaultStyle.id,
    };
  }),

  on(stylesActions.setSelectedStyle, (state, action) => {
    return {
      ...state,
      selectedStyleId: action.styleId,
    };
  }),

  on(stylesActions.clearSelectedStyle, (state) => {
    return {
      ...state,
      selectedStyleId: null,
    };
  }),

  on(stylesActions.deleteStyleSuccess, (state, action) => {
    return {
      ...state,
      styles: state.styles.filter((style) => style.id !== action.styleId),
      selectedStyleId: null,
    };
  }),

  on(stylesActions.editStyle, (state) => ({
    ...state,
    isStyleSaving: true,
  })),

  on(stylesActions.editStyleSuccess, (state, action) => {
    const targetStyleIndex = state.styles.findIndex((x) => x.id === action.style.id);
    const style = state.styles[targetStyleIndex];
    const updatedStyle = {
      ...style,
      ...action.style,
    };
    updatedStyle.opacity = transparencyToOpacity(updatedStyle.transparency);

    const stylesList = [...state.styles];
    stylesList[targetStyleIndex] = updatedStyle;

    return {
      ...state,
      styles: stylesList,
      popupVisible: false,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.editStyleError, (state) => ({
    ...state,
    isStyleSaving: false,
  }))
);

export function reducer(state: StylesState | undefined, action: Action) {
  return stylesReducer(state, action);
}

const transparencyToOpacity = (transparency: number) =>
  transparency && transparency <= 100 && transparency >= 0 ? (100 - transparency) / 100 : 1;
