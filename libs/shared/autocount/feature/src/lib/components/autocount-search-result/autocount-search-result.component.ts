import { Component, EventEmitter, Output, OnDestroy } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import {
  Match,
  MatchWithImage,
  SearchResult,
  ResultsToDraw,
  SecondarySearchArea,
  PatternSearchArea,
  SelectedMatch,
} from '@hcworkspace/shared/autocount/model';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { CropImageService } from '../../application-services/crop-image.service';
import * as _ from 'lodash';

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
  private selectedMatches$: Observable<SelectedMatch[]>;
  private matches: MatchWithImage[] = [];

  constructor(
    private autocountFacade: AutocountFacade,
    private translocoService: TranslocoService,
    private cropImageService: CropImageService
  ) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;
    this.selectedMatches$ = this.autocountFacade.matchesSelected$;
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

    this.searchResult$.pipe(take(1)).subscribe((searchResult) => {
      if (searchResult) {
        this.searchResult = searchResult;
        this.searchId = searchResult.searchId;
        this.subSearchId = subSearchId;

        if (subSearchId) {
          this.searchResult = this.searchResult.subSearches.find((subSearch) => subSearch.searchId === subSearchId);
        }

        this.matches = _.cloneDeep(searchResult.matches);
        this.sortAndFilterMatches(this.matches);
        this.addImages(this.matches);

        this.allResultsSelected = true;
        this.currentSearchConfidence = Math.trunc(this.searchResult.confidence * 100);
        this.autocountFacade.changeMatchSelectionByConfidence(this.currentConfidence, this.searchId, this.subSearchId);
      }
    });

    this.selectedMatches$.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
      items.forEach((matchSelected) => {
        const match = this.filteredMatches.find((item) => item.className === matchSelected.className);
        if (match) {
          match.selected = matchSelected.selected;
        }
      });
    });
  }

  private addImages(matches: MatchWithImage[]) {
    matches.forEach((match) => {
      const patternSearchAreaArray = [
        {
          patternHeight: match.height,
          patternWidth: match.width,
          patternX: match.centerX,
          patternY: match.centerY,
        },
      ] as PatternSearchArea[];
      this.cropImageService.getDataUrls(patternSearchAreaArray, this.searchResult.url, 100).then((item) => {
        match.imgDataURL = item[0];
      });
    });
  }

  private sortAndFilterMatches(matches: MatchWithImage[]) {
    this.filteredMatches = matches.filter((match) => !match.counted);
    this.filteredMatches.sort((a, b) => (a.confidence < b.confidence ? 1 : a.confidence > b.confidence ? -1 : 0));
    this.remainingSelectionCount = this.filteredMatches.length;
  }

  selectAll(state: boolean) {
    const confidence = state ? this.currentSearchConfidence : 100;
    this.autocountFacade.changeMatchSelectionByConfidence(confidence, this.searchId, this.subSearchId);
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

  onChangedSearchConfidence(e: any) {
    //https://supportcenter.devexpress.com/ticket/details/t714119/how-to-make-slider-to-raise-the-onvaluechanged-event-when-the-value-changing-complete
    if (!e.component.__clearTimeout) {
      e.component.__clearTimeout = function () {
        clearTimeout(this.__timeout);
        this.__timeout = null;
      }.bind(e.component);
    }
    if (e.component.__timeout) {
      e.component.__clearTimeout();
    }
    e.component.__timeout = setTimeout(() => {
      e.component.__clearTimeout();
      //send a request here
      this.autocountFacade.changeMatchSelectionByConfidence(e.value, this.searchId, this.subSearchId);
    }, 300);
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
