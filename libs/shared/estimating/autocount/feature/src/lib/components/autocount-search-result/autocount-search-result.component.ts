import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  Match,
  MatchExtended,
  PatternSearchArea,
  ResultsToDraw,
  SearchResult,
  SecondarySearchArea,
  SelectedMatch,
} from '@hcworkspace/shared/estimating/autocount/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { CropImageService } from '../../application-services/crop-image.service';
import { SearchResultService } from '../../application-services/search-result.service';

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
  searchResult$: Observable<SearchResult>;
  filteredMatches: MatchExtended[] = [];
  searchId: string;
  subSearchId: string;
  dateTimeFormat: string;
  remainingSelectionCount = 0;
  allResultsSelected = false;
  selectedAutoCountStyleId: string;
  private searchResults$: Observable<SearchResult[]>;
  searchResult: SearchResult;
  private currentSearchConfidence = 1;
  private currentConfidence = 1;
  private readonly unsubscribe$ = new Subject<void>();
  private selectedMatches$: Observable<SelectedMatch[]>;
  private matches: MatchExtended[] = [];
  drawingRotation = 0;

  constructor(
    private autocountFacade: AutocountFacade,
    private searchResultService: SearchResultService,
    private translocoService: TranslocoService,
    private cropImageService: CropImageService,
    private stylesFacade: StylesFacade
  ) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;
    this.selectedMatches$ = this.autocountFacade.selectedMatches$;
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

    this.searchResult$ = this.searchResults$.pipe(map((items) => items.find((item) => item.searchId === searchId)));

    this.searchResult$.pipe(take(1)).subscribe((searchResult) => {
      if (searchResult) {
        this.searchResult = searchResult;
        this.searchId = searchResult.searchId;
        this.subSearchId = subSearchId;

        if (subSearchId) {
          this.searchResult = this.searchResult.subSearches.find((subSearch) => subSearch.searchId === subSearchId);
        }

        this.stylesFacade.activeStyleId$.pipe(take(1)).subscribe((value) => {
          this.selectedAutoCountStyleId = value;
        });

        this.matches = this.searchResult.matches.map((match) => ({ ...match }));
        this.sortAndFilterMatches(this.matches);
        this.addImages(this.filteredMatches);

        this.allResultsSelected = true;
        this.currentSearchConfidence = this.currentConfidence = Math.trunc(this.searchResult.confidence * 100);
        this.updateSelectedMatches(this.currentConfidence);
      }
    });

    this.selectedMatches$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedMatches) => {
      selectedMatches.forEach((matchSelected) => {
        const match = this.filteredMatches.find((match) => match.className === matchSelected.className);
        if (match) {
          match.selected = matchSelected.selected;
        }
      });
    });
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
      this.cropImageService
        .getDataUrls(patternSearchAreaArray, this.searchResult.url, 100, this.drawingRotation)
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

  onDrawSearchResults() {
    const selectedMatches = this.filteredMatches.filter((match) => match.selected === true);
    if (Array.isArray(selectedMatches) && selectedMatches.length) {
      const resultsToDraw: ResultsToDraw = {
        searchId: this.searchResult.searchId,
        matches: selectedMatches,
        style: this.getActiveStyle(this.selectedAutoCountStyleId),
      };
      this.drawAutoCountResults.emit(resultsToDraw);
      this.close.emit();
    }
  }

  onSelectedAutoCountStyleChanged(styleId: string) {
    this.selectedAutoCountStyleId = styleId;
  }

  onDefineSecondarySearchArea(match: Match) {
    this.onClose();
    this.defineSecondarySearchArea.emit({
      centerX: match.centerX,
      centerY: match.centerY,
      height: match.height,
      searchId: this.searchResult.searchId,
      width: match.width,
      orientation: match.orientation
    });
  }

  onUpdateMatchesList(updatedMatches: number) {
    this.remainingSelectionCount = updatedMatches;
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  private updateSelectedMatches(confidence: number) {
    const selectedMatches = this.buildSelectedMatches(confidence);
    this.autocountFacade.updateSelectedMatches(selectedMatches);
  }

  private buildSelectedMatches(confidence: number): SelectedMatch[] {
    const selectedMatches: SelectedMatch[] = [];
    this.filteredMatches.forEach((match) => {
      const matchConfidence = match.confidence * 100;
      selectedMatches.push({
        searchId: this.searchResult.searchId,
        className: match.className,
        selected: matchConfidence >= confidence,
      });
    });
    return selectedMatches;
  }

  onEditSearch(): void {
    this.editSearch.emit();
  }

  private getActiveStyle(activeStyleId: string): Style {
    let selectedStyle: Style;

    this.stylesFacade.styles$
      .pipe(map((styles) => styles.find((style) => style.id === activeStyleId)))
      .subscribe((value) => (selectedStyle = value));

    return selectedStyle;
  }
}
