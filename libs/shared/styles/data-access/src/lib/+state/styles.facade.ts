import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { StylesPartialState } from './styles.reducer';
import * as StylesActions from './styles.actions';
import { stylesQuery } from './styles.selectors';
import { Style } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class StylesFacade {
  styles$ = this.store.select(stylesQuery.getStyles);
  isStylesLoaded$ = this.store.select(stylesQuery.isStylesLoaded);
  isPopupVisible$ = this.store.select(stylesQuery.isPopupVisible);
  isStyleSaving$ = this.store.select(stylesQuery.isStyleSaving);
  menuItemDisabled$ = this.store.select(stylesQuery.menuItemDisabled);
  getSelectedStyleId$ = this.store.select(stylesQuery.getSelectedStyleId);

  toggleCreateStyleDialog = (toggleDialog: boolean) =>
    this.store.dispatch(StylesActions.toggleCreateStyleDialog({ payload: toggleDialog }));

  constructor(private store: Store<StylesPartialState>) {}

  loadStyles() {
    this.store.dispatch(StylesActions.loadStyles());
  }

  createStyle(style: Style) {
    this.store.dispatch(StylesActions.createStyle({ style }));
  }

  setSelectedStyle(styleId: string) {
    this.store.dispatch(StylesActions.setSelectedStyle({ styleId: styleId }));
  }

  clearSelectedStyle() {
    this.store.dispatch(StylesActions.clearSelectedStyle());
  }

  editStyle(style: Style) {
    this.store.dispatch(StylesActions.editStyle({ style }));
  }

  deleteStyle() {
    this.store.dispatch(StylesActions.deleteStyle());
  }
}
