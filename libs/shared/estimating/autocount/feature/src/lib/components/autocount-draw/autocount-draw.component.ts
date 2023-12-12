import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  MatchExtended,
  MatchSelection,
  ResultsToDraw,
  SearchPatchOption,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, take } from 'rxjs/operators';
import { SearchResultService } from '../../application-services/search-result.service';

@Component({
  selector: 'mep-autocount-draw',
  templateUrl: './autocount-draw.component.html',
  styleUrls: ['./autocount-draw.component.scss'],
})
export class AutocountDrawComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  filteredMatches: MatchExtended[] = [];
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
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private autocountFacade: AutocountFacade,
    private layersFacade: LayersFacade,
    private searchResultService: SearchResultService,
    private stylesFacade: StylesFacade
  ) {}

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  init(searchId: string, subSearchId?: string, rotation: number = 0) {
    this.drawingRotation = rotation;
    this.searchId = undefined;
    this.subSearchId = undefined;
    this.searchResult = undefined;
    let initialized = false;

    this.autocountFacade.activeDrawingSearches$
      .pipe(
        map((items) => items.find((item) => item.searchId === searchId)),
        distinctUntilChanged(),
        filter((result) => Boolean(result))
      )
      .subscribe((activeDrawingSearchResult) => {
        this.searchId = activeDrawingSearchResult.searchId;
        this.subSearchId = subSearchId;

        if (subSearchId) {
          this.searchResult = activeDrawingSearchResult.subSearches.find(
            (subSearch) => subSearch.searchId === subSearchId
          );
        } else {
          this.searchResult = activeDrawingSearchResult;
        }

        if (!initialized) {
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

          initialized = true;
        }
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
    this.autocountFacade.uncountedMatches$.pipe(take(1)).subscribe((uncountedMatches) => {
      const selectedMatches = uncountedMatches.filter((match) => match.selected);
      if (!selectedMatches.length) {
        return;
      }

      return this.getActiveStyle(this.selectedAutoCountStyleId)
        .pipe(take(1))
        .subscribe((style) => {
          const resultsToDraw: ResultsToDraw = {
            searchId: this.searchResult.searchId,
            matches: selectedMatches,
            style: style,
            layerId: this.selectedAutoCountLayerId,
          };
          this.autocountFacade.drawResults(resultsToDraw);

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
    if (this.subSearchId) {
      // update secondary search by updating
      if (styleId !== this.searchResult.styleId || this.selectedAutoCountLayerId !== this.searchResult.layerId) {
        this.autocountFacade.updateSubSearch({
          layerId: this.selectedAutoCountLayerId,
          searchId: this.searchId,
          styleId: styleId,
          subSearchId: this.subSearchId,
        });
      }
    } else {
      // update primary search by patching
      const searchPatchOptions: SearchPatchOption[] = [];

      if (this.selectedAutoCountLayerId !== this.searchResult.layerId) {
        searchPatchOptions.push({
          op: 'replace',
          path: '/layerId',
          value: this.selectedAutoCountLayerId,
        });
      }

      if (styleId !== this.searchResult.styleId) {
        searchPatchOptions.push({
          op: 'replace',
          path: '/styleId',
          value: styleId,
        });
      }

      if (searchPatchOptions.length > 0) {
        this.autocountFacade.patchSearch(this.searchResult.searchId, searchPatchOptions);
      }
    }
  }

  selectAll(state: boolean) {
    const confidence = state ? this.currentSearchConfidence : 101; //(100+1 to ensure deselect also matches with confidence 100)
    this.updateSelectedMatches(confidence);
  }

  private updateSelectedMatchesTimeoutId: number;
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

  onReviewOnDrawing() {
    this.autocountFacade.uncountedMatches$.pipe(take(1)).subscribe((uncountedMatches) => {
      const reviewResults: ResultsToDraw = {
        searchId: this.searchResult.searchId,
        matches: uncountedMatches,
      };
      this.autocountFacade.reviewOnDrawing(reviewResults);
    });
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  formatConfidence(value: number) {
    return value + '%';
  }
}
