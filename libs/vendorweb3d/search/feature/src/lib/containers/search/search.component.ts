import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Observable, skip, Subject, takeUntil, take, combineLatest, filter, tap } from 'rxjs';
import { SearchService } from '../../services/search.service';
import { ProductsViewTypes, Filters, Schedule } from '@hcworkspace/vendorweb3d/search/model';
import {
  DEFAULT_SEARCH_PLACEHOLDER,
  PopupType,
  Product,
  ProductDetails,
  SearchViewModes,
  DEFAULT_RECORD_COUNT,
  PopupState,
  DownloadScreenType,
  DownloadFilesData,
  ActionType,
  ToastConfig,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  DEFAULT_FILTER_VALUE,
  FILTER_INITIAL_STATE,
  FilterParam,
  FILTERS_API_MAPPER_OBJ,
  FILTERS_TYPES,
  FiltersState,
  SearchLoadTypes,
} from '@hcworkspace/vendorweb3d/search/model';
import {
  DownloadFilesService,
  PopupControlService,
  ToastControlService,
} from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dDownloadFilesFacade, Vendorweb3dProductFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { ActivatedRoute, Params } from '@angular/router';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit, AfterViewInit {
  @ViewChild('treeContainer') treeContainer!: ElementRef;

  toggleTreeView: boolean;
  productsViewTypes = ProductsViewTypes;
  productsViewType: string = ProductsViewTypes.GridView;
  pageNumber = 1;
  totalPages = 0;
  searchKey = '';
  totalResultCount: number;
  areProductsLoading = false;
  isActiveSchedule = false;
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;
  filtersState: FiltersState;
  transformedFilters: FilterParam[] = [];
  items: Product[] = [];
  filtersData: Filters;
  selectedProducts: Product[];
  allProductsPerPageSelectionState: boolean | null; // false - unchecked, true - checked, null - indeterminate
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
  treeContainerWidth: number = 0;
  resizeObserver: ResizeObserver;
  showToastNotification: boolean;
  toastConfig: ToastConfig;
  selectedProductsMap: Record<number, boolean> = {};
  Math = Math;
  selectedProductsPerPage: Record<number, Set<number>> = {};

  private unsubscribe = new Subject<void>();

  constructor(
    private productFacade: Vendorweb3dProductFacade,
    private searchFacade: Vendorweb3dSearchFacade,
    private searchService: SearchService,
    private searchControlService: SearchControlService,
    private queryParamsService: QueryParamsService,
    private route: ActivatedRoute,
    private popupControlService: PopupControlService,
    private licenseFacade: LicenseFacade,
    private authenticateFacade: MepAuthenticateFacade,
    private toastControlService: ToastControlService,
    private fileDownloadService: DownloadFilesService,
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade
  ) {}

  /* istanbul ignore next */
  ngAfterViewInit() {
    this.resizeObserver.observe(this.treeContainer.nativeElement);
  }

  ngOnInit() {
    this.subscribeToElementsResize();
    this.subscribeToFiltersData();
    this.searchControlService.setIgnoreToggle(false);
    this.searchService.loadTreeData();
    this.setDefaultFilters();
    this.subscribeToSchedule();
    this.searchFacade.resetToggleTreeView();
    this.subscribeToToggleTreeView();
    this.subscribeToQueryParams();
    this.subscribeToProducts();
    this.subscribeToFilters();
    this.subscribeToProductSelection();
    this.subscribeToRouteFolderPopup();
    this.checkUserAccess();
    this.subscribeToDownloadsList();
    this.handleDownloadSuccess();
    this.handleDownloadFailure();
    this.handleBrowserNotSupportedError();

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
      this.areProductsLoading = products.loading;
      this.totalPages = products.totalPages;

      this.setAllProductsPerPageSelectionState();
    });
  }

  subscribeToFilters(): void {
    this.searchFacade.filtersState$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersState) => {
      this.transformedFilters = this.transformToFilters(filtersState);
      this.searchFacade.clearSelectedProductsWithFiles();

      this.clearSelectedProductsPerPage();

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

  subscribeToProductSelection(): void {
    this.searchFacade.selectProductsWithFiles$.pipe(takeUntil(this.unsubscribe)).subscribe((products) => {
      this.selectedProducts = products;
      this.selectedProductsMap = this.generateSelectedProductsMap();

      if (!products.length && Object.entries(this.selectedProductsPerPage).length) {
        this.clearSelectedProductsPerPage();
      }

      this.setAllProductsPerPageSelectionState();
    });
  }

  subscribeToRouteFolderPopup(): void {
    this.popupControlService.showRouteFolderPopup
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => (this.routePopupData = data));
  }

  toggleProductsSelectionPerPage(event: boolean): void {
    const itemIds = this.items.map((item) => item.id);

    if (
      (event && !this.allProductsPerPageSelectionState) ||
      (event === null && !this.selectedProductsPerPage[this.pageNumber]?.size)
    ) {
      this.selectAllProductsOnPage(itemIds);
      this.searchFacade.selectProductsWithFiles(this.items);
    } else if (event === false && this.allProductsPerPageSelectionState) {
      this.deselectAllProductsOnPage();
      this.searchFacade.removeSelectedProductsWithFiles(itemIds);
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
    });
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
    this.searchFacade.clearSelectedProductsWithFiles();
    this.unsubscribe.next();
    this.resizeObserver?.disconnect();
  }

  fetchAndShowProductDetails(product: Product): void {
    const productId = product.id;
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
  }

  private checkUserAccess(): void {
    combineLatest([this.authenticateFacade.validAuthentication$, this.licenseFacade.licenseCheckedOut$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([isAuthenticated, hasLicense]: [boolean, boolean]) => {
        this.hasExtendedAccess = isAuthenticated && hasLicense;
      });
  }

  onPageChange(event: CustomEvent) {
    if (!this.areProductsLoading) {
      this.pageNumber = event.detail;
      this.areProductsLoading = true;

      this.searchFacade.loadProducts(
        SearchLoadTypes.New,
        this.searchKey,
        DEFAULT_RECORD_COUNT,
        this.pageNumber,
        this.transformedFilters
      );
    }
  }

  subscribeToElementsResize(): void {
    /* istanbul ignore next */
    this.resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === this.treeContainer.nativeElement) {
          this.treeContainerWidth = entry.borderBoxSize[0].inlineSize;
        }
      });
    });
  }

  productSelected(product: Product): void {
    this.addToSelectedProductsPerPage(product.id);
    this.searchFacade.selectProductsWithFiles([product]);
  }

  productSelectRemoved(productId: number): void {
    this.removeFromSelectedProductsPerPage(productId);
    this.searchFacade.removeSelectedProductsWithFiles([productId]);
  }

  showToastNotificationChange(showToastNotification: boolean): void {
    this.showToastNotification = showToastNotification;
  }

  openDownloadList(): void {
    this.popupControlService.switchPopup(true, PopupType.Downloads);
  }

  openDownloadHistory(): void {
    this.popupControlService.switchPopup(true, PopupType.Downloads);
    this.fileDownloadService.openHistoryTab.next(true);
  }

  handleBrowserNotSupportedError(): void {
    this.fileDownloadService.browserNotSupportError
      .pipe(
        filter((screen) => screen === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.toastConfig = this.toastControlService.getBrowserNotSupportToastConfig('650px');
        this.displayToastNotification();
      });
  }

  handleDownloadSuccess(): void {
    this.fileDownloadService.downloadFilesSuccess
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe)
      )
      .subscribe((downloadFilesData: DownloadFilesData) => {
        if (downloadFilesData.ids.length) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(
            ActionType.Download,
            downloadFilesData.ids.length,
            '560px',
            this.hasExtendedAccess
          );
          this.searchFacade.clearSelectedProductsWithFiles();
          this.clearSelectedProductsPerPage();
          this.displayToastNotification();
        }
      });
  }

  handleDownloadFailure(): void {
    this.fileDownloadService.downloadFilesFailed
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe)
      )
      .subscribe((downloadFilesData: DownloadFilesData) => {
        if (downloadFilesData.ids.length) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(downloadFilesData.ids.length, '560px');
          this.displayToastNotification();
        }
      });
  }

  displayToastNotification(): void {
    this.showToastNotification = true;
  }

  subscribeToDownloadsList(): void {
    this.downloadFilesFacade.downloadsList$
      .pipe(
        skip(1),
        filter(
          (downloadsList) =>
            downloadsList.screenType === DownloadScreenType.ProductView && !!downloadsList.addedItemsCount
        ),
        takeUntil(this.unsubscribe)
      )
      .subscribe((files) => {
        this.toastConfig = this.toastControlService.getSuccessToastConfig(
          ActionType.AddToDownload,
          files.addedItemsCount,
          '560px',
          this.hasExtendedAccess
        );
        this.displayToastNotification();
      });
  }

  trackProducts(index: number, product: Product): number {
    return product.id;
  }

  generateSelectedProductsMap(): Record<number, boolean> {
    return this.selectedProducts.reduce(
      (acc, item) => {
        acc[item.id] = true;
        return acc;
      },
      {} as Record<number, boolean>
    );
  }

  addToSelectedProductsPerPage(productId: number): void {
    if (!this.selectedProductsPerPage[this.pageNumber]) {
      this.selectedProductsPerPage[this.pageNumber] = new Set();
    }

    this.selectedProductsPerPage[this.pageNumber].add(productId);
  }

  removeFromSelectedProductsPerPage(productId: number): void {
    this.selectedProductsPerPage[this.pageNumber]?.delete(productId);
  }

  selectAllProductsOnPage(productIds: number[]) {
    this.selectedProductsPerPage[this.pageNumber] = new Set(productIds);
  }

  deselectAllProductsOnPage() {
    this.selectedProductsPerPage[this.pageNumber]?.clear();
  }

  clearSelectedProductsPerPage() {
    this.selectedProductsPerPage = {};
  }

  setAllProductsPerPageSelectionState() {
    const size = this.selectedProductsPerPage[this.pageNumber]?.size;

    this.allProductsPerPageSelectionState = !size ? false : size < this.items.length ? null : true;
  }
}
