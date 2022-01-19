import { Injectable } from '@angular/core';
import { Count, SearchTemplate } from '@hcworkspace/shared/autocount/model';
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
  isCountedUpdated$ = this.store.select(AutocountSelectors.isCountedUpdated);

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

  deletePatternSubSearch(searchId: string, subSearchId: string) {
    this.store.dispatch(AutocountActions.deletePatternSubSearch(searchId, subSearchId));
  }

  deletePatternSearchMatches(searchId: string, matches: string[]) {
    this.store.dispatch(AutocountActions.deletePatternSearchMatches(searchId, matches));
  }

  setSelectedSearchId(searchId: string) {
    this.store.dispatch(AutocountActions.setSelectedSearchId(searchId));
  }

  setTranslationLoaded(isTranslationLoaded: boolean) {
    this.store.dispatch(AutocountActions.setTranslationLoaded(isTranslationLoaded));
  }

  changeMatchSelection(searchId: string, className: string, isSelected: boolean) {
    this.store.dispatch(AutocountActions.changeMatchSelection({ searchId, className, isSelected }));
  }

  updateCounts(drawingUrl: string, counts: Count[]) {
    this.store.dispatch(AutocountActions.updateCounts({ drawingUrl, counts }));
  }

  repeatSearches(searchIds: string[], targets: { fileUrl: string }[]) {
    this.store.dispatch(AutocountActions.repeatSearches(searchIds, targets));
  }
}
