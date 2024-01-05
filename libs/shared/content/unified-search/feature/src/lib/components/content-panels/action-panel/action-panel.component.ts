import { Component, EventEmitter, Output, Input, OnInit, OnDestroy } from '@angular/core';
import {
  ResultFilterFacade,
  SearchFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Subject } from 'rxjs';
import { map, takeUntil, withLatestFrom } from 'rxjs/operators';
import { ActionsOptions } from './action-panel.options';

@Component({
  selector: 'mep-content-search-action-panel',
  templateUrl: './action-panel.component.html',
  styleUrls: ['./action-panel.component.scss'],
})
export class ActionPanelComponent implements OnInit, OnDestroy {
  @Input() options: ActionsOptions = new ActionsOptions();
  @Input() showSelectedSearchResultsCount = false;

  @Output() addItem = new EventEmitter<any>();
  @Output() createItem = new EventEmitter<any>();
  @Output() linkItem = new EventEmitter<any>();

  private readonly unsubscribe = new Subject<void>();

  enableAddSearchItemButton$;
  isFilterTooltipVisible = false;
  isFilterIconVisible = false;
  isResultFilteringActive = false;
  isResultFilterApplied = false;
  selectedSearchResultsCount: number;

  constructor(
    private searchFacade: SearchFacade,
    private searchProviderFacade: SearchProviderFacade,
    private resultFilterFacade: ResultFilterFacade
  ) {}

  ngOnInit() {
    this.enableAddSearchItemButton$ = this.searchFacade.selectedSearchResults$.pipe(
      map((selected) => selected.length > 0)
    );

    this.searchFacade.selectedSearchResults$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedSearchResults) => {
      this.selectedSearchResultsCount = selectedSearchResults?.length;
    });

    this.searchFacade.searchResults$
      .pipe(
        withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
        map(([results, selectedProvider]) => {
          return results.length > 0 && selectedProvider.searchAdapter.resultsFilteringSupported;
        }),
        takeUntil(this.unsubscribe)
      )
      .subscribe((showFilterIcon) => (this.isFilterIconVisible = showFilterIcon));

    this.resultFilterFacade.isPanelOpen$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isPanelOpen) => (this.isResultFilteringActive = isPanelOpen));

    this.resultFilterFacade.selectedFilterCategories$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedFilterCategories) => (this.isResultFilterApplied = selectedFilterCategories?.length > 0));
  }

  addSearchItemClicked() {
    this.addItem.emit();
  }

  linkToTakeoffClicked() {
    this.linkItem.emit();
  }

  createNewItemClicked() {
    this.createItem.emit();
  }

  toggleFilterTooltipVisibility() {
    this.isFilterTooltipVisible = !this.isFilterTooltipVisible;
  }

  onFilterIconClick() {
    this.isResultFilteringActive
      ? this.resultFilterFacade.closeResultFilterPanel()
      : this.resultFilterFacade.openResultFilterPanel()
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
