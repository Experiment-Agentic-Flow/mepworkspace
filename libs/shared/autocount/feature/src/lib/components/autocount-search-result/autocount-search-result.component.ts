import { Component, EventEmitter, Output, OnDestroy } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import {
  Match,
  MatchWithImage,
  SearchResult,
  ResultsToDraw,
  SecondarySearchArea,
  PatternSearchArea,
} from '@hcworkspace/shared/autocount/model';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { map, skip, take, takeUntil } from 'rxjs/operators';
import { CropImageService } from '../../application-services/crop-image.service';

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
  searchResult$: Observable<SearchResult>;
  filteredMatches: MatchWithImage[] = [];
  searchId: string;
  subSearchId: string;
  dateTimeFormat: string;
  remainingSelectionCount = 0;
  allResultsSelected = false;
  private searchResults$: Observable<SearchResult[]>;
  searchResult: SearchResult;
  private currentSearchConfidence = 1;
  private currentConfidence = 1;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private autocountFacade: AutocountFacade,
    private translocoService: TranslocoService,
    private cropImageService: CropImageService
  ) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;
    this.dateTimeFormat = this.translocoService.translate('dateTimeFormat');
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onClose() {
    this.close.emit();
  }

  init(searchId: string, subSearchId?: string) {
    this.unsubscribe$.next();

    this.searchResult$ = this.searchResults$.pipe(map((items) => items.find((item) => item.searchId === searchId)));

    let initialSelectionApplied = false;

    this.searchResult$.pipe(takeUntil(this.unsubscribe$)).subscribe((searchResult) => {
      if (searchResult) {
        this.searchResult = searchResult;
        this.searchId = searchResult.searchId;
        this.subSearchId = subSearchId;

        if (subSearchId) {
          this.searchResult = this.searchResult.subSearches.find((subSearch) => subSearch.searchId === subSearchId);
        }

        this.sortAndFilterMatches(this.searchResult);

        this.filteredMatches.forEach((match) => {
          const patternSearchAreaArray = [
            {
              patternHeight: match.height,
              patternWidth: match.width,
              patternX: match.centerX,
              patternY: match.centerY,
            },
          ] as PatternSearchArea[];
          this.cropImageService.getDataUrls(patternSearchAreaArray, searchResult.url, 100).then((item) => {
            match.imgDataURL = item[0] ;
          });
        });

        if (!initialSelectionApplied) {
          this.searchResult.matches.forEach((match) => (match.selected = true));
          this.allResultsSelected = true;

          this.currentSearchConfidence = Math.trunc(this.searchResult.confidence * 100);
          if (this.currentSearchConfidence !== this.currentConfidence) {
            this.onChangedSearchConfidence(this.currentConfidence);
          }

          initialSelectionApplied = true;
        }
      }
    });

    // //TODO: have to be discussed in the team
    // this.searchResult$.pipe(skip(1), takeUntil(this.unsubscribe$)).subscribe((searchResult) => {
    //   if (searchResult) {
    //     this.searchResult = searchResult;

    //     if (subSearchId) {
    //       this.searchResult = this.searchResult.subSearches.find((subSearch) => subSearch.searchId === subSearchId);
    //     }

    //     this.sortAndFilterMatches(this.searchResult);
    //   }
    // });
  }

  private sortAndFilterMatches(searchResult: SearchResult) {
    searchResult.matches.sort((a, b) => (a.confidence < b.confidence ? 1 : a.confidence > b.confidence ? -1 : 0));

    this.filteredMatches = searchResult.matches.filter((match) => !match.counted);
    this.remainingSelectionCount = this.filteredMatches.length;
  }

  selectAll(state: boolean) {
    this.filteredMatches.forEach((match) => {
      match.selected = state;
    });
  }

  isValidDate(date?: string): boolean {
    return date && !isNaN(new Date(date).getDate());
  }

  onReviewOnDrawing() {
    const reviewResults: ResultsToDraw = {
      searchId: this.searchResult.searchId,
      matches: this.searchResult.matches,
    };
    this.reviewOnDrawing.emit(reviewResults);
  }

  formatConfidence(value: number) {
    return value + '%';
  }

  onChangedSearchConfidence(confidence: number) {
    this.filteredMatches.forEach((match) => {
      const matchConfidence = match.confidence * 100;
      match.selected = matchConfidence >= confidence;
    });
  }

  onDrawSearchResults() {
    const selectedMatches = this.filteredMatches.filter((match) => match.selected === true);
    if (Array.isArray(selectedMatches) && selectedMatches.length) {
      const resultsToDraw: ResultsToDraw = {
        searchId: this.searchResult.searchId,
        matches: selectedMatches,
      };
      this.drawAutoCountResults.emit(resultsToDraw);
      this.close.emit();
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
    });
  }

  onUpdateMatchesList(updatedMatches: number) {
    this.remainingSelectionCount = updatedMatches;
  }
}
