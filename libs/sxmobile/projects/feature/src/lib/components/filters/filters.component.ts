import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FacetsItem, FilterConfig, FilterItemState, FilterType, Property } from '@hcworkspace/sxmobile/projects/model';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-filters',
  templateUrl: './filters.component.html',
  styleUrl: './filters.component.scss',
})
export class FiltersComponent {
  @Input() paginationDetails;
  @Input() searchText = '';
  @Output() loadProducts = new EventEmitter<boolean>();
  filterConfig: FilterConfig[] = [
    {
      text: Property.CAT,
      id: FilterType.Commodity,
      items: [],
      listOpen: false,
      loading: false,
    },
    {
      text: Property.M,
      id: FilterType.Material,
      items: [],
      listOpen: false,
      loading: false,
    },
    {
      text: Property.S,
      id: FilterType.Size,
      items: [],
      listOpen: false,
      loading: false,
    },
    {
      text: Property.MAN,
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
  showSpinner: boolean = false;
  private filterState: FilterItemState[];
  private readonly unsubscribe$ = new Subject<void>();

  get isClearFiltersButtonEnabled() {
    return this.filterConfig.some((config) => config.items.some((item) => item.active));
  }

  constructor(private projectsFacade: SxmobileProjectsFacade) {}

  ngOnInit() {
    this.projectsFacade.isLoadProductsSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.updateChildFilters();
    });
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
    if (!filters?.length) {
      this.showSpinner = false;
    }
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
    this.showSpinner = false;
    this.filterConfig.forEach((item) => (item.loading = false));
  }

  handleFilterBtnClick(item: FacetsItem[], configId: FilterType) {
    this.projectsFacade.applyFilter(item, configId);
    this.loadProducts.emit(true);
  }

  handleFilterToggle(isActive: boolean, configId: FilterType) {
    this.projectsFacade.toggleFilterOptions(isActive, configId);
  }

  changeFilterOpen(listOpen: boolean, configId: FilterType) {
    const index = this.filterConfig.findIndex((item) => item.id === configId);
    if (index > -1) {
      this.filterConfig[index].listOpen = listOpen;
    }
  }

  clearAllFilters() {
    this.projectsFacade.clearAllFilters();
    this.loadProducts.emit(true);
  }
}
