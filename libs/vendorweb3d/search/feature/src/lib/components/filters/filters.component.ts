import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import {
  FilterItem,
  FILTERS_TYPES,
  FilterData,
  Filters,
  DEFAULT_FILTER_VALUE,
  FERGUSON_FEATURED_LABEL,
} from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Subject, takeUntil } from 'rxjs';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { ActivatedRoute } from '@angular/router';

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
  showClearBtn = false;
  containerWidth: number;
  fergusonFilter = false;
  private unsubscribe = new Subject<void>();

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private queryParamsService: QueryParamsService,
    private searchControlService: SearchControlService,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.columns) {
      this.calculateContainerWidth();
    }
  }

  ngOnInit() {
    this.subscribeToFiltersData();
    this.subscribeToQueryParams();
  }

  subscribeToFiltersData(): void {
    this.searchFacade.filtersData$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersData) => {
      this.filtersData = this.filtersAdapter(filtersData);
    });
  }

  subscribeToQueryParams(): void {
    this.activatedRoute.queryParams.subscribe((params) => {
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
