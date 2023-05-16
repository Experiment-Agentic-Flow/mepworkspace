import { Injectable } from '@angular/core';
import {
  Count,
  MatchSelection,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  SearchPatchOption,
  SearchTemplate,
  UpdateSubSearchModel,
} from '@hcworkspace/shared/estimating/autocount/model';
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
  selectedMatches$ = this.store.select(AutocountSelectors.getSelectedMatches);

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

  deletePatternSearchMatches(searchId: string, matchClassNames: string[]) {
    this.store.dispatch(AutocountActions.deletePatternSearchMatches(searchId, matchClassNames));
  }

  deleteSelectedMatches() {
    this.store.dispatch(AutocountActions.deleteSelectedMatches());
  }

  setSelectedSearchId(searchId: string) {
    this.store.dispatch(AutocountActions.setSelectedSearchId(searchId));
  }

  setTranslationLoaded(isTranslationLoaded: boolean) {
    this.store.dispatch(AutocountActions.setTranslationLoaded(isTranslationLoaded));
  }

  updateSelectedMatches(selectedMatches: MatchSelection[]) {
    this.store.dispatch(AutocountActions.updateSelectedMatches({ selectedMatches }));
  }

  updateCounts(drawingUrl: string, counts: Count[]) {
    this.store.dispatch(AutocountActions.updateCounts({ drawingUrl, counts }));
  }

  repeatSearches(searchIds: string[], targets: RepeatSearchTarget[]) {
    this.store.dispatch(AutocountActions.repeatSearches(searchIds, targets));
  }

  rerunSearch(repeatSearchSource: RepeatSearchSource, fileUrl: string, options: RepeatSearchOptions) {
    this.store.dispatch(AutocountActions.rerunSearch(repeatSearchSource, fileUrl, options));
  }

  patchSearch(searchId: string, searchPatchOptions: SearchPatchOption[]) {
    this.store.dispatch(AutocountActions.patchSearch(searchId, searchPatchOptions));
  }

  updateSubSearch(subSearchModel: UpdateSubSearchModel) {
    this.store.dispatch(AutocountActions.updateSubSearch({ subSearchModel }));
  }
}
