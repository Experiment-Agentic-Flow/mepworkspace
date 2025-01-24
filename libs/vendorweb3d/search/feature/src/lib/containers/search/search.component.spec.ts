import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '../../services/search.service';
import { SearchControlService, QueryParamsService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  ProductsViewTypes,
  FILTERS_DATA_MOCK,
  FILTERS_TYPES,
  MOCKED_SCHEDULE,
  Schedule,
} from '@hcworkspace/vendorweb3d/search/model';
import { FILTER_INITIAL_STATE, SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';
import {
  DEFAULT_RECORD_COUNT,
  PRODUCT_DETAILS_MOCK,
  PRODUCT_MOCK,
  ProductDetails,
  PRODUCTS_OBJECT,
  SearchViewModes,
  VIRTUAL_PRODUCT_MOCK,
  VirtualProduct,
} from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dProductFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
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
  let productFacade: Vendorweb3dProductFacade;
  let searchControlService: SearchControlService;
  let queryParamsService: QueryParamsService;
  let mockActivatedRoute: any;
  let licenseFacade: LicenseFacade;
  let authFacade: MepAuthenticateFacade;

  beforeEach(async () => {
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
      setGridColumnCount: jest.fn(),
      removeSelectedProductsWithFiles: jest.fn(),
      clearSelectedProductsWithFiles: jest.fn(),
      filtersState$: of({ touched: true, ...FILTER_INITIAL_STATE }),
      gridColumnCount$: of(4),
      filtersData$: of(FILTERS_DATA_MOCK),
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
      showRouteFolderPopup: of(null)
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
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade) as jest.Mocked<Vendorweb3dSearchFacade>;
    searchService = TestBed.inject(SearchService) as jest.Mocked<SearchService>;
    route = TestBed.inject(ActivatedRoute);
    productFacade = TestBed.inject(Vendorweb3dProductFacade);
    searchControlService = TestBed.inject(SearchControlService);
    queryParamsService = TestBed.inject(QueryParamsService);
    licenseFacade = TestBed.inject(LicenseFacade);
    authFacade = TestBed.inject(MepAuthenticateFacade);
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

  it('should load next products', () => {
    component.pageNumber = 1;
    component.transformedFilters = [];
    component.onLoadNextProducts();
    expect(searchFacade.loadProducts).toHaveBeenCalledWith(
      SearchLoadTypes.Next,
      component.searchKey,
      DEFAULT_RECORD_COUNT,
      2,
      component.transformedFilters
    );
  });

  it('should transform filters correctly', () => {
    const filtersState = { ...FILTER_INITIAL_STATE, manufacturers: 'test' };
    const transformedFilters = component.transformToFilters(filtersState);
    expect(transformedFilters).toEqual([{ property: 'Manufacturer', values: ['test'] }]);
  });

  it('should return the filter value if it exists', () => {
    component.filtersData = FILTERS_DATA_MOCK;
    const result = component.getFilterData('categories', 'Category1');
    expect(result).toBe('Category1');
  });

  it('should load product details and call showProductViewPopup when fetchAndShowProductDetails is called', () => {
    jest.spyOn(component, 'showProductViewPopup');
    const product: VirtualProduct = VIRTUAL_PRODUCT_MOCK;
    const productDetails: ProductDetails = PRODUCT_DETAILS_MOCK as ProductDetails;
    component.productDetails$ = of({}, productDetails);
    component.fetchAndShowProductDetails(product);
    expect(productFacade.loadProductDetails).toHaveBeenCalledWith(VIRTUAL_PRODUCT_MOCK.data.id);
    expect(component.showProductViewPopup).toHaveBeenCalledWith(productDetails);
  });

  it('should change products view', () => {
    component.toggleProductsView(ProductsViewTypes.GridView);
    expect(component.productsViewType).toEqual(ProductsViewTypes.GridView);

    component.toggleProductsView(ProductsViewTypes.ListView);
    expect(component.productsViewType).toEqual(ProductsViewTypes.ListView);
  });

  it('should call selectProductsWithFiles when event is true and not all items are selected', () => {
    component.isAllItemsSelected = false;

    component.handleCheckboxClick(true);

    expect(searchFacade.selectProductsWithFiles).toHaveBeenCalledWith(component.items);
    expect(searchFacade.removeSelectedProductsWithFiles).not.toHaveBeenCalled();
  });

  it('should call removeSelectedProductsWithFiles when event is false and all items are selected', () => {
    component.isAllItemsSelected = true;

    component.handleCheckboxClick(false);

    expect(searchFacade.removeSelectedProductsWithFiles).toHaveBeenCalledWith([]);
    expect(searchFacade.selectProductsWithFiles).not.toHaveBeenCalled();
  });

  it('should set isAllItemsSelected to true when products.length equals items.length', () => {
    searchFacade.selectProductsWithFiles$ = of([PRODUCT_MOCK]);
    component.items = [PRODUCT_MOCK];

    component.subscribeToProductSelection();

    expect(component.isAllItemsSelected).toBe(true);
  });

  it('should set isAllItemsSelected to false when products.length does not equal items.length', () => {
    searchFacade.selectProductsWithFiles$ = of([]);

    component.subscribeToProductSelection();

    expect(component.isAllItemsSelected).toBe(false);
  });
});
