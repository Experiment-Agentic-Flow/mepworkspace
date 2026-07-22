import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FiltersPopupContentComponent } from './filters-popup-content.component';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { FacetsItem, FilterConfig, FilterType } from '@hcworkspace/sxmobile/projects/model';

describe('FiltersPopupContentComponent', () => {
  let component: FiltersPopupContentComponent;
  let fixture: ComponentFixture<FiltersPopupContentComponent>;
  let mockSxMobileProjectFacade: Partial<SxmobileProjectsFacade>;

  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedList$: EMPTY,
    selectedProject$: EMPTY,
    projectBreadcrumbs$: EMPTY,
    selectedPresetListsIndustry$: EMPTY,
    getFacetsCommodity$: EMPTY,
    getFacetsMaterial$: EMPTY,
    getFacetsSize$: EMPTY,
    getFacetsManufacturer$: EMPTY,
    getFacetsItemType$: EMPTY,
    getFilterState$: EMPTY,
    isUpdateChildFiltersFailure$: EMPTY,
    isUpdateChildFiltersEmptyResponse$: EMPTY,
    getProductsItemsLength$: EMPTY,
    isLoadProductsLoadStarted$: EMPTY,
    presetListsIndustries$: EMPTY,
    isLoadProductsSuccess$: EMPTY,
    isLoadProductsFailure$: EMPTY,
    isRefreshProductsTriggered$: EMPTY,
    searchText$: EMPTY,
    isProductsSearchTriggered$: new Subject<boolean>(),
    navigateFromProductDetails$: new BehaviorSubject<boolean>(false),
    selectedSortOrder$: EMPTY,
    allProducts$: EMPTY,
    allProductsTotalPages$: EMPTY,
    setProjectBreadcrumbs: jest.fn(),
    projectBreadcrumbsChanged: jest.fn(),
    selectedProduct$: EMPTY,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FiltersPopupContentComponent],
      providers: [
        { provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FiltersPopupContentComponent);
    component = fixture.componentInstance;
    mockSxMobileProjectFacade = TestBed.inject(SxmobileProjectsFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call clearAllFilters and loadProducts when clearAllFilters is called', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const clearAllFiltersSpy = jest.spyOn(projectsFacade, 'clearAllFilters');
    const loadProductsSpy = jest.spyOn(component.loadProducts, 'emit');

    component.clearAllFilters();

    expect(clearAllFiltersSpy).toHaveBeenCalled();
    expect(loadProductsSpy).toHaveBeenCalled();
  });

  describe('handleChildFiltersUpdateFailure', () => {
    beforeEach(() => {
      component.filterConfig = [
        { id: FilterType.Commodity, items: [], loading: true },
        { id: FilterType.Material, items: [], loading: true },
      ] as FilterConfig[];
    });

    it('should set loading to false for all dropdown buttons', () => {
      component.handleChildFiltersUpdateFailure();

      component.filterConfig.forEach((config) => {
        expect(config.loading).toBe(false);
      });
    });

    it('should call handleChildFiltersUpdateFailure when isUpdateChildFiltersFailure$ message come', () => {
      jest.spyOn(component, 'handleChildFiltersUpdateFailure');
      mockSxMobileProjectFacade.isUpdateChildFiltersFailure$ = of({
        type: '[Search] Update Child Filters Failure',
        errorMessage: 'Error Message',
      });
      component.ngOnInit();
      expect(component.handleChildFiltersUpdateFailure).toHaveBeenCalled();
    });

    it('should call handleChildFiltersUpdateFailure when isUpdateChildFiltersEmptyResponse$ message come', () => {
      jest.spyOn(component, 'handleChildFiltersUpdateFailure');
      mockSxMobileProjectFacade.isUpdateChildFiltersEmptyResponse$ = of({
        type: '[Search] Update Child Filters Empty Response',
        errorMessage: 'Error Message',
      });
      component.ngOnInit();
      expect(component.handleChildFiltersUpdateFailure).toHaveBeenCalled();
    });
  });

  describe('apply filters', () => {
    let mockProjectsFacade;

    beforeEach(() => {
      mockProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

      component.filterConfig = [
        { id: FilterType.Commodity, items: [], loading: true },
        { id: FilterType.Material, items: [], loading: true },
      ] as FilterConfig[];
    });
    it('should call applyFilterOption with correct arguments', () => {
      const facetsItem: FacetsItem = {
        count: 2,
        name: 'Wire, Cord & Cable',
        value: 'Wire, Cord & Cable',
        id: 0,
        active: false,
      };

      jest.spyOn(mockProjectsFacade, 'applyFilterOption');

      component.applyFilterOption([facetsItem], FilterType.Commodity);
      expect(mockProjectsFacade.applyFilterOption).toHaveBeenCalledWith([facetsItem], FilterType.Commodity);
    });
    it('should call applyAllFilterOptions with correct arguments', () => {
      jest.spyOn(mockProjectsFacade, 'applyAllFilterOptions');

      component.applyAllFilterOptions(true, FilterType.Material);
      expect(mockProjectsFacade.applyAllFilterOptions).toHaveBeenCalledWith(true, FilterType.Material);
    });

    it('should update listOpen property when filterType is found', () => {
      jest.spyOn(component, 'changeFilterOpen');

      component.changeFilterOpen(true, FilterType.Commodity);
      expect(component.filterConfig.find((item) => item.id === FilterType.Commodity)?.listOpen).toBe(true);
    });

    it('should not update listOpen if filterType is not found', () => {
      jest.spyOn(component, 'changeFilterOpen');

      component.changeFilterOpen(true, FilterType.ItemType);

      expect(component.filterConfig.every((item) => !item.listOpen)).toBe(true);
    });
  });

  describe('subscribeOnFilters', () => {
    it('should update filterConfig properly', () => {
      const filterConfigMock = [{ active: true }];
      const filterConfigMock1 = [{ active: false }];
      const getFacetsCommodity$ = new Subject<any>();
      const getFacetsMaterial$ = new Subject<any>();
      const getFacetsSize$ = new Subject<any>();
      const getFacetsManufacturer$ = new Subject<any>();
      const getFacetsItemType$ = new Subject<any>();
      projectsFacadeStub.getFacetsCommodity$ = getFacetsCommodity$.asObservable();
      projectsFacadeStub.getFacetsMaterial$ = getFacetsMaterial$.asObservable();
      projectsFacadeStub.getFacetsSize$ = getFacetsSize$.asObservable();
      projectsFacadeStub.getFacetsManufacturer$ = getFacetsManufacturer$.asObservable();
      projectsFacadeStub.getFacetsItemType$ = getFacetsItemType$.asObservable();
      component.subscribeOnFilters();
      getFacetsCommodity$.next(filterConfigMock);
      getFacetsMaterial$.next(filterConfigMock1);
      getFacetsSize$.next(filterConfigMock);
      getFacetsManufacturer$.next(filterConfigMock1);
      getFacetsItemType$.next(filterConfigMock);

      expect(component.filterConfig).toEqual([
        {
          text: FilterType.Commodity,
          id: FilterType.Commodity,
          items: [{ active: true }],
          listOpen: false,
          loading: false,
        },
        {
          text: FilterType.Material,
          id: FilterType.Material,
          items: [{ active: false }],
          listOpen: false,
          loading: false,
        },
        {
          text: FilterType.Size,
          id: FilterType.Size,
          items: [{ active: true }],
          listOpen: false,
          loading: false,
        },
        {
          text: FilterType.Manufacturer,
          id: FilterType.Manufacturer,
          items: [{ active: false }],
          listOpen: false,
          loading: false,
        },
        {
          text: 'Item Type',
          id: FilterType.ItemType,
          items: [{ active: true }],
          listOpen: false,
          loading: false,
        },
      ]);
    });

    it('should update the filterState on getFilterState$ emission', () => {
      const filterStateMock = { type: 'SomeFilterType', shouldUpdate: true };
      const getFilterState$ = new Subject<any>();
      projectsFacadeStub.getFilterState$ = getFilterState$.asObservable();
      component.subscribeOnFilters();
      getFilterState$.next(filterStateMock);

      expect(component['filterState']).toEqual(filterStateMock);
    });
  });

  describe('updateChildFilters', () => {
    it('should call updateChildFilters on the facade with correct parameters', () => {
      mockSxMobileProjectFacade.getFilterState$ = of([
        { type: FilterType.Commodity, shouldUpdate: true },
        { type: FilterType.Material, shouldUpdate: false },
        { type: FilterType.Size, shouldUpdate: true },
      ]);
      const updateChildFiltersSpy = jest.spyOn(mockSxMobileProjectFacade, 'updateChildFilters');
      component.paginationDetails = { pageSize: 10, pageNumber: 1 };
      component.searchText = 'test';
      component.ngOnInit();
      component.updateChildFilters();
      expect(updateChildFiltersSpy).toHaveBeenCalledWith(FilterType.Commodity, [], 'test', 10, 1);
    });
  });
});
