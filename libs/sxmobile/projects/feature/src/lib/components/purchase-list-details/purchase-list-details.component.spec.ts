import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PurchaseListDetailsComponent } from './purchase-list-details.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import {
  CheckboxDropdownConfig,
  FacetsItem,
  FilterItemState,
  FilterType,
  IndustryType,
  Property,
  PurchaseList,
  SearchLoadTypes,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';

@Directive({
  selector: '[mepSpinner]',
  standalone: false
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('PurchaseListDetailsComponent', () => {
  let component: PurchaseListDetailsComponent;
  let fixture: ComponentFixture<PurchaseListDetailsComponent>;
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
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseListDetailsComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [{ provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(PurchaseListDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should set breadcrumbs on init', () => {
    const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');
    component.ngOnInit();
    expect(setBreadcrumbsSpy).toHaveBeenCalled();
  });

  it('should determine if toggle is visible based on window width', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 800 });
    expect(component.isToggleVisible()).toBeTruthy();
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 700 });
    expect(component.isToggleVisible()).toBeFalsy();
  });

  it('should toggle card view', () => {
    component['cardView'] = true;
    component.handleToggleChange(component.toggleConfigs[1].btnId);
    expect(component['cardView']).toBeFalsy();
    component.handleToggleChange(component.toggleConfigs[0].btnId);
    expect(component['cardView']).toBeTruthy();
  });

  describe('onItemSelected', () => {
    it('should change breadcrumbs when ', () => {
      fixture.detectChanges();
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      jest.spyOn(projectsFacade, 'projectBreadcrumbsChanged');

      fixture.componentInstance.onItemSelected(2);

      expect(projectsFacade.projectBreadcrumbsChanged).toHaveBeenCalled();
    });
  });

  it('should handleIndustryChange', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const changeSelectedIndustrySpy = jest.spyOn(projectsFacade, 'changeSelectedIndustry');
    component.handleIndustryChange(IndustryType.E);
    expect(changeSelectedIndustrySpy).toHaveBeenCalledWith(IndustryType.E);
  });

  it('should return industryFirstBtn', () => {
    component.selectedIndustry = IndustryType.E;
    expect(component.industryFirstBtn).toEqual(IndustryType.E);
  });

  it('should return industryFirstBtn', () => {
    component.selectedIndustry = IndustryType.P;
    expect(component.industryFirstBtn).toEqual(IndustryType.P);
  });

  it('should return industrySecondBtn', () => {
    component.selectedIndustry = IndustryType.P;
    expect(component.industrySecondBtn).toEqual(IndustryType.E);
  });

  it('should return industrySecondBtn', () => {
    component.selectedIndustry = IndustryType.E;
    expect(component.industrySecondBtn).toEqual(IndustryType.P);
  });

  describe('handleChildFiltersUpdateFailure', () => {
    beforeEach(() => {
      component.dropdownButtons = [
        { id: FilterType.Commodity, items: [], loading: true },
        { id: FilterType.Material, items: [], loading: true },
      ] as CheckboxDropdownConfig[];
    });

    it('should set showSpinner to false', () => {
      component.showSpinner = true;

      component.handleChildFiltersUpdateFailure();

      expect(component.showSpinner).toBe(false);
    });

    it('should set loading to false for all dropdown buttons', () => {
      component.handleChildFiltersUpdateFailure();

      component.dropdownButtons.forEach((button) => {
        expect(button.loading).toBe(false);
      });
    });

    it('should handle an empty dropdownButtons array gracefully', () => {
      component.dropdownButtons = [];

      component.handleChildFiltersUpdateFailure();

      expect(component.showSpinner).toBe(false);
      expect(component.dropdownButtons.length).toBe(0);
    });
  });

  describe('handleChildFiltersUpdateFailure', () => {
    let mockProjectsFacade;

    beforeEach(() => {
      mockProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

      component.dropdownButtons = [
        { id: FilterType.Commodity, items: [], loading: true },
        { id: FilterType.Material, items: [], loading: true },
      ] as CheckboxDropdownConfig[];
    });
    it('should call toggleDropdownOptions with correct arguments', () => {
      jest.spyOn(mockProjectsFacade, 'toggleDropdownOptions');

      component.handleDropdownToggle(true, FilterType.Material);
      expect(mockProjectsFacade.toggleDropdownOptions).toHaveBeenCalledWith(true, FilterType.Material);
    });

    it('should update dropdownOpen property when dropdownId is found', () => {
      jest.spyOn(component, 'changeDropdownOpen');

      component.changeDropdownOpen(true, FilterType.Commodity);
      expect(component.dropdownButtons.find((item) => item.id === FilterType.Commodity)?.dropdownOpen).toBe(true);
    });

    it('should not update dropdownOpen if dropdownId is not found', () => {
      jest.spyOn(component, 'changeDropdownOpen');

      component.changeDropdownOpen(true, FilterType.ItemType);

      expect(component.dropdownButtons.every((item) => !item.dropdownOpen)).toBe(true);
    });
  });

  describe('setIndustry', () => {
    it('should update selectedIndustry from selectedPresetListsIndustry$', () => {
      const industry = IndustryType.E;
      const selectedPresetListsIndustry$ = new Subject<IndustryType>();
      projectsFacadeStub.selectedPresetListsIndustry$ = selectedPresetListsIndustry$.asObservable();

      component.setIndustry();
      selectedPresetListsIndustry$.next(industry);

      expect(component.selectedIndustry).toBe(industry);
    });

    it('should set industrySwitcherVisible to true when more than one industry is available', () => {
      const industries = ['Mechanical', 'Plumbing', 'Electrical'];
      const presetListsIndustries$ = new Subject<string[]>();
      projectsFacadeStub.presetListsIndustries$ = presetListsIndustries$.asObservable();

      component.setIndustry();
      presetListsIndustries$.next(industries);

      expect(component.industrySwitcherVisible).toBe(true);
    });

    it('should not set industrySwitcherVisible to true when only one industry is available', () => {
      const industries = ['Plumbing'];
      const presetListsIndustries$ = new Subject<string[]>();
      projectsFacadeStub.presetListsIndustries$ = presetListsIndustries$.asObservable();

      component.setIndustry();
      presetListsIndustries$.next(industries);

      expect(component.industrySwitcherVisible).toBe(false);
    });
  });

  it('should update productsLength when getProductsItemsLength$ emits a value', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const length = 5;

    projectsFacade.getProductsItemsLength$ = of(length);
    component.ngOnInit();
    tick();

    expect(component.productsLength).toEqual(length);
  }));

  it('should set showSpinner to true when isLoadProductsLoadStarted$ emits', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    jest.spyOn(component, 'updateChildFilters');
    projectsFacade.isLoadProductsLoadStarted$ = of(true) as any;
    component.ngOnInit();
    tick();

    expect(component.showSpinner).toBeTruthy();
  }));

  it('should set showSpinner to false when isLoadProductsLoadStarted$ emits', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    jest.spyOn(component, 'updateChildFilters');
    projectsFacade.isLoadProductsSuccess$ = of(true) as any;
    component.ngOnInit();
    tick();

    expect(component.showSpinner).toBeFalsy();
  }));

  it('should set showSpinner to false when isLoadProductsFailure$ emits', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

    projectsFacade.isLoadProductsFailure$ = of(true) as any;
    component.ngOnInit();
    tick();

    expect(component.showSpinner).toBeFalsy();
  }));

  it('should set showSpinner to false when isRefreshProductsTriggered$ emits', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

    projectsFacade.isRefreshProductsTriggered$ = of(true) as any;
    component.ngOnInit();
    tick();

    expect(component.showSpinner).toBeFalsy();
  }));

  it('should update searchText when searchText$ emits a value', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const searchText = 'test';
    projectsFacade.searchText$ = of(searchText) as any;
    component.ngOnInit();
    tick();

    expect((component as any).searchText).toEqual(searchText);
  }));

  it('should update selectedSortOrder when selectedSortOrder$ emits a value', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const sortOrder = SortOrder.ASC;
    projectsFacade.selectedSortOrder$ = of(sortOrder) as any;
    component.ngOnInit();
    tick();

    expect((component as any).selectedSortOrder).toEqual(sortOrder);
  }));

  it('should call changeSelectedSortOrder and loadProducts when sortDirectionChanged is called', () => {
    const sortOrder: SortOrder = SortOrder.ASC;
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const changeSelectedSortOrderSpy = jest.spyOn(projectsFacade, 'changeSelectedSortOrder');
    const loadProductsSpy = jest.spyOn(component, 'loadProducts');

    component.sortDirectionChanged(sortOrder);

    expect(changeSelectedSortOrderSpy).toHaveBeenCalledWith(sortOrder);
    expect(loadProductsSpy).toHaveBeenCalled();
  });

  it('should call applyDropdownFilter and loadProducts when handleDropdownBtnClick is called', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const applyDropdownFilterSpy = jest.spyOn(projectsFacade, 'applyDropdownFilter');
    const loadProductsSpy = jest.spyOn(component, 'loadProducts');
    const facetsItem: FacetsItem = {
      count: 2,
      name: 'Wire, Cord & Cable',
      value: 'Wire, Cord & Cable',
      id: 0,
      active: false,
    };

    component.handleDropdownBtnClick([facetsItem], FilterType.Commodity);

    expect(applyDropdownFilterSpy).toHaveBeenCalledWith([facetsItem], FilterType.Commodity);
    expect(loadProductsSpy).toHaveBeenCalled();
  });

  it('should return ASC for sortSecondBtn when selectedSortOrder is DESC', () => {
    component['selectedSortOrder'] = SortOrder.DESC;

    expect(component.sortSecondBtn).toEqual(SortOrder.ASC);
  });

  it('should return DESC for sortSecondBtn when selectedSortOrder is ASC', () => {
    component['selectedSortOrder'] = SortOrder.ASC;

    expect(component.sortSecondBtn).toEqual(SortOrder.DESC);
  });

  it('should return sortAscTxt for sortFirstBtnTxt when selectedSortOrder is ASC', () => {
    component['selectedSortOrder'] = SortOrder.ASC;
    component['sortAscTxt'] = 'Ascending Text';
    component['sortDescTxt'] = 'Descending Text';

    expect(component.sortFirstBtnTxt).toEqual('Ascending Text');
  });

  it('should return sortDescTxt for sortFirstBtnTxt when selectedSortOrder is DESC', () => {
    component['selectedSortOrder'] = SortOrder.DESC;
    component['sortAscTxt'] = 'Ascending Text';
    component['sortDescTxt'] = 'Descending Text';

    expect(component.sortFirstBtnTxt).toEqual('Descending Text');
  });

  it('should return sortAscTxt for sortSecondBtnTxt when selectedSortOrder is DESC', () => {
    component['selectedSortOrder'] = SortOrder.DESC;
    component['sortAscTxt'] = 'Ascending Text';
    component['sortDescTxt'] = 'Descending Text';

    expect(component.sortSecondBtnTxt).toEqual('Ascending Text');
  });

  it('should return sortDescTxt for sortSecondBtnTxt when selectedSortOrder is ASC', () => {
    component['selectedSortOrder'] = SortOrder.ASC;
    component['sortAscTxt'] = 'Ascending Text';
    component['sortDescTxt'] = 'Descending Text';

    expect(component.sortSecondBtnTxt).toEqual('Descending Text');
  });

  describe('subscribeToProducts', () => {
    beforeEach(() => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.allProducts$ = of({
        items: [
          { id: 1, name: 'Product 1' },
          { id: 2, name: 'Product 2' },
        ],
        totalItems: 2,
      } as any);
    });

    it('should update productsGrid and items when subscribeToProducts is called', () => {
      component.subscribeToProducts();

      expect(component.items).toEqual([
        { id: 1, name: 'Product 1' },
        { id: 2, name: 'Product 2' },
      ]);

      expect(component['items']).toEqual([
        { id: 1, name: 'Product 1' },
        { id: 2, name: 'Product 2' },
      ]);
    });
  });

  describe('clearAllFilters', () => {
    it('should clear selected filters ', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      jest.spyOn(projectsFacade, 'clearAllFilters');
      jest.spyOn(component, 'loadProducts');

      component.clearAllFilters();

      expect(projectsFacade.clearAllFilters).toHaveBeenCalled();
      expect(component.loadProducts).toHaveBeenCalled();
    });
  });

  describe('subscribeOnDropdowns', () => {
    it('should update dropdownButtons and visibility of the clear filters button', () => {
      const dropdownButtonsMock = [{ active: true }];
      const dropdownButtonsMock1 = [{ active: false }];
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
      component.subscribeOnDropdowns();
      getFacetsCommodity$.next(dropdownButtonsMock);
      getFacetsMaterial$.next(dropdownButtonsMock1);
      getFacetsSize$.next(dropdownButtonsMock);
      getFacetsManufacturer$.next(dropdownButtonsMock1);
      getFacetsItemType$.next(dropdownButtonsMock);

      expect(component.dropdownButtons).toEqual([
        {
          text: Property.CAT,
          id: FilterType.Commodity,
          items: [{ active: true }],
          dropdownOpen: false,
          loading: false,
        },
        {
          text: Property.M,
          id: FilterType.Material,
          items: [{ active: false }],
          dropdownOpen: false,
          loading: false,
        },
        {
          text: Property.S,
          id: FilterType.Size,
          items: [{ active: true }],
          dropdownOpen: false,
          loading: false,
        },
        {
          text: Property.MAN,
          id: FilterType.Manufacturer,
          items: [{ active: false }],
          dropdownOpen: false,
          loading: false,
        },
        {
          text: 'Item Type',
          id: FilterType.ItemType,
          items: [{ active: true }],
          dropdownOpen: false,
          loading: false,
        },
      ]);
      expect(component.isClearFiltersButtonVisible).toBe(true);
    });

    it('should update the filterState on getFilterState$ emission', () => {
      const filterStateMock = { type: 'SomeFilterType', shouldUpdate: true };
      const getFilterState$ = new Subject<any>();
      projectsFacadeStub.getFilterState$ = getFilterState$.asObservable();
      component.subscribeOnDropdowns();
      getFilterState$.next(filterStateMock);

      expect(component['filterState']).toEqual(filterStateMock);
    });
  });

  describe('updateChildFilters', () => {
    beforeEach(() => {
      component.dropdownButtons = [
        { id: FilterType.Commodity, items: [], loading: false },
        { id: FilterType.Material, items: [], loading: false },
        { id: FilterType.Size, items: [], loading: false },
      ] as CheckboxDropdownConfig[];

      component['filterState'] = [
        { type: FilterType.Commodity, shouldUpdate: true },
        { type: FilterType.Material, shouldUpdate: false },
        { type: FilterType.Size, shouldUpdate: true },
      ] as FilterItemState[];

      component.searchText = 'test search';
      component.paginationDetails.pageNumber = 1;
      jest.spyOn(projectsFacadeStub, 'updateChildFilters');
    });

    it('should update loading states and call updateChildFilters for valid filters', () => {
      component.paginationDetails.pageNumber = 1;
      component.paginationDetails.pageSize = 100;

      component.updateChildFilters();

      expect(component.dropdownButtons.find((button) => button.id === FilterType.Commodity)?.loading).toBe(true);

      expect(component.dropdownButtons.find((button) => button.id === FilterType.Size)?.loading).toBe(true);

      expect(component.dropdownButtons.find((button) => button.id === FilterType.Material)?.loading).toBe(false);

      expect(projectsFacadeStub.updateChildFilters).toHaveBeenCalledWith(
        FilterType.Commodity,
        [],
        'test search',
        100,
        1
      );

      expect(projectsFacadeStub.updateChildFilters).toHaveBeenCalledWith(
        FilterType.Size,
        [FilterType.Commodity, FilterType.Material],
        'test search',
        100,
        1
      );

      expect(projectsFacadeStub.updateChildFilters).not.toHaveBeenCalledWith(
        FilterType.Material,
        expect.anything(),
        expect.anything(),
        expect.anything(),
        expect.anything()
      );
    });
  });

  describe('onPageChange', () => {
    let mockProjectsFacade;

    beforeEach(() => {
      mockProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

      component.paginationDetails = { pageNumber: 1, pageSize: 10, totalPages: 2, totalItems: 20 };
      component.searchText = 'test';
    });

    it('should update pageNumber and call loadProducts with correct arguments on page change', () => {
      jest.spyOn(mockProjectsFacade, 'loadProducts');
      const event = { detail: 2 } as CustomEvent;

      component.onPageChange(event);

      expect(component.paginationDetails.pageNumber).toBe(2);
      expect(mockProjectsFacade.loadProducts).toHaveBeenCalledWith(SearchLoadTypes.Next, 'test', 10, 2);
    });
  });

  describe('isPaginationVisible and getMaxHeight', () => {
    beforeEach(() => {
      component.paginationDetails = { pageNumber: 1, pageSize: 10, totalPages: 2, totalItems: 20 };
    });

    describe('isPaginationVisible', () => {
      it('should return true if items exist and totalItems is greater than items length', () => {
        component.items = [
          { id: '1', productName: 'Product 1' },
          { id: '2', productName: 'Product 2' },
        ];
        component.paginationDetails.totalItems = 10;

        expect(component.isPaginationVisible).toBe(true);
      });

      it('should return false if totalItems is less than or equal to items length', () => {
        component.items = [
          { id: '1', productName: 'Product 1' },
          { id: '2', productName: 'Product 2' },
        ];

        component.paginationDetails.totalItems = 2;

        expect(component.isPaginationVisible).toBe(false);
      });
    });

    describe('getMaxHeight', () => {
      it('should return correct height when pagination is visible', () => {
        jest.spyOn(component, 'isPaginationVisible', 'get').mockReturnValue(true);

        expect(component.getMaxHeight).toBe('calc(100dvh - 330px)');
      });

      it('should return correct height when pagination is not visible', () => {
        jest.spyOn(component, 'isPaginationVisible', 'get').mockReturnValue(false);

        expect(component.getMaxHeight).toBe('calc(100dvh - 285px)');
      });
    });
  });

  describe('handleChildFiltersUpdateFailure', () => {
    let mockProjectsFacade;

    beforeEach(() => {
      mockProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

      jest.spyOn(component, 'handleChildFiltersUpdateFailure');
    });

    it('should call handleChildFiltersUpdateFailure when isUpdateChildFiltersFailure$ emits', () => {
      mockProjectsFacade.isUpdateChildFiltersFailure$ = of(true);

      component.ngOnInit();

      expect(component.handleChildFiltersUpdateFailure).toHaveBeenCalled();
    });

    it('should call handleChildFiltersUpdateFailure when isUpdateChildFiltersEmptyResponse$ emits', () => {
      mockProjectsFacade.isUpdateChildFiltersEmptyResponse$ = of(true);

      component.ngOnInit();

      expect(component.handleChildFiltersUpdateFailure).toHaveBeenCalled();
    });
  });

  describe('allProductsTotalPages$', () => {
    let mockProjectsFacade;

    beforeEach(() => {
      mockProjectsFacade = TestBed.inject(SxmobileProjectsFacade);
    });

    it('should update totalPages when allProductsTotalPages$ emits a valid value', () => {
      const totalPages = 5;
      const allProductsTotalPages$ = new Subject();
      mockProjectsFacade.allProductsTotalPages$ = allProductsTotalPages$.asObservable();

      component.ngOnInit();

      allProductsTotalPages$.next(totalPages);

      expect(component.totalPages).toBe(totalPages);
    });

    it('should not update totalPages if allProductsTotalPages$ emits undefined or null', () => {
      mockProjectsFacade.allProductsTotalPages$ = of(undefined);
      component.ngOnInit();

      expect(component.totalPages).toBeUndefined();

      mockProjectsFacade.allProductsTotalPages$ = of(null);
      expect(component.totalPages).toBeUndefined();
    });
  });

  describe('selectedList$', () => {
    let mockProjectsFacade;

    beforeEach(() => {
      mockProjectsFacade = TestBed.inject(SxmobileProjectsFacade);
    });

    it('should set selectedList on selectedList$ emit', () => {
      const mockPurchaseLists: PurchaseList[] = [
        {
          id: '1',
          name: 'Office Supplies',
          updatedAt: '2024-07-25T10:00:00Z',
          ownerName: 'Alice Johnson',
          itemCount: 15,
          description: 'A collection of office supplies including pens, notepads, and staplers.',
        },
      ];

      const selectedList$ = new Subject();
      mockProjectsFacade.selectedList$ = selectedList$.asObservable();
      component.ngOnInit();

      selectedList$.next(mockPurchaseLists);

      expect(component.selectedList).toBe(mockPurchaseLists);
    });
  });
});
