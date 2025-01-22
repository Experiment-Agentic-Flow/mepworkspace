import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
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
  BREAKPOINTS,
  SCREEN_WIDTH_1920,
  SCREEN_WIDTH_2560,
  STYLES,
  MIN_COLUMNS_COUNT,
  MAX_COLUMNS_COUNT,
  MIN_CARD_WIDTH,
  MAX_CARD_WIDTH,
  CARD_HEIGHT,
  LIST_ITEM_HEIGHT,
  WINDOW_MARGIN_BOTTOM,
  CONTAINER_SCROLL_PADDING,
  PopupState,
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
export class SearchComponent implements OnInit, AfterViewInit {
  @ViewChild('treeContainer') treeContainer!: ElementRef;
  @ViewChild('pageHeader') pageHeader!: ElementRef;
  @ViewChild('toolbarContainer') toolbarContainer!: ElementRef;
  @ViewChild('contentHeader') contentHeader!: ElementRef;

  cardWidth: number;
  columnGridRows = 3;
  listGridRows = 5;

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
  treeContainerWidth: number;
  contentHeaderHeight: number;

  resizeObserver: ResizeObserver;

  private unsubscribe = new Subject<void>();
  private resizeWindowSubscription!: Subscription;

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

  ngAfterViewInit() {
    /* istanbul ignore next */
    this.resizeObserver.observe(this.treeContainer.nativeElement);
    /* istanbul ignore next */
    this.resizeObserver.observe(this.contentHeader.nativeElement);
  }

  ngOnInit() {
    this.subscribeToWindowResize();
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
    this.resizeObserver?.disconnect();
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

  subscribeToWindowResize(): void {
    /* istanbul ignore next */
    this.resizeWindowSubscription = fromEvent(window, 'resize')
      .pipe(takeUntil(this.unsubscribe), debounceTime(250))
      .subscribe(() => {
        this.calculateContainerSizes();
      });
  }

  subscribeToElementsResize(): void {
    /* istanbul ignore next */
    this.resizeObserver = new ResizeObserver((entries) => {
      let shouldCalculateContainerSize = false;

      entries.forEach((entry) => {
        if (entry.target === this.treeContainer.nativeElement) {
          const isSizeEqual = this.treeContainerWidth === entry.borderBoxSize[0].inlineSize;

          shouldCalculateContainerSize = shouldCalculateContainerSize ? shouldCalculateContainerSize : !isSizeEqual;

          this.treeContainerWidth = isSizeEqual ? this.treeContainerWidth : entry.borderBoxSize[0].inlineSize;
        }

        if (entry.target === this.contentHeader.nativeElement) {
          const isSizeEqual = this.contentHeaderHeight === entry.borderBoxSize[0].blockSize;

          shouldCalculateContainerSize = shouldCalculateContainerSize ? shouldCalculateContainerSize : !isSizeEqual;

          this.contentHeaderHeight = isSizeEqual ? this.contentHeaderHeight : entry.borderBoxSize[0].blockSize;
        }
      });

      shouldCalculateContainerSize && this.calculateContainerSizes();
    });
  }

  getBreakpoint(width: number) {
    if (width < SCREEN_WIDTH_1920) {
      return BREAKPOINTS.BELOW_1920;
    } else if (width >= SCREEN_WIDTH_1920 && width < SCREEN_WIDTH_2560) {
      return BREAKPOINTS.FROM_1920_TO_2560;
    } else {
      return BREAKPOINTS.ABOVE_2560;
    }
  }

  calculateContainerSizes() {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const breakpoint = this.getBreakpoint(windowWidth);
    const currentBreakpointStyles = STYLES[breakpoint];
    const windowPaddingLeft =
      this.toggleTreeView && this.treeContainerWidth > currentBreakpointStyles.windowPaddingLeft
        ? this.treeContainerWidth
        : currentBreakpointStyles.windowPaddingLeft;
    const windowPaddingRight = currentBreakpointStyles.windowPaddingRight;
    const availableWidthForContainer = windowWidth - windowPaddingLeft - windowPaddingRight - 20; // 20 - padding 10 (left and right)
    const availableHeightForContainer =
      windowHeight -
      this.pageHeader.nativeElement.offsetHeight -
      this.toolbarContainer.nativeElement.offsetHeight -
      this.contentHeaderHeight -
      WINDOW_MARGIN_BOTTOM;

    const possibleColumnsCount = this.calculateColumnsCount(availableWidthForContainer);
    this.gridColumnCount = possibleColumnsCount;
    this.columnsCount = possibleColumnsCount;
    this.cardWidth = this.calculateCardWidth(availableWidthForContainer, possibleColumnsCount);
    this.containerWidth = possibleColumnsCount * this.cardWidth + MARGIN * (possibleColumnsCount - 1);
    this.columnGridRows = this.calculateGridRows(availableHeightForContainer, CARD_HEIGHT);
    this.listGridRows = this.calculateGridRows(availableHeightForContainer, LIST_ITEM_HEIGHT);
  }

  calculateColumnsCount(availableSpace: number): number {
    const possibleMinColumns = Math.floor((availableSpace + MARGIN) / (MIN_CARD_WIDTH + MARGIN));
    const possibleMaxColumns = Math.floor((availableSpace + MARGIN) / (MAX_CARD_WIDTH + MARGIN));

    return Math.max(MIN_COLUMNS_COUNT, Math.min(Math.max(possibleMinColumns, possibleMaxColumns), MAX_COLUMNS_COUNT));
  }

  calculateCardWidth(availableSpace: number, columnsCount: number): number {
    const totalMargins = (columnsCount - 1) * MARGIN;
    const cardWidth = (availableSpace - CONTAINER_SCROLL_PADDING - totalMargins) / columnsCount;

    return Math.max(MIN_CARD_WIDTH, Math.min(cardWidth, MAX_CARD_WIDTH));
  }

  calculateGridRows(availableHeight: number, itemHeight: number): number {
    return Math.floor((availableHeight + MARGIN) / (itemHeight + MARGIN));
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
