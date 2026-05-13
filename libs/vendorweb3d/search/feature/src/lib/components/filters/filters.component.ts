import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FilterItem,
  FILTERS_TYPES,
  FilterData,
  Filters,
  DEFAULT_FILTER_VALUE,
  FERGUSON_FEATURED_LABEL,
  MIN_OPTIONS_TO_ENABLE_FILTER,
  SubFiltersItem,
  ManufacturerSubFiltersItem,
} from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Subject, takeUntil } from 'rxjs';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss'],
  standalone: false
})
export class FiltersComponent implements OnInit, OnDestroy {
  filtersData: FilterData[];
  showClearBtn = false;
  showCategories = false;
  fergusonFilter = false;
  defaultFilters: Filters = {
    categories: [],
    manufacturers: [],
    materials: [],
    installTypes: [],
    productTypes: [],
    materialSchedule: [],
    pressureClass: [],
  };
  readonly minOptions = MIN_OPTIONS_TO_ENABLE_FILTER;
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private readonly searchFacade: Vendorweb3dSearchFacade,
    private readonly queryParamsService: QueryParamsService,
    private readonly searchControlService: SearchControlService,
    private readonly activatedRoute: ActivatedRoute
  ) {}

  ngOnInit() {
    this.subscribeToFiltersData();
    this.subscribeToQueryParams();
  }

  subscribeToFiltersData(): void {
    this.searchFacade.filtersData$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersData) => {
      const filters = filtersData || this.defaultFilters;

      if (!filtersData) {
        const routeParams = Object.keys(this.activatedRoute.snapshot.queryParams);
        const hasSavedParams = FILTERS_TYPES.some((filterParam) => routeParams.includes(filterParam));

        if (hasSavedParams) this.clearFilters();
      }

      this.filtersData = this.filtersAdapter(filters);
    });
  }

  subscribeToQueryParams(): void {
    this.activatedRoute.queryParams.subscribe((params) => {
      this.showCategories = params['showCategories'];
      this.fergusonFilter = params[FERGUSON_FEATURED_LABEL];
      this.showClearBtn = FILTERS_TYPES.some((type) => type in params);
    });
  }

  switchFergusonFilter(value: boolean): void {
    this.fergusonFilter = value;
    this.searchControlService.setIgnoreToggle(false);
    if (this.fergusonFilter) {
      this.queryParamsService.setFilterQuery(FERGUSON_FEATURED_LABEL, this.fergusonFilter);
    } else {
      this.queryParamsService.removeQueryParams([FERGUSON_FEATURED_LABEL]);
    }
  }

  clearFilters(): void {
    this.searchControlService.setIgnoreToggle(false);
    this.queryParamsService.removeQueryParams(FILTERS_TYPES);
    this.showClearBtn = false;
  }

  getSelectedData(type: string, value: string): string | null {
    const filterObject = this.filtersData.find((filter) => filter.type === type);
    return filterObject ? filterObject.data.find((filter) => filter.key === value)?.key : null;
  }

  private filtersAdapter(filters: Filters): FilterData[] {
    return Object.keys(filters).map((key) => this.createFilterData(key, filters[key as keyof Filters]));
  }

  private createFilterData(type: string, items: SubFiltersItem[]): FilterData {
    const capitalizedKey = this.capitalizeFirstLetter(type);
    const normalizedItems = type === 'manufacturers'
      ? (items as ManufacturerSubFiltersItem[]).map((item) => ({ ...item, name: item.alternativeName }))
      : items;
    const data = this.createFilterItems(capitalizedKey, normalizedItems);

    return {
      type: type,
      data: data,
    };
  }

  private createFilterItems(capitalizedKey: string, items: SubFiltersItem[]): FilterItem[] {
    const data: FilterItem[] = items.map((item: SubFiltersItem) => ({
      key: item.value,
      field: item.name,
      value: `${capitalizedKey}: ${item.name}`,
    }));

    data.sort((a, b) => a.field.localeCompare(b.field));

    data.unshift({
      key: DEFAULT_FILTER_VALUE,
      field: `All ${capitalizedKey}`,
      value: `${capitalizedKey}: All`,
    });

    return data;
  }

  private capitalizeFirstLetter(string: string): string {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
