import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import {
   SearchSuggestionService,
   Vendorweb3dSearchFacade
} from '@hcworkspace/vendorweb3d/search/data-access';
import { Observable, skip, Subject, takeUntil, take, combineLatest, filter, map } from 'rxjs';
import { ProductSelectionService } from '../../services/product-selection.service';
import { SearchService } from '../../services/search.service';
import { ProductsViewTypes, Filters, Schedule } from '@hcworkspace/vendorweb3d/search/model';
import {
  DEFAULT_SEARCH_PLACEHOLDER,
  PopupType,
  ProductDetails,
  SearchViewModes,
  DEFAULT_RECORD_COUNT,
  PopupState,
  ToastConfig,
  MAX_SELECTION_LIMIT,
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
import { Vendorweb3dProductFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { ActivatedRoute, Params } from '@angular/router';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DownloadNotificationsService } from '../../services/download-notifications.service';
import { ProductListItemComponent } from '../../components/products-list/product-list-item.component';
import { ProductTileComponent } from '@hcworkspace/vendorweb3d/shared/feature';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
  standalone: false,
})
export class SearchComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('treeContainer') treeContainer!: ElementRef;
  @ViewChild('productContainer') productContainer!: ElementRef;
  @ViewChildren('productComponent') productComponents!: QueryList<ProductListItemComponent | ProductTileComponent>;

  toggleTreeView: boolean;
  isBasicTreeStructure: boolean = false;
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
  items: ProductDetails[] = [];
  filtersData: Filters;
  selectedProducts: ProductDetails[] = [];
  productsPageSelectionState: boolean | null; // false - unchecked, true - checked, null - indeterminate
  productsGlobalSelectionState: boolean | null;
  hasExtendedAccess: boolean;
  productDetails$: Observable<ProductDetails>;
  areProductDetailsLoading$: Observable<boolean>;
  isProductPopupVisible$: Observable<boolean>;
  isDownloadsPopupVisible$: Observable<boolean>;
  isSignInPopupVisible$: Observable<boolean>;
  isGuestPopupVisible$: Observable<boolean>;
  isFileReplacePopupVisible$: Observable<boolean>;
  isConfirmDownloadPopupVisible$: Observable<boolean>;
  isReportFittingIssuesPopupVisible$: Observable<boolean>;
  isRequestStatusPopupVisible$: Observable<boolean>;
  isDownloadInProgressPopupVisible$: Observable<boolean>;
  isThereAPopupVisible$: Observable<boolean>;
  routePopupData: PopupState;
  treeContainerWidth: number = 0;
  resizeObserver: ResizeObserver;
  showToastNotification: boolean;
  toastConfig: ToastConfig;
  Math = Math;
  isMaxSelectionReached: boolean;
  recordCount = DEFAULT_RECORD_COUNT;
  hasAlreadySelectedAll: boolean;
  maxPageSizeCount = 10000;
  productSuggestions: string[] = [];
  previousSelectedIndex: Record<number, number> = {};

  private unsubscribe = new Subject<void>();

  constructor(
    public selectionService: ProductSelectionService,
    private productFacade: Vendorweb3dProductFacade,
    private searchFacade: Vendorweb3dSearchFacade,
    private searchService: SearchService,
    private searchControlService: SearchControlService,
    private queryParamsService: QueryParamsService,
    private route: ActivatedRoute,
    private popupControlService: PopupControlService,
    private licenseFacade: LicenseFacade,
    private authenticateFacade: MepAuthenticateFacade,
    private fileDownloadService: DownloadFilesService,
    private downloadNotificationsService: DownloadNotificationsService,
    private toastControlService: ToastControlService,
    private searchSuggestionService: SearchSuggestionService,
  ) {}

  ngOnInit() {
    this.subscribeToElementsResize();
    this.subscribeToFiltersData();
    this.searchControlService.setIgnoreToggle(false);
    this.subscribeToToggleTreeViewBasicStructure();
    this.searchService.loadTreeData(this.isBasicTreeStructure);
    this.setDefaultFilters();
    this.searchFacade.resetToggleTreeView();
    this.subscribeToToggleTreeView();
    this.subscribeToQueryParams();
    this.subscribeToSchedule();
    this.subscribeToProducts();
    this.subscribeToFilters();
    this.subscribeToProductSelection();
    this.subscribeToRouteFolderPopup();
    this.subscribeToProductSuggestions();
    this.checkUserAccess();
    this.initDownloadNotifications();
    this.initProductView();

    this.productDetails$ = this.productFacade.productDetails$;
    this.areProductDetailsLoading$ = this.productFacade.areProductDetailsLoading$;
    this.isProductPopupVisible$ = this.popupControlService.showProductPopup;
    this.isDownloadsPopupVisible$ = this.popupControlService.showDownloadsPopup;
    this.isSignInPopupVisible$ = this.popupControlService.showSignInPopup;
    this.isGuestPopupVisible$ = this.popupControlService.showGuestPopup;
    this.isFileReplacePopupVisible$ = this.popupControlService.showFileReplacePopup;
    this.isConfirmDownloadPopupVisible$ = this.popupControlService.showConfirmDownloadPopup;
    this.isReportFittingIssuesPopupVisible$ = this.popupControlService.showReportFittingIssuesPopup;
    this.isRequestStatusPopupVisible$ = this.popupControlService.showRequestStatusPopup;
    this.isDownloadInProgressPopupVisible$ = this.popupControlService.showDownloadInProgressPopup;
  }

  /* istanbul ignore next */
  ngAfterViewInit() {
    this.resizeObserver.observe(this.treeContainer.nativeElement);
  }

  subscribeToFiltersData(): void {
    this.searchFacade.filtersData$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersData) => {
      this.filtersData = filtersData;
    });
  }

  subscribeToProducts(): void {
    this.searchFacade.allProducts$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((products) => !products.loading)
      )
      .subscribe((products) => {
        if (this.hasAlreadySelectedAll === false) {
          this.searchFacade.selectProductsWithFiles(products.items);
          const itemIds = this.items.map((item) => item.id);
          this.areProductsLoading = products.loading;
          this.selectionService.selectAllProductsOnPage(itemIds, this.pageNumber);
          return;
        }
        this.items = products.items;
        this.totalResultCount = products.totalItems;
        this.areProductsLoading = products.loading;
        this.totalPages = products.totalPages;
        const itemIds = this.items.map((item) => item.id);
        const selectedIdsOnPage = itemIds.filter((id) =>
          this.selectedProducts.some((selectedProduct) => selectedProduct.id === id)
        );

        if (selectedIdsOnPage.length > 0) {
          this.selectionService.selectAllProductsOnPage(selectedIdsOnPage, this.pageNumber);
        }
      });
  }

  subscribeToFilters(): void {
    this.searchFacade.filtersState$.pipe(takeUntil(this.unsubscribe)).subscribe((filtersState) => {
      this.transformedFilters = this.transformToFilters(filtersState);
      this.hasAlreadySelectedAll = null;
      this.searchFacade.clearSelectedProductsWithFiles();
      this.selectionService.clearSelectedProductsPerPage();
      this.filtersState = filtersState;

      if (filtersState.touched) {
        this.loadProducts(this.searchKey);
      }
    });
  }

  subscribeToQueryParams(): void {
    this.route.queryParams.pipe(takeUntil(this.unsubscribe)).subscribe((params) => {
      const mode = params['mode'];
      const showCategories = params['showCategories'];
      const path = params['path'];
      const manufProductLine = params['manufProductLine'];

      this.searchFacade.toggleTreeView(showCategories);
      this.searchControlService.ignoreToggle.pipe(takeUntil(this.unsubscribe), take(1)).subscribe((ignoreToggle) => {
        if (mode === SearchViewModes.TreeView && path && !ignoreToggle) {
          this.searchFacade.selectSchedule(undefined, path as string, manufProductLine as number);
        }
        if (mode !== SearchViewModes.TreeView && !ignoreToggle) {
          this.searchFacade.clearSelectedSchedule();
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
        filter((selectedSchedule: Schedule) => !!selectedSchedule?.schedulePath)
      )
      .subscribe((selectedSchedule: Schedule) => {
        const valuesToRemove = [...FILTERS_TYPES, 'searchKey'];
        this.queryParamsService.setTreeViewMode(
          valuesToRemove,
          selectedSchedule.schedulePath,
          selectedSchedule.manufProductLine
        );
        this.runScheduleFilter(selectedSchedule.manufProductLine);
      });
  }

  subscribeToProductSelection(): void {
    this.searchFacade.selectProductsWithFiles$.pipe(takeUntil(this.unsubscribe)).subscribe((products) => {
      this.selectedProducts = products;
      if (!products.length && Object.entries(this.selectionService.selectedProductsPerPage).length) {
        this.selectionService.clearSelectedProductsPerPage();
      }

      this.productsPageSelectionState = this.selectionService.getProductsPageSelectionState(
        this.items,
        this.pageNumber
      );

      // This detemines the checkbox state of the mep-multi-select-checkbox
      if (this.productsPageSelectionState) {
        // checked (when all items on the page are selected)
        this.productsGlobalSelectionState = this.productsPageSelectionState;
      } else if (this.areTherePagesWithItems()) {
        // indeterminate/null (there are items still selected on other pages)
        this.productsGlobalSelectionState = null;
      } else {
        // unchecked (no items selected on page)
        this.productsGlobalSelectionState = false;
      }
    });
  }

  subscribeToRouteFolderPopup(): void {
    this.popupControlService.showRouteFolderPopup
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => (this.routePopupData = data));
  }

  subscribeToProductSuggestions(): void {
    this.searchFacade.productSuggestions$
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(suggestions => {
      this.productSuggestions = suggestions.map(item => item.description);
    });
  }

  selectAllItems(event: boolean): void {
    this.hasAlreadySelectedAll = false;

    const selectedOnPage = [...(this.selectionService.selectedProductsPerPage[this.pageNumber] || [])];
    if ((event && !this.productsPageSelectionState) || (event === null && !selectedOnPage.length)) {
      this.pageNumber = 1;
      const pageSizeCount =
        this.totalResultCount < this.maxPageSizeCount ? this.totalResultCount : this.maxPageSizeCount;
      this.loadProducts(this.searchKey, this.pageNumber, pageSizeCount);
    } else if (event === false) {
      this.deselectAll();
    }
  }

  areTherePagesWithItems() {
    const selectedItemsStateOnAllPages = [];
    Object.keys(this.previousSelectedIndex).forEach((page) => {
      selectedItemsStateOnAllPages.push(this.selectionService.getProductsPageSelectionState(this.items, +page));
    });

    for (let pageState = 0; pageState < selectedItemsStateOnAllPages.length; pageState++) {
      if (selectedItemsStateOnAllPages[pageState] === null || selectedItemsStateOnAllPages[pageState] === true) {
        return true; // there are still items selected on pages
      }
    }
    return false;
  }

  deselectAll(): void {
    this.selectionService.deselectAllProductsOnPage(this.pageNumber);
    this.searchFacade.clearSelectedProductsWithFiles();
    this.resetPreviousSelectedIndex();
  }

  getUnselectedItems(remainingSlots: number, selectedOnPage: number[]) {
    const slicedItems = this.items.filter(({ id }) => !selectedOnPage.includes(id)).slice(0, remainingSlots);

    return {
      slicedItemsIds: slicedItems.map(({ id }) => id),
      slicedItemsData: slicedItems.map((item) => item),
    };
  }

  runScheduleFilter(manufProductLine: number): void {
    this.searchKey = '';
    this.isActiveSchedule = true;
    this.searchFacade.setFiltersState({
      ...FILTER_INITIAL_STATE,
      manufProductLine: manufProductLine,
      touched: true,
    });
  }

  subscribeToToggleTreeView(): void {
    this.searchFacade.toggleTreeView$.pipe(takeUntil(this.unsubscribe)).subscribe((browseCategory) => {
      this.toggleTreeView = browseCategory;
    });
  }

  subscribeToToggleTreeViewBasicStructure(): void {
    this.searchFacade.toggleTreeViewBasicStructure$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isBasicTreeStructure) => {
        this.isBasicTreeStructure = isBasicTreeStructure;
      });
  }

  loadProducts(searchKey = '', pageNumber = 1, recordCount = DEFAULT_RECORD_COUNT): void {
    this.pageNumber = pageNumber;
    this.recordCount = recordCount;
    this.areProductsLoading = true;
    this.searchFacade.loadProducts(
      SearchLoadTypes.New,
      searchKey,
      this.recordCount,
      this.pageNumber,
      this.transformedFilters
    );
  }

  findProductSuggestions(searchQuery: string): void {
    this.searchFacade.loadProductSuggestions(searchQuery.trim(), this.transformedFilters);
  }

  startSearchProcess(searchQuery: string) {
    this.productSuggestions = [];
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

  handleSuggestions(event: { suggestion: string, filters: Filters, filtersState: FiltersState }) {
    this.searchSuggestionService.handleSuggestionSelected(
      event.suggestion,
      event.filters,
      event.filtersState,
      (state) => this.searchFacade.setFiltersState(state),
      (key, value) => this.queryParamsService.setFilterQuery(key, value),
      (query) => this.startSearchProcess(query)
    );
  }

  setDefaultFilters(): void {
    const filtersModified: FiltersState = {
      ...FILTER_INITIAL_STATE,
    };
    this.searchFacade.setFiltersState(filtersModified);
  }

  transformToFilters(filters: FiltersState): FilterParam[] {
    return Object.keys(filters)
      .filter(
        (key) =>
          filters[key] !== DEFAULT_FILTER_VALUE && filters[key] !== '' && filters[key] !== null && key !== 'touched'
      )
      .map((key) => ({
        property: FILTERS_API_MAPPER_OBJ[key],
        values: [String(filters[key])],
      }));
  }

  applyFiltersByQuery(params: Params): void {
    const manufacturers = params['manufacturers'] || DEFAULT_FILTER_VALUE;
    const categories = params['categories'] || DEFAULT_FILTER_VALUE;
    const materials = params['materials'] || DEFAULT_FILTER_VALUE;
    const installTypes = params['installTypes'] || DEFAULT_FILTER_VALUE;
    const productTypes = params['productTypes'] || DEFAULT_FILTER_VALUE;
    const materialSchedule = params['materialSchedule'] || DEFAULT_FILTER_VALUE;
    const pressureClass = params['pressureClass'] || DEFAULT_FILTER_VALUE;
    const fergusonFeatured = params['fergusonFeatured'] || false;

    this.filtersState = {
      ...FILTER_INITIAL_STATE,
      manufacturers,
      categories,
      materials,
      installTypes,
      productTypes,
      materialSchedule,
      pressureClass,
      touched: true,
    };

    if (fergusonFeatured) {
      this.filtersState.fergusonFeatured = 'true';
    }

    this.searchFacade.setFiltersState(this.filtersState);

    this.previousSelectedIndex = {};
  }

  ngOnDestroy(): void {
    this.searchFacade.clearSelectedSchedule();
    this.searchFacade.clearSelectedProductsWithFiles();
    this.unsubscribe.next();
    this.resizeObserver?.disconnect();
    this.downloadNotificationsService.destroy();
  }

  fetchAndShowProductDetails(product: ProductDetails): void {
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
    if (this.productsViewType === viewType) {
      return;
    }

    this.searchFacade.setProductViewType(viewType);

    const scrollProductId =
      this.selectedProducts.length > 0 ? this.getFirstSelectedProductId() : this.getLastViewedProductId();

    this.scrollToProduct(scrollProductId);
  }

  initProductView(): void {
    this.searchFacade.productViewType$.pipe(takeUntil(this.unsubscribe)).subscribe((storedViewType) => {
      if (storedViewType && storedViewType !== this.productsViewType) {
        this.productsViewType = storedViewType;
      }
    });
  }

  onPageChange(event: CustomEvent): void {
    if (!this.areProductsLoading) {
      this.hasAlreadySelectedAll = true;
      this.loadProducts(this.searchKey, event.detail);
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

  productSelected(event: { product: ProductDetails; isShiftPressed: boolean }, index: number): void {
    if (this.previousSelectedIndex[this.pageNumber] !== undefined && event.isShiftPressed) {
      let productsAffectedByExtendedSelection;
      if (index > this.previousSelectedIndex[this.pageNumber]) {
        productsAffectedByExtendedSelection = this.items.slice(this.previousSelectedIndex[this.pageNumber], index + 1);
      } else {
        productsAffectedByExtendedSelection = this.items.slice(index, this.previousSelectedIndex[this.pageNumber] + 1);
      }

      productsAffectedByExtendedSelection.forEach((extendedSelectionProduct) => {
        //without this timeout, the selection is not working properly when for example we have 58 elements selected on the first page
        //and then we want to select more than 2 elements on the second page so the MAX_SELECTION_LIMIT is exceeeded
        //without the timeout, the selection is not performed but the warning toast is shown
        setTimeout(() => {
          const isMaxSelectionReached = this.selectedProducts.length === MAX_SELECTION_LIMIT;
          if (
            !this.selectionService.isSelected(extendedSelectionProduct.id, this.pageNumber) &&
            !isMaxSelectionReached
          ) {
            this.selectionService.addToSelectedProductsPerPage(extendedSelectionProduct.id, this.pageNumber);
            this.searchFacade.selectProductsWithFiles([extendedSelectionProduct]);
          }
        }, 0);
      });
    } else {
      this.previousSelectedIndex[this.pageNumber] = index;
      this.selectionService.addToSelectedProductsPerPage(event.product.id, this.pageNumber);
      this.searchFacade.selectProductsWithFiles([event.product]);
    }
  }

  productSelectRemoved(event: { product: ProductDetails; isShiftPressed: boolean }, index: number): void {
    if (this.previousSelectedIndex[this.pageNumber] !== undefined && event.isShiftPressed) {
      let productsAffectedByExtendedSelection;

      if (index > this.previousSelectedIndex[this.pageNumber]) {
        productsAffectedByExtendedSelection = this.items.slice(this.previousSelectedIndex[this.pageNumber], index + 1);
      } else {
        productsAffectedByExtendedSelection = this.items.slice(index, this.previousSelectedIndex[this.pageNumber] + 1);
      }

      productsAffectedByExtendedSelection.forEach((extendedSelectionProduct) => {
        if (this.selectionService.isSelected(extendedSelectionProduct.id, this.pageNumber)) {
          this.selectionService.removeFromSelectedProductsPerPage(extendedSelectionProduct.id, this.pageNumber);
          this.searchFacade.removeSelectedProductsWithFiles([extendedSelectionProduct.id]);
        }
      });
    } else {
      this.previousSelectedIndex[this.pageNumber] = index;
      this.selectionService.removeFromSelectedProductsPerPage(event.product.id, this.pageNumber);
      this.searchFacade.removeSelectedProductsWithFiles([event.product.id]);
    }

    this.previousSelectedIndex[this.pageNumber] = index;
  }

  openDownloadList(): void {
    this.popupControlService.switchPopup(true, PopupType.Downloads);
  }

  openDownloadHistory(): void {
    this.popupControlService.switchPopup(true, PopupType.Downloads);
    this.fileDownloadService.openHistoryTab.next(true);
  }

  showToastNotificationChange(showToastNotification: boolean): void {
    this.showToastNotification = showToastNotification;
  }

  trackProducts(product: ProductDetails): number {
    return product.id;
  }

  initDownloadNotifications(): void {
    this.downloadNotificationsService.initDownloadNotifications(this.hasExtendedAccess);
    this.downloadNotificationsService.toastConfig$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((config: ToastConfig): void => {
        if (config) {
          this.toastConfig = config;
          this.showToastNotification = true;
        }
      });
    this.downloadNotificationsService.productIds$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((productsIds) => productsIds && productsIds.length > 0)
      )
      .subscribe((productsIds: number[]): void => {
        this.selectionService.removeItemsFromAllPages(productsIds);
        this.searchFacade.removeSelectedProductsWithFiles(productsIds);
      });
  }

  showWarningSelectionToast(): void {
    this.toastConfig = this.toastControlService.getSelectionWarningToastConfig();
    this.showToastNotification = true;
  }

  onTreeViewChanged() {
    this.searchFacade.loadTreeData(this.isBasicTreeStructure);
  }

  isPopupVisible(): Observable<boolean> {
    this.isThereAPopupVisible$ = combineLatest([
      this.isProductPopupVisible$,
      this.isDownloadsPopupVisible$,
      this.isRequestStatusPopupVisible$,
    ]).pipe(
      map(([productPopup, downloadsPopup, requestStatusPopup]) => productPopup || downloadsPopup || requestStatusPopup)
    );

    return this.isThereAPopupVisible$;
  }

  getFirstSelectedProductId() {
    const firstSelectedProductId = this.items.find((item) =>
      this.selectedProducts.some((selected) => selected.id === item.id)
    )?.id;

    return firstSelectedProductId;
  }

  getLastViewedProductId() {
    const productContainerRect = this.productContainer?.nativeElement.getBoundingClientRect();

    if (!productContainerRect) return;

    const lastViewedProductId = this.productComponents.find((product) => {
      const productRect = product.getNativeElement().getBoundingClientRect();

      // checks if the midpoint of a product component is within the visible section of the product container
      const productMidpoint = productRect.height / 2;
      const isVisible = productRect.top + productMidpoint >= productContainerRect.top;

      return isVisible;
    }).item.id;

    return lastViewedProductId;
  }

  scrollToProduct(productId: number) {
    setTimeout(() => {
      const product = this.productComponents.find((product) => {
        return product.item.id === productId;
      });

      product?.getNativeElement().scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  get itemsCountText(): string {
    if (!this.selectedProducts.length) {
      return `${this.totalResultCount} results`;
    }

    return `${this.selectedProducts.length} of ${this.totalResultCount} selected`;
  }

  private checkUserAccess(): void {
    combineLatest([this.authenticateFacade.validAuthentication$, this.licenseFacade.licenseCheckedOut$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([isAuthenticated, hasLicense]: [boolean, boolean]) => {
        this.hasExtendedAccess = isAuthenticated && hasLicense;
      });
  }

  private resetPreviousSelectedIndex(): void {
    setTimeout(() => {
      this.previousSelectedIndex[this.pageNumber] = undefined;
    });
  }
}
