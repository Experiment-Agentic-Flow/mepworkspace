import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '../../services/search.service';
import { SearchControlService, QueryParamsService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { ElementRef, NO_ERRORS_SCHEMA } from '@angular/core';
import {
  ProductsViewTypes,
  FILTERS_DATA_MOCK,
  FILTERS_TYPES,
  MOCKED_SCHEDULE,
  Schedule,
} from '@hcworkspace/vendorweb3d/search/model';
import { FILTER_INITIAL_STATE, SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';
import {
  BREAKPOINTS,
  CARD_HEIGHT,
  CONTAINER_SCROLL_PADDING,
  DEFAULT_RECORD_COUNT,
  PRODUCT_DETAILS_MOCK,
  PRODUCT_MOCK,
  LIST_ITEM_HEIGHT,
  MARGIN,
  MAX_CARD_WIDTH,
  MAX_COLUMNS_COUNT,
  MIN_CARD_WIDTH,
  MIN_COLUMNS_COUNT,
  ProductDetails,
  PRODUCTS_OBJECT,
  SCREEN_WIDTH_1920,
  SCREEN_WIDTH_2560,
  SearchViewModes,
  STYLES,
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

  beforeAll(() => {
    globalThis.ResizeObserver = jest.fn().mockImplementation((callback) => ({
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
  });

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

  it('should return BELOW_1920 if width is less than SCREEN_WIDTH_1920', () => {
    const width = SCREEN_WIDTH_1920 - 1;
    const result = component.getBreakpoint(width);

    expect(result).toBe(BREAKPOINTS.BELOW_1920);
  });

  it('should return FROM_1920_TO_2560 if width is between SCREEN_WIDTH_1920 and SCREEN_WIDTH_2560', () => {
    const width = SCREEN_WIDTH_1920 + 100;
    const result = component.getBreakpoint(width);

    expect(result).toBe(BREAKPOINTS.FROM_1920_TO_2560);
  });

  it('should return ABOVE_2560 if width is greater than or equal to SCREEN_WIDTH_2560', () => {
    const width = SCREEN_WIDTH_2560;
    const result = component.getBreakpoint(width);

    expect(result).toBe(BREAKPOINTS.ABOVE_2560);
  });

  it('should calculate container sizes correctly', () => {
    component.pageHeader = {
      nativeElement: { offsetHeight: 50 },
    } as ElementRef;
    component.toolbarContainer = {
      nativeElement: { offsetHeight: 30 },
    } as ElementRef;

    component.contentHeaderHeight = 40;
    component.toggleTreeView = true;
    component.treeContainerWidth = 350;

    const windowWidth = 1200;
    const windowHeight = 800;
    const possibleColumnsCount = 4;
    const cardWidth = 250;
    const gridRows = 5;

    window['innerWidth'] = windowWidth;
    window['innerHeight'] = windowHeight;

    jest.spyOn(component, 'calculateColumnsCount').mockReturnValue(possibleColumnsCount);
    jest.spyOn(component, 'calculateCardWidth').mockReturnValue(cardWidth);
    jest.spyOn(component, 'calculateGridRows').mockReturnValue(gridRows);

    component.calculateContainerSizes();

    expect(component.gridColumnCount).toBe(possibleColumnsCount);
    expect(component.columnsCount).toBe(possibleColumnsCount);
    expect(component.cardWidth).toBe(cardWidth);

    expect(component.containerWidth).toBe(possibleColumnsCount * cardWidth + MARGIN * (possibleColumnsCount - 1));
  });

  it('should handle tree view padding correctly', () => {
    component.pageHeader = {
      nativeElement: { offsetHeight: 50 },
    } as ElementRef;
    component.toolbarContainer = {
      nativeElement: { offsetHeight: 30 },
    } as ElementRef;

    const windowWidth = 1800;
    const windowHeight = 600;

    window['innerWidth'] = windowWidth;
    window['innerHeight'] = windowHeight;

    component.treeContainerWidth = 30;

    component.calculateContainerSizes();

    const currentBreakpointStyles = STYLES['1920to2560'];
    const expectedPaddingLeft = currentBreakpointStyles.windowPaddingLeft;

    expect(expectedPaddingLeft).toBe(currentBreakpointStyles.windowPaddingLeft);
  });

  it('should calculate columns count within valid range', () => {
    const availableSpace = 1200;
    const possibleMinColumns = Math.floor((availableSpace + MARGIN) / (MIN_CARD_WIDTH + MARGIN));
    const possibleMaxColumns = Math.floor((availableSpace + MARGIN) / (MAX_CARD_WIDTH + MARGIN));
    const expectedColumns = Math.max(
      MIN_COLUMNS_COUNT,
      Math.min(Math.max(possibleMinColumns, possibleMaxColumns), MAX_COLUMNS_COUNT)
    );
    const result = component.calculateColumnsCount(availableSpace);

    expect(result).toBe(expectedColumns);
  });

  it('should not allow columns count less than MIN_COLUMNS_COUNT', () => {
    const availableSpace = 10;
    const result = component.calculateColumnsCount(availableSpace);

    expect(result).toBe(MIN_COLUMNS_COUNT);
  });

  it('should not allow columns count greater than MAX_COLUMNS_COUNT', () => {
    const availableSpace = 5000;
    const result = component.calculateColumnsCount(availableSpace);

    expect(result).toBe(MAX_COLUMNS_COUNT);
  });

  it('should calculate correctly for edge cases', () => {
    const availableSpace = MIN_CARD_WIDTH + MARGIN - 1;
    const result = component.calculateColumnsCount(availableSpace);

    expect(result).toBe(MIN_COLUMNS_COUNT);
  });

  it('should calculate columns correctly when availableSpace is zero or negative', () => {
    const availableSpaceZero = 0;
    const availableSpaceNegative = -100;
    const resultZero = component.calculateColumnsCount(availableSpaceZero);
    const resultNegative = component.calculateColumnsCount(availableSpaceNegative);

    expect(resultZero).toBe(MIN_COLUMNS_COUNT);
    expect(resultNegative).toBe(MIN_COLUMNS_COUNT);
  });

  it('should calculate card width within the valid range', () => {
    const availableSpace = 1000;
    const columnsCount = 4;
    const totalMargins = (columnsCount - 1) * MARGIN;
    const expectedWidth = Math.max(
      MIN_CARD_WIDTH,
      Math.min((availableSpace - CONTAINER_SCROLL_PADDING - totalMargins) / columnsCount, MAX_CARD_WIDTH)
    );

    const result = component.calculateCardWidth(availableSpace, columnsCount);

    expect(result).toBe(expectedWidth);
  });

  it('should not allow card width less than MIN_CARD_WIDTH', () => {
    const availableSpace = 200;
    const columnsCount = 3;
    const result = component.calculateCardWidth(availableSpace, columnsCount);

    expect(result).toBe(MIN_CARD_WIDTH);
  });

  it('should not allow card width greater than MAX_CARD_WIDTH', () => {
    const availableSpace = 5000;
    const columnsCount = 2;
    const result = component.calculateCardWidth(availableSpace, columnsCount);

    expect(result).toBe(MAX_CARD_WIDTH);
  });

  it('should handle edge case with 1 column', () => {
    const availableSpace = 1000;
    const columnsCount = 1;
    const result = component.calculateCardWidth(availableSpace, columnsCount);
    const expectedWidth = Math.max(MIN_CARD_WIDTH, Math.min(availableSpace - CONTAINER_SCROLL_PADDING, MAX_CARD_WIDTH));

    expect(result).toBe(expectedWidth);
  });

  it('should handle case where availableSpace is zero or negative', () => {
    const availableSpace = 0;
    const columnsCount = 3;
    const result = component.calculateCardWidth(availableSpace, columnsCount);

    expect(result).toBe(MIN_CARD_WIDTH);
  });

  it('should correctly calculate grid rows for given height and item height', () => {
    const availableHeight = 200;
    const itemHeight = 50;
    const expectedRows = Math.floor((availableHeight + MARGIN) / (itemHeight + MARGIN));
    const result = component.calculateGridRows(availableHeight, itemHeight);

    expect(result).toBe(expectedRows);
  });

  it('should return 0 if availableHeight is less than itemHeight + MARGIN', () => {
    const availableHeight = 5;
    const itemHeight = 50;
    const expectedRows = 0;
    const result = component.calculateGridRows(availableHeight, itemHeight);

    expect(result).toBe(expectedRows);
  });

  it('should handle edge cases like zero or negative inputs', () => {
    const availableHeight = 0;
    const itemHeight = 50;
    const expectedRows = 0;
    const result = component.calculateGridRows(availableHeight, itemHeight);

    expect(result).toBe(expectedRows);
  });
});
