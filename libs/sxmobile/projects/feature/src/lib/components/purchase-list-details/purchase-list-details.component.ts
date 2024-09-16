import { Component, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { combineLatest, map, Observable, Subject, takeUntil } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import {
  IndustryType,
  PresetList,
  ProcurementProject,
  ProductItem,
  ProductListConfig,
  PurchaseList,
  SortOrder
} from '@hcworkspace/sxmobile/projects/model';
import { ToggleConfigItem } from '../toggle-button/toggle-config-item';
import { DeviceWidth } from '../../assets/constants/device-width.constants';
import { DistributorIndustry } from '@hcworkspace/shared/content/distributor/management/model';
import { Router } from '@angular/router';
import { FILTER_BUTTONS } from '../../assets/constants/filter-buttons.constants';
import { filter } from "rxjs/operators";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { FacetsItem } from "@hcworkspace/sxmobile/projects/model";
import { ProductsGridComponent } from "../product-grid/products-grid.component";

@Component({
  selector: 'mep-purchase-list-details',
  templateUrl: './purchase-list-details.component.html',
  styleUrl: './purchase-list-details.component.scss',
})
export class PurchaseListDetailsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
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
  innerWidth: number;
  toggleVisible = false;
  cardView = true;
  mobileView = window.innerWidth < 534;
  selectedProject: ProcurementProject;
  showSpinner: boolean = true;
  selectedList: PurchaseList | PresetList;
  industrySwitcherVisible = false;
  selectedIndustry: string;
  selectedSortOrder: SortOrder;
  filterButtons = FILTER_BUTTONS;
  quickList = [];
  cardViewConfig: ProductListConfig = {
    perPage: 100,
    itemHeight: 360,
    itemWidth: 235,
    columns: window.innerWidth < 1000 ? (window.innerWidth < 767 ? 2 : 3) : 4,
    rows: 20,
    margin: 8,
  };
  listViewConfig: ProductListConfig = {
    perPage: 100,
    itemHeight: 116,
    itemWidth: window.innerWidth < 1024 ? (window.innerWidth-38) : (1024-38),
    columns: 1,
    rows: 20,
    margin: 4,
  };
  mobileViewConfig: ProductListConfig = {
    perPage: 100,
    itemHeight: window.innerWidth + 85,
    itemWidth: window.innerWidth-48,
    cardImageWrapperHeight: (window.innerWidth-48)/20*19,
    columns: 1,
    rows: 20,
    margin: 8,
  };
  totalItems$: Observable<number>;
  productsLength: number;
  private searchQuery: string = '';
  commodity$: Observable<FacetsItem[]>;
  dropdownButtons$: Observable<any[]>;
  sortAscTxt = 'Sort by: A to Z';
  sortDescTxt = 'Sort by: Z to A';
  @ViewChild('productsGrid') productsGrid: ProductsGridComponent;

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

  constructor(
    private projectsFacade: SxmobileProjectsFacade,
    private router: Router,
    private toastService: MepToastService,
  ) {}

  ngOnInit() {
    this.projectsFacade.refreshListProducts();
    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
    this.toggleVisible = this.isToggleVisible();
    this.projectsFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });
    this.setBreadcrumbs();
    this.setIndustry();
    this.handleProductsAddedToQuickList();

    this.commodity$ = this.projectsFacade.commodity$;
    this.dropdownButtons$ = this.projectsFacade.dropdownButtons$;
    this.totalItems$ = this.projectsFacade.allListProductsTotalItems$;
    this.projectsFacade.getListProductsItemsLength$.pipe(
      filter(length => length !== undefined),
      takeUntil(this.unsubscribe$)
    ).subscribe(length => {
      this.productsLength = length;
    });
    this.projectsFacade.searchQuery$.pipe(
      filter(searchQuery => searchQuery !== undefined && searchQuery !== null),
      takeUntil(this.unsubscribe$)
    ).subscribe(searchQuery => {
      this.searchQuery = searchQuery;
    });
    this.projectsFacade.selectedSortOrder$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((sortOrder: SortOrder) => {
        this.selectedSortOrder = sortOrder;
      });
  }

  handleProductsAddedToQuickList() {
    this.showSpinner = true;
    combineLatest([this.projectsFacade.getQuickLists$, this.projectsFacade.selectedProject$])
      .pipe(
        filter(([quickLists, selectedProject]) => {
          return quickLists !== undefined && selectedProject !== undefined
        }),
        map(([quickLists, selectedProject]) => {
          return quickLists[selectedProject.id]?.items || [];
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(entries => {
        this.quickList = entries;
        this.showSpinner = false;
      });
  }

  setBreadcrumbs() {
    this.showSpinner = true;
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
      this.showSpinner = false;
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
    this.refreshProductsGrid();
  }

  handleIndustryChange($event: IndustryType) {
    this.projectsFacade.changeSelectedIndustry($event);
    this.refreshProductsGrid();
  }

  refreshProductsGrid() {
    this.projectsFacade.refreshListProducts();
    this.resetProductsGridComponent();
    this.projectsFacade.setSearchQuery(this.searchQuery);
    this.projectsFacade.startProductsLoad$.next(true);
  }

  private resetProductsGridComponent() {
    this.productsGrid.items = [];
    this.productsGrid.virtualItems = [];
  }

  handleToggleChange($event: string) {
    this.projectsFacade.refreshListProducts();
    this.cardView = $event === this.toggleConfigs[0].btnId;
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.toggleVisible = this.isToggleVisible();
  }

  isToggleVisible() {
    this.innerWidth = window.innerWidth;
    return this.innerWidth > DeviceWidth.mobileMaxWidth;
  }

  addToQuickList(productItem) {
    this.projectsFacade.addToQuickList(this.selectedProject?.id, productItem);
    this.toastService.success(
      'Product was added to the Quick List successfully',
      null,
      750
    );
  }

  removeFromQuickList(productItem) {
    this.projectsFacade.removeFromQuickList(this.selectedProject?.id, productItem.id);
    this.toastService.success(
      'Product was removed from Quick List successfully',
      null,
      750
    );
  }

  findProductInQuickList(product: ProductItem) {
    return this.quickList.find(item => product.id === item.id);
  }

  getCounterConfig(product: ProductItem) {
    const quickListProduct = this.findProductInQuickList(product);
    if (!quickListProduct) {
      return undefined;
    }
    const { quantity, quantityUom } = quickListProduct;
    return { counter: quantity, uom: quantityUom, step: 100 };
  }

  handleCounterChange(quantity: number, product: ProductItem) {
    this.projectsFacade.changeProductQuantity(this.selectedProject?.id, product.id, quantity);
  }

  isInQuickList(product) {
    return !!this.quickList.find(item => product.id === item.id);
  }

  handleFilterButtonClick(button) {
    button.active = !button.active;
  }

  navigateToDetails(item: ProductItem): void {
    this.projectsFacade.setSelectedProduct(item);
    this.router.navigate([
      `projects/${this.selectedProject.id}/purchaselist/${this.selectedList.id}/${item.id}`,
    ]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
