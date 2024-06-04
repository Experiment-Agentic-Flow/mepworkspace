import { Injectable } from '@angular/core';
import {
  Count,
  MatchSelection,
  PatternSearchArea,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  ResultsToDraw,
  SearchPatchOption,
  SearchTemplate,
  SecondarySearchArea,
  UpdateSubSearchModel,
} from '@hcworkspace/shared/estimating/autocount/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AutocountActions from './autocount.actions';
import { AutocountPartialState } from './autocount.reducer';
import * as AutocountSelectors from './autocount.selectors';

@Injectable({
  providedIn: 'root',
})
export class AutocountFacade {
  activeContext$ = this.store.select(AutocountSelectors.getActiveContext);
  activeDrawingSearches$ = this.store.select(AutocountSelectors.getActiveDrawingSearches);
  activeDrawingUrl$ = this.store.select(AutocountSelectors.getActiveDrawingUrl);
  areAllUncountedMatchesSelected$ = this.store.select(AutocountSelectors.areAllUncountedMatchesSelected);
  inReviewOnDrawing$ = this.store.select(AutocountSelectors.getInReviewOnDrawing);
  isAnyUncountedMatchSelected$ = this.store.select(AutocountSelectors.isAnyUncountedMatchSelected);
  isCountedUpdated$ = this.store.select(AutocountSelectors.isCountedUpdated);
  isTranslationLoaded$ = this.store.select(AutocountSelectors.isTranslationLoaded);
  matchSelections$ = this.store.select(AutocountSelectors.getMatchSelections);
  remainingSelectionCount$ = this.store.select(AutocountSelectors.getRemainingSelectionCount);
  resultsToReviewOnDrawing$ = this.store.select(AutocountSelectors.getResultsToReviewOnDrawing);
  selectedSearch$ = this.store.select(AutocountSelectors.getSelectedSearch);
  selectedSearchId$ = this.store.select(AutocountSelectors.getSelectedSearchId);
  uncountedMatches$ = this.store.select(AutocountSelectors.getUncountedMatches);
  pendingAIDetections$ = this.store.select(AutocountSelectors.getPendingAIDetections);
  doneAIDetections$ = this.store.select(AutocountSelectors.getDoneAIDetections);

  drawResults$ = this.actions$.pipe(ofType(AutocountActions.drawResults));
  reviewOnDrawing$ = this.actions$.pipe(ofType(AutocountActions.reviewOnDrawing));
  reviewSymbolsInGrid$ = this.actions$.pipe(ofType(AutocountActions.reviewSymbolsInGrid));

  constructor(private store: Store<AutocountPartialState>, private actions$: Actions) {}

  toggleListingResults() {
    this.store.dispatch(AutocountActions.toggleListingResults());
  }

  closeContext() {
    this.store.dispatch(AutocountActions.closeContext());
  }

  drawPrimarySearch() {
    this.store.dispatch(AutocountActions.drawPrimarySearch());
  }

  definePrimarySearch(area: PatternSearchArea) {
    this.store.dispatch(AutocountActions.definePrimarySearch(area));
  }

  drawSecondarySearch(secondarySearchArea: SecondarySearchArea) {
    this.store.dispatch(AutocountActions.drawSecondarySearch(secondarySearchArea));
  }

  defineSecondarySearch(area: PatternSearchArea) {
    this.store.dispatch(AutocountActions.defineSecondarySearch(area));
  }

  defineRepeatSearch() {
    this.store.dispatch(AutocountActions.defineRepeatSearch());
  }

  editSearch() {
    this.store.dispatch(AutocountActions.editSearch());
  }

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

  reviewOnDrawing() {
    this.store.dispatch(AutocountActions.reviewOnDrawing());
  }

  drawResults(resultsToDraw: ResultsToDraw) {
    this.store.dispatch(AutocountActions.drawResults({ resultsToDraw }));
  }

  reviewSymbolsInGrid() {
    this.store.dispatch(AutocountActions.reviewSymbolsInGrid());
  }

  loadDoneAIDetectionsForEstimate(estimateId: string) {
    this.store.dispatch(AutocountActions.loadDoneAIDetectionsForEstimate(estimateId));
  }

  runAIForSelectedDrawings(estimateId: string, drawingsUrl: string[], categories: string[]) {
    this.store.dispatch(AutocountActions.runAIForSelectedDrawings({ estimateId, drawingsUrl, categories }));
  }
}
