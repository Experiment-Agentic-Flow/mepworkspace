import { Component, EventEmitter, OnDestroy, Output, ViewChild } from '@angular/core';

import {
  AutocountFacade,
} from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  Match,
  SearchResult,
  SecondarySearchArea
} from '@hcworkspace/shared/estimating/autocount/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AutocountDrawComponent } from '../autocount-draw/autocount-draw.component';
import { SearchResultService } from '../../application-services/search-result.service';

@Component({
  selector: 'mep-autocount-search-result',
  templateUrl: './autocount-search-result.component.html',
  styleUrls: ['./autocount-search-result.component.scss'],
})
export class AutoCountSearchResultComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  @Output() defineSecondarySearchArea: EventEmitter<SecondarySearchArea> = new EventEmitter<SecondarySearchArea>();
  @Output() editSearch = new EventEmitter();
  @ViewChild(AutocountDrawComponent) autoDrawComponent: AutocountDrawComponent;
  dateTimeFormat: string;
  selectedSearchResult: SearchResult;
  searchId: string;
  subSearchId: string;
  uncountedMatches$ = this.autocountFacade.uncountedMatches$;
  remainingSelectionCount: number;
  allUncountedMatchesSelected: boolean;
  isAnyMatchSelected: boolean;
  drawingRotation: number;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private autocountFacade: AutocountFacade,
    private mepDialogService: MepDialogService,
    private searchResultService: SearchResultService,
    private translocoService: TranslocoService
  ) {
    this.dateTimeFormat = this.translocoService.translate('dateTimeFormat');
  }

  init(searchId: string, subSearchId?: string, rotation: number = 0) {
    this.autoDrawComponent.init(searchId, subSearchId, rotation);

    this.autocountFacade.selectedSearch$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedSearch) => {
      this.selectedSearchResult = selectedSearch;
    });

    this.autocountFacade.selectedSearchId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedSearchId) => {
      this.searchId = selectedSearchId;
    });

    this.subSearchId = subSearchId;
    this.drawingRotation = rotation;

    this.autocountFacade.areAllUncountedMatchesSelected$.pipe(takeUntil(this.unsubscribe$)).subscribe((allUncountedMatchesSelected) => {
      this.allUncountedMatchesSelected = allUncountedMatchesSelected;
    });

    this.autocountFacade.isAnyUncountedMatchSelected$.pipe(takeUntil(this.unsubscribe$)).subscribe((isAnyMatchSelected) => {
      this.isAnyMatchSelected = isAnyMatchSelected;
    });

    this.autocountFacade.remainingSelectionCount$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((remainingSelectionCount) => {
        this.remainingSelectionCount = remainingSelectionCount;
      });
  }

  selectAll(state: boolean) {
    this.autoDrawComponent.selectAll(state);
  }

  onReviewOnDrawing() {
    this.autoDrawComponent.onReviewOnDrawing();
  }

  onClose() {
    this.close.emit();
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

  onDefineSecondarySearchArea(match: Match) {
    this.close.emit();

    this.defineSecondarySearchArea.emit({
      centerX: match.centerX,
      centerY: match.centerY,
      height: match.height,
      searchId: this.selectedSearchResult.searchId,
      width: match.width,
      orientation: match.orientation,
    });
  }

  onEditSearch(): void {
    this.editSearch.emit();
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
