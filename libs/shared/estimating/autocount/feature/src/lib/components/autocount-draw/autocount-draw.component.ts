import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountAICategory,
  AutocountContextType,
  MatchExtended,
  MatchSelection,
  ResultsToDraw,
  SearchPatch,
  SearchResult,
  SubSearchPatch,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, take } from 'rxjs/operators';
import { SearchResultService } from '../../application-services/search-result.service';

@Component({
  selector: 'mep-autocount-draw',
  templateUrl: './autocount-draw.component.html',
  styleUrls: ['./autocount-draw.component.scss'],
  standalone: false,
})
export class AutocountDrawComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  matches: MatchExtended[] = [];
  remainingSelectionCount = 0;
  searchResult: SearchResult;
  selectedAutoCountStyleId: string;
  selectedAutoCountLayerId: string;
  subSearchId: string;
  searchId: string;
  currentSearchConfidence = 1;
  currentConfidence = 1;
  drawingRotation = 0;
  allResultsSelected = false;
  isAnyMatchSelected = false;
  readonly aiSymbolLibrary = this.sharedGraphicalTakeoffFeatures.aiSymbolLibrary;
  private readonly unsubscribe$ = new Subject<void>();
  private primarySearchName: string;
  addToAILibrary = true;

  constructor(
    private autocountFacade: AutocountFacade,
    private drawingsApi: DrawingsApi,
    private layersFacade: LayersFacade,
    private logger: Logger,
    private searchResultService: SearchResultService,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private stylesFacade: StylesFacade
  ) {}

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  init(searchId: string, subSearchId: string, rotation: number) {
    this.drawingRotation = rotation;
    this.searchId = undefined;
    this.subSearchId = undefined;
    this.searchResult = undefined;

    this.autocountFacade.activeDrawingSearches$
      .pipe(
        map((items) => items.find((item) => item.searchId === searchId)),
        distinctUntilChanged(),
        filter((result) => Boolean(result)),
        take(1)
      )
      .subscribe((activeDrawingSearchResult) => {
        this.searchId = activeDrawingSearchResult.searchId;
        this.subSearchId = subSearchId;
        this.primarySearchName = activeDrawingSearchResult.name;

        if (subSearchId) {
          this.searchResult = activeDrawingSearchResult.subSearches.find(
            (subSearch) => subSearch.searchId === subSearchId
          );
        } else {
          this.searchResult = activeDrawingSearchResult;
        }

        if (this.searchResult.styleId) {
          this.selectedAutoCountStyleId = this.searchResult.styleId;
        } else {
          this.stylesFacade.activeStyleId$.pipe(take(1)).subscribe((value) => {
            this.selectedAutoCountStyleId = value;
          });
        }

        if (this.searchResult.layerId) {
          this.selectedAutoCountLayerId = this.searchResult.layerId;
        } else {
          this.layersFacade.activeLayerId$.pipe(take(1)).subscribe((layerId) => {
            this.selectedAutoCountLayerId = layerId;
          });
        }

        this.initializeSelectedMatches();
      });

    this.selectAll(true);
  }

  private initializeSelectedMatches() {
    this.currentSearchConfidence = this.currentConfidence = Math.trunc(this.searchResult.confidence * 100);
    this.updateSelectedMatches(this.currentConfidence);
  }

  onSelectedAutoCountStyleChanged(styleId: string) {
    this.selectedAutoCountStyleId = styleId;
  }

  onSelectedAutoCountLayerChanged(layer: LayerNode) {
    this.selectedAutoCountLayerId = layer.id;

    if (layer.metadata?.styleReferenceId) {
      this.selectedAutoCountStyleId = layer.metadata.styleReferenceId;
    }
  }

  private drawSelectedMatches() {
    if (this.autocountFacade.activeContext().type === AutocountContextType.AddingMissedSymbols) {
      // toggle adding missed symbols off to commit any pending symbols before drawing
      this.autocountFacade.toggleAddingMissedSymbols();
    }

    this.autocountFacade.uncountedMatches$.pipe(take(1)).subscribe((uncountedMatches) => {
      const selectedMatches = uncountedMatches.filter((match) => match.selected);
      if (!selectedMatches.length) {
        return;
      }

      this.getActiveStyle(this.selectedAutoCountStyleId)
        .pipe(take(1))
        .subscribe((style) => {
          const resultsToDraw: ResultsToDraw = {
            searchId: this.searchResult.searchId,
            matches: selectedMatches,
            style: style,
            layerId: this.selectedAutoCountLayerId,
            sourceName: this.searchResult.name,
            addingMissedSymbols: false,
            annotationDescription: this.primarySearchName,
          };
          this.autocountFacade.drawResults(resultsToDraw);

          if (this.aiSymbolLibrary() && this.addToAILibrary) {
            const createAISymbolsRequest = {
              className: this.searchResult.name,
              category: this.searchResult.autoDetectionCategory
                ? this.searchResult.autoDetectionCategory
                : AutocountAICategory.Undefined,
              drawingUrl: this.drawingsApi.selectedDrawing()?.pngPath,
              bBoxes: resultsToDraw.matches.map((match) => ({
                centerX: match.centerX,
                centerY: match.centerY,
                width: match.width,
                height: match.height,
              })),
            };
            this.autocountFacade.createAISymbols(createAISymbolsRequest);
          }

          this.logger.track('AutoCountDrawResults', {
            type: this.searchResult.isAutomated
              ? this.searchResult.isAutoScheduleDetection
                ? 'Schedule search (AI)'
                : 'Generic symbol recognition (AI)'
              : 'Manual',
            category: this.searchResult.autoDetectionCategory || ScheduleCategory.Uncategorized,
            searchName: this.searchResult.name,
            numberOfDrawResults: selectedMatches.length,
          });

          this.updateSearchStyleAndLayer(style.id);

          // we make sure that the results are deselected after drawing
          this.selectAll(false);
        });
    });
  }

  onClose() {
    this.close.emit();
  }

  onDrawAndContinue() {
    this.drawSelectedMatches();
  }

  onDrawAndClose() {
    this.drawSelectedMatches();
    this.close.emit();
  }

  private getActiveStyle(activeStyleId: string): Observable<Style> {
    return this.stylesFacade.jobStyles$.pipe(map((styles) => styles.find((style) => style.id === activeStyleId)));
  }

  private updateSearchStyleAndLayer(styleId: string) {
    const patch: SearchPatch | SubSearchPatch = {};
    if (this.selectedAutoCountLayerId !== this.searchResult.layerId) {
      patch.layerId = this.selectedAutoCountLayerId;
    }
    if (styleId !== this.searchResult.styleId) {
      patch.styleId = styleId;
    }

    if (Object.keys(patch).length < 1) {
      return;
    }

    if (this.subSearchId) {
      this.autocountFacade.patchSubSearch(this.searchId, this.subSearchId, patch);
    } else {
      this.autocountFacade.patchSearch(this.searchResult.searchId, patch);
    }
  }

  /**
   * @param state true to select all, false to deselect all
   */
  selectAll(state: boolean) {
    const confidence = state
      ? -1 // select all (every match confidence is higher than -1)
      : 101; // deselect all (every match confidence is lower than 101)
    this.updateSelectedMatches(confidence);
  }

  private updateSelectedMatchesTimeoutId: ReturnType<typeof setTimeout>;

  onChangedSearchConfidence(confidence: number) {
    // using timeout for a debounce because updating selections and drawing review results is expensive and blocks the UI
    clearTimeout(this.updateSelectedMatchesTimeoutId);
    const DEBOUNCE_TIME = 150;
    this.updateSelectedMatchesTimeoutId = setTimeout(() => {
      this.updateSelectedMatches(confidence);
    }, DEBOUNCE_TIME);
  }

  private updateSelectedMatches(confidence: number) {
    const matchSelections = this.buildMatchSelections(confidence);
    this.autocountFacade.updateSelectedMatches(matchSelections);
  }

  private buildMatchSelections(confidence: number): MatchSelection[] {
    const matchSelections: MatchSelection[] = [];
    this.autocountFacade.uncountedMatches$.pipe(take(1)).subscribe((uncountedMatches) => {
      uncountedMatches.forEach((match) => {
        const matchConfidence = match.confidence * 100;
        matchSelections.push({
          searchId: this.searchResult.searchId,
          className: match.className,
          selected: matchConfidence >= confidence,
        });
      });
    });

    return matchSelections;
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  formatConfidence(value: number) {
    return value + '%';
  }
}
