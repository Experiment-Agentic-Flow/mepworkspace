import { Component, Input, OnInit } from '@angular/core';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { DEFAULT_FILTER_VALUE, FilterItem } from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-filter-item',
  templateUrl: './filter-item.component.html',
  styleUrl: './filter-item.component.scss',
})
export class FilterItemComponent implements OnInit {
  @Input() filters: FilterItem[];
  @Input() filterType: string;
  isExpanded = false;
  activeValue: string;
  protected readonly DEFAULT_FILTER_VALUE = DEFAULT_FILTER_VALUE;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private queryParamsService: QueryParamsService,
    private searchControlService: SearchControlService
  ) {}

  ngOnInit() {
    this.subscribeToQueryParams();
  }

  subscribeToQueryParams(): void {
    this.searchFacade.filtersState$.subscribe((filterState) => {
      const filterValue = filterState[this.filterType];
      const issetFilter = this.filters.find((filter) => filter.key === filterValue);
      this.activeValue = issetFilter ? filterValue : DEFAULT_FILTER_VALUE;
    });
  }

  onValueChanged(selectEvent: DxSelectBoxTypes.ValueChangedEvent) {
    this.searchControlService.setIgnoreToggle(false);
    selectEvent.event.stopPropagation();
    this.queryParamsService.setFilterQuery(
      this.filterType,
      selectEvent.value === DEFAULT_FILTER_VALUE ? null : selectEvent.value
    );
  }

  onOpened() {
    this.isExpanded = true;
  }

  onClosed() {
    this.isExpanded = false;
  }
}
