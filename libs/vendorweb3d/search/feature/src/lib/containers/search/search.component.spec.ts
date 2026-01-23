import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '../../services/search.service';
import {
  SearchControlService,
  QueryParamsService,
  PopupControlService,
  DownloadFilesService,
} from '@hcworkspace/vendorweb3d/shared/feature';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, firstValueFrom, of, skip, Subject } from 'rxjs';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import {
  ProductsViewTypes,
  FILTERS_TEST_DATA_MOCK,
  FILTERS_TYPES,
  MOCKED_SCHEDULE,
  Schedule,
} from '@hcworkspace/vendorweb3d/search/model';
import { FILTER_INITIAL_STATE, SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';
import {
  DEFAULT_RECORD_COUNT,
  DownloadFilesData,
  MAX_SELECTION_LIMIT,
  PopupType,
  PRODUCT_DETAILS_MOCK,
  ProductDetails,
  ProductDetailsFile,
  PRODUCTS_OBJECT,
  SearchViewModes,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  UserAccessLevelFacade,
  Vendorweb3dDownloadFilesFacade,
  Vendorweb3dProductFacade,
} from '@hcworkspace/vendorweb3d/shared/data-access';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { DownloadNotificationsService } from '../../services/download-notifications.service';
import { ProductSelectionService } from '../../services/product-selection.service';

const SEARCH_KEY_MOCK = 'mock-search-key';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;
  let searchFacade: jest.Mocked<Vendorweb3dSearchFacade>;
  let searchService: jest.Mocked<SearchService>;
  let route: ActivatedRoute;
  let searchControlService: SearchControlService;
  let queryParamsService: QueryParamsService;
  let mockActivatedRoute: Partial<ActivatedRoute>;
  let userAccessLevelFacade: UserAccessLevelFacade;
  let popupService: PopupControlService;
  let downloadsListSubject: BehaviorSubject<ProductDetailsFile[]>;
  let downloadNotificationsService: DownloadNotificationsService;
  let selectionService: ProductSelectionService;
  let productDetailsSubject: Subject<any>;
  let isBasicTreeStructure$: BehaviorSubject<boolean>;
  let authenticationStateSubject: BehaviorSubject<{
      hasExtendedAccess: boolean;
      isAuthenticated: boolean;
      hasUnlicensedTIDAccess: boolean;
    }>;
  let router: Router;
  let searchFacadeStub: any;

  beforeAll(() => {
    globalThis.ResizeObserver = jest.fn().mockImplementation(() => ({
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
  });

  beforeEach(async () => {
    isBasicTreeStructure$ = new BehaviorSubject<boolean>(false);
    downloadsListSubject = new BehaviorSubject<ProductDetailsFile[]>([]);
    authenticationStateSubject = new BehaviorSubject({
      hasExtendedAccess: true,
      isAuthenticated: true,
      hasUnlicensedTIDAccess: false,
    });
    productDetailsSubject = new Subject<any>();

    const downloadFilesFacadeStub = {
      downloadsList$: downloadsListSubject.asObservable(),
    };
    const selectSchedule$ = new Subject<Schedule>();
    searchFacadeStub = {
      toggleTreeView$: of(true),
      selectSchedule$: selectSchedule$.asObservable(),
      allProducts$: of(PRODUCTS_OBJECT),
      selectProductsWithFiles$: of(PRODUCT_DETAILS_MOCK),
      toggleTreeViewBasicStructure$: isBasicTreeStructure$.asObservable(),
      selectProductsWithFiles: jest.fn(),
      resetToggleTreeView: jest.fn(),
      toggleTreeView: jest.fn(),
      loadProducts: jest.fn(),
      clearSearchResults: jest.fn(),
      clearSelectedSchedule: jest.fn(),
      removeSelectedProductsWithFiles: jest.fn(),
      clearSelectedProductsWithFiles: jest.fn(),
      loadTreeData: jest.fn(),
      filtersState$: of({ touched: true, ...FILTER_INITIAL_STATE }),
      filtersData$: of(FILTERS_TEST_DATA_MOCK),
      productViewType$: new BehaviorSubject<ProductsViewTypes>(null),
      setProductViewType: jest.fn(),
      loadProductSuggestions: jest.fn(),
      setFiltersState: jest.fn(),
    };

    const routerStub = {
      navigateByUrl: jest.fn(),
      navigate: jest.fn(),
    };

    const searchServiceStub = {
      loadTreeData: jest.fn(),
      setResetTreeView: jest.fn(),
    };

    const searchControlServiceMock = {
      setIgnoreToggle: jest.fn(),
      ignoreToggle: of(false),
    };

    const queryParamsServiceMock = {
      removeQueryParams: jest.fn(),
      setFilterQuery: jest.fn(),
      setTreeViewMode: jest.fn(),
    };

    const productFacadeStub = MockService(Vendorweb3dProductFacade, {
      loadProductDetails: jest.fn(),
    });

    const popupControlServiceMock = {
      switchPopup: jest.fn(),
      setData: jest.fn(),
      showRouteFolderPopup: of(null),
      visible: of(false),
    };

    const storeStub = {
      select() {},
    };

    authenticationStateSubject = new BehaviorSubject({
      hasExtendedAccess: true,
      isAuthenticated: true,
      hasUnlicensedTIDAccess: false,
    });

    const mockUserAccessLevelFacade = {
      authenticationState$: authenticationStateSubject.asObservable(),
    };

    mockActivatedRoute = {
      queryParams: of({ mode: SearchViewModes.TreeView, path: MOCKED_SCHEDULE.path }),
    };

    const mockFileDownloadService = {
      downloadFilesSuccess: new Subject<DownloadFilesData>(),
      downloadFilesFailed: new Subject<DownloadFilesData>(),
      browserNotSupportError: new Subject<string>(),
      openHistoryTab: {
        next: jest.fn(),
      },
    };

    const downloadNotificationsServiceMock = {
      initDownloadNotifications: jest.fn(),
      destroy: jest.fn(),
      toastConfig$: of({ message: 'Test Toast' }),
      productIds$: of([22, 34]),
    };

    const selectionServiceMock = {
      selectedProductsPerPage: {},
      addToSelectedProductsPerPage: jest.fn(),
      removeFromSelectedProductsPerPage: jest.fn().mockReturnValue({}),
      selectAllProductsOnPage: jest.fn(),
      deselectAllProductsOnPage: jest.fn(),
      clearSelectedProductsPerPage: jest.fn(),
      getProductsPageSelectionState: jest.fn().mockReturnValue({}),
      removeItemsFromAllPages: jest.fn().mockReturnValue({}),
      isSelected: jest.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      declarations: [SearchComponent],
      providers: [
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
        { provide: SearchService, useValue: searchServiceStub },
        { provide: SearchControlService, useValue: searchControlServiceMock },
        { provide: QueryParamsService, useValue: queryParamsServiceMock },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: Vendorweb3dProductFacade, useValue: productFacadeStub },
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: Store, useFactory: () => storeStub },
        { provide: UserAccessLevelFacade, useValue: mockUserAccessLevelFacade },
        { provide: DownloadFilesService, useValue: mockFileDownloadService },
        { provide: Vendorweb3dDownloadFilesFacade, useFactory: () => downloadFilesFacadeStub },
        { provide: DownloadNotificationsService, useValue: downloadNotificationsServiceMock },
        { provide: ProductSelectionService, useValue: selectionServiceMock },
        { provide: Router, useValue: routerStub },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    Object.defineProperty(searchFacadeStub, 'productSuggestions$', {
      get: () => of([]),
      configurable: true,
    });
    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade) as jest.Mocked<Vendorweb3dSearchFacade>;
    searchService = TestBed.inject(SearchService) as jest.Mocked<SearchService>;
    route = TestBed.inject(ActivatedRoute);
    searchControlService = TestBed.inject(SearchControlService);
    queryParamsService = TestBed.inject(QueryParamsService);
    userAccessLevelFacade = TestBed.inject(UserAccessLevelFacade);
    popupService = TestBed.inject(PopupControlService);
    downloadNotificationsService = TestBed.inject(DownloadNotificationsService);
    selectionService = TestBed.inject(ProductSelectionService);
    router = TestBed.inject(Router);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe to user access level on initialization', () => {
    component.ngOnInit();

    expect(component.hasExtendedAccess).toBe(true);
    expect(component.isAuthenticatedWithTIDButNoLicense).toBe(false);
  });

  it('should update both properties when authenticationState$ emits new value', () => {
    component.ngOnInit();

    authenticationStateSubject.next({
      hasExtendedAccess: false,
      isAuthenticated: true,
      hasUnlicensedTIDAccess: true,
    });

    expect(component.hasExtendedAccess).toBe(false);
    expect(component.isAuthenticatedWithTIDButNoLicense).toBe(true);
  });

  it('should call list of methods on init', () => {
    const subscribeToFiltersDataSpy = jest.spyOn(component, 'subscribeToFiltersData');
    const setFiltersStateSpy = jest.spyOn(component, 'setDefaultFilters');
    const setIgnoreToggleSpy = jest.spyOn(searchControlService, 'setIgnoreToggle');
    const setDefaultFiltersSpy = jest.spyOn(component, 'setDefaultFilters');
    const subscribeToScheduleSpy = jest.spyOn(component, 'subscribeToSchedule');
    const resetToggleTreeViewSpy = jest.spyOn(searchFacade, 'resetToggleTreeView');
    const subscribeToToggleTreeViewSpy = jest.spyOn(component, 'subscribeToToggleTreeView');
    const subscribeToQueryParamsSpy = jest.spyOn(component, 'subscribeToQueryParams');
    const subscribeToProductsSpy = jest.spyOn(component, 'subscribeToProducts');
    const subscribeToFiltersSpy = jest.spyOn(component, 'subscribeToFilters');

    component.ngOnInit();

    expect(subscribeToFiltersDataSpy).toHaveBeenCalled();
    expect(setFiltersStateSpy).toHaveBeenCalled();
    expect(setIgnoreToggleSpy).toHaveBeenCalled();
    expect(setDefaultFiltersSpy).toHaveBeenCalled();
    expect(subscribeToScheduleSpy).toHaveBeenCalled();
    expect(resetToggleTreeViewSpy).toHaveBeenCalled();
    expect(subscribeToToggleTreeViewSpy).toHaveBeenCalled();
    expect(subscribeToQueryParamsSpy).toHaveBeenCalled();
    expect(subscribeToProductsSpy).toHaveBeenCalled();
    expect(subscribeToFiltersSpy).toHaveBeenCalled();
  });

  describe('subscribeToToggleTreeViewBasicStructure - onInit', () => {
    it('should set isBasicTreeStructure=true when observable emits true', () => {
      isBasicTreeStructure$.next(true);
      component.ngOnInit();

      expect(component.isBasicTreeStructure).toBe(true);
    });

    it('should set isBasicTreeStructure=false when observable emits false', () => {
      isBasicTreeStructure$.next(false);
      component.ngOnInit();

      expect(component.isBasicTreeStructure).toBe(false);
    });
  });

  it('should set pageNumber and call search facade loadProducts', () => {
    const loadProductsSpy = jest.spyOn(searchFacade, 'loadProducts');
    searchFacade.filtersState$ = of({ ...FILTER_INITIAL_STATE, touched: true });
    component.searchKey = SEARCH_KEY_MOCK;
    component.subscribeToFilters();
    expect(component.pageNumber).toBe(1);
    expect(loadProductsSpy).toHaveBeenCalledWith(
      SearchLoadTypes.New,
      SEARCH_KEY_MOCK,
      DEFAULT_RECORD_COUNT,
      1,
      component.transformedFilters
    );
  });

  it('should set isActiveSchedule and applyFiltersByQuery when subscribe to query params', () => {
    const applyFiltersByQuerySpy = jest.spyOn(component, 'applyFiltersByQuery');
    const setResetTreeViewSpy = jest.spyOn(searchService, 'setResetTreeView');
    searchControlService.ignoreToggle = new BehaviorSubject(false);
    const params = { mode: SearchViewModes.Filter, searchKey: SEARCH_KEY_MOCK };
    route.queryParams = of(params);
    component.subscribeToQueryParams();
    expect(component.searchKey).toBe(SEARCH_KEY_MOCK);
    expect(component.isActiveSchedule).toBeFalsy();
    expect(applyFiltersByQuerySpy).toHaveBeenCalledWith(params);
    expect(setResetTreeViewSpy).toHaveBeenCalled();
  });

  it('should set isActiveSchedule and applyFiltersByQuery when subscribe to query params, searchKey is empty', () => {
    searchControlService.ignoreToggle = new BehaviorSubject(false);
    const params = { mode: SearchViewModes.Filter };
    route.queryParams = of(params);
    component.subscribeToQueryParams();
    expect(component.searchKey).toBe('');
  });

  it('should set isActiveSchedule and applyFiltersByQuery when subscribe to query params', () => {
    const params = { mode: SearchViewModes.Filter, searchKey: SEARCH_KEY_MOCK };
    route.queryParams = of(params);
    const applyFiltersByQuerySpy = jest.spyOn(component, 'applyFiltersByQuery');
    searchControlService.ignoreToggle = new BehaviorSubject(true);
    component.subscribeToQueryParams();
    expect(applyFiltersByQuerySpy).not.toHaveBeenCalled();
  });

  it('should set fergusonFeatured state when call applyFiltersByQuery', () => {
    const params = { mode: SearchViewModes.Filter, fergusonFeatured: 'true' };
    route.queryParams = of(params);
    jest.spyOn(component, 'applyFiltersByQuery');
    searchControlService.ignoreToggle = new BehaviorSubject(true);
    component.applyFiltersByQuery(params);
    expect(component.filtersState.fergusonFeatured).toBe('true');
  });

  it('should call runScheduleFilter and setTreeViewMode when subscribe to schedule', () => {
    const setTreeViewModeSpy = jest.spyOn(queryParamsService, 'setTreeViewMode');
    const runScheduleFilterSpy = jest.spyOn(component, 'runScheduleFilter');
    searchFacade.selectSchedule$ = of(MOCKED_SCHEDULE, MOCKED_SCHEDULE);
    const valuesToRemove = [...FILTERS_TYPES, 'searchKey'];
    component.subscribeToSchedule();
    expect(setTreeViewModeSpy).toHaveBeenCalledWith(
      valuesToRemove,
      MOCKED_SCHEDULE.schedulePath,
      MOCKED_SCHEDULE.manufProductLine
    );
    expect(runScheduleFilterSpy).toHaveBeenCalledWith(MOCKED_SCHEDULE.manufProductLine);
  });

  it('should load products on search when call startSearchProcess', () => {
    const searchKey = 'test';
    component.searchKey = 'test';
    component.startSearchProcess(searchKey);
    expect(searchFacade.loadProducts).toHaveBeenCalledWith(
      SearchLoadTypes.New,
      searchKey,
      DEFAULT_RECORD_COUNT,
      1,
      component.transformedFilters
    );
  });

  it('should load products on search, search key is empty', () => {
    const searchKey = '';
    component.searchKey = 'test';
    component.startSearchProcess(searchKey);
    expect(searchFacade.loadProducts).not.toHaveBeenCalled();
  });

  it('should transform filters correctly', () => {
    const filtersState = { ...FILTER_INITIAL_STATE, manufacturers: 'test' };
    const transformedFilters = component.transformToFilters(filtersState);
    expect(transformedFilters).toEqual([{ property: 'Manufacturer', values: ['test'] }]);
  });

  describe('fetchAndShowProductDetails', () => {
    it('should call loadProductDetails with product id and showProductViewPopup with result', () => {
      const product = { id: 123 } as any;
      const productDetails = {
        id: 123,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        downloadPath: { advanced: '', basic: '' },
        isFergusonApproved: false,
        files: [],
        material: '',
      } as ProductDetails

      (component as any).productFacade.loadProductDetails = jest.fn();

      component.productDetails$ = productDetailsSubject.asObservable();

      jest.spyOn(component, 'showProductViewPopup');
      component.fetchAndShowProductDetails(product);

      expect((component as any).productFacade.loadProductDetails).toHaveBeenCalledWith(123);

      productDetailsSubject.next({});
      productDetailsSubject.next(productDetails);

      expect(component.showProductViewPopup).toHaveBeenCalledWith(productDetails);
    });
  });

  describe('showProductViewPopup', () => {
    it('should call switchPopup with true and PopupType.Product, and setData with productDetails', () => {
      const productDetails = {
        id: 1,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        downloadPath: {
          advanced: '',
          basic: '',
        },
        isFergusonApproved: false,
        files: [],
        material: '',
      } as ProductDetails;
      const switchPopupSpy = jest.spyOn(popupService, 'switchPopup');
      const setDataSpy = jest.spyOn(popupService, 'setData');

      component.showProductViewPopup(productDetails);

      expect(switchPopupSpy).toHaveBeenCalledWith(true, PopupType.Product);
      expect(setDataSpy).toHaveBeenCalledWith(productDetails);
    });
  });

  it('should change products view', () => {
    component.toggleProductsView(ProductsViewTypes.GridView);
    (searchFacade.productViewType$ as BehaviorSubject<string>).next(ProductsViewTypes.GridView);
    searchFacade.productViewType$.subscribe((viewType) => {
      expect(viewType).toEqual(ProductsViewTypes.GridView);
    });

    component.toggleProductsView(ProductsViewTypes.ListView);
    (searchFacade.productViewType$ as BehaviorSubject<string>).next(ProductsViewTypes.ListView);
    searchFacade.productViewType$.subscribe((viewType) => {
      expect(viewType).toEqual(ProductsViewTypes.ListView);
    });
  });

  it('should not change product view if already in that view', () => {
    const scrollSpy = jest.spyOn(component, 'scrollToProduct');

    component.productsViewType = ProductsViewTypes.GridView;
    component.toggleProductsView(ProductsViewTypes.GridView);
    expect(scrollSpy).not.toHaveBeenCalled();

    component.productsViewType = ProductsViewTypes.ListView;
    component.toggleProductsView(ProductsViewTypes.ListView);
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it('should scroll on product view change', () => {
    const scrollSpy = jest.spyOn(component, 'scrollToProduct');

    component.toggleProductsView(ProductsViewTypes.ListView);
    expect(scrollSpy).toHaveBeenCalled();

    component.toggleProductsView(ProductsViewTypes.GridView);
    expect(scrollSpy).toHaveBeenCalled();
  });

  it('should scroll to last viewed product when no products are selected', () => {
    const scrollSpy = jest.spyOn(component, 'scrollToProduct');
    const lastViewedProductIdSpy = jest.spyOn(component, 'getLastViewedProductId');
    const firstSelectedProductIdSpy = jest.spyOn(component, 'getFirstSelectedProductId');

    component.items = [PRODUCT_DETAILS_MOCK, PRODUCT_DETAILS_MOCK];
    component.selectedProducts = [];

    component.toggleProductsView(ProductsViewTypes.ListView);

    expect(lastViewedProductIdSpy).toHaveBeenCalled();
    expect(firstSelectedProductIdSpy).not.toHaveBeenCalled();
    expect(scrollSpy).toHaveBeenCalled();
  });

  it('should scroll to first selected product when a product is selected', () => {
    const scrollSpy = jest.spyOn(component, 'scrollToProduct');
    const lastViewedProductIdSpy = jest.spyOn(component, 'getLastViewedProductId');
    const firstSelectedProductIdSpy = jest.spyOn(component, 'getFirstSelectedProductId');

    component.items = [PRODUCT_DETAILS_MOCK, PRODUCT_DETAILS_MOCK, PRODUCT_DETAILS_MOCK, PRODUCT_DETAILS_MOCK];
    component.selectedProducts = [component.items[2]];

    component.toggleProductsView(ProductsViewTypes.ListView);

    expect(lastViewedProductIdSpy).not.toHaveBeenCalled();
    expect(firstSelectedProductIdSpy).toHaveBeenCalled();
    expect(scrollSpy).toHaveBeenCalledWith(component.items[2].id);
  });

  it('should call loadProducts when event is "null" and not all items are selected on page', () => {
    component.productsPageSelectionState = false;
    component.pageNumber = 3;
    component.totalResultCount = 100;
    component.searchKey = 'test';

    jest.spyOn(component, 'loadProducts');

    component.selectAllItems(null);

    expect(component.pageNumber).toBe(1);
    expect(component.loadProducts).toHaveBeenCalledWith('test', 1, 100);
  });

  it('should call deselectAll when event is false', () => {
    jest.spyOn(component, 'deselectAll');

    component.selectAllItems(false);

    expect(component.deselectAll).toHaveBeenCalled();
  });

  it('trackProducts should return product id', () => {
    const result = component.trackProducts(PRODUCT_DETAILS_MOCK);

    expect(result).toBe(1);
  });

  it('showToastNotificationChange should update showToastNotification to false', () => {
    component.showToastNotification = true;

    component.showToastNotificationChange(false);

    expect(component.showToastNotification).toBe(false);
  });

  describe('openDownloadList', () => {
    test.each([
      { hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, shouldCall: true },
      { hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, shouldCall: true },
      { hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: true, shouldCall: true },
      { hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shouldCall: false },
    ])(
      'openDownloadList should call switchPopups when openDownloadList is called',
      ({ hasExtendedAccess, isAuthenticatedWithTIDButNoLicense, shouldCall }) => {
        component.hasExtendedAccess = hasExtendedAccess;
        component.isAuthenticatedWithTIDButNoLicense = isAuthenticatedWithTIDButNoLicense;

        component.openDownloadList();

        if (shouldCall) {
          expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupType.Downloads);
        } else {
          expect(popupService.switchPopup).not.toHaveBeenCalled();
        }
      }
    );
  });

  describe('openDownloadHistory', () => {
    test.each([
      { hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, shouldCall: true },
      { hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, shouldCall: true },
      { hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: true, shouldCall: true },
      { hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shouldCall: false },
    ])(
      'openDownloadHistory should call switchPopups when openDownloadHistory is called',
      ({ hasExtendedAccess, isAuthenticatedWithTIDButNoLicense, shouldCall }) => {
        component.hasExtendedAccess = hasExtendedAccess;
        component.isAuthenticatedWithTIDButNoLicense = isAuthenticatedWithTIDButNoLicense;

        component.openDownloadHistory();

        if (shouldCall) {
          expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupType.Downloads);
          expect((component as any).fileDownloadService.openHistoryTab.next).toHaveBeenCalledWith(true);
        } else {
          expect(popupService.switchPopup).not.toHaveBeenCalled();
          expect((component as any).fileDownloadService.openHistoryTab.next).not.toHaveBeenCalled();
        }
      }
    );
  });

  it('onPageChange should not call loadProducts if areProductsLoading is true', () => {
    component.areProductsLoading = true;

    const spy = jest.spyOn(component, 'loadProducts');
    const event = new CustomEvent('pageChange', { detail: 2 });

    component.onPageChange(event);

    expect(spy).not.toHaveBeenCalled();
  });

  it('onPageChange should call loadProducts with appropriate params', () => {
    component.areProductsLoading = false;
    component.searchKey = 'test';
    component.transformedFilters = [];

    const spy = jest.spyOn(component, 'loadProducts');
    const event = new CustomEvent('pageChange', { detail: 2 });

    component.onPageChange(event);

    expect(component.pageNumber).toBe(2);
    expect(spy).toHaveBeenCalledWith(component.searchKey, 2);
  });

  it('productSelectRemoved should call removeSelectedProductsWithFiles with the given product', () => {
    const event = { product: PRODUCT_DETAILS_MOCK, isShiftPressed: false };
    const index = 22;

    component.productSelectRemoved(event, index);

    expect(selectionService.removeFromSelectedProductsPerPage).toHaveBeenCalledWith(
      event.product.id,
      component.pageNumber
    );
    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([event.product.id]);
    expect(component.previousSelectedIndex[component.pageNumber]).toBe(index);
  });

  it('productSelectRemoved should handle shift deselect a range of products', () => {
    component.items = Array.from({ length: 4 }, (_, i) => ({
      ...JSON.parse(JSON.stringify(PRODUCT_DETAILS_MOCK)),
      id: i + 1,
    }));

    component.previousSelectedIndex[component.pageNumber] = 1;

    const index = 3;
    const event = { product: component.items[index], isShiftPressed: true };

    jest.spyOn(selectionService, 'isSelected').mockReturnValue(true);

    component.productSelectRemoved(event, index);

    expect(selectionService.removeFromSelectedProductsPerPage).not.toHaveBeenCalledWith(1, component.pageNumber);
    expect(selectionService.removeFromSelectedProductsPerPage).toHaveBeenCalledWith(2, component.pageNumber);
    expect(selectionService.removeFromSelectedProductsPerPage).toHaveBeenCalledWith(3, component.pageNumber);
    expect(selectionService.removeFromSelectedProductsPerPage).toHaveBeenCalledWith(4, component.pageNumber);

    expect(searchFacade.removeSelectedProductsWithFiles).not.toHaveBeenCalledWith([component.items[0].id]);
    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([component.items[1].id]);
    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([component.items[2].id]);
    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([component.items[3].id]);

    expect(component.previousSelectedIndex[component.pageNumber]).toBe(index);
  });

  it('productSelectRemoved should not deselect additional products if none are selected in the range', () => {
    component.items = Array.from({ length: 4 }, (_, i) => ({
      ...JSON.parse(JSON.stringify(PRODUCT_DETAILS_MOCK)),
      id: i + 1,
    }));

    component.previousSelectedIndex[component.pageNumber] = 1;

    const index = 3;
    const event = { product: component.items[index], isShiftPressed: true };

    jest.spyOn(selectionService, 'isSelected').mockReturnValue(false);

    component.productSelectRemoved(event, index);

    expect(selectionService.removeFromSelectedProductsPerPage).not.toHaveBeenCalledWith(1, component.pageNumber);
    expect(selectionService.removeFromSelectedProductsPerPage).not.toHaveBeenCalledWith(2, component.pageNumber);
    expect(selectionService.removeFromSelectedProductsPerPage).not.toHaveBeenCalledWith(3, component.pageNumber);
    expect(selectionService.removeFromSelectedProductsPerPage).not.toHaveBeenCalledWith(4, component.pageNumber);

    expect(searchFacade.removeSelectedProductsWithFiles).not.toHaveBeenCalledWith([component.items[0].id]);
    expect(searchFacade.removeSelectedProductsWithFiles).not.toHaveBeenCalledWith([component.items[1].id]);
    expect(searchFacade.removeSelectedProductsWithFiles).not.toHaveBeenCalledWith([component.items[2].id]);
    expect(searchFacade.removeSelectedProductsWithFiles).not.toHaveBeenCalledWith([component.items[3].id]);

    expect(component.previousSelectedIndex[component.pageNumber]).toBe(index);
  });

  it('productSelectRemoved should handle reverse shift deselection', () => {
    component.items = Array.from({ length: 4 }, (_, i) => ({
      ...JSON.parse(JSON.stringify(PRODUCT_DETAILS_MOCK)),
      id: i + 1,
    }));

    component.previousSelectedIndex[component.pageNumber] = 3;

    const index = 1;
    const event = { product: component.items[index], isShiftPressed: true };

    jest.spyOn(selectionService, 'isSelected').mockReturnValue(true);

    component.productSelectRemoved(event, index);

    expect(selectionService.removeFromSelectedProductsPerPage).not.toHaveBeenCalledWith(1, component.pageNumber);
    expect(selectionService.removeFromSelectedProductsPerPage).toHaveBeenCalledWith(2, component.pageNumber);
    expect(selectionService.removeFromSelectedProductsPerPage).toHaveBeenCalledWith(3, component.pageNumber);
    expect(selectionService.removeFromSelectedProductsPerPage).toHaveBeenCalledWith(4, component.pageNumber);

    expect(searchFacade.removeSelectedProductsWithFiles).not.toHaveBeenCalledWith([component.items[0].id]);
    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([component.items[1].id]);
    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([component.items[2].id]);
    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([component.items[3].id]);

    expect(component.previousSelectedIndex[component.pageNumber]).toBe(index);
  });

  describe('productSelected', () => {
    it('should call selectProductsWithFiles with the given product', () => {
      const event = { product: PRODUCT_DETAILS_MOCK, isShiftPressed: false };
      const index = 22;

      component.productSelected(event, index);

      expect(selectionService.addToSelectedProductsPerPage).toHaveBeenCalledWith(
        event.product.id,
        component.pageNumber
      );
      expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([event.product]);
      expect(component.previousSelectedIndex[component.pageNumber]).toBe(index);
    });

    it('should handle shift selection and select a range of products', () => {
      component.items = Array.from({ length: 4 }, (_, i) => ({
        ...JSON.parse(JSON.stringify(PRODUCT_DETAILS_MOCK)),
        id: i + 1,
      }));

      component.previousSelectedIndex[component.pageNumber] = 1;

      const index = 3;
      const event = { product: component.items[index], isShiftPressed: true };

      jest.spyOn(selectionService, 'isSelected').mockReturnValue(false);

      component.productSelected(event, index);

      setTimeout(() => {
        expect(selectionService.addToSelectedProductsPerPage).not.toHaveBeenCalledWith(0, component.pageNumber);
        expect(selectionService.addToSelectedProductsPerPage).toHaveBeenCalledWith(1, component.pageNumber);
        expect(selectionService.addToSelectedProductsPerPage).toHaveBeenCalledWith(2, component.pageNumber);
        expect(selectionService.addToSelectedProductsPerPage).toHaveBeenCalledWith(3, component.pageNumber);

        expect(searchFacade.selectProductsWithFiles).not.toHaveBeenCalledWith([component.items[0]]);
        expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([component.items[1]]);
        expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([component.items[2]]);
        expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([component.items[3]]);

        expect(component.previousSelectedIndex[component.pageNumber]).toBe(index);
      }, 0);
    });

    it('should not select additional products if MAX_SELECTION_LIMIT is reached', () => {
      component.items = Array.from({ length: 4 }, (_, i) => ({
        ...JSON.parse(JSON.stringify(PRODUCT_DETAILS_MOCK)),
        id: i + 1,
      }));

      component.previousSelectedIndex[component.pageNumber] = 1;

      const index = 3;
      const event = { product: component.items[index], isShiftPressed: true };

      component.previousSelectedIndex[component.pageNumber] = 1;
      component.selectedProducts = Array.from({ length: MAX_SELECTION_LIMIT }, (_, i) => ({
        ...JSON.parse(JSON.stringify(PRODUCT_DETAILS_MOCK)),
        id: i + 1,
      }));

      jest.spyOn(selectionService, 'isSelected').mockReturnValue(false);

      component.productSelected(event, index);

      setTimeout(() => {
        expect(selectionService.addToSelectedProductsPerPage).not.toHaveBeenCalledWith(0, component.pageNumber);
        expect(selectionService.addToSelectedProductsPerPage).toHaveBeenCalledWith(1, component.pageNumber);
        expect(selectionService.addToSelectedProductsPerPage).not.toHaveBeenCalledWith(2, component.pageNumber);
        expect(selectionService.addToSelectedProductsPerPage).not.toHaveBeenCalledWith(3, component.pageNumber);

        expect(searchFacade.selectProductsWithFiles).not.toHaveBeenCalledWith([component.items[0]]);
        expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([component.items[1]]);
        expect(searchFacade.selectProductsWithFiles).not.toHaveBeenCalledWith([component.items[2]]);
        expect(searchFacade.selectProductsWithFiles).not.toHaveBeenCalledWith([component.items[3]]);

        expect(component.previousSelectedIndex[component.pageNumber]).toBe(index);
      }, 0);
    });

    it('should handle reverse shift selection', () => {
      component.items = Array.from({ length: 4 }, (_, i) => ({
        ...JSON.parse(JSON.stringify(PRODUCT_DETAILS_MOCK)),
        id: i + 1,
      }));

      component.previousSelectedIndex[component.pageNumber] = 3;

      const index = 1;
      const event = { product: component.items[index], isShiftPressed: true };

      jest.spyOn(selectionService, 'isSelected').mockReturnValue(false);

      component.productSelected(event, index);

      setTimeout(() => {
        expect(selectionService.addToSelectedProductsPerPage).not.toHaveBeenCalledWith(0, component.pageNumber);
        expect(selectionService.addToSelectedProductsPerPage).toHaveBeenCalledWith(1, component.pageNumber);
        expect(selectionService.addToSelectedProductsPerPage).toHaveBeenCalledWith(2, component.pageNumber);
        expect(selectionService.addToSelectedProductsPerPage).toHaveBeenCalledWith(3, component.pageNumber);

        expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([component.items[0]]);
        expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([component.items[1]]);
        expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([component.items[2]]);
        expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([component.items[3]]);

        expect(component.previousSelectedIndex[component.pageNumber]).toBe(index);
      }, 0);
    });

    it('should add to selection and call selectProductsWithFiles if not selected and max not reached', () => {
      jest.useFakeTimers();

      const mockProduct1 = { ...PRODUCT_DETAILS_MOCK, id: 1 };
      const mockProduct2 = { ...PRODUCT_DETAILS_MOCK, id: 2 };
      component.items = [mockProduct1, mockProduct2];
      component.pageNumber = 1;
      component.selectedProducts = [mockProduct1];
      const index = 1;
      const event = { product: component.items[index], isShiftPressed: true };

      jest.spyOn(selectionService, 'isSelected').mockReturnValue(false);
      const addToSelectedSpy = jest.spyOn(selectionService, 'addToSelectedProductsPerPage');
      const selectProductsSpy = jest.spyOn(searchFacade, 'selectProductsWithFiles');

      component.productSelected(event, index);
      jest.runAllTimers();

      expect(addToSelectedSpy).toHaveBeenCalledWith(component.items[1].id, component.pageNumber);
      expect(selectProductsSpy).toHaveBeenCalledWith([component.items[1]]);
      jest.useRealTimers();
    });

    it('should NOT add to selection if already selected (shift selection, setTimeout branch)', () => {
      jest.useFakeTimers();
      const mockProduct1 = { ...PRODUCT_DETAILS_MOCK, id: 1 };
      const mockProduct2 = { ...PRODUCT_DETAILS_MOCK, id: 2 };
      component.items = [mockProduct1, mockProduct2];
      component.pageNumber = 1;

      component.selectedProducts = [mockProduct1];
      component.previousSelectedIndex[component.pageNumber] = 0;
      const index = 1;
      const event = { product: component.items[index], isShiftPressed: true };

      jest.spyOn(selectionService, 'isSelected').mockReturnValue(true);
      const addToSelectedSpy = jest.spyOn(selectionService, 'addToSelectedProductsPerPage');
      const selectProductsSpy = jest.spyOn(searchFacade, 'selectProductsWithFiles');

      component.productSelected(event, index);
      jest.runAllTimers();

      expect(addToSelectedSpy).not.toHaveBeenCalled();
      expect(selectProductsSpy).not.toHaveBeenCalled();
      jest.useRealTimers();
    });
  });

  it('loadProducts should use default param values and call search facade loadProducts', () => {
    const loadProductsSpy = jest.spyOn(searchFacade, 'loadProducts');

    component.loadProducts();

    expect(loadProductsSpy).toHaveBeenCalledWith(
      SearchLoadTypes.New,
      '',
      DEFAULT_RECORD_COUNT,
      1,
      component.transformedFilters
    );
  });

  describe('initDownloadNotifications', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    test.each([
      { hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, expectedValue: true },
      { hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, expectedValue: true },
      { hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: true, expectedValue: true },
      { hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, expectedValue: false },
    ])(
      'should initialize download notifications',
      ({ hasExtendedAccess, isAuthenticatedWithTIDButNoLicense, expectedValue }) => {
        component.hasExtendedAccess = hasExtendedAccess;
        component.isAuthenticatedWithTIDButNoLicense = isAuthenticatedWithTIDButNoLicense;

        component.initDownloadNotifications();

        expect(downloadNotificationsService.initDownloadNotifications).toHaveBeenCalledWith(expectedValue);
      }
    );

    it('should update toastConfig and show toast notification', () => {
      component.hasExtendedAccess = true;
      component.isAuthenticatedWithTIDButNoLicense = false;

      component.initDownloadNotifications();

      expect(component.toastConfig).toEqual({ message: 'Test Toast' });
      expect(component.showToastNotification).toBe(true);
      expect(selectionService.removeItemsFromAllPages).toHaveBeenCalledWith([22, 34]);
    });
  });

  describe('initProductView', () => {
    it('should set productsViewType in store if views do not match', () => {
      component.productsViewType = 'Grid View';
      (searchFacade.productViewType$ as BehaviorSubject<string>).next('List View');

      component.initProductView();
      expect(component.productsViewType).toBe('List View');
    });
  });

  describe('subscribeToProductSelection', () => {
    it('should update selectedProducts when receiving data', () => {
      const productsMock = [
        {
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            },
          ],
        },
        {
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            },
          ],
        },
      ];

      searchFacade.selectProductsWithFiles$ = of(productsMock);

      component.subscribeToProductSelection();

      expect(component.selectedProducts).toEqual(productsMock);
    });

    it('should call clearSelectedProductsPerPage if no selected products but selectedProductsPerPage is not empty', () => {
      searchFacade.selectProductsWithFiles$ = of([]);
      selectionService.selectedProductsPerPage = { 1: new Set([1]) };

      component.subscribeToProductSelection();

      expect(selectionService.clearSelectedProductsPerPage).toHaveBeenCalled();
    });

    it('should call getProductsPageSelectionState to update selection state', () => {
      component.items = [
        {
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            },
          ],
        },
        {
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            },
          ],
        },
      ];
      component.pageNumber = 2;

      component.subscribeToProductSelection();

      expect(selectionService.getProductsPageSelectionState).toHaveBeenCalledWith(
        component.items,
        component.pageNumber
      );
    });

    it('should set productsGlobalSelectionState to true if productsPageSelectionState is true (all items on a page is selected)', () => {
      component.items = [
        {
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            },
          ],
        },
        {
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            },
          ],
        },
      ];
      component.pageNumber = 1;

      selectionService.selectedProductsPerPage = {
        1: new Set([1, 2]),
      };

      jest.spyOn(selectionService, 'getProductsPageSelectionState').mockImplementation((products, pageNumber) => {
        const size = selectionService.selectedProductsPerPage[pageNumber]?.size;

        return !size ? false : size < products.length ? null : true;
      });

      component.subscribeToProductSelection();

      expect(component.productsGlobalSelectionState).toBe(true);
    });

    it('should set productsGlobalSelectionState to null if there are items still selected on pages', () => {
      jest.spyOn(selectionService, 'getProductsPageSelectionState').mockReturnValue(null);
      jest.spyOn(component, 'areTherePagesWithItems');

      component.previousSelectedIndex = {
        1: 2,
      };

      component.subscribeToProductSelection();
      expect(component.areTherePagesWithItems).toHaveBeenCalled();
      expect(component.productsGlobalSelectionState);
    });

    it('should set productsGlobalSelectionState to false if there are no items selected on any page', () => {
      jest.spyOn(selectionService, 'getProductsPageSelectionState').mockReturnValue(false);
      jest.spyOn(component, 'areTherePagesWithItems');

      component.previousSelectedIndex = {};

      component.subscribeToProductSelection();

      expect(component.areTherePagesWithItems).toHaveBeenCalled();
      expect(component.productsGlobalSelectionState).toBe(false);
    });

    // it('should call showWarningSelectionTost when max selection reached', () => {
    //   const selectedProducts = Array.from({ length: 50000 }, (_, i) => ({
    //     id: i + 1,
    //     manufacturer: 'Material',
    //     description: 'ABB',
    //     productLine: 'Line',
    //     image: '',
    //     path: '',
    //     downloadPath: {
    //       advanced: '',
    //       basic: '',
    //     },
    //     isFergusonApproved: false,
    //     material: 'Test material',
    //       files: [
    //           {
    //           fileName: 'file1',
    //           image: 'image1',
    //           fileType: 'itm',
    //           applicationVersion: null,
    //         }
    //       ],
    //   }));
    //   searchFacade.selectProductsWithFiles$ = of(selectedProducts);
    //   component.subscribeToProductSelection();

    //   expect(component.showToastNotification).toBe(true);
    // });
  });

  describe('subscribeToProductSuggestions', () => {
    it('should set productSuggestions from productSuggestions$ observable', () => {
      const mockSuggestions = [
        { description: 'Product 1' },
        { description: 'Product 2' }
      ];
      Object.defineProperty(searchFacadeStub, 'productSuggestions$', {
        get: () => of(mockSuggestions),
        configurable: true,
      });

      component.subscribeToProductSuggestions();

      expect(component.productSuggestions).toEqual(['Product 1', 'Product 2']);
    });

    it('should set productSuggestions to empty array if observable emits empty', () => {
      Object.defineProperty(searchFacadeStub, 'productSuggestions$', {
        get: () => of([]),
        configurable: true,
      });
      component.subscribeToProductSuggestions();
      expect(component.productSuggestions).toEqual([]);
    });
  });

  // describe('findProductSuggestions', () => {
  //   it('should call searchFacade.loadProductSuggestions with trimmed query', () => {
  //     component.findProductSuggestions('  testQuery  ');
  //     expect(searchFacadeStub.loadProductSuggestions).toHaveBeenCalledWith('testQuery', []);
  //   });
  // });

  it('should call loadTreeData on searchFacade when onTreeViewChanged is called', () => {
    component.onTreeViewChanged();
    expect(searchFacade.loadTreeData).toHaveBeenCalled();
  });

  describe('itemsCountText getter', () => {
    it('should return totalResultCount results when no products are selected', () => {
      component.selectedProducts = [];
      component.totalResultCount = 42;
      expect(component.itemsCountText).toBe('42 results');
    });

    it('should return selected count of total when products are selected', () => {
      component.selectedProducts = [{ id: 1 } as any, { id: 2 } as any];
      component.totalResultCount = 10;
      expect(component.itemsCountText).toBe('2 of 10 selected');
    });

    it('should handle zero totalResultCount', () => {
      component.selectedProducts = [];
      component.totalResultCount = 0;
      expect(component.itemsCountText).toBe('0 results');
    });

    it('should handle selectedProducts length equal to totalResultCount', () => {
      component.selectedProducts = [{ id: 1 } as any, { id: 2 } as any];
      component.totalResultCount = 2;
      expect(component.itemsCountText).toBe('2 of 2 selected');
    });
  });

  describe('isPopupVisible', () => {
    it('isPopupVisible emits true when at a productPopup is visible', async () => {
      const productPopup$ = new BehaviorSubject<boolean>(false);
      const downloadsPopup$ = new BehaviorSubject<boolean>(false);
      const requestStatusPopup$ = new BehaviorSubject<boolean>(false);

      (TestBed.inject(PopupControlService) as any).showProductPopup = productPopup$.asObservable();
      (TestBed.inject(PopupControlService) as any).showDownloadsPopup = downloadsPopup$.asObservable();
      (TestBed.inject(PopupControlService) as any).showRequestStatusPopup = requestStatusPopup$.asObservable();

      component.ngOnInit();

      productPopup$.next(true);

      const value = await firstValueFrom(component.isPopupVisible().pipe(skip(0)));
      expect(value).toBe(true);
    });

    it('isPopupVisible emits true when at a downloadsPopup is visible', async () => {
      const productPopup$ = new BehaviorSubject<boolean>(false);
      const downloadsPopup$ = new BehaviorSubject<boolean>(false);
      const requestStatusPopup$ = new BehaviorSubject<boolean>(false);

      (TestBed.inject(PopupControlService) as any).showProductPopup = productPopup$.asObservable();
      (TestBed.inject(PopupControlService) as any).showDownloadsPopup = downloadsPopup$.asObservable();
      (TestBed.inject(PopupControlService) as any).showRequestStatusPopup = requestStatusPopup$.asObservable();

      component.ngOnInit();

      downloadsPopup$.next(true);

      const value = await firstValueFrom(component.isPopupVisible().pipe(skip(0)));
      expect(value).toBe(true);
    });

    it('isPopupVisible emits true when at a requestStatusPopup is visible', async () => {
      const productPopup$ = new BehaviorSubject<boolean>(false);
      const downloadsPopup$ = new BehaviorSubject<boolean>(false);
      const requestStatusPopup$ = new BehaviorSubject<boolean>(false);

      (TestBed.inject(PopupControlService) as any).showProductPopup = productPopup$.asObservable();
      (TestBed.inject(PopupControlService) as any).showDownloadsPopup = downloadsPopup$.asObservable();
      (TestBed.inject(PopupControlService) as any).showRequestStatusPopup = requestStatusPopup$.asObservable();

      component.ngOnInit();

      requestStatusPopup$.next(true);

      const value = await firstValueFrom(component.isPopupVisible().pipe(skip(0)));
      expect(value).toBe(true);
    });

    it('isPopupVisible emits false when no popups are visible', async () => {
      const productPopup$ = new BehaviorSubject<boolean>(false);
      const downloadsPopup$ = new BehaviorSubject<boolean>(false);
      const requestStatusPopup$ = new BehaviorSubject<boolean>(false);

      (TestBed.inject(PopupControlService) as any).showProductPopup = productPopup$.asObservable();
      (TestBed.inject(PopupControlService) as any).showDownloadsPopup = downloadsPopup$.asObservable();
      (TestBed.inject(PopupControlService) as any).showRequestStatusPopup = requestStatusPopup$.asObservable();

      component.ngOnInit();

      const value = await firstValueFrom(component.isPopupVisible().pipe(skip(0)));
      expect(value).toBe(false);
    });
  });

  describe('handleSuggestions', () => {
    let setFilterQuerySpy: jest.SpyInstance;

    beforeEach(() => {
      setFilterQuerySpy = jest.spyOn(queryParamsService, 'setFilterQuery');
    });

    it('should call handleSuggestion with correct arguments', () => {
      const component = fixture.componentInstance;
      const spy = jest.spyOn(component, 'startSearchProcess');
      const event = { suggestion: 'Pipe' };

      component.handleSuggestions(event);

      expect(spy).toHaveBeenCalledWith('Pipe');
    });
  });
});
