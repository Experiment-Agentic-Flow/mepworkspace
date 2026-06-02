import { DEFAULT_STYLE_NAME, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { STYLES_FEATURE_KEY, StylesState } from './styles.reducer';

const getStylesState = createFeatureSelector<StylesState>(STYLES_FEATURE_KEY);
const getCompanyStyles = createSelector(getStylesState, (state: StylesState) => state.companyStyles);
const getJobStyles = createSelector(getStylesState, (state: StylesState) => state.jobStyles);
const isStylesLoaded = createSelector(getStylesState, (state: StylesState) => state.stylesLoaded);
const activePopupType = createSelector(getStylesState, (state: StylesState) => state.activePopupType);
const isStyleSaving = createSelector(getStylesState, (state: StylesState) => state.isStyleSaving);
const getActiveStyleName = createSelector(getStylesState, (state: StylesState) => state.activeStyleName);
const getActiveStyle = createSelector(
  getJobStyles,
  getActiveStyleName,
  (jobStyles: Style[], activeStyleName: string) => {
    return (
      (activeStyleName && jobStyles.find((style) => style.name === activeStyleName)) ||
      jobStyles.find((style) => style.name.toLocaleLowerCase() === DEFAULT_STYLE_NAME.toLocaleLowerCase())
    );
  }
);
const getActiveStyleId = createSelector(getActiveStyle, (style: Style) => style?.id);
const getSelectedStyleId = createSelector(getStylesState, (state: StylesState) => state.selectedStyleId);
const menuItemDisabled = createSelector(getSelectedStyleId, (selectedStyleId: string) => selectedStyleId === null);
const getLayerIdForNewStyle = createSelector(getStylesState, (state: StylesState) => state.layerIdForNewStyle);
const getLayerNameForNewStyle = createSelector(getStylesState, (state: StylesState) => state.layerNameForNewStyle);

export const stylesQuery = {
  getCompanyStyles,
  getJobStyles,
  isStylesLoaded,
  activePopupType,
  isStyleSaving,
  getActiveStyle,
  getActiveStyleName,
  menuItemDisabled,
  getActiveStyleId,
  getSelectedStyleId,
  getLayerIdForNewStyle,
  getLayerNameForNewStyle,
};
