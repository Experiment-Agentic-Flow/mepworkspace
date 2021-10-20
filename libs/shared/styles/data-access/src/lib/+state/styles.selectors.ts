import { createFeatureSelector, createSelector } from '@ngrx/store';
import { STYLES_FEATURE_KEY, StylesState, StylesPartialState } from './styles.reducer';

const getStylesState = createFeatureSelector<StylesPartialState, StylesState>(STYLES_FEATURE_KEY);
const getStyles = createSelector(getStylesState, (state: StylesState) => state.styles);
const isStylesLoaded = createSelector(getStylesState, (state: StylesState) => state.stylesLoaded);
const isPopupVisible = createSelector(getStylesState, (state) => state.popupVisible);
const isStyleSaving = createSelector(getStylesState, (state: StylesState) => state.isStyleSaving);
const getActiveStyle = createSelector(getStylesState, (state) => {
  return state.styles.find(x => x.id === state.activeStyleId) || state.styles.find(x => x.id === 'default') || null;
});
const getActiveStyleId = createSelector(getActiveStyle, style => style.id);
const getSelectedStyleId = createSelector(getStylesState, (state) => state.selectedStyleId);
const menuItemDisabled = createSelector(getSelectedStyleId, (selectedStyleId) => selectedStyleId === null);

export const stylesQuery = {
    getStyles,
    isStylesLoaded,
    isPopupVisible,
    isStyleSaving,
    getActiveStyle,
    menuItemDisabled,
    getActiveStyleId,
    getSelectedStyleId
};
