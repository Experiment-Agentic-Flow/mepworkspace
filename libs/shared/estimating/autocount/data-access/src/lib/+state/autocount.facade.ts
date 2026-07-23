import { computed, Injectable, Signal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  AiDrawing,
  AiScheduleItem,
  AISymbolsPatch,
  AutocountReviewPanelData,
  Count,
  CreateAISymbolsRequest,
  Match,
  MatchSelection,
  PatternSearchArea,
  PatternSymbolCategory,
  PendingMissedSymbolsData,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  ResultsToDraw,
  SearchPatch,
  SearchTemplate,
  SecondarySearchArea,
  SubSearchPatch,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import { take } from 'rxjs';
import { AddMatchesRequest } from '../services/autocount.service';
import * as AutocountActions from './autocount.actions';
import { AutocountPartialState } from './autocount.reducer';
import * as AutocountSelectors from './autocount.selectors';

@Injectable({
  providedIn: 'root',
})
export class AutocountFacade {
  activeContext$ = this.store.select(AutocountSelectors.getActiveContext);
  activeContext = toSignal(this.activeContext$);

  activeDrawingSearches = this.store.selectSignal(AutocountSelectors.getActiveDrawingSearches);
  activeDrawingSearches$ = toObservable(this.activeDrawingSearches);
  activeDrawingUrl$ = this.store.select(AutocountSelectors.getActiveDrawingUrl);
  areAllUncountedMatchesSelected$ = this.store.select(AutocountSelectors.areAllUncountedMatchesSelected);
  activeContextRequiresCanvas$ = this.store.select(AutocountSelectors.getActiveContextRequiresCanvas);
  isAnyUncountedMatchSelected$ = this.store.select(AutocountSelectors.isAnyUncountedMatchSelected);
  isCountedUpdated$ = this.store.select(AutocountSelectors.isCountedUpdated);
  isTranslationLoaded$ = this.store.select(AutocountSelectors.isTranslationLoaded);
  matchSelections$ = this.store.select(AutocountSelectors.getMatchSelections);
  pendingMissedSymbolsData$ = this.store.select(AutocountSelectors.getPendingMissedSymbolsData);
  remainingSelectionCount$ = this.store.select(AutocountSelectors.getRemainingSelectionCount);
  resultsToReviewOnDrawing$ = this.store.select(AutocountSelectors.getResultsToReviewOnDrawing);
  selectedSearch = this.store.selectSignal(AutocountSelectors.getSelectedSearch);
  selectedSearchId = this.store.selectSignal(AutocountSelectors.getSelectedSearchId);
  reviewDraft = this.store.selectSignal(AutocountSelectors.getStyleAndLayerIdDraft);
  uncountedMatches$ = this.store.select(AutocountSelectors.getUncountedMatches);
  aiDetections$ = this.store.select(AutocountSelectors.getAiDetections);
  aiDetections = toSignal(this.aiDetections$);
  AISymbols = this.store.selectSignal(AutocountSelectors.getAISymbols);
  AISymbolCategories = this.store.selectSignal(AutocountSelectors.getAISymbolCategories);

  drawAndSaveSearchResults$ = this.actions$.pipe(ofType(AutocountActions.drawAndSaveSearchResults));

  private readonly _reviewPanelData = signal<AutocountReviewPanelData | null>(null);
  readonly reviewPanelData: Signal<AutocountReviewPanelData | null> = this._reviewPanelData.asReadonly();

  readonly autocountAiToggleFlag = this.sgtoFeatures.aiAutoCountToggle;
  readonly autocountAiToggleSetting = this.userSettingsApi.linkedSetting('autocountAiToggle', false);
  readonly autocountAiEnabled = computed(() =>
    this.autocountAiToggleFlag() ? this.autocountAiToggleSetting() : this.sgtoFeatures.aiAutoCount()
  );

  readonly symbolLibraryEnabled = computed(() =>
    this.autocountAiToggleFlag() ? this.autocountAiToggleSetting() : this.sgtoFeatures.aiSymbolLibrary()
  );

  constructor(
    private readonly store: Store<AutocountPartialState>,
    private readonly actions$: Actions,
    private readonly drawingsApi: DrawingsApi,
    private readonly sgtoFeatures: SharedGraphicalTakeoffFeatures,
    private readonly userSettingsApi: UserSettingsApi
  ) {}

  saveStyleAndLayerId(searchId: string, styleId: string, layerId: string) {
    this.store.dispatch(AutocountActions.saveStyleAndLayerId({ searchId, styleId, layerId }));
  }

  toggleListingResults() {
    this.store.dispatch(AutocountActions.toggleListingResults());
  }

  closeContext() {
    this.store.dispatch(AutocountActions.closeContext());
  }

  registerReviewPanelTemplate(data: AutocountReviewPanelData): void {
    this._reviewPanelData.set(data);
  }

  clearReviewPanelTemplate(): void {
    this._reviewPanelData.set(null);
  }

  resetContext() {
    this.store.dispatch(AutocountActions.resetContext());
  }

  drawPrimarySearch() {
    this.store.dispatch(AutocountActions.drawPrimarySearch());
  }

  definePrimarySearch(area: PatternSearchArea) {
    const autocountAI = this.autocountAiEnabled();

    if (autocountAI) {
      const activeDrawing = this.drawingsApi.selectedDrawing();
      const url = activeDrawing.pngPath;

      // define only primary search
      const template: SearchTemplate = {
        x: area.patternX,
        y: area.patternY,
        height: area.patternHeight,
        width: area.patternWidth,
        confidence: 0.01,
        rotations: [0],
        url,
        name: '',
        points: area.points?.length ? area.points : undefined,
        delta: 0,
      };
      this.createPatternSearch(template, true);
    } else {
      this.store.dispatch(AutocountActions.definePrimarySearch(area));
    }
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

  createPatternSearch(template: SearchTemplate, isV2: boolean) {
    this.store.dispatch(AutocountActions.createPatternSearch({ template, isV2 }));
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

  patchSearch(searchId: string, patch: SearchPatch) {
    this.store.dispatch(AutocountActions.patchSearch({ searchId, patch }));
  }

  patchSubSearch(searchId: string, subSearchId: string, patch: SubSearchPatch) {
    this.store.dispatch(AutocountActions.patchSubSearch({ searchId, subSearchId, patch }));
  }

  reviewOnDrawing() {
    this.store.dispatch(AutocountActions.reviewOnDrawing());
  }

  reviewInGrid() {
    this.store.dispatch(AutocountActions.reviewInGrid());
  }

  review() {
    this.store.dispatch(AutocountActions.review());
  }

  toggleAddingMissedSymbols() {
    this.store.dispatch(AutocountActions.toggleAddingMissedSymbols());
  }

  pendingMissedSymbolsChanged(missedSymbols: PendingMissedSymbolsData['missedSymbols']) {
    this.store.dispatch(AutocountActions.pendingMissedSymbolsChanged(missedSymbols));
  }

  commitPendingMissedSymbols() {
    this.pendingMissedSymbolsData$.pipe(take(1)).subscribe((pendingMissedSymbolsData) => {
      if (!pendingMissedSymbolsData?.missedSymbols.length) {
        return;
      }

      const width = pendingMissedSymbolsData.symbolWidth;
      const height = pendingMissedSymbolsData.symbolHeight;

      const matchesToAdd: Match[] = pendingMissedSymbolsData.missedSymbols.map((symbol) => ({
        className: `missed-symbol_${Guid.create().toString()}`,
        centerX: symbol.x,
        centerY: symbol.y,
        confidence: 1,
        counted: false,
        hasSubMatch: false,
        width,
        height,
        orientation: 0,
        parentCenterX: 0,
        parentCenterY: 0,
        maxX: symbol.x + width / 2,
        maxY: symbol.y + height / 2,
        minX: symbol.x - width / 2,
        minY: symbol.y - height / 2,
        innerX: 0,
        innerY: 0,
        levelName: 'Missed Symbol',
      }));

      const addMatchesRequest: AddMatchesRequest = { matchesToAdd };

      this.store.dispatch(AutocountActions.commitPendingMissedSymbols(pendingMissedSymbolsData, addMatchesRequest));
    });
  }

  drawAndSaveSearchResults(resultsToDraw: ResultsToDraw) {
    this.store.dispatch(AutocountActions.drawAndSaveSearchResults({ resultsToDraw }));
  }

  loadAiDetectionsForEstimate(estimateId: string) {
    this.store.dispatch(AutocountActions.loadAiDetectionsForEstimate(estimateId));
  }

  runAIForSelectedDrawingsV2(
    estimateId: string,
    drawingsUrls: AiDrawing[],
    categories: PatternSymbolCategory[],
    scheduleItems: AiScheduleItem[]
  ) {
    this.store.dispatch(
      AutocountActions.runAIForSelectedDrawingsV2({ estimateId, drawingsUrls, categories, scheduleItems })
    );
  }

  createAISymbols(createAISymbolsRequest: CreateAISymbolsRequest) {
    this.store.dispatch(AutocountActions.createAISymbols({ createAISymbolsRequest }));
  }

  loadAISymbols() {
    this.store.dispatch(AutocountActions.loadAISymbols());
  }

  deleteAISymbols(symbolIds: string[]) {
    this.store.dispatch(AutocountActions.deleteAISymbols({ symbolIds }));
  }

  patchAISymbols(aiSymbolsPatch: AISymbolsPatch) {
    this.store.dispatch(AutocountActions.patchAISymbols({ aiSymbolsPatch }));
  }

  loadAISymbolCategories() {
    this.store.dispatch(AutocountActions.loadAISymbolCategories());
  }
}
