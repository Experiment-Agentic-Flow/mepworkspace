import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import {
  manufacturerFilters,
  materialFilters,
  productFilters,
  FilterItem,
  FiltersType,
  FILTER_INITIAL_STATE,
  FILTERS_TYPES,
  categoriesFilters,
  installTypeFilters,
} from '@hcworkspace/vendorweb3d/search/model';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-filters',
  templateUrl: './filters.component.html',
  styleUrl: './filters.component.scss',
})
export class FiltersComponent implements OnInit, OnChanges {
  @Input() columns: number;
  @Input() itemWidth: number;
  @Input() margin: number;
  filtersData = [
    { type: 'manufacturer', data: manufacturerFilters },
    { type: 'categories', data: categoriesFilters },
    { type: 'material', data: materialFilters },
    { type: 'installType', data: installTypeFilters },
    { type: 'product', data: productFilters },
  ];
  filters: FiltersType;
  defaultValue: FilterItem;
  showClearBtn = false;
  containerWidth: number;

  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.columns) {
      this.calculateContainerWidth();
    }
  }

  ngOnInit() {
    this.searchFacade.filters$.subscribe((filters) => {
      this.filters = filters;
      this.showClearBtn = !this.checkAllTypesHaveDefault();
    });
  }

  checkAllTypesHaveDefault(): boolean {
    return FILTERS_TYPES.every((type) => this.filters[type].id === 1);
  }

  onValueChanged({ value }: DxSelectBoxTypes.ValueChangedEvent, type: string) {
    const filterObject = this.filtersData.find((filter) => filter.type === type);
    const selectedData = filterObject ? filterObject.data[value - 1] : null;
    if (selectedData) {
      const filtersModified: FiltersType = {
        ...this.filters,
        [type]: selectedData,
      };
      this.searchFacade.setFilters(filtersModified);
    }
  }

  clearFilters() {
    const filtersModified: FiltersType = {
      ...FILTER_INITIAL_STATE,
    };
    this.searchFacade.setFilters(filtersModified);
  }

  calculateContainerWidth() {
    this.containerWidth = this.columns * this.itemWidth + this.margin * (this.columns - 1);
  }
}
