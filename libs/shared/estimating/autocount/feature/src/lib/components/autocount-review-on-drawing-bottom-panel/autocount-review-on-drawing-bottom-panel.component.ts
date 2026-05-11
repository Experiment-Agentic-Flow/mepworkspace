import { Component, OnDestroy, TemplateRef, ViewChild, computed } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { SearchResult } from 'libs/shared/estimating/autocount/model/src/lib/search-result.model';
import { Subject } from 'rxjs';
import { debounceTime, map, takeUntil } from 'rxjs/operators';
import { SearchResultService } from '../../application-services/search-result.service';

@Component({
  selector: 'mep-autocount-review-on-drawing',
  templateUrl: './autocount-review-on-drawing-bottom-panel.component.html',
  styleUrls: ['./autocount-review-on-drawing-bottom-panel.component.scss'],
  standalone: false,
})
export class AutocountReviewOnDrawingComponent implements OnDestroy {
  @ViewChild('headerTemplate') headerTemplate: TemplateRef<any>;

  readonly isReviewingOnDrawing = computed(
    () => this.autocountFacade.activeContext().type === AutocountContextType.ReviewingOnDrawing
  );

  primarySearchId: string;
  subSearchId: string;
  drawingRotation: number;
  readonly selectedSearch = this.autocountFacade.selectedSearch;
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
    this.primarySearchId = searchId;
    this.subSearchId = subSearchId;
    this.drawingRotation = rotation;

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
