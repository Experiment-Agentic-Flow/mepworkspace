import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { FacetsItem, FilterConfig, FilterItemState, FilterType } from '@hcworkspace/sxmobile/projects/model';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-filters-popup-content',
  templateUrl: './filters-popup-content.component.html',
  styleUrl: './filters-popup-content.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FiltersPopupContentComponent {
  @Input() paginationDetails;
  @Input() searchText = '';
  @Output() loadProducts = new EventEmitter<boolean>();
  filterConfig: FilterConfig[] = [
    {
      text: FilterType.Commodity,
      id: FilterType.Commodity,
      items: [],
      listOpen: false,
      loading: false,
    },
    {
      text: FilterType.Material,
      id: FilterType.Material,
      items: [],
      listOpen: false,
      loading: false,
    },
    {
      text: FilterType.Size,
      id: FilterType.Size,
      items: [],
      listOpen: false,
      loading: false,
    },
    {
      text: FilterType.Manufacturer,
      id: FilterType.Manufacturer,
      items: [],
      listOpen: false,
      loading: false,
    },
    {
      text: 'Item Type',
      id: FilterType.ItemType,
      items: [],
      listOpen: false,
      loading: false,
    },
  ];
  private filterState: FilterItemState[];
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private readonly projectsFacade: SxmobileProjectsFacade) {}

  ngOnInit() {
    this.projectsFacade.isUpdateChildFiltersFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => this.handleChildFiltersUpdateFailure());

    this.projectsFacade.isUpdateChildFiltersEmptyResponse$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => this.handleChildFiltersUpdateFailure());
    this.subscribeOnFilters();
  }

  subscribeOnFilters() {
    this.projectsFacade.getFilterState$.pipe(takeUntil(this.unsubscribe$)).subscribe((filterState) => {
      this.filterState = filterState;
    });
    const configs = [
      {
        id: FilterType.Commodity,
        items$: this.projectsFacade.getFacetsCommodity$,
      },
      {
        id: FilterType.Material,
        items$: this.projectsFacade.getFacetsMaterial$,
      },
      {
        id: FilterType.Size,
        items$: this.projectsFacade.getFacetsSize$,
      },
      {
        id: FilterType.Manufacturer,
        items$: this.projectsFacade.getFacetsManufacturer$,
      },
      {
        id: FilterType.ItemType,
        items$: this.projectsFacade.getFacetsItemType$,
      },
    ];
    configs.forEach((config) => {
      config.items$?.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
        if (items?.length) {
          const index = this.filterConfig.findIndex((item) => item.id === config.id);
          if (index > -1) {
            this.filterConfig[index].items = items;
            this.filterConfig[index].loading = false;
          }
        }
      });
    });
  }

  updateChildFilters() {
    const filters = this.filterState?.filter((item) => item.shouldUpdate && item.type);
    filters?.forEach((filter) => {
      let parentFilters;
      const targetIndex = [...this.filterState].map((item) => item.type).indexOf(filter.type);
      this.filterConfig[this.filterConfig.findIndex((item) => item.id === filter.type)].loading = true;
      if (targetIndex > -1) {
        parentFilters = [...this.filterState].slice(0, targetIndex).map((item) => item.type);
      }
      this.projectsFacade.updateChildFilters(
        filter.type,
        parentFilters,
        this.searchText,
        this.paginationDetails.pageSize,
        this.paginationDetails.pageNumber
      );
    });
  }

  handleChildFiltersUpdateFailure() {
    this.filterConfig.forEach((item) => (item.loading = false));
  }

  applyFilterOption(items: FacetsItem[], filterType: FilterType) {
    this.projectsFacade.applyFilterOption(items, filterType);
    this.loadProducts.emit(true);
    this.updateChildFilters();
  }

  applyAllFilterOptions(isActive: boolean, filterType: FilterType) {
    this.projectsFacade.applyAllFilterOptions(isActive, filterType);
    this.loadProducts.emit(true);
    this.updateChildFilters();
  }

  changeFilterOpen(listOpen: boolean, filterType: FilterType) {
    const index = this.filterConfig.findIndex((item) => item.id === filterType);
    if (index > -1) {
      this.filterConfig[index].listOpen = listOpen;
    }
  }

  clearAllFilters() {
    this.projectsFacade.clearAllFilters();
    this.loadProducts.emit(true);
    this.updateChildFilters();
  }
}
