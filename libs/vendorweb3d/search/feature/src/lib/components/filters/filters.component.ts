import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import {
  FilterItem,
  FILTER_INITIAL_STATE,
  FILTERS_TYPES,
  FiltersState,
  FilterData,
  Filters,
  DEFAULT_FILTER_VALUE,
} from '@hcworkspace/vendorweb3d/search/model';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss'],
})
export class FiltersComponent implements OnInit, OnChanges {
  @Input() columns: number;
  @Input() itemWidth: number;
  @Input() margin: number;
  filtersData: FilterData[];
  filtersState: FiltersState;
  showClearBtn = false;
  containerWidth: number;
  private unsubscribe = new Subject<void>();

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private router: Router
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.columns) {
      this.calculateContainerWidth();
    }
  }

  ngOnInit() {
    this.subscribeToFiltersData();
    this.subscribeToFiltersState();
  }

  subscribeToFiltersData(): void {
    this.searchFacade.filtersData$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersData) => {
      this.filtersData = this.filtersAdapter(filtersData);
    });
  }

  subscribeToFiltersState(): void {
    this.searchFacade.filtersState$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersState) => {
      this.filtersState = filtersState;
      this.showClearBtn = !this.checkAllTypesHaveDefault();
    });
  }

  onValueChanged({ value }: DxSelectBoxTypes.ValueChangedEvent, type: string): void {
    const selectedData = this.getSelectedData(type, value);
    if (selectedData) {
      this.updateFiltersState(type, selectedData);
    }
  }

  clearFilters(): void {
    this.clearQueryParams();
    this.searchFacade.setFiltersState({ ...FILTER_INITIAL_STATE });
  }

  clearQueryParams(): void {
    const queryParams = { ...this.router.routerState.snapshot.root.queryParams };

    FILTERS_TYPES.forEach((type) => {
      if (queryParams[type]) {
        delete queryParams[type];
      }
    });

    this.router.navigate([], { queryParams });
  }

  getSelectedData(type: string, value: string): string | null {
    const filterObject = this.filtersData.find((filter) => filter.type === type);
    return filterObject ? filterObject.data.find((filter) => filter.key === value)?.key : null;
  }

  private filtersAdapter(filters: Filters): FilterData[] {
    return Object.keys(filters).map((key) => this.createFilterData(key, filters[key as keyof Filters]));
  }

  private createFilterData(type: string, items: string[]): FilterData {
    const capitalizedKey = this.capitalizeFirstLetter(type);
    const data = this.createFilterItems(capitalizedKey, items);

    return {
      type: type,
      data: data,
    };
  }

  private createFilterItems(capitalizedKey: string, items: string[]): FilterItem[] {
    const data: FilterItem[] = items.map((item: string) => ({
      key: item,
      field: item,
      value: `${capitalizedKey}: ${item}`,
    }));

    data.unshift({
      key: DEFAULT_FILTER_VALUE,
      field: `All ${capitalizedKey}`,
      value: `${capitalizedKey}: All`,
    });

    return data;
  }

  private checkAllTypesHaveDefault(): boolean {
    return FILTERS_TYPES.every((type) => this.filtersState[type] === DEFAULT_FILTER_VALUE);
  }

  private updateFiltersState(type: string, selectedData: string): void {
    if (selectedData === DEFAULT_FILTER_VALUE) {
      this.router.navigate([], {
        queryParams: { [type]: null },
        queryParamsHandling: 'merge',
      });
    } else {
      this.router.navigate([], {
        queryParams: { [type]: selectedData },
        queryParamsHandling: 'merge',
      });
    }
  }

  private calculateContainerWidth(): void {
    this.containerWidth = this.columns * this.itemWidth + this.margin * (this.columns - 1);
  }

  private capitalizeFirstLetter(string: string): string {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
