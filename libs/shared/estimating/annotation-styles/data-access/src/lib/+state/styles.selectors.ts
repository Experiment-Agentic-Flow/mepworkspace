import { createFeatureSelector, createSelector } from '@ngrx/store';
import { STYLES_FEATURE_KEY, StylesState, StylesPartialState } from './styles.reducer';

const getStylesState = createFeatureSelector<StylesPartialState, StylesState>(STYLES_FEATURE_KEY);
const getStyles = createSelector(getStylesState, (state: StylesState) =>
  state.styles
    .map((style) => {
      style.opacity = transparencyToOpacity(style.transparency);
      return style;
    })
    .sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'))
);
const isStylesLoaded = createSelector(getStylesState, (state: StylesState) => state.stylesLoaded);
const isPopupVisible = createSelector(getStylesState, (state) => state.popupVisible);
const isStyleSaving = createSelector(getStylesState, (state: StylesState) => state.isStyleSaving);
const getActiveStyle = createSelector(getStylesState, (state) => {
  return state.styles.find((x) => x.id === state.activeStyleId) || state.styles.find((x) => x.id === 'default') || null;
});
const getActiveStyleId = createSelector(getActiveStyle, (style) => style.id);
const getSelectedStyleId = createSelector(getStylesState, (state) => state.selectedStyleId);
const menuItemDisabled = createSelector(getSelectedStyleId, (selectedStyleId) => selectedStyleId === null);
const getLayerIdForNewStyle = createSelector(getStylesState, (state) => state.layerIdForNewStyle);
const getLayerNameForNewStyle = createSelector(getStylesState, (state) => state.layerNameForNewStyle);

export const stylesQuery = {
  getStyles,
  isStylesLoaded,
  isPopupVisible,
  isStyleSaving,
  getActiveStyle,
  menuItemDisabled,
  getActiveStyleId,
  getSelectedStyleId,
  getLayerIdForNewStyle,
  getLayerNameForNewStyle,
};

const transparencyToOpacity = (transparency: number) =>
  transparency && transparency <= 100 && transparency >= 0 ? (100 - transparency) / 100 : 1;
