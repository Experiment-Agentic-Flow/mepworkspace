import { createFeatureSelector, createSelector } from '@ngrx/store';
import { STYLES_FEATURE_KEY, StylesState, StylesPartialState } from './styles.reducer';

const getStylesState = createFeatureSelector<StylesPartialState, StylesState>(STYLES_FEATURE_KEY);
const getStyles = createSelector(getStylesState, (state: StylesState) => state.styles);
const isStylesLoaded = createSelector(getStylesState, (state: StylesState) => state.stylesLoaded);
const isPopupVisible = createSelector(getStylesState, (state) => state.popupVisible);
const createdStyle = createSelector(getStylesState,(state: StylesState) => state.createSuccess);
const isStyleSaving = createSelector(getStylesState, (state: StylesState) => state.isStyleSaving);

export const stylesQuery = {
    getStyles,
    isStylesLoaded,
    isPopupVisible,
    createdStyle,
    isStyleSaving
};
