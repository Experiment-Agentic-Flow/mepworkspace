import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { StylesState, STYLES_FEATURE_KEY } from './styles.reducer';

const getStylesState = createFeatureSelector<StylesState>(STYLES_FEATURE_KEY);
const getRawStyles = createSelector(getStylesState, (state: StylesState) => state.styles);
const getStyles = createSelector(getRawStyles, (styles: Style[]) =>
  styles
    .map((style) => {
      let newItem = { ...style };
      newItem.opacity = transparencyToOpacity(style.transparency);
      return newItem;
    })
    .sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'))
);
const isStylesLoaded = createSelector(getStylesState, (state: StylesState) => state.stylesLoaded);
const isPopupVisible = createSelector(getStylesState, (state: StylesState) => state.popupVisible);
const isStyleSaving = createSelector(getStylesState, (state: StylesState) => state.isStyleSaving);
const stateActiveStyleId = createSelector(getStylesState, (state: StylesState) => state.activeStyleId);
const getActiveStyle = createSelector(getRawStyles, stateActiveStyleId, (styles: Style[], activeStyleId: string) => {
  return styles.find((x) => x.id === activeStyleId) || styles.find((x) => x.id === 'default') || null;
});
const getActiveStyleId = createSelector(getActiveStyle, (style: Style) => style?.id);
const getSelectedStyleId = createSelector(getStylesState, (state: StylesState) => state.selectedStyleId);
const menuItemDisabled = createSelector(getSelectedStyleId, (selectedStyleId: string) => selectedStyleId === null);
const getLayerIdForNewStyle = createSelector(getStylesState, (state: StylesState) => state.layerIdForNewStyle);
const getLayerNameForNewStyle = createSelector(getStylesState, (state: StylesState) => state.layerNameForNewStyle);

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
