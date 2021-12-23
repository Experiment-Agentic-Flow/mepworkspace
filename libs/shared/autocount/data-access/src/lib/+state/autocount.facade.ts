import { Injectable } from '@angular/core';
import { SearchTemplate } from '@hcworkspace/shared/autocount/model';
import { Store } from '@ngrx/store';
import * as AutocountActions from './autocount.actions';
import { AutocountPartialState } from './autocount.reducer';
import * as AutocountSelectors from './autocount.selectors';

@Injectable({
  providedIn: 'root',
})
export class AutocountFacade {
  activeDrawingSearches$ = this.store.select(AutocountSelectors.getActiveDrawingSearches);
  activeDrawingUrl$ = this.store.select(AutocountSelectors.getActiveDrawingUrl);
  selectedSearchId$ = this.store.select(AutocountSelectors.getSelectedSearchId);
  isTranslationLoaded$ = this.store.select(AutocountSelectors.isTranslationLoaded);

  constructor(private store: Store<AutocountPartialState>) {}

  loadSearchResults(drawingUrl: string) {
    this.store.dispatch(AutocountActions.loadSearches(drawingUrl));
  }

  createPatternSearch(template: SearchTemplate) {
    this.store.dispatch(AutocountActions.createPatternSearch(template));
  }

  deletePatternSearch(searchId: string) {
    this.store.dispatch(AutocountActions.deletePatternSearch(searchId));
  }

  setSelectedSearchId(searchId: string) {
    this.store.dispatch(AutocountActions.setSelectedSearchId(searchId));
  }

  setTranslationLoaded(isTranslationLoaded: boolean) {
    this.store.dispatch(AutocountActions.setTranslationLoaded(isTranslationLoaded));
  }
  
  changeSearchMatchSelection(searchId: string, className: string, isSelected: boolean )  {
    this.store.dispatch(AutocountActions.changeSearchMatchSelection({searchId, className, isSelected}));
  }
}
