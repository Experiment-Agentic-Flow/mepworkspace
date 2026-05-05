import { Component, computed, effect, input, linkedSignal, output, untracked } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContextType,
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
import { take } from 'rxjs/operators';
import { SearchResultService } from '../../application-services/search-result.service';

@Component({
  selector: 'mep-autocount-draw',
  templateUrl: './autocount-draw.component.html',
  styleUrls: ['./autocount-draw.component.scss'],
  standalone: false,
})
export class AutocountDrawComponent {
  readonly primarySearchId = input.required<string>();
  readonly subSearchId = input.required<string>();
  readonly drawingRotation = input.required<number>();

  readonly close = output();

  private readonly primarySearch = computed(() => {
    return this.autocountFacade.activeDrawingSearches().find((search) => search.searchId === this.primarySearchId());
  });

  readonly searchResult = computed(() => {
    const primarySearch = this.primarySearch();
    if (!primarySearch) {
      return undefined;
    }

    const subSearchId = this.subSearchId();
    if (subSearchId) {
      return primarySearch.subSearches.find((subSearch) => subSearch.searchId === subSearchId);
    } else {
      return primarySearch;
    }
  });

  readonly selectedAutoCountStyleId = linkedSignal(
    () => this.searchResult()?.styleId || this.stylesFacade.activeStyleId()
  );

  readonly selectedAutoCountLayerId = linkedSignal(
    () => this.searchResult()?.layerId || this.layersFacade.activeLayerId()
  );

  readonly currentSearchConfidence = computed(() => Math.trunc((this.searchResult()?.confidence || 0) * 100));
  currentConfidence = 1;
  readonly aiSymbolLibrary = this.sharedGraphicalTakeoffFeatures.aiSymbolLibrary;
  addToAILibrary = true;

  constructor(
    private autocountFacade: AutocountFacade,
    private drawingsApi: DrawingsApi,
    private layersFacade: LayersFacade,
    private logger: Logger,
    private searchResultService: SearchResultService,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private stylesFacade: StylesFacade
  ) {
    effect(() => {
      // TODO: this effect is retrofitting the old "init" logic.
      // There's likely a better way to reason about this with signals.

      // when selecting a different search...
      this.primarySearchId();
      this.subSearchId();
      this.currentConfidence = this.currentSearchConfidence();

      // ...reset selected matches
      untracked(() => {
        this.selectAll(true);
      });
    });
  }

  onSelectedAutoCountStyleChanged(styleId: string) {
    this.selectedAutoCountStyleId.set(styleId);
  }

  onSelectedAutoCountLayerChanged(layer: LayerNode) {
    this.selectedAutoCountLayerId.set(layer.id);

    if (layer.metadata?.styleReferenceId) {
      this.selectedAutoCountStyleId.set(layer.metadata.styleReferenceId);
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

      const style = this.getJobStyle(this.selectedAutoCountStyleId());

      const resultsToDraw: ResultsToDraw = {
        searchId: this.searchResult().searchId,
        matches: selectedMatches,
        style: style,
        layerId: this.selectedAutoCountLayerId(),
        sourceName: this.searchResult().name,
        addingMissedSymbols: false,
        annotationDescription: this.primarySearch().name,
      };
      this.autocountFacade.drawResults(resultsToDraw);

      if (this.aiSymbolLibrary() && this.addToAILibrary) {
        const createAISymbolsRequest = {
          className: this.searchResult().name,
          category: this.searchResult().autoDetectionCategory
            ? this.searchResult().autoDetectionCategory
            : ScheduleCategory.Uncategorized,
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
        type: this.searchResult().isAutomated
          ? this.searchResult().isAutoScheduleDetection
            ? 'Schedule search (AI)'
            : 'Generic symbol recognition (AI)'
          : 'Manual',
        category: this.searchResult().autoDetectionCategory || ScheduleCategory.Uncategorized,
        searchName: this.searchResult().name,
        numberOfDrawResults: selectedMatches.length,
      });

      this.updateSearchStyleAndLayer(style.id);

      // we make sure that the results are deselected after drawing
      this.selectAll(false);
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

  private getJobStyle(activeStyleId: string): Style {
    return this.stylesFacade.jobStyles().find((style) => style.id === activeStyleId);
  }

  private updateSearchStyleAndLayer(styleId: string) {
    const patch: SearchPatch | SubSearchPatch = {};
    if (this.selectedAutoCountLayerId() !== this.searchResult().layerId) {
      patch.layerId = this.selectedAutoCountLayerId();
    }
    if (styleId !== this.searchResult().styleId) {
      patch.styleId = styleId;
    }

    if (Object.keys(patch).length < 1) {
      return;
    }

    if (this.subSearchId()) {
      this.autocountFacade.patchSubSearch(this.primarySearchId(), this.subSearchId(), patch);
    } else {
      this.autocountFacade.patchSearch(this.searchResult().searchId, patch);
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
          searchId: this.searchResult().searchId,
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
