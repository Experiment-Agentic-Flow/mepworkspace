import { LinePatternType, PopupType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as stylesActions from './styles.actions';

export const STYLES_FEATURE_KEY = 'styles';
export interface StylesState {
  companyStyles: Style[];
  jobStyles: Style[];
  stylesLoaded: boolean;
  error: boolean;
  activePopupType: PopupType;
  isStyleSaving: boolean;
  selectedStyleId: string;
  activeStyleId: string;
  layerIdForNewStyle: string;
  layerNameForNewStyle: string;
}

export const initialState: StylesState = {
  companyStyles: [],
  jobStyles: [],
  stylesLoaded: false,
  error: false,
  activePopupType: PopupType.None,
  isStyleSaving: false,
  selectedStyleId: null,
  activeStyleId: 'default',
  layerIdForNewStyle: null,
  layerNameForNewStyle: null,
};

export interface StylesPartialState {
  readonly [STYLES_FEATURE_KEY]: StylesState;
}

const DEFAULT_STYLE_ID = 'default';
const DEFAULT_STYLE_NAME = 'Default';

const defaultCompanyStyle: Style = {
  id: DEFAULT_STYLE_ID,
  name: DEFAULT_STYLE_NAME,
  pointStyle: CircleStyle.circle,
  linePattern: LinePatternType.Solid,
  pointSize: 3,
  strokeWidth: 3,
  highlighterWidth: 20,
  pointColor: '#084a91',
  fillColor: '#084a91',
  lineColor: '#084a91',
  highlighterColor: '#ffff00',
  transparency: 0,
  industries: [],
};

const defaultJobStyle: Style = { ...defaultCompanyStyle, jobId: DEFAULT_STYLE_ID };

const stylesReducer = createReducer(
  initialState,
  on(stylesActions.stylesEffectsInit, (state) => {
    return { ...state, activePopupType: PopupType.None };
  }),

  on(stylesActions.loadCompanyStyles, stylesActions.loadJobStyles, (state) => {
    return { ...state, stylesLoaded: false };
  }),

  on(stylesActions.loadCompanyStylesSuccess, (state, action) => {
    const styles = action.payload;
    const existingDefaultStyle = getExistingDefaultStyle(styles);
    const adjustedStyles = adjustStyles(styles, existingDefaultStyle);

    return {
      ...state,
      companyStyles: adjustedStyles,
      stylesLoaded: true,
      activeStyleId: existingDefaultStyle?.id || DEFAULT_STYLE_ID,
    };
  }),

  on(stylesActions.loadJobStylesSuccess, (state, action) => {
    const styles = action.payload;
    const existingDefaultStyle = getExistingDefaultStyle(styles);
    const adjustedStyles = adjustStyles(styles, existingDefaultStyle);

    return {
      ...state,
      jobStyles: adjustedStyles,
      stylesLoaded: true,
      activeStyleId: existingDefaultStyle?.id || DEFAULT_STYLE_ID,
    };
  }),

  on(stylesActions.loadCompanyStylesError, stylesActions.loadJobStylesError, (state) => {
    return {
      ...state,
      error: true,
    };
  }),

  on(stylesActions.clearJobStyles, (state) => {
    return {
      ...state,
      jobStyles: [],
    };
  }),

  on(stylesActions.toggleCreateStyleDialog, (state) => {
    const activePopupType = state.activePopupType;
    return {
      ...state,
      activePopupType: activePopupType === PopupType.CreateDialog ? PopupType.None : PopupType.CreateDialog,
      layerIdForNewStyle: null,
      layerNameForNewStyle: null,
    };
  }),

  on(stylesActions.toggleAddCompanyStylesDialog, (state) => {
    const activePopupType = state.activePopupType;
    return {
      ...state,
      activePopupType: activePopupType === PopupType.AddDialog ? PopupType.None : PopupType.AddDialog
    };
  }),

  on(stylesActions.toggleCreateStyleForLayerDialog, (state, action) => {
    const activePopupType = state.activePopupType;
    return {
      ...state,
      activePopupType: activePopupType === PopupType.CreateDialog ? PopupType.None : PopupType.CreateDialog,
      layerIdForNewStyle: action.layerId,
      layerNameForNewStyle: action.layerName,
    };
  }),

  on(stylesActions.forceClosingPopupDialogs, (state) => {
    return {
      ...state,
      activePopupType: PopupType.None,
    };
  }),

  on(stylesActions.createCompanyStyle, stylesActions.createJobStyle, (state) => {
    return {
      ...state,
      isStyleSaving: true,
    };
  }),

  on(stylesActions.createCompanyStyleSuccess, (state, action) => {
    action.style.opacity = transparencyToOpacity(action.style.transparency);
    return {
      ...state,
      companyStyles: [...state.companyStyles, action.style],
      activePopupType: PopupType.None,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.createJobStyleSuccess, (state, action) => {
    action.style.opacity = transparencyToOpacity(action.style.transparency);
    return {
      ...state,
      jobStyles: [...state.jobStyles, action.style],
      activePopupType: PopupType.None,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.createCompanyStyleError, stylesActions.createJobStyleError, (state) => {
    return {
      ...state,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.createCompanyStyleForNewLayerSuccess, (state, action) => {
    action.style.opacity = transparencyToOpacity(action.style.transparency);
    return {
      ...state,
      companyStyles: [...state.companyStyles, action.style],
      activePopupType: PopupType.None,
      isStyleSaving: false,
      layerIdForNewStyle: null,
      layerNameForNewStyle: null,
    };
  }),

  on(stylesActions.createJobStyleForNewLayerSuccess, (state, action) => {
    action.style.opacity = transparencyToOpacity(action.style.transparency);
    return {
      ...state,
      jobStyles: [...state.jobStyles, action.style],
      activePopupType: PopupType.None,
      isStyleSaving: false,
      layerIdForNewStyle: null,
      layerNameForNewStyle: null,
    };
  }),

  on(stylesActions.createCompanyStyleForNewLayerError, stylesActions.createJobStyleForNewLayerError, (state) => {
    return {
      ...state,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.addCompanyStylesToJobSuccess, (state, action) => {
    action.styles.forEach(style => style.opacity = transparencyToOpacity(style.transparency));
    const adjustedStyles = state.jobStyles.concat(action.styles);
    return {
      ...state,
      jobStyles: adjustedStyles,
      stylesLoaded: true,
      activePopupType: PopupType.None,
    };
  }),

  on(stylesActions.copyCompanyStylesToJobSuccess, (state, action) => {
    const migratedStyles = action.styles;
    const existingDefaultStyle = getExistingDefaultStyle(migratedStyles);
    const adjustedStyles = adjustStyles(migratedStyles, existingDefaultStyle);

    return {
      ...state,
      jobStyles: adjustedStyles,
      stylesLoaded: true,
      activeStyleId: existingDefaultStyle?.id || DEFAULT_STYLE_ID,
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
    const styles = state.jobStyles.length > 0 ? state.jobStyles : state.companyStyles;
    const existingDefaultStyle = getExistingDefaultStyle(styles);

    return {
      ...state,
      activeStyleId: existingDefaultStyle?.id || DEFAULT_STYLE_ID,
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

  on(stylesActions.deleteCompanyStyleSuccess, (state, action) => {
    return {
      ...state,
      companyStyles: state.companyStyles.filter((style) => style.id !== action.styleId),
      selectedStyleId: null,
    };
  }),

  on(stylesActions.deleteJobStyleSuccess, (state, action) => {
    return {
      ...state,
      jobStyles: state.jobStyles.filter((style) => style.id !== action.styleId),
      selectedStyleId: null,
    };
  }),

  on(stylesActions.editCompanyStyle, stylesActions.editJobStyle, (state) => ({
    ...state,
    isStyleSaving: true,
  })),

  on(stylesActions.editCompanyStyleSuccess, (state, action) => {
    const targetStyleIndex = state.companyStyles.findIndex((x) => x.id === action.style.id);
    const style = state.companyStyles[targetStyleIndex];
    const updatedStyle = {
      ...style,
      ...action.style,
    };
    updatedStyle.opacity = transparencyToOpacity(updatedStyle.transparency);

    const stylesList = [...state.companyStyles];
    stylesList[targetStyleIndex] = updatedStyle;

    return {
      ...state,
      companyStyles: stylesList,
      activePopupType: PopupType.None,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.editJobStyleSuccess, (state, action) => {
    const targetStyleIndex = state.jobStyles.findIndex((x) => x.id === action.style.id);
    const style = state.jobStyles[targetStyleIndex];
    const updatedStyle = {
      ...style,
      ...action.style,
    };
    updatedStyle.opacity = transparencyToOpacity(updatedStyle.transparency);

    const stylesList = [...state.jobStyles];
    stylesList[targetStyleIndex] = updatedStyle;

    return {
      ...state,
      jobStyles: stylesList,
      activePopupType: PopupType.None,
      isStyleSaving: false,
    };
  }),

  on(stylesActions.editCompanyStyleError, stylesActions.editJobStyleSuccess, (state) => ({
    ...state,
    isStyleSaving: false,
  }))
);

export function reducer(state: StylesState | undefined, action: Action) {
  return stylesReducer(state, action);
}

const transparencyToOpacity = (transparency: number) =>
  transparency && transparency <= 100 && transparency >= 0 ? (100 - transparency) / 100 : 1;

const isJobStyle = (style: Style) => !!style.jobId;

const isJobStyles = (styles: Style[]) => styles.every((style) => isJobStyle(style));

const getExistingDefaultStyle = (styles: Style[]) => {
  return styles.find((style) => style.name?.toLocaleLowerCase() === DEFAULT_STYLE_NAME.toLocaleLowerCase());
};

const adjustStyles = (styles: Style[], existingDefaultStyle: Style) => {
  const isJobStylesActive = isJobStyles(styles);
  const requiredDefaultStyle = isJobStylesActive ? defaultJobStyle : defaultCompanyStyle;
  let adjustedStyles: Style[];
  adjustedStyles = !existingDefaultStyle ? [requiredDefaultStyle, ...styles] : [...styles];

  adjustedStyles.forEach(function (style, index, array) {
    array[index] = { ...style, opacity: transparencyToOpacity(style.transparency) };
  });

  adjustedStyles.sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'));

  return adjustedStyles;
};
