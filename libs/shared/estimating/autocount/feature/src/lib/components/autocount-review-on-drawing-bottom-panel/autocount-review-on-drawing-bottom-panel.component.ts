import { Component, OnDestroy, ViewChild } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { SearchResult } from 'libs/shared/estimating/autocount/model/src/lib/search-result.model';
import { Subject } from 'rxjs';
import { debounceTime, map, takeUntil } from 'rxjs/operators';
import { SearchResultService } from '../../application-services/search-result.service';
import { AutocountDrawComponent } from '../autocount-draw/autocount-draw.component';

@Component({
  selector: 'mep-autocount-review-on-drawing-bottom-panel',
  templateUrl: './autocount-review-on-drawing-bottom-panel.component.html',
  styleUrls: ['./autocount-review-on-drawing-bottom-panel.component.scss'],
  standalone: false,
})
export class AutocountReviewOnDrawingBottomPanelComponent implements OnDestroy {
  @ViewChild(AutocountDrawComponent) autoDrawComponent: AutocountDrawComponent;
  primarySearchId: string;
  selectedSearch: SearchResult;
  remainingSelectionCount: number;
  private readonly unsubscribe$ = new Subject<void>();

  addingMissedSymbols$ = this.autocountFacade.activeContext$.pipe(
    map((context) => context.type === AutocountContextType.AddingMissedSymbols),
    debounceTime(1) // HACK: debounce to prevent dx-switch from toggling back immediately after clicking
  );

  constructor(
    private autocountFacade: AutocountFacade,
    private searchResultService: SearchResultService
  ) {}

  init(searchId: string, subSearchId: string, rotation: number) {
    this.autoDrawComponent.init(searchId, subSearchId, rotation);

    this.primarySearchId = searchId;

    this.autocountFacade.selectedSearch$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedSearch) => {
      this.selectedSearch = selectedSearch;
    });

    this.autocountFacade.remainingSelectionCount$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((remainingSelectionCount) => {
        this.remainingSelectionCount = remainingSelectionCount;
      });
  }

  onClose() {
    this.autocountFacade.closeContext();
  }

  onToggleAddingMissedSymbols(e: { value?: boolean }) {
    const wasAdding = this.autocountFacade.activeContext().type === AutocountContextType.AddingMissedSymbols;
    if (Boolean(e.value) !== wasAdding) {
      this.autocountFacade.toggleAddingMissedSymbols();
    }
  }

  onReviewInGrid() {
    this.autocountFacade.reviewInGrid();
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  ngOnDestroy(): void {
    this.autocountFacade.closeContext();
    this.unsubscribe$.next();
  }
}
