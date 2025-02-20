import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '../../services/search.service';
import {
  SearchControlService,
  QueryParamsService,
  PopupControlService,
  ToastControlService,
  DownloadFilesService,
} from '@hcworkspace/vendorweb3d/shared/feature';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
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
  DownloadScreenType,
  PRODUCT_DETAILS_MOCK,
  PRODUCT_MOCK,
  ProductDetails,
  ProductDetailsFile,
  PRODUCTS_OBJECT,
  SearchViewModes,
  VIRTUAL_PRODUCT_MOCK,
} from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dDownloadFilesFacade, Vendorweb3dProductFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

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
  let licenseFacade: LicenseFacade;
  let authFacade: MepAuthenticateFacade;
  let popupService: PopupControlService;
  let toastControlService: ToastControlService;
  let downloadFilesService: DownloadFilesService;
  let downloadsListSubject: BehaviorSubject<ProductDetailsFile[]>;

  beforeAll(() => {
    globalThis.ResizeObserver = jest.fn().mockImplementation(() => ({
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
  });

  beforeEach(async () => {
    downloadsListSubject = new BehaviorSubject<ProductDetailsFile[]>([]);
    const downloadFilesFacadeStub = {
      downloadsList$: downloadsListSubject.asObservable(),
    };
    const selectSchedule$ = new Subject<Schedule>();
    const searchFacadeStub = {
      toggleTreeView$: of(true),
      selectSchedule$: selectSchedule$.asObservable(),
      allProducts$: of(PRODUCTS_OBJECT),
      selectProductsWithFiles$: of(PRODUCT_MOCK),
      selectProductsWithFiles: jest.fn(),
      resetToggleTreeView: jest.fn(),
      toggleTreeView: jest.fn(),
      loadProducts: jest.fn(),
      clearSearchResults: jest.fn(),
      clearSelectedSchedule: jest.fn(),
      setFiltersState: jest.fn(),
      removeSelectedProductsWithFiles: jest.fn(),
      clearSelectedProductsWithFiles: jest.fn(),
      filtersState$: of({ touched: true, ...FILTER_INITIAL_STATE }),
      filtersData$: of(FILTERS_TEST_DATA_MOCK),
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
    };

    const storeStub = {
      select() {},
    };

    const mockAuthFacade = {
      validAuthentication$: of(true),
    };

    const mockLicenseFacade = {
      licenseCheckedOut$: of(true),
    };

    mockActivatedRoute = {
      queryParams: of({ mode: SearchViewModes.TreeView, path: MOCKED_SCHEDULE.path }),
    };

    const mockToastControlService = {
      getSuccessToastConfig: jest.fn().mockReturnValue({}),
      getFailedToastConfig: jest.fn().mockReturnValue({}),
      getBrowserNotSupportToastConfig: jest.fn().mockReturnValue({}),
    };

    const mockFileDownloadService = {
      downloadFilesSuccess: new Subject<DownloadFilesData>(),
      downloadFilesFailed: new Subject<DownloadFilesData>(),
      browserNotSupportError: new Subject<string>(),
      openHistoryTab: {
        next: jest.fn(),
      },
    };

    await TestBed.configureTestingModule({
      declarations: [SearchComponent],
      providers: [
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeStub },
        { provide: SearchService, useValue: searchServiceStub },
        { provide: SearchControlService, useValue: searchControlServiceMock },
        { provide: QueryParamsService, useValue: queryParamsServiceMock },
        {
          provide: ActivatedRoute,
          useValue: mockActivatedRoute,
        },
        { provide: Vendorweb3dProductFacade, useValue: productFacadeStub },
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: Store, useFactory: () => storeStub },
        { provide: MepAuthenticateFacade, useValue: mockAuthFacade },
        { provide: LicenseFacade, useValue: mockLicenseFacade },
        { provide: ToastControlService, useValue: mockToastControlService },
        { provide: DownloadFilesService, useValue: mockFileDownloadService },
        { provide: Vendorweb3dDownloadFilesFacade, useFactory: () => downloadFilesFacadeStub },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade) as jest.Mocked<Vendorweb3dSearchFacade>;
    searchService = TestBed.inject(SearchService) as jest.Mocked<SearchService>;
    route = TestBed.inject(ActivatedRoute);
    searchControlService = TestBed.inject(SearchControlService);
    queryParamsService = TestBed.inject(QueryParamsService);
    licenseFacade = TestBed.inject(LicenseFacade);
    authFacade = TestBed.inject(MepAuthenticateFacade);
    popupService = TestBed.inject(PopupControlService);
    toastControlService = TestBed.inject(ToastControlService);
    downloadFilesService = TestBed.inject(DownloadFilesService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check user authentication on initialization', () => {
    component.ngOnInit();
    expect(authFacade.validAuthentication$).toBeDefined();
    expect(component.hasExtendedAccess).toBe(true);
    expect(licenseFacade.licenseCheckedOut$).toBeDefined();
    expect(component.hasExtendedAccess).toBe(true);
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
    expect(setTreeViewModeSpy).toHaveBeenCalledWith(valuesToRemove, MOCKED_SCHEDULE.schedulePath);
    expect(runScheduleFilterSpy).toHaveBeenCalledWith(MOCKED_SCHEDULE.schedulePath);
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

  it('should return the filter value if it exists', () => {
    component.filtersData = FILTERS_TEST_DATA_MOCK;
    const result = component.getFilterData('Category1');
    expect(result).toBe('Category1');
  });

  it('should load product details and call showProductViewPopup when fetchAndShowProductDetails is called', () => {
    jest.spyOn(component, 'showProductViewPopup');
    const product = VIRTUAL_PRODUCT_MOCK as any;
    const productDetails: ProductDetails = PRODUCT_DETAILS_MOCK as ProductDetails;
    component.productDetails$ = of(productDetails);
    component.fetchAndShowProductDetails(product);
    expect(component.showProductViewPopup).toHaveBeenCalledWith(productDetails);
  });

  it('should change products view', () => {
    component.toggleProductsView(ProductsViewTypes.GridView);
    expect(component.productsViewType).toEqual(ProductsViewTypes.GridView);

    component.toggleProductsView(ProductsViewTypes.ListView);
    expect(component.productsViewType).toEqual(ProductsViewTypes.ListView);
  });

  it('should call selectProductsWithFiles when event value is "null" and not all items are selected', () => {
    component.items = component.items = [
      {
        id: 1,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        isFergusonApproved: false,
        fileTypes: ['itm'],
      },
      {
        id: 2,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        isFergusonApproved: false,
        fileTypes: ['itm'],
      },
    ];

    component.allProductsPerPageSelectionState = false;

    component.toggleProductsSelectionPerPage(null);

    expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith(component.items);
    expect(searchFacade.removeSelectedProductsWithFiles).not.toHaveBeenCalled();
  });

  it('should call selectProductsWithFiles when event is true and not all items are selected', () => {
    component.allProductsPerPageSelectionState = false;

    component.toggleProductsSelectionPerPage(true);

    expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith(component.items);
    expect(searchFacade.removeSelectedProductsWithFiles).not.toHaveBeenCalled();
  });

  it('should call removeSelectedProductsWithFiles when event is false and all items are selected', () => {
    component.allProductsPerPageSelectionState = true;

    component.toggleProductsSelectionPerPage(false);

    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([]);
    expect(searchFacade.selectProductsWithFiles).not.toHaveBeenCalled();
  });

  it('trackProducts should return product id', () => {
    const result = component.trackProducts(PRODUCT_MOCK);

    expect(result).toBe(5);
  });

  it('should update showToastNotification to false', () => {
    component.showToastNotification = true;

    component.showToastNotificationChange(false);

    expect(component.showToastNotification).toBe(false);
  });

  it('should call switchPopups when openDownloadList is called', () => {
    component.openDownloadList();

    expect(popupService.switchPopup).toHaveBeenCalled();
  });

  it('should call switchPopups when openDownloadHistory is called', () => {
    component.openDownloadHistory();

    expect(popupService.switchPopup).toHaveBeenCalled();
  });

  it('should not change pageNumber or call loadProducts if areProductsLoading is true', () => {
    component.areProductsLoading = true;
    const event = new CustomEvent('pageChange', { detail: 2 });

    component.onPageChange(event);

    expect(searchFacade.loadProducts).not.toHaveBeenCalled();
  });

  it('should update pageNumber, set areProductsLoading to true and call loadProducts', () => {
    component.areProductsLoading = false;
    component.searchKey = 'test';
    component.transformedFilters = [];
    const event = new CustomEvent('pageChange', { detail: 2 });

    component.onPageChange(event);

    expect(component.pageNumber).toBe(2);
    expect(component.areProductsLoading).toBe(true);
    expect(searchFacade.loadProducts).toHaveBeenCalledWith(SearchLoadTypes.New, 'test', DEFAULT_RECORD_COUNT, 2, []);
  });

  it('should call removeSelectedProductsWithFiles with the given productId', () => {
    const productId = 1;

    component.productSelectRemoved(productId);

    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([productId]);
  });

  it('should call selectProductsWithFiles with the given product', () => {
    component.productSelected(PRODUCT_MOCK);

    expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith([PRODUCT_MOCK]);
  });

  describe('Download Notifications', () => {
    it('should handle download failure', () => {
      component.ngOnInit();
      const failedProductIds = ['1'];
      downloadFilesService.downloadFilesFailed.next({
        screenType: DownloadScreenType.ProductView,
        ids: failedProductIds,
      });
      expect(toastControlService.getFailedToastConfig).toHaveBeenCalledWith(failedProductIds.length, '560px');
      expect(component.toastConfig).toEqual({});
      expect(component.showToastNotification).toBe(true);
    });

    it('should handle browser not supported error', () => {
      component.ngOnInit();
      downloadFilesService.browserNotSupportError.next(DownloadScreenType.ProductView);
      expect(toastControlService.getBrowserNotSupportToastConfig).toHaveBeenCalledWith('650px');
      expect(component.toastConfig).toEqual({});
      expect(component.showToastNotification).toBe(true);
    });
  });

  describe('generateSelectedProductsMap', () => {
    it('should return a map of selected product IDs with true values', () => {
      component.selectedProducts = [
        {
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          isFergusonApproved: false,
          fileTypes: ['itm'],
        },
        {
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          isFergusonApproved: false,
          fileTypes: ['itm'],
        },
      ];

      const result = component.generateSelectedProductsMap();

      expect(result).toEqual({
        1: true,
        2: true,
      });
    });

    it('should return an empty object if no selected products', () => {
      component.selectedProducts = [];

      const result = component.generateSelectedProductsMap();

      expect(result).toEqual({});
    });
  });

  it('addToSelectedProductsPerPage should add a product to the selected set', () => {
    component.pageNumber = 5;

    const testProductId = 25;

    component.addToSelectedProductsPerPage(testProductId);

    expect(component.selectedProductsPerPage[component.pageNumber].has(testProductId)).toBe(true);
  });

  it('removeFromSelectedProductsPerPage should remove a product from the selected set', () => {
    component.pageNumber = 5;

    const testProductId = 25;

    component.addToSelectedProductsPerPage(testProductId);

    component.removeFromSelectedProductsPerPage(testProductId);
    expect(component.selectedProductsPerPage[component.pageNumber].has(testProductId)).toBe(false);
  });

  it('selectAllProductsOnPage should select all products on the page', () => {
    const productIds = [1, 2, 3];
    component.pageNumber = 1;

    component.selectAllProductsOnPage(productIds);

    expect(component.selectedProductsPerPage[component.pageNumber].size).toBe(productIds.length);
  });

  it('deselectAllProductsOnPage should clear selected products on the page', () => {
    const productIds = [1, 2, 3];
    component.pageNumber = 1;

    component.selectAllProductsOnPage(productIds);
    component.deselectAllProductsOnPage();

    expect(component.selectedProductsPerPage[component.pageNumber].size).toBe(0);
  });

  it('clearSelectedProductsPerPage should clear all selected products', () => {
    const productIds = [1, 2, 3];
    component.pageNumber = 1;

    component.selectAllProductsOnPage(productIds);
    component.clearSelectedProductsPerPage();

    expect(component.selectedProductsPerPage).toEqual({});
  });

  it('setAllProductsPerPageSelectionState should update selection state to "null" if some items are selected', () => {
    component.pageNumber = 1;
    component.items = [
      {
        id: 1,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        isFergusonApproved: false,
        fileTypes: ['itm'],
      },
      {
        id: 2,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        isFergusonApproved: false,
        fileTypes: ['itm'],
      },
    ];

    component.selectAllProductsOnPage([1]);

    component.setAllProductsPerPageSelectionState();

    expect(component.allProductsPerPageSelectionState).toBeNull();
  });

  it('setAllProductsPerPageSelectionState should update selection state to "true" if all items are selected', () => {
    component.pageNumber = 1;
    component.items = [
      {
        id: 1,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        isFergusonApproved: false,
        fileTypes: ['itm'],
      },
      {
        id: 2,
        manufacturer: 'Material',
        description: 'ABB',
        productLine: 'Line',
        image: '',
        path: '',
        isFergusonApproved: false,
        fileTypes: ['itm'],
      },
    ];

    component.selectAllProductsOnPage([1, 2]);
    component.setAllProductsPerPageSelectionState();

    expect(component.allProductsPerPageSelectionState).toBe(true);
  });

  it('setAllProductsPerPageSelectionState should update selection state to "false" if all items are deselected', () => {
    component.pageNumber = 1;

    component.deselectAllProductsOnPage();
    component.setAllProductsPerPageSelectionState();

    expect(component.allProductsPerPageSelectionState).toBe(false);
  });
});
