import { Component, OnInit } from '@angular/core';
import {
  fittingFilters,
  manufacturerFilters,
  productLineFilters,
  materialFilters,
  classScheduleFilters,
  installTypeFilters,
  fileFormatFilters,
  productFilters,
  FilterItem,
  FiltersType,
  FILTER_INITIAL_STATE,
  FILTERS_TYPES,
} from '@hcworkspace/vendorweb3d/search/model';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-filters',
  templateUrl: './filters.component.html',
  styleUrl: './filters.component.scss',
})
export class FiltersComponent implements OnInit {
  filtersData = [
    { type: 'fitting', data: fittingFilters },
    { type: 'manufacturer', data: manufacturerFilters },
    { type: 'productLine', data: productLineFilters },
    { type: 'material', data: materialFilters },
    { type: 'classSchedule', data: classScheduleFilters },
    { type: 'installType', data: installTypeFilters },
    { type: 'fileFormat', data: fileFormatFilters },
    { type: 'product', data: productFilters },
  ];
  filters: FiltersType;
  defaultValue: FilterItem;
  showClearBtn = false;

  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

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
}
