import { AfterViewInit, Component, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import {
  CheckboxDropdownConfig,
  IndustryType,
  PresetList,
  ProcurementProject,
  PurchaseList,
  SortOrder
} from '@hcworkspace/sxmobile/projects/model';
import { ToggleConfigItem } from '../toggle-button/toggle-config-item';
import { DeviceWidth } from '@hcworkspace/sxmobile/projects/feature';
import { DistributorIndustry } from '@hcworkspace/shared/content/distributor/management/model';
import { filter } from "rxjs/operators";
import { FacetsItem } from "@hcworkspace/sxmobile/projects/model";
import { ProductsGridComponent } from "../product-grid/products-grid.component";
import { SearchLoadTypes } from "@hcworkspace/vendorweb3d/search/model";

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
  commodity$: Observable<FacetsItem[]>;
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
  showSpinner: boolean = false;//
  selectedList: PurchaseList | PresetList;
  industrySwitcherVisible = false;
  selectedIndustry: string;
  productsLength: number;
  pageNumber = 1;
  searchKey = '';
  areProductsLoading = false;
  totalResultCount: number;
  issetPages = false;

  get industryFirstBtn() {
    return this.selectedIndustry === DistributorIndustry.E ? DistributorIndustry.E : DistributorIndustry.P;
  }

  get industrySecondBtn() {
    return this.selectedIndustry === DistributorIndustry.P ? DistributorIndustry.E : DistributorIndustry.P;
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

  constructor(private projectsFacade: SxmobileProjectsFacade) {}

  ngOnInit() {
    this.projectsFacade.refreshListProducts();
    this.projectsFacade.setupProductsFacets();
    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
    this.toggleVisible = this.isToggleVisible();
    this.projectsFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });
    this.setBreadcrumbs();
    this.setIndustry();

    this.commodity$ = this.projectsFacade.commodity$;
    this.totalItems$ = this.projectsFacade.allListProductsTotalItems$;
    this.projectsFacade.getListProductsItemsLength$.pipe(
      filter(length => length !== undefined),
      takeUntil(this.unsubscribe$)
    ).subscribe(length => {
      this.productsLength = length;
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
    this.projectsFacade.isRefreshListProductsTriggered$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
    });
    this.projectsFacade.dropdownButtons$.pipe(takeUntil(this.unsubscribe$)).subscribe((dropdownButtons) => {
      this.materialDropdown = dropdownButtons[0];
      this.sizeDropdown = dropdownButtons[1];
    });
    this.projectsFacade.searchQuery$.pipe(
      filter(searchQuery => searchQuery !== undefined && searchQuery !== null),
      takeUntil(this.unsubscribe$)
    ).subscribe(searchQuery => {
      this.searchKey = searchQuery;
      this.startSearchProcess(this.searchKey);
    });
    this.projectsFacade.selectedSortOrder$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((sortOrder: SortOrder) => {
        this.selectedSortOrder = sortOrder;
      });
    this.subscribeToProducts();
  }

  subscribeToProducts(): void {
    this.projectsFacade.allProducts$.pipe(takeUntil(this.unsubscribe$)).subscribe((products) => {
      if (this.productsGrid && products) {
        this.productsGrid.items = products.items;
        this.totalResultCount = products.totalItems;
        this.issetPages = products.totalPages > this.pageNumber;
        this.areProductsLoading = products.loading;

        this.productsGrid.propertyChanges({items: this.productsGrid.items})
      }
    });
  }

  ngAfterViewInit() {
    if (this.productsGrid) {
      this.resetProductsGrid();
    }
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
      .subscribe((industry: string) => {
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
    this.loadProductsData();
  }

  handleIndustryChange($event: IndustryType) {
    this.projectsFacade.refreshFacets();
    this.projectsFacade.changeSelectedIndustry($event);
    this.loadProductsData();
    this.projectsFacade.setupProductsFacets();
  }

  handleFilterButtonClick(button: FacetsItem) {
    this.projectsFacade.setCommodityActive(button.value, !button.active);
    this.loadProductsData();
  }

  handledDropdownBtnClick(item: FacetsItem, dropdownId: string) {
    this.projectsFacade.applyDropdownFilter(item, dropdownId);
    this.loadProductsData();
  }

  loadProductsData() {
    this.projectsFacade.refreshListProducts();
    this.projectsFacade.setSearchQuery(this.searchKey);
    this.projectsFacade.startProductsLoad$.next(true);
  }

  handleToggleChange($event: string) {
    this.cardView = $event === this.toggleConfigs[0].btnId;
    this.resetProductsGrid();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.toggleVisible = this.isToggleVisible();
    this.resetProductsGrid();
  }

  resetProductsGrid() {
    this.setProductsGridConfig();
    this.loadProducts(this.searchKey);
  }

  onLoadNextProducts(): void {
    this.pageNumber = this.pageNumber + 1;
    this.areProductsLoading = true;
    this.projectsFacade.loadListProducts(
      SearchLoadTypes.Next,
      this.searchKey,
      this.productsGrid.config.perPage,
      this.pageNumber,
    );
  }

  loadProducts(searchKey: string): void {
    this.pageNumber = 1;
    this.areProductsLoading = true;
    this.projectsFacade.loadListProducts(
      SearchLoadTypes.New,
      searchKey,
      this.productsGrid.config.perPage,
      this.pageNumber,
    );
  }

  startSearchProcess(searchQuery: string) {
    const searchKey = searchQuery.trim();
    if (searchKey) {
      this.projectsFacade.clearSearchResults();
      if (this.searchKey === searchKey) {
        this.loadProducts(searchKey);
      }
      this.searchKey = searchKey;
    }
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
        this.productsGrid.config.itemWidth = window.innerWidth-48;
        this.productsGrid.columns = 1;
        this.productsGrid.config.margin = 8;
        this.productsGrid.cardImageWrapperHeight = 162;
        this.productsGrid.mobileView = true;
        break;
      // card view
      case this.cardView && !this.mobileView:
        this.productsGrid.config.itemHeight = 368;
        this.productsGrid.config.itemWidth = 235;
        this.productsGrid.columns = window.innerWidth < 1000 ? (window.innerWidth < 767 ? 2 : 3) : 4;
        this.productsGrid.config.margin = 8;
        this.productsGrid.cardImageWrapperHeight = 218;
        this.productsGrid.mobileView = false;
        break;
      // list view
      case !this.cardView && !this.mobileView:
        this.productsGrid.config.itemHeight = 116;
        this.productsGrid.config.itemWidth = window.innerWidth < 1024 ? (window.innerWidth-38) : (1024-38);
        this.productsGrid.columns = 1;
        this.productsGrid.config.margin = 4;
        this.productsGrid.cardImageWrapperHeight = 0;
        this.productsGrid.mobileView = false;
        break;
      default:
        break;
    }
    this.productsGrid.config.perPage = 100;
    console.log(window.innerHeight);
    if (window.innerHeight > 1024) {
      this.productsGrid.config.rows = 3;
    } else {
      this.productsGrid.config.rows = 2;
    }
    this.productsGrid.cardView = this.cardView;
    this.productsGrid.searchKey = this.searchKey;
    this.productsGrid.issetPages = this.issetPages;
    this.productsGrid.endIndex = this.productsGrid.config.rows * this.productsGrid.columns;
  }

  isToggleVisible() {
    this.innerWidth = window.innerWidth;
    return this.innerWidth > DeviceWidth.mobileMaxWidth;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
