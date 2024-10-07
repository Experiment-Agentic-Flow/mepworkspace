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
import { Subject, take, takeUntil } from 'rxjs';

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

  onValueChanged({ value }: DxSelectBoxTypes.ValueChangedEvent, type: string) {
    const selectedData = this.getSelectedData(type, value);
    if (selectedData) {
      this.updateFiltersState(type, selectedData);
    }
  }

  clearFilters() {
    this.searchFacade.setFiltersState({ ...FILTER_INITIAL_STATE });
  }

  private subscribeToFiltersData() {
    this.searchFacade.filtersData$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersData) => {
      this.filtersData = this.filtersAdapter(filtersData);
    });
  }

  private subscribeToFiltersState() {
    this.searchFacade.filtersState$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersState) => {
      this.filtersState = filtersState;
      this.showClearBtn = !this.checkAllTypesHaveDefault();
    });
  }

  private filtersAdapter(filters: Filters): FilterData[] {
    return Object.keys(filters).map((key) => {
      const items = filters[key as keyof Filters];
      const capitalizedKey = this.capitalizeFirstLetter(key);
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

      return {
        type: key,
        data: data,
      };
    });
  }

  private checkAllTypesHaveDefault(): boolean {
    return FILTERS_TYPES.every((type) => this.filtersState[type] === 'all');
  }

  private getSelectedData(type: string, value: string): string | null {
    const filterObject = this.filtersData.find((filter) => filter.type === type);
    return filterObject ? filterObject.data.find((filter) => filter.key === value)?.key : null;
  }

  private updateFiltersState(type: string, selectedData: string) {
    const filtersModified: FiltersState = {
      ...this.filtersState,
      [type]: selectedData,
    };
    this.searchFacade.setFiltersState(filtersModified);
  }

  private calculateContainerWidth() {
    this.containerWidth = this.columns * this.itemWidth + this.margin * (this.columns - 1);
  }

  private capitalizeFirstLetter(string: string): string {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
