import { Injectable } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import {
  AiDrawing,
  AiScheduleItem,
  AISymbolsPatch,
  MatchSelection,
  PatternSearchArea,
  PatternSymbolCategory,
  ResultsToDraw,
  AutocountReviewPanelData,
} from '@hcworkspace/shared/estimating/autocount/model';
import { AutocountFacade } from '../+state/autocount.facade';

/**
 * `AutocountApiService`
 * Implements the AutocountApi interface that provides access to drawings related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the AutocountApi. It is not intended to be used directly.
 * Consumers should instead inject the AutocountApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class AutocountApiService implements AutocountApi {
  readonly activeContext$ = this.autocountFacade.activeContext$;

  readonly activeContext = this.autocountFacade.activeContext;

  readonly doneAIDetections$ = this.autocountFacade.doneAIDetections$;

  readonly pendingAIDetections$ = this.autocountFacade.pendingAIDetections$;

  readonly activeContextRequiresCanvas$ = this.autocountFacade.activeContextRequiresCanvas$;

  readonly AISymbols = this.autocountFacade.AISymbols;

  readonly AISymbolCategories = this.autocountFacade.AISymbolCategories;

  readonly selectedSearch = this.autocountFacade.selectedSearch;

  readonly reviewPanelData = this.autocountFacade.reviewPanelData;

  constructor(private autocountFacade: AutocountFacade) {}

  toggleAddingMissedSymbols() {
    this.autocountFacade.toggleAddingMissedSymbols();
  }

  toggleListingResults() {
    this.autocountFacade.toggleListingResults();
  }

  pendingMissedSymbolsChanged(missedSymbolsPatternCoords: { x: number; y: number }[]) {
    this.autocountFacade.pendingMissedSymbolsChanged(missedSymbolsPatternCoords);
  }

  loadDoneAIDetectionsForEstimate(estimateId: string): void {
    this.autocountFacade.loadDoneAIDetectionsForEstimate(estimateId);
  }

  runAIForSelectedDrawingsV2(
    estimateId: string,
    drawingsUrls: AiDrawing[],
    categories: PatternSymbolCategory[],
    scheduleItems: AiScheduleItem[]
  ): void {
    this.autocountFacade.runAIForSelectedDrawingsV2(estimateId, drawingsUrls, categories, scheduleItems);
  }

  updateSelectedMatches(selectedMatches: MatchSelection[]) {
    this.autocountFacade.updateSelectedMatches(selectedMatches);
  }

  drawPrimarySearch() {
    this.autocountFacade.drawPrimarySearch();
  }

  definePrimarySearch(area: PatternSearchArea): void {
    this.autocountFacade.definePrimarySearch(area);
  }

  defineSecondarySearch(area: PatternSearchArea): void {
    this.autocountFacade.defineSecondarySearch(area);
  }

  loadAISymbols(): void {
    this.autocountFacade.loadAISymbols();
  }

  deleteAISymbols(symbolIds: string[]): void {
    this.autocountFacade.deleteAISymbols(symbolIds);
  }

  patchAISymbols(aiSymbolsPatch: AISymbolsPatch): void {
    this.autocountFacade.patchAISymbols(aiSymbolsPatch);
  }

  loadAISymbolCategories(): void {
    this.autocountFacade.loadAISymbolCategories();
  }

  drawAndSaveSearchResults(resultsToDraw: ResultsToDraw) {
    this.autocountFacade.drawAndSaveSearchResults(resultsToDraw);
  }

  registerReviewPanelTemplate(data: AutocountReviewPanelData): void {
    this.autocountFacade.registerReviewPanelTemplate(data);
  }

  closeContext() {
    this.autocountFacade.closeContext();
  }

  clearReviewPanelTemplate() {
    this.autocountFacade.clearReviewPanelTemplate();
  }
}
