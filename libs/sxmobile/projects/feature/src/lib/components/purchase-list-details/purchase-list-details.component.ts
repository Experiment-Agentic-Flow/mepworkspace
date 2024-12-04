import { AfterViewInit, Component, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DeviceWidth } from '@hcworkspace/sxmobile/shared/model';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import {
  CheckboxDropdownConfig,
  FacetsItem,
  IndustryType,
  PresetList,
  PurchaseList,
  SearchLoadTypes,
  SortOrder,
  UpdateFacets,
} from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { ToggleConfigItem } from '@hcworkspace/sxmobile/shared/feature';
import { filter } from 'rxjs/operators';
import { ProductsGridComponent } from '../product-grid/products-grid.component';
import { ProductListScrollService } from '../../services/product-list-scroll.service';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'mep-purchase-list-details',
  templateUrl: './purchase-list-details.component.html',
  styleUrl: './purchase-list-details.component.scss',
})
export class PurchaseListDetailsComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('productsGrid') productsGrid: ProductsGridComponent;
  private readonly unsubscribe$ = new Subject<void>();
  private innerWidth: number;
  private cardView = true;
  private mobileView = window.innerWidth < DeviceWidth.cardViewMobileMaxWidth;
  private selectedProject: ProcurementProject;
  private selectedSortOrder: SortOrder;
  private sortAscTxt = 'Sort by: A to Z';
  private sortDescTxt = 'Sort by: Z to A';
  breadCrumbs$: Observable<Breadcrumb[]>;
  totalItems$: Observable<number>;
  commodityFilters: FacetsItem[] = [];
  materialDropdown: CheckboxDropdownConfig;
  sizeDropdown: CheckboxDropdownConfig;
  toggleConfigs: ToggleConfigItem[] = [
    {
      active: true,
      btnId: 'cardViewBtn',
      stylingMode: 'outlined',
      class: 'mobile-btn-outlined',
      type: 'default',
      height: '48px',
      width: '48px',
      imgWhite: '/assets/images/card-view-white.svg',
      imgBlack: '/assets/images/card-view-black.svg',
    },
    {
      active: false,
      btnId: 'listViewBtn',
      stylingMode: 'outlined',
      class: 'mobile-btn-outlined',
      type: 'default',
      height: '48px',
      width: '48px',
      imgWhite: '/assets/images/list-view-white.svg',
      imgBlack: '/assets/images/list-view-black.svg',
    },
  ];
  toggleVisible = false;
  showSpinner: boolean = false;
  selectedList: PurchaseList | PresetList;
  industrySwitcherVisible = false;
  selectedIndustry: IndustryType;
  productsLength: number;
  totalPages: number;
  pageNumber = 1;
  searchText = '';
  totalResultCount: number;
  updateFacets: UpdateFacets = {
    updateCommodity: true,
    updateMaterial: true,
    updateSize: true,
  };
  private activeCommodity: boolean;
  private items: ProductItem[];
  private scrollEnd$ = new Subject<boolean>();
  private resize$ = new Subject<boolean>();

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

  get isClearFiltersButtonVisible() {
    const areAllMaterialItemsSelected = this.materialDropdown?.items?.every((item) => item.active);
    const areAllSizeItemsSelected = this.sizeDropdown?.items?.every((item) => item.active);
    const isMaterialFilterActive = this.materialDropdown && !areAllMaterialItemsSelected;
    const isSizeFilterActive = this.sizeDropdown && !areAllSizeItemsSelected;
    const isCommodityFilterActive = this.commodityFilters.some((item) => item.active);

    return isCommodityFilterActive || isMaterialFilterActive || isSizeFilterActive;
  }

  constructor(
    private projectsFacade: SxmobileProjectsFacade,
    private productListScrollService: ProductListScrollService
  ) {}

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
    });
    this.projectsFacade.isLoadProductsFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
    });
    this.projectsFacade.isRefreshProductsTriggered$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.productsLength = 0;
    });
    this.projectsFacade.dropdownButtons$.pipe(takeUntil(this.unsubscribe$)).subscribe((dropdownButtons) => {
      this.materialDropdown = dropdownButtons[0];
      this.sizeDropdown = dropdownButtons[1];
    });
    this.projectsFacade.searchText$
      .pipe(
        filter((searchText) => searchText !== undefined && searchText !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((searchText) => {
        this.searchText = searchText;
        if (this.productsGrid) {
          this.updateFacets = {
            updateCommodity: true,
            updateMaterial: true,
            updateSize: true,
          };
          this.loadProducts();
        }
      });
    this.projectsFacade.selectedSortOrder$.pipe(takeUntil(this.unsubscribe$)).subscribe((sortOrder: SortOrder) => {
      this.selectedSortOrder = sortOrder;
    });
    this.projectsFacade.getActiveCommodity$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((commodityFilters: string[]) => {
        this.activeCommodity = !!commodityFilters?.length;
      });

    this.projectsFacade.commodity$.pipe(takeUntil(this.unsubscribe$)).subscribe((commodityFilters: FacetsItem[]) => {
      this.commodityFilters = commodityFilters;
    });

    this.subscribeToProducts();
    this.subscribeOnScrollAndResize();
  }

  subscribeToProducts(): void {
    this.projectsFacade.allProducts$.pipe(takeUntil(this.unsubscribe$)).subscribe((products) => {
      if (this.productsGrid && products?.items?.length) {
        this.productsGrid.items = products.items;
        this.totalResultCount = products.totalItems;
        this.productsGrid.initGrid();
      }
      this.items = products.items;
    });
  }

  ngAfterViewInit() {
    this.projectsFacade.navigateFromProductDetails$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((navigateFromProductDetails: boolean) => {
        if (this.productsGrid) {
          if (navigateFromProductDetails) {
            this.setProductsGridConfig();
            this.productsGrid.items = this.items;
            this.productsGrid.initGrid();
          } else {
            this.setProductsGridConfig();
            if (this.activeCommodity) {
              this.updateFacets = {
                updateCommodity: false,
                updateMaterial: false,
                updateSize: false,
              };
            }
            this.loadProducts();
          }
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
    this.updateFacets = {
      updateCommodity: false,
      updateMaterial: false,
      updateSize: false,
    };
    this.projectsFacade.changeSelectedSortOrder($event);
    this.loadProducts();
  }

  handleIndustryChange($event: IndustryType) {
    this.updateFacets = {
      updateCommodity: true,
      updateMaterial: true,
      updateSize: true,
    };
    this.projectsFacade.changeSelectedIndustry($event);
    this.loadProducts();
  }

  handleFilterButtonClick(button: FacetsItem) {
    if (this.searchText) {
      this.updateFacets = {
        updateCommodity: true,
        updateMaterial: true,
        updateSize: true,
      };
    } else {
      this.updateFacets = {
        updateCommodity: false,
        updateMaterial: true,
        updateSize: true,
      };
    }

    this.projectsFacade.setCommodityActive(button.value, !button.active);
    this.loadProducts();
  }

  handleDropdownBtnClick(item: FacetsItem[], dropdownId: string) {
    this.updateFacets = {
      updateCommodity: false,
      updateMaterial: false,
      updateSize: false,
    };
    this.projectsFacade.applyDropdownFilter(item, dropdownId);
    this.loadProducts();
  }

  handleDropdownToggle(isActive: boolean, dropdownId: string) {
    this.updateFacets = {
      updateCommodity: false,
      updateMaterial: false,
      updateSize: false,
    };
    this.projectsFacade.toggleDropdownOptions(isActive, dropdownId);
  }

  handleToggleChange($event: string) {
    this.cardView = $event === this.toggleConfigs[0].btnId;
    this.recalculateGrid();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    if (this.innerWidth !== window.innerWidth) {
      this.toggleVisible = this.isToggleVisible();
      this.resize$.next(true);
    }
  }

  subscribeOnScrollAndResize() {
    combineLatest([this.scrollEnd$, this.resize$])
      .pipe(
        filter(([scrollEnd, resize]) => scrollEnd && resize),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([scrollEnd, resize]) => {
        if (scrollEnd && resize) {
          this.scrollEnd$.next(false);
          this.resize$.next(false);
          this.recalculateGrid();
        }
      });
  }

  onScrollEnd() {
    this.scrollEnd$.next(true);
  }

  recalculateGrid(): void {
    const previousColumnValue = this.productsGrid.columns;
    this.setProductsGridConfig();

    if (this.productsGrid.columns !== previousColumnValue) {
      this.productListScrollService.init(
        this.productsGrid.config,
        this.productsGrid.items.length,
        this.productsGrid.columns
      );
      this.productsGrid.buildContainer();
      this.scrollToElementPosition(previousColumnValue);
    }
  }

  scrollToElementPosition(previousColumnValue: number): void {
    const calculateDiff = this.productsGrid.columns < previousColumnValue ? 1 : 0;
    const scrollToValue =
      (Math.floor(this.productsGrid.startIndex + calculateDiff) *
        (this.productsGrid.config.itemHeight + this.productsGrid.config.margin)) /
      this.productsGrid.columns;
    setTimeout(() => {
      this.productsGrid.productContainer.nativeElement.scrollTo(0, scrollToValue);
    });
  }

  onLoadNextProducts(): void {
    if (this.pageNumber >= this.totalPages) return;
    this.updateFacets = {
      updateCommodity: false,
      updateMaterial: false,
      updateSize: false,
    };
    this.pageNumber = this.pageNumber + 1;
    this.projectsFacade.loadProducts(
      SearchLoadTypes.Next,
      this.searchText,
      this.productsGrid.config.perPage,
      this.pageNumber,
      this.updateFacets
    );
  }

  loadProducts(): void {
    this.pageNumber = 1;
    this.productsGrid.resetGrid();
    this.projectsFacade.loadProducts(
      SearchLoadTypes.New,
      this.searchText,
      this.productsGrid.config.perPage,
      this.pageNumber,
      this.updateFacets
    );
  }

  setProductsGridConfig() {
    this.mobileView = window.innerWidth < DeviceWidth.cardViewMobileMaxWidth;
    this.productsGrid.config = {
      perPage: 0,
      itemHeight: 0,
      itemWidth: 0,
      rows: 0,
      margin: 0,
    };
    switch (true) {
      // card view mobile
      case this.mobileView:
        this.cardView = true;
        this.productsGrid.config.itemHeight = 312;
        this.productsGrid.config.itemWidth = window.innerWidth - 48;
        this.productsGrid.columns = 1;
        this.productsGrid.config.margin = 8;
        this.productsGrid.cardImageWrapperHeight = 162;
        this.productsGrid.mobileView = true;
        this.productsGrid.scrollPadding = 0;
        this.productsGrid.config.rows = 3;
        break;
      // card view
      case this.cardView && !this.mobileView:
        this.productsGrid.config.itemHeight = 336;
        this.productsGrid.config.itemWidth = 235;
        this.productsGrid.columns = window.innerWidth < 1000 ? (window.innerWidth < 767 ? 2 : 3) : 4;
        this.productsGrid.config.margin = 8;
        this.productsGrid.cardImageWrapperHeight = 185;
        this.productsGrid.mobileView = false;
        this.productsGrid.scrollPadding = 18;
        if (window.innerHeight > 1180) {
          this.productsGrid.config.rows = 3;
        } else {
          this.productsGrid.config.rows = 2;
        }
        break;
      // list view
      case !this.cardView && !this.mobileView:
        this.productsGrid.config.itemHeight = 116;
        this.productsGrid.config.itemWidth = window.innerWidth < 1024 ? window.innerWidth - 38 : 1024 - 38;
        this.productsGrid.columns = 1;
        this.productsGrid.config.margin = 4;
        this.productsGrid.cardImageWrapperHeight = 0;
        this.productsGrid.mobileView = false;
        this.productsGrid.scrollPadding = 0;
        this.productsGrid.config.rows = 10;
        break;
      default:
        break;
    }
    this.productsGrid.config.perPage = 100;
    this.productsGrid.cardView = this.cardView;
    this.productsGrid.endIndex = this.productsGrid.config.rows * this.productsGrid.columns;
  }

  isToggleVisible() {
    this.innerWidth = window.innerWidth;
    return this.innerWidth > DeviceWidth.mobileMaxWidth;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  clearAllFilters() {
    this.updateFacets = {
      updateCommodity: true,
      updateMaterial: true,
      updateSize: true,
    };

    this.projectsFacade.clearAllFilters();
    this.loadProducts();
  }
}
