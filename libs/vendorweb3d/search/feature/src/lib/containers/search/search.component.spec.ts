import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '../../services/search.service';
import { SearchControlService, QueryParamsService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { ActivatedRoute } from '@angular/router';
import { of, Subject } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FILTERS_DATA_MOCK, MOCKED_SCHEDULE, Schedule } from '@hcworkspace/vendorweb3d/search/model';
import { FILTER_INITIAL_STATE, SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';
import {
  MOCK_PRODUCTS,
  PopupType,
  PRODUCT_MOCK,
  ProductDetails,
  PRODUCTS_OBJECT,
  PRODUCTS_PAGINATED_OBJECT,
  SearchViewModes,
  VirtualProduct,
} from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dProductFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;
  let searchFacade: jest.Mocked<Vendorweb3dSearchFacade>;
  let searchService: jest.Mocked<SearchService>;
  let route: ActivatedRoute;
  let productFacade: Vendorweb3dProductFacade;
  let popupControlService: PopupControlService;
  let searchControlService: SearchControlService;
  let queryParamsService: QueryParamsService;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    const selectSchedule$ = new Subject<Schedule>();
    const searchFacadeStub = {
      toggleTreeView$: of(true),
      selectSchedule$: selectSchedule$.asObservable(),
      allProducts$: of(PRODUCTS_OBJECT),
      resetToggleTreeView: jest.fn(),
      toggleTreeView: jest.fn(),
      loadProducts: jest.fn(),
      clearSearchResults: jest.fn(),
      setFiltersState: jest.fn(),
      setGridColumnCount: jest.fn(),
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
    };

    const storeStub = {
      select() {},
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
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade) as jest.Mocked<Vendorweb3dSearchFacade>;
    searchService = TestBed.inject(SearchService) as jest.Mocked<SearchService>;
    route = TestBed.inject(ActivatedRoute);
    productFacade = TestBed.inject(Vendorweb3dProductFacade);
    popupControlService = TestBed.inject(PopupControlService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load tree data on init', () => {
    component.ngOnInit();
    expect(searchService.loadTreeData).toHaveBeenCalled();
  });

  it('should set default filters on init', () => {
    const setFiltersStateSpy = jest.spyOn(component, 'setDefaultFilters');
    component.ngOnInit();
    expect(setFiltersStateSpy).toHaveBeenCalled();
  });

  it('should subscribe to products', () => {
    const products = { items: MOCK_PRODUCTS, totalItems: 0, totalPages: 0, loading: false };
    searchFacade.allProducts$ = of(PRODUCTS_PAGINATED_OBJECT);
    component.ngOnInit();
    expect(component.items).toEqual(products.items);
  });

  it('should subscribe to filters', () => {
    const filtersState = { touched: true, ...FILTER_INITIAL_STATE };
    searchFacade.filtersState$ = of(filtersState);
    component.ngOnInit();
    expect(component.filtersState).toEqual(filtersState);
  });

  it('should subscribe to query params', () => {
    const params = { mode: 'list', showCategories: 'true' };
    route.queryParams = of(params);
    component.ngOnInit();
    expect(searchFacade.toggleTreeView).toHaveBeenCalledWith('true');
  });

  it('should load products on search', () => {
    const searchKey = 'test';
    component.searchKey = 'test';
    component.startSearchProcess(searchKey);
    expect(searchFacade.loadProducts).toHaveBeenCalledWith(
      SearchLoadTypes.New,
      searchKey,
      component.productListConfig.perPage,
      1,
      component.transformedFilters
    );
  });

  it('should load next products', () => {
    component.pageNumber = 1;
    component.transformedFilters = [];
    component.onLoadNextProducts();
    expect(searchFacade.loadProducts).toHaveBeenCalledWith(
      SearchLoadTypes.Next,
      component.searchKey,
      component.productListConfig.perPage,
      2,
      component.transformedFilters
    );
  });

  it('should transform filters correctly', () => {
    const filtersState = { ...FILTER_INITIAL_STATE, manufacturers: 'test' };
    const transformedFilters = component.transformToFilters(filtersState);
    expect(transformedFilters).toEqual([{ property: 'Manufacturer', values: ['test'] }]);
  });

  it('should apply filters by query params default value', () => {
    const params = { manufacturers: 'test' };
    component.applyFiltersByQuery(params);
    expect(component.filtersState.manufacturers).toBe('all');
  });

  it('should handle schedule subscription', () => {
    const schedule: Schedule = { schedulePath: 'testPath', path: '' };
    searchFacade.selectSchedule$ = of(schedule);
    component.ngOnInit();
    expect(searchFacade.setFiltersState).toHaveBeenCalledWith({
      ...FILTER_INITIAL_STATE,
      path: '',
      touched: false,
    });
  });

  it('should call switchPopup and setData on displayPopup', () => {
    const productDetails: ProductDetails = { id: 123 } as any;

    component.showProductViewPopup(productDetails);

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.Product);
    expect(popupControlService.setData).toHaveBeenCalledWith(productDetails);
  });

  it('should load product details and call showProductViewPopup when fetchAndShowProductDetails is called', () => {
    const product: VirtualProduct = { data: PRODUCT_MOCK };
    const productDetails: ProductDetails = { id: 1, name: 'Detailed Product' } as any;

    component.productDetails$ = of({}, productDetails);

    jest.spyOn(component, 'showProductViewPopup');

    component.fetchAndShowProductDetails(product);

    expect(productFacade.loadProductDetails).toHaveBeenCalledWith(1);
    expect(component.showProductViewPopup).toHaveBeenCalledWith(productDetails);
  });

  it('should load products when filterState is touched', () => {
    jest.spyOn(searchFacade, 'loadProducts');
    searchFacade.filtersState$ = of({ ...FILTER_INITIAL_STATE, touched: true });
    component.ngOnInit();
    expect(searchFacade.loadProducts).toHaveBeenCalled();
  });

  it('should run runScheduleFilter method', () => {
    jest.spyOn(component, 'runScheduleFilter');
    component.ngOnInit();
    expect(component.runScheduleFilter).toHaveBeenCalledWith(MOCKED_SCHEDULE.path);
  });
});
