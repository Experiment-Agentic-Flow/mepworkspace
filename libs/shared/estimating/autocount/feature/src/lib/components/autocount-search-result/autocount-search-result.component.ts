import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  Match,
  MatchExtended,
  MatchSelection,
  PatternSearchArea,
  ResultsToDraw,
  SearchPatchOption,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject, of } from 'rxjs';
import { distinctUntilChanged, filter, map, switchMap, take, takeUntil } from 'rxjs/operators';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { SearchResultService } from '../../application-services/search-result.service';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-autocount-search-result',
  templateUrl: './autocount-search-result.component.html',
  styleUrls: ['./autocount-search-result.component.scss'],
})
export class AutoCountSearchResultComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  @Output() reviewOnDrawing: EventEmitter<ResultsToDraw> = new EventEmitter<ResultsToDraw>();
  @Output() drawAutoCountResults: EventEmitter<ResultsToDraw> = new EventEmitter<ResultsToDraw>();
  @Output() defineSecondarySearchArea: EventEmitter<SecondarySearchArea> = new EventEmitter<SecondarySearchArea>();
  @Output() editSearch = new EventEmitter();

  filteredMatches: MatchExtended[] = [];
  searchId: string;
  subSearchId: string;
  dateTimeFormat: string;
  remainingSelectionCount = 0;
  isAnyMatchSelected = false;
  allResultsSelected = false;
  selectedAutoCountStyleId: string;
  selectedAutoCountLayerId: string;
  searchResult: SearchResult;
  currentSearchConfidence = 1;
  currentConfidence = 1;
  private readonly unsubscribe$ = new Subject<void>();
  private matches: MatchExtended[] = [];
  drawingRotation = 0;

  constructor(
    private autocountFacade: AutocountFacade,
    private autocountImageService: AutocountImageService,
    private layersFacade: LayersFacade,
    private mepDialogService: MepDialogService,
    private searchResultService: SearchResultService,
    private stylesFacade: StylesFacade,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.dateTimeFormat = this.translocoService.translate('dateTimeFormat');
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onClose() {
    this.close.emit();
  }

  init(searchId: string, subSearchId?: string, rotation: number = 0) {
    this.drawingRotation = rotation;
    this.unsubscribe$.next();

    this.searchId = undefined;
    this.subSearchId = undefined;
    this.searchResult = undefined;
    let initialized = false;

    this.autocountFacade.activeDrawingSearches$
      .pipe(
        takeUntil(this.unsubscribe$),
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

        this.setMatches(this.searchResult.matches);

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

    this.autocountFacade.selectedMatches$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedMatches) => {
      this.isAnyMatchSelected = false;
      let selectedStateMatchesCount = 0;
      selectedMatches.forEach((matchSelected) => {
        const match = this.filteredMatches.find((match) => match.className === matchSelected.className);
        if (match) {
          match.selected = matchSelected.selected;
          if (matchSelected.selected) {
            this.isAnyMatchSelected = true;
            selectedStateMatchesCount++;
          }
        }
      });

      if (selectedStateMatchesCount === this.filteredMatches.length) {
        this.allResultsSelected = true;
      } else {
        this.allResultsSelected = false;
      }
    });
  }

  private setMatches(matches: Match[]) {
    this.matches = matches.map((match) => ({ ...match }));
    this.sortAndFilterMatches(this.matches);
    this.addImages(this.filteredMatches);
  }

  private initializeSelectedMatches() {
    this.currentSearchConfidence = this.currentConfidence = Math.trunc(this.searchResult.confidence * 100);
    this.updateSelectedMatches(this.currentConfidence);
  }

  private addImages(matches: MatchExtended[]) {
    matches.forEach((match) => {
      const patternSearchAreaArray = [
        {
          patternHeight: match.height,
          patternWidth: match.width,
          patternX: match.centerX,
          patternY: match.centerY,
        },
      ] as PatternSearchArea[];
      const matchResultPadding = 50;
      this.autocountImageService
        .getCroppedImageDataURLs(patternSearchAreaArray, this.searchResult.url, matchResultPadding, this.drawingRotation)
        .then((item) => {
          match.imgDataURL = item[0];
        });
    });
  }

  private sortAndFilterMatches(matches: MatchExtended[]) {
    this.filteredMatches = matches.filter((match) => !match.counted);
    this.filteredMatches.sort((a, b) => (a.confidence < b.confidence ? 1 : a.confidence > b.confidence ? -1 : 0));
    this.remainingSelectionCount = this.filteredMatches.length;
  }

  selectAll(state: boolean) {
    const confidence = state ? this.currentSearchConfidence : 101; //(100+1 to ensure deselect also matches with confidence 100)
    this.updateSelectedMatches(confidence);
  }

  deleteSelectedMatches() {
    const deleteDialog = this.mepDialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.autocountFacade.deleteSelectedMatches();
      }
    });
  }

  isValidDate(date?: string): boolean {
    return date && !isNaN(new Date(date).getDate());
  }

  onReviewOnDrawing() {
    const reviewResults: ResultsToDraw = {
      searchId: this.searchResult.searchId,
      matches: this.matches,
    };
    this.reviewOnDrawing.emit(reviewResults);
  }

  formatConfidence(value: number) {
    return value + '%';
  }

  onChangedSearchConfidence(confidence: number) {
    this.updateSelectedMatches(confidence);
  }

  onDrawAndContinueSearchResults() {
    this.drawSelectedMatches().subscribe();
  }

  onDrawAndCloseSearchResults() {
    this.drawSelectedMatches().subscribe((success) => {
      if (success) {
        this.close.emit();
      }
    });
  }

  private drawSelectedMatches(): Observable<boolean> {
    const selectedMatches = this.filteredMatches.filter((match) => match.selected);
    if (!Array.isArray(selectedMatches) || !selectedMatches.length) {
      return of(false);
    }
    return this.getActiveStyle(this.selectedAutoCountStyleId).pipe(
      take(1),
      map((style) => {
        const resultsToDraw: ResultsToDraw = {
          searchId: this.searchResult.searchId,
          matches: selectedMatches,
          style: style,
          layerId: this.selectedAutoCountLayerId,
        };
        this.drawAutoCountResults.emit(resultsToDraw);

        this.updateSearch(style.id);

        // optimistically remove the selected matches from the UI
        this.filteredMatches = this.filteredMatches.filter((match) => !match.selected);

        // we make sure that the results are deselected after drawing
        this.selectAll(false);
        return true;
      })
    );
  }

  private updateSearch(styleId: string) {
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

  onSelectedAutoCountStyleChanged(styleId: string) {
    this.selectedAutoCountStyleId = styleId;
  }

  onSelectedAutoCountLayerChanged(layer: LayerNode) {
    this.selectedAutoCountLayerId = layer.id;

    if (layer.metadata?.styleReferenceId) {
      this.selectedAutoCountStyleId = layer.metadata.styleReferenceId;
    }
  }

  onDefineSecondarySearchArea(match: Match) {
    this.onClose();
    this.defineSecondarySearchArea.emit({
      centerX: match.centerX,
      centerY: match.centerY,
      height: match.height,
      searchId: this.searchResult.searchId,
      width: match.width,
      orientation: match.orientation,
    });
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  private updateSelectedMatches(confidence: number) {
    const matchSelections = this.buildMatchSelections(confidence);
    this.autocountFacade.updateSelectedMatches(matchSelections);
  }

  private buildMatchSelections(confidence: number): MatchSelection[] {
    const matchSelections: MatchSelection[] = [];
    this.filteredMatches.forEach((match) => {
      const matchConfidence = match.confidence * 100;
      matchSelections.push({
        searchId: this.searchResult.searchId,
        className: match.className,
        selected: matchConfidence >= confidence,
      });
    });
    return matchSelections;
  }

  onEditSearch(): void {
    this.editSearch.emit();
  }

  private getActiveStyle(activeStyleId: string): Observable<Style> {
    return this.stateService.isIndustrySelectionEnabled$.pipe(
      take(1),
      switchMap((isIndustrySelectionEnabled) => {
        return isIndustrySelectionEnabled
          ? this.stylesFacade.jobStyles$.pipe(map((styles) => styles.find((style) => style.id === activeStyleId)))
          : this.stylesFacade.companyStyles$.pipe(map((styles) => styles.find((style) => style.id === activeStyleId)));
      })
    );
  }
}
