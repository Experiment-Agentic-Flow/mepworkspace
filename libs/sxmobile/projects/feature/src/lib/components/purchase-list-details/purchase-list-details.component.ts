import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { DeviceWidth, ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { Urls } from '../../assets/constants/project.constants';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import {
  CheckboxDropdownConfig,
  FacetsItem,
  FilterItemState,
  FilterType,
  IndustryType,
  PresetList,
  ProductTileType,
  Property,
  PurchaseList,
  SearchLoadTypes,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { ToggleConfigItem } from '@hcworkspace/sxmobile/shared/feature';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'mep-purchase-list-details',
  templateUrl: './purchase-list-details.component.html',
  styleUrl: './purchase-list-details.component.scss',
  standalone: false
})
export class PurchaseListDetailsComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  private innerWidth: number;
  cardView = true;
  mobileView = window.innerWidth < DeviceWidth.cardViewMobileMaxWidth;
  private selectedProject: ProcurementProject;
  private selectedSortOrder: SortOrder;
  private sortAscTxt = 'Sort by: A to Z';
  private sortDescTxt = 'Sort by: Z to A';
  breadCrumbs$: Observable<Breadcrumb[]>;
  dropdownButtons: CheckboxDropdownConfig[] = [
    {
      text: Property.CAT,
      id: FilterType.Commodity,
      items: [],
      dropdownOpen: false,
      loading: false,
    },
    {
      text: Property.M,
      id: FilterType.Material,
      items: [],
      dropdownOpen: false,
      loading: false,
    },
    {
      text: Property.S,
      id: FilterType.Size,
      items: [],
      dropdownOpen: false,
      loading: false,
    },
    {
      text: Property.MAN,
      id: FilterType.Manufacturer,
      items: [],
      dropdownOpen: false,
      loading: false,
    },
    {
      text: 'Item Type',
      id: FilterType.ItemType,
      items: [],
      dropdownOpen: false,
      loading: false,
    },
  ];

  get isClearFiltersButtonVisible() {
    return this.dropdownButtons.some((dropdown) => dropdown.items.some((item) => item.active));
  }

  totalItems$: Observable<number>;
  toggleConfigs: ToggleConfigItem[] = [
    {
      active: true,
      btnId: 'cardViewBtn',
      stylingMode: 'outlined',
      class: 'mobile-btn-outlined',
      type: 'default',
      height: '48px',
      width: '48px',
      imgWhite: '/assets/icons/icon-card-view-white.svg',
      imgBlack: '/assets/icons/icon-card-view-black.svg',
    },
    {
      active: false,
      btnId: 'listViewBtn',
      stylingMode: 'outlined',
      class: 'mobile-btn-outlined',
      type: 'default',
      height: '48px',
      width: '48px',
      imgWhite: '/assets/icons/icon-list-view-white.svg',
      imgBlack: '/assets/icons/icon-list-view-black.svg',
    },
  ];
  toggleVisible = false;
  showSpinner: boolean = false;
  selectedList: PurchaseList | PresetList;
  industrySwitcherVisible = false;
  selectedIndustry: IndustryType;
  productsLength: number;
  totalPages: number;
  searchText = '';
  items: ProductItem[];
  paginationDetails = {
    totalPages: 0,
    totalItems: 0,
    pageNumber: 1,
    pageSize: 100,
  };
  private filterState: FilterItemState[];

  get industryFirstBtn() {
    return this.selectedIndustry === IndustryType.E ? IndustryType.E : IndustryType.P;
  }

  get industrySecondBtn() {
    return this.selectedIndustry === IndustryType.P ? IndustryType.E : IndustryType.P;
  }

  get sortFirstBtn() {
    return this.selectedSortOrder === SortOrder.ASC ? SortOrder.ASC : SortOrder.DESC;
  }

  get sortSecondBtn() {
    return this.selectedSortOrder === SortOrder.DESC ? SortOrder.ASC : SortOrder.DESC;
  }

  get sortFirstBtnTxt() {
    return this.selectedSortOrder === SortOrder.ASC ? this.sortAscTxt : this.sortDescTxt;
  }

  get sortSecondBtnTxt() {
    return this.selectedSortOrder === SortOrder.DESC ? this.sortAscTxt : this.sortDescTxt;
  }

  get isPaginationVisible() {
    return this.items?.length && this.paginationDetails.totalItems > this.items?.length;
  }

  get getMaxHeight(): string {
    const offset = this.isPaginationVisible ? 330 : 285;

    return `calc(100dvh - ${offset}px)`;
  }

  constructor(private projectsFacade: SxmobileProjectsFacade) {}

  ngOnInit() {
    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
    this.toggleVisible = this.isToggleVisible();
    this.projectsFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });
    this.setBreadcrumbs();
    this.setIndustry();

    this.totalItems$ = this.projectsFacade.allProductsTotalItems$;
    this.projectsFacade.getProductsItemsLength$
      .pipe(
        filter((length) => length !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((length) => {
        this.productsLength = length;
      });
    this.projectsFacade.allProductsTotalPages$
      .pipe(
        filter((totalPages) => totalPages !== undefined && totalPages !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((totalPages) => {
        this.totalPages = totalPages;
      });
    this.projectsFacade.isLoadProductsLoadStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = true;
    });
    this.projectsFacade.isLoadProductsSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.updateChildFilters();
    });

    this.projectsFacade.isLoadProductsFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
    });

    this.projectsFacade.isUpdateChildFiltersFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => this.handleChildFiltersUpdateFailure());

    this.projectsFacade.isUpdateChildFiltersEmptyResponse$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => this.handleChildFiltersUpdateFailure());

    this.projectsFacade.isRefreshProductsTriggered$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.productsLength = 0;
    });

    this.projectsFacade.searchText$
      .pipe(
        filter((searchText) => searchText !== undefined && searchText !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((searchText) => {
        this.searchText = searchText;
        this.loadProducts();
      });

    this.projectsFacade.selectedSortOrder$.pipe(takeUntil(this.unsubscribe$)).subscribe((sortOrder: SortOrder) => {
      this.selectedSortOrder = sortOrder;
    });
    this.subscribeToProducts();
    this.subscribeOnDropdowns();
  }

  subscribeToProducts(): void {
    this.projectsFacade.allProducts$.pipe(takeUntil(this.unsubscribe$)).subscribe((products) => {
      if (products?.items?.length) {
        this.items = products.items;

        this.paginationDetails.pageNumber = products?.pageNumber;
        this.paginationDetails.pageSize = products?.pageSize;
        this.paginationDetails.totalPages = products?.totalPages;
        this.paginationDetails.totalItems = products?.totalItems;
      } else {
        this.items = [];
      }
    });
  }

  subscribeOnDropdowns() {
    this.projectsFacade.getFilterState$.pipe(takeUntil(this.unsubscribe$)).subscribe((filterState) => {
      this.filterState = filterState;
    });
    const drodpdowns = [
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
    drodpdowns.forEach((drodpdown) => {
      drodpdown.items$?.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
        if (items?.length) {
          const index = this.dropdownButtons.findIndex((item) => item.id === drodpdown.id);
          if (index > -1) {
            this.dropdownButtons[index].items = items;
            this.dropdownButtons[index].loading = false;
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
      this.dropdownButtons[this.dropdownButtons.findIndex((item) => item.id === filter.type)].loading = true;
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
    this.dropdownButtons.forEach((item) => (item.loading = false));
  }

  ngAfterViewInit() {
    this.projectsFacade.navigateFromProductDetails$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((navigateFromProductDetails: boolean) => {
        if (navigateFromProductDetails) {
          this.setProductsGridConfig();
        } else {
          this.setProductsGridConfig();
          this.loadProducts();
        }
      });
  }

  setBreadcrumbs() {
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProject = project;

      this.projectsFacade.setProjectBreadcrumbs([
        {
          id: 'projects',
          name: 'Projects',
          path: Urls.projects,
        },
        {
          id: 'projectName',
          name: this.selectedProject?.projectName,
          path: `${Urls.projects}/${this.selectedProject?.id}`,
        },
        {
          id: 'purchaseList',
          name: this.selectedList?.name,
          path: `${this.selectedProject?.id}/${Urls.purchaseList}/${this.selectedList?.id}`,
        },
      ]);
    });
  }

  setIndustry() {
    this.projectsFacade.selectedPresetListsIndustry$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((industry: IndustryType) => {
        this.selectedIndustry = industry;
      });

    this.projectsFacade.presetListsIndustries$.pipe(takeUntil(this.unsubscribe$)).subscribe((industries: string[]) => {
      if (industries?.length > 1) {
        this.industrySwitcherVisible = true;
      }
    });
  }

  onItemSelected($event: number) {
    this.projectsFacade.projectBreadcrumbsChanged($event);
  }

  sortDirectionChanged($event: SortOrder) {
    this.projectsFacade.changeSelectedSortOrder($event);
    this.loadProducts();
  }

  handleIndustryChange($event: IndustryType) {
    this.projectsFacade.changeSelectedIndustry($event);
    this.loadProducts();
  }

  handleDropdownBtnClick(item: FacetsItem[], dropdownId: FilterType) {
    this.projectsFacade.applyDropdownFilter(item, dropdownId);
    this.loadProducts();
  }

  handleDropdownToggle(isActive: boolean, dropdownId: FilterType) {
    this.projectsFacade.toggleDropdownOptions(isActive, dropdownId);
  }

  changeDropdownOpen(dropdownOpen: boolean, dropdownId: string) {
    const index = this.dropdownButtons.findIndex((item) => item.id === dropdownId);
    if (index > -1) {
      this.dropdownButtons[index].dropdownOpen = dropdownOpen;
    }
  }

  handleToggleChange($event: string) {
    this.cardView = $event === this.toggleConfigs[0].btnId;
  }

  loadProducts(): void {
    //reset page number always to the first page
    this.paginationDetails.pageNumber = 1;

    this.projectsFacade.loadProducts(
      SearchLoadTypes.New,
      this.searchText,
      this.paginationDetails.pageSize,
      this.paginationDetails.pageNumber
    );
  }

  setProductsGridConfig() {
    this.mobileView = window.innerWidth < DeviceWidth.cardViewMobileMaxWidth;
  }

  isToggleVisible() {
    this.innerWidth = window.innerWidth;
    return this.innerWidth > DeviceWidth.mobileMaxWidth;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  clearAllFilters() {
    this.projectsFacade.clearAllFilters();
    this.loadProducts();
  }

  onPageChange(event: CustomEvent) {
    this.paginationDetails.pageNumber = event.detail;

    this.projectsFacade.loadProducts(
      SearchLoadTypes.Next,
      this.searchText,
      this.paginationDetails.pageSize,
      this.paginationDetails.pageNumber
    );
  }

  protected readonly ProductTileType = ProductTileType;
}
