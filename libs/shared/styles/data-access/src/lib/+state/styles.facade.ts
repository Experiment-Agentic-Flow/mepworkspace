import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { StylesPartialState } from "./styles.reducer";
import * as StylesActions from './styles.actions';
import { stylesQuery } from "./styles.selectors";

@Injectable()
export class StylesFacade {
  styles$ = this.store.select(stylesQuery.getStyles);
  isStylesLoaded$ = this.store.select(stylesQuery.isStylesLoaded);
  isPopupVisible$ = this.store.select(stylesQuery.isPopupVisible);
  openCreateStyleDialog = () => this.store.dispatch(StylesActions.openCreateStyleDialog());
  cancelStyleDialog = () => this.store.dispatch(StylesActions.cancelCreateStyleDialog());
  constructor(private store: Store<StylesPartialState>) { }

  loadStyles() {
    this.store.dispatch(StylesActions.loadStyles());
  }

}