import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Observable, skip, Subject, takeUntil, take, combineLatest, filter, tap } from 'rxjs';
import { SearchService } from '../../services/search.service';
import { ProductsViewTypes, Filters, LIST_COLUMN_COUNT, Schedule } from '@hcworkspace/vendorweb3d/search/model';
import {
  DEFAULT_SEARCH_PLACEHOLDER,
  PopupType,
  Product,
  ProductDetails,
  SearchViewModes,
  VirtualProduct,
  DEFAULT_RECORD_COUNT,
  MARGIN,
  PRODUCT_GRID_ITEM_WIDTH,
  PopupState,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  DEFAULT_FILTER_VALUE,
  FILTER_INITIAL_STATE,
  FilterParam,
  FILTERS_API_MAPPER_OBJ,
  FILTERS_TYPES,
  FiltersState,
  GRID_COLUMN_COUNT_FOUR,
  GRID_COLUMN_COUNT_THREE,
  SearchLoadTypes,
} from '@hcworkspace/vendorweb3d/search/model';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dProductFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { ActivatedRoute, Params } from '@angular/router';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { fromEvent, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit {
  private unsubscribe = new Subject<void>();
  toggleTreeView: boolean;
  gridColumnCount: number;
  listColumnCount: number = LIST_COLUMN_COUNT;
  columnsCount: number;

  productsViewTypes = ProductsViewTypes;
  productsViewType: string = ProductsViewTypes.GridView;
  containerWidth: number;

  pageNumber = 1;
  searchKey = '';
  totalResultCount: number;
  issetPages = false;
  areProductsLoading = false;
  isActiveSchedule = false;
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;
  filtersState: FiltersState;
  transformedFilters: FilterParam[] = [];
  items: Product[] = [];
  filtersData: Filters;
  selectedProducts: Product[];
  isAllItemsSelected: boolean;
  hasSelectedSchedule: boolean;
  hasExtendedAccess: boolean;
  productDetails$: Observable<any>;
  areProductDetailsLoading$: Observable<boolean>;
  productDetailsLoadingError$: Observable<any>;

  isProductPopupVisible$: Observable<boolean>;
  isDownloadsPopupVisible$: Observable<boolean>;
  isSignInPopupVisible$: Observable<boolean>;
  isRoutePopupVisible$: Observable<boolean>;
  isGuestPopupVisible$: Observable<boolean>;
  isFileReplacePopupVisible$: Observable<boolean>;

  routePopupData: PopupState;

  constructor(
    private productFacade: Vendorweb3dProductFacade,
    private searchFacade: Vendorweb3dSearchFacade,
    private searchService: SearchService,
    private searchControlService: SearchControlService,
    private queryParamsService: QueryParamsService,
    private route: ActivatedRoute,
    private popupControlService: PopupControlService,
    private licenseFacade: LicenseFacade,
    private authenticateFacade: MepAuthenticateFacade
  ) {}

  ngOnInit() {
    this.subscribeToFiltersData();
    this.searchControlService.setIgnoreToggle(false);
    this.searchService.loadTreeData();
    this.setDefaultFilters();
    this.subscribeToSchedule();
    this.searchFacade.resetToggleTreeView();
    this.subscribeToToggleTreeView();
    this.subscribeToGridColumnCount();
    this.subscribeToQueryParams();
    this.subscribeToProducts();
    this.subscribeToFilters();
    this.subscribeToProductSelection();
    this.subscribeToRouteFolderPopup();
    this.checkUserAccess();

    this.productDetails$ = this.productFacade.productDetails$;
    this.areProductDetailsLoading$ = this.productFacade.areProductDetailsLoading$;
    this.productDetailsLoadingError$ = this.productFacade.productDetailsLoadingError$;
    this.isProductPopupVisible$ = this.popupControlService.showProductPopup;
    this.isDownloadsPopupVisible$ = this.popupControlService.showDownloadsPopup;
    this.isSignInPopupVisible$ = this.popupControlService.showSignInPopup;
    this.isGuestPopupVisible$ = this.popupControlService.showGuestPopup;
    this.isFileReplacePopupVisible$ = this.popupControlService.showFileReplacePopup;
  }

  subscribeToFiltersData(): void {
    this.searchFacade.filtersData$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersData) => {
      this.filtersData = filtersData;
    });
  }

  subscribeToProducts(): void {
    this.searchFacade.allProducts$.pipe(takeUntil(this.unsubscribe)).subscribe((products) => {
      this.items = products.items;
      this.totalResultCount = products.totalItems;
      this.issetPages = products.totalPages > this.pageNumber;
      this.areProductsLoading = products.loading;
    });
  }

  subscribeToFilters(): void {
    this.searchFacade.filtersState$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersState) => {
      this.transformedFilters = this.transformToFilters(filtersState);
      this.searchFacade.clearSelectedProductsWithFiles();
      this.filtersState = filtersState;

      if (filtersState.touched) {
        this.pageNumber = 1;
        this.searchFacade.loadProducts(
          SearchLoadTypes.New,
          this.searchKey,
          DEFAULT_RECORD_COUNT,
          this.pageNumber,
          this.transformedFilters
        );
      }
    });
  }

  subscribeToQueryParams(): void {
    this.route.queryParams.pipe(takeUntil(this.unsubscribe)).subscribe((params) => {
      const mode = params['mode'];
      const showCategories = params['showCategories'];
      const path = params['path'];

      this.searchFacade.toggleTreeView(showCategories);
      this.searchControlService.ignoreToggle.pipe(takeUntil(this.unsubscribe), take(1)).subscribe((ignoreToggle) => {
        if (mode === SearchViewModes.TreeView && path && !ignoreToggle) {
          this.runScheduleFilter(path);
        }
        if (mode !== SearchViewModes.TreeView && !ignoreToggle) {
          this.isActiveSchedule = false;
          this.searchKey = params['searchKey'] || '';
          this.searchService.setResetTreeView();
          this.applyFiltersByQuery(params);
        }
      });
    });
  }

  subscribeToSchedule(): void {
    this.searchFacade.selectSchedule$
      .pipe(
        takeUntil(this.unsubscribe),
        tap((selectedSchedule: Schedule) => {
          this.hasSelectedSchedule = !!selectedSchedule?.schedulePath;
        }),
        filter((selectedSchedule: Schedule) => !!selectedSchedule?.schedulePath)
      )
      .subscribe((selectedSchedule: Schedule) => {
        const valuesToRemove = [...FILTERS_TYPES, 'searchKey'];
        this.queryParamsService.setTreeViewMode(valuesToRemove, selectedSchedule.schedulePath);
        this.runScheduleFilter(selectedSchedule.schedulePath);
      });
  }

  subscribeToGridColumnCount(): void {
    this.searchFacade.gridColumnCount$.pipe(takeUntil(this.unsubscribe)).subscribe((count) => {
      this.gridColumnCount = count;
      this.calculateContainerWidth();
      this.getColumnCount();
    });
  }

  subscribeToProductSelection(): void {
    this.searchFacade.selectProductsWithFiles$.pipe(takeUntil(this.unsubscribe)).subscribe((products) => {
      this.isAllItemsSelected = !!products.length && products.length === this.items.length;
      this.selectedProducts = products;
    });
  }

  subscribeToRouteFolderPopup(): void {
    this.popupControlService.showRouteFolderPopup
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => (this.routePopupData = data));
  }

  handleCheckboxClick(event: boolean): void {
    if (event && !this.isAllItemsSelected) {
      this.searchFacade.selectProductsWithFiles(this.items);
    } else if (!event && this.isAllItemsSelected) {
      this.searchFacade.removeSelectedProductsWithFiles(this.items.map((item) => item.id));
    }
  }

  runScheduleFilter(path: string): void {
    this.searchKey = '';
    this.isActiveSchedule = true;
    this.searchFacade.setFiltersState({
      ...FILTER_INITIAL_STATE,
      path: path,
      touched: true,
    });
  }

  subscribeToToggleTreeView(): void {
    this.searchFacade.toggleTreeView$.pipe(takeUntil(this.unsubscribe)).subscribe((browseCategory) => {
      this.toggleTreeView = browseCategory;
      const count = this.getColumnsCount(browseCategory);
      this.searchFacade.setGridColumnCount(count);
    });
  }

  onLoadNextProducts(): void {
    this.pageNumber = this.pageNumber + 1;
    this.areProductsLoading = true;
    this.searchFacade.loadProducts(
      SearchLoadTypes.Next,
      this.searchKey,
      DEFAULT_RECORD_COUNT,
      this.pageNumber,
      this.transformedFilters
    );
  }

  loadProducts(searchKey: string): void {
    this.pageNumber = 1;
    this.areProductsLoading = true;
    this.searchFacade.loadProducts(
      SearchLoadTypes.New,
      searchKey,
      DEFAULT_RECORD_COUNT,
      this.pageNumber,
      this.transformedFilters
    );
  }

  startSearchProcess(searchQuery: string) {
    const searchKey = searchQuery.trim();
    this.searchControlService.setIgnoreToggle(false);
    this.searchFacade.clearSearchResults();
    this.searchFacade.clearSelectedSchedule();
    if (this.searchKey === searchKey && !this.isActiveSchedule) {
      this.loadProducts(searchKey);
    }
    this.searchKey = searchKey;
    this.queryParamsService.setFilterQuery('searchKey', searchKey || null);
  }

  getColumnsCount(browseCategory: boolean): number {
    return browseCategory ? GRID_COLUMN_COUNT_THREE : GRID_COLUMN_COUNT_FOUR;
  }

  setDefaultFilters(): void {
    const filtersModified: FiltersState = {
      ...FILTER_INITIAL_STATE,
    };
    this.searchFacade.setFiltersState(filtersModified);
  }

  transformToFilters(filters: FiltersState): FilterParam[] {
    return Object.keys(filters)
      .filter((key) => filters[key] !== DEFAULT_FILTER_VALUE && filters[key] !== '' && key !== 'touched')
      .map((key) => ({
        property: FILTERS_API_MAPPER_OBJ[key],
        values: [filters[key]],
      }));
  }

  applyFiltersByQuery(params: Params): void {
    const manufacturers = this.getFilterData('manufacturers', params['manufacturers']);
    const categories = this.getFilterData('categories', params['categories']);
    const materials = this.getFilterData('materials', params['materials']);
    const installTypes = this.getFilterData('installTypes', params['installTypes']);
    const productTypes = this.getFilterData('productTypes', params['productTypes']);
    const fergusonFeatured = params['fergusonFeatured'] || false;

    this.filtersState = {
      ...FILTER_INITIAL_STATE,
      manufacturers,
      categories,
      materials,
      installTypes,
      productTypes,
      touched: true,
    };

    if (fergusonFeatured) {
      this.filtersState.fergusonFeatured = 'true';
    }

    this.searchFacade.setFiltersState(this.filtersState);
  }

  getFilterData(type: string, param: string): string {
    return param || DEFAULT_FILTER_VALUE;
  }

  ngOnDestroy(): void {
    this.searchFacade.clearSelectedSchedule();
    this.unsubscribe.next();
  }

  fetchAndShowProductDetails(product: VirtualProduct): void {
    const productId = product.data.id;
    this.productFacade.loadProductDetails(productId);

    this.productDetails$.pipe(takeUntil(this.unsubscribe), skip(1)).subscribe((res: ProductDetails) => {
      this.showProductViewPopup(res);
    });
  }

  showProductViewPopup(productDetails: ProductDetails): void {
    this.popupControlService.switchPopup(true, PopupType.Product);
    this.popupControlService.setData(productDetails);
  }

  toggleProductsView(viewType: string): void {
    this.productsViewType = viewType;
    this.getColumnCount();
  }

  private calculateContainerWidth(): void {
    this.containerWidth = this.gridColumnCount * PRODUCT_GRID_ITEM_WIDTH + MARGIN * (this.gridColumnCount - 1);
  }

  private getColumnCount(): void {
    this.columnsCount =
      this.productsViewType === this.productsViewTypes.GridView ? this.gridColumnCount : this.listColumnCount;
  }

  private checkUserAccess(): void {
    combineLatest([this.authenticateFacade.validAuthentication$, this.licenseFacade.licenseCheckedOut$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([isAuthenticated, hasLicense]: [boolean, boolean]) => {
        this.hasExtendedAccess = isAuthenticated && hasLicense;
      });
  }
}
