import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import {
  FilterItem,
  FILTER_INITIAL_STATE,
  FILTERS_TYPES,
  FiltersState,
  FilterData,
  Filters,
} from '@hcworkspace/vendorweb3d/search/model';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Subject, takeUntil } from 'rxjs';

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

  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.columns) {
      this.calculateContainerWidth();
    }
  }

  ngOnInit() {
    this.subscribeToFiltersData();
    this.subscribeToFiltersState();
  }

  onValueChanged({ value }: DxSelectBoxTypes.ValueChangedEvent, type: string): void {
    const selectedData = this.getSelectedData(type, value);
    if (selectedData) {
      this.updateFiltersState(type, selectedData);
    }
  }

  clearFilters(): void {
    this.searchFacade.setFiltersState({ ...FILTER_INITIAL_STATE });
  }

  getSelectedData(type: string, value: string): string | null {
    const filterObject = this.filtersData.find((filter) => filter.type === type);
    return filterObject ? filterObject.data.find((filter) => filter.key === value)?.key : null;
  }

  private subscribeToFiltersData(): void {
    this.searchFacade.filtersData$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersData) => {
      this.filtersData = this.filtersAdapter(filtersData);
    });
  }

  private subscribeToFiltersState(): void {
    this.searchFacade.filtersState$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersState) => {
      this.filtersState = filtersState;
      this.showClearBtn = !this.checkAllTypesHaveDefault();
    });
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
      key: 'all',
      field: `All ${capitalizedKey}`,
      value: `${capitalizedKey}: All`,
    });

    return data;
  }

  private checkAllTypesHaveDefault(): boolean {
    return FILTERS_TYPES.every((type) => this.filtersState[type] === 'all');
  }

  private updateFiltersState(type: string, selectedData: string): void {
    const filtersModified: FiltersState = {
      ...this.filtersState,
      [type]: selectedData,
    };
    this.searchFacade.setFiltersState(filtersModified);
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
