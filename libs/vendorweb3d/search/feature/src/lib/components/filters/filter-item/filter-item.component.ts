import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { DEFAULT_FILTER_VALUE, FilterItem, MIN_OPTIONS_TO_ENABLE_FILTER } from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-filter-item',
  templateUrl: './filter-item.component.html',
  styleUrl: './filter-item.component.scss',
  standalone: false
})
export class FilterItemComponent implements OnInit, OnDestroy {
  @Input() filters: FilterItem[];
  @Input() filterType: string;
  @Input() showCategories: boolean;
  private unsubscribe = new Subject<void>();
  isExpanded = false;
  isManufProductLineActive = false;
  activeValue: string;
  readonly minOptions = MIN_OPTIONS_TO_ENABLE_FILTER;
  protected readonly DEFAULT_FILTER_VALUE = DEFAULT_FILTER_VALUE;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private queryParamsService: QueryParamsService,
    private searchControlService: SearchControlService
  ) {}

  ngOnInit() {
    this.subscribeToFilterState();
  }

  subscribeToFilterState(): void {
    this.searchFacade.filtersState$.pipe(takeUntil(this.unsubscribe)).subscribe((filterState) => {
      const filterValue = filterState[this.filterType];
      const issetFilter = this.filters.find((filter) => filter.key === filterValue);
      this.isManufProductLineActive = filterState.manufProductLine !== null;
      this.activeValue = issetFilter ? filterValue : DEFAULT_FILTER_VALUE;
    });
  }

  onValueChanged(selectEvent: DxSelectBoxTypes.ValueChangedEvent) {
    this.searchControlService.setIgnoreToggle(false);
    if (!this.isManufProductLineActive || selectEvent.event) {
      selectEvent.event?.stopPropagation();
      this.queryParamsService.setFilterQuery(
        this.filterType,
        selectEvent.value === DEFAULT_FILTER_VALUE ? null : selectEvent.value
      );
    }
  }

  onOpened(): void {
    this.isExpanded = true;
  }

  onClosed(): void {
    this.isExpanded = false;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  clearFilterSelection($event: MouseEvent): void {
    $event.preventDefault();
    $event.stopPropagation();

    this.activeValue = DEFAULT_FILTER_VALUE;
  }
}
