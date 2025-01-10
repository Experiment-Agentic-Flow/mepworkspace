import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PurchaseListDetailsComponent } from './purchase-list-details.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, ElementRef, Input } from '@angular/core';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import {
  CheckboxDropdownConfig,
  FacetsItem,
  FilterItemState,
  FilterType,
  IndustryType,
  Property,
  PurchaseList,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { ProductsGridComponent } from '../product-grid/products-grid.component';
import { DeviceWidth } from '@hcworkspace/sxmobile/shared/model';

@Directive({ selector: '[mepSpinner]' })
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

  const mockPurchaseLists: PurchaseList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'A collection of office supplies including pens, notepads, and staplers.',
    },
    {
      id: '2',
      name: 'Kitchen Appliances',
      updatedAt: '2024-07-25T11:00:00Z',
      ownerName: 'Bob Smith',
      itemCount: 8,
      description: 'Various kitchen appliances like a blender, toaster, and coffee maker.',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseListDetailsComponent, MepSpinnerDirectiveStub, ProductsGridComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [{ provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(PurchaseListDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    component.showSpinner = false;
    component.productsLength = 1;
    expect(component).toBeTruthy();
  });

  it('should set breadcrumbs on init', () => {
    const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');
    component.ngOnInit();
    expect(setBreadcrumbsSpy).toHaveBeenCalled();
  });

  it('should set selected purchase list on init', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.selectedList$ = of(mockPurchaseLists[0]);
    component.ngOnInit();
    expect(component.selectedList).toEqual(mockPurchaseLists[0]);
  });

  it('should determine if toggle is visible based on window width', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 800 });
    expect(component.isToggleVisible()).toBeTruthy();
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 700 });
    expect(component.isToggleVisible()).toBeFalsy();
  });

  it('should update toggleVisible on resize', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 800 });
    component.onResize();
    expect(component.toggleVisible).toBeTruthy();
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 700 });
    component.onResize();
    expect(component.toggleVisible).toBeFalsy();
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

  it('should configure grid for card view on mobile', () => {
    const mobileWidth = DeviceWidth.cardViewMobileMaxWidth - 1;
    Object.defineProperty(window, 'innerWidth', { value: mobileWidth, writable: true });

    component.setProductsGridConfig();

    expect(component['productsGrid'].config.itemHeight).toEqual(312);
    expect(component['productsGrid'].config.itemWidth).toEqual(mobileWidth - 48);
    expect(component['productsGrid'].columns).toEqual(1);
    expect(component['productsGrid'].cardImageWrapperHeight).toEqual(162);
    expect(component['productsGrid'].mobileView).toBe(true);
  });

  it('should configure grid for card view when inner width is higher than 767', () => {
    const width = 768;
    Object.defineProperty(window, 'innerWidth', { value: width, writable: true });

    component.setProductsGridConfig();

    expect(component['productsGrid'].config.itemHeight).toEqual(336);
    expect(component['productsGrid'].config.itemWidth).toEqual(235);
  });

  it('should configure grid for card view on desktop', () => {
    const desktopWidth = 1200;
    Object.defineProperty(window, 'innerWidth', { value: desktopWidth, writable: true });
    component['cardView'] = true;

    component.setProductsGridConfig();

    expect(component['productsGrid'].config.itemHeight).toEqual(336);
    expect(component['productsGrid'].config.itemWidth).toEqual(235);
    expect(component['productsGrid'].columns).toEqual(4); // Based on the width
    expect(component['productsGrid'].cardImageWrapperHeight).toEqual(185);
    expect(component['productsGrid'].mobileView).toBe(false);
  });

  it('should configure grid for list view on desktop', () => {
    const desktopWidth = 1200;
    Object.defineProperty(window, 'innerWidth', { value: desktopWidth, writable: true });
    component['cardView'] = false;

    component.setProductsGridConfig();

    expect(component['productsGrid'].config.itemHeight).toEqual(116);
    expect(component['productsGrid'].config.itemWidth).toEqual(1024 - 38);
    expect(component['productsGrid'].columns).toEqual(1);
    expect(component['productsGrid'].cardImageWrapperHeight).toEqual(0);
    expect(component['productsGrid'].mobileView).toBe(false);
  });

  it('should reset scrollEnd$ and resize$ and call recalculateGrid when both emit true', () => {
    const recalculateGridSpy = jest.spyOn(component, 'recalculateGrid');

    component['scrollEnd$'].next(true);
    component['resize$'].next(true);

    component.subscribeOnScrollAndResize();

    component['scrollEnd$'].next(true);
    component['resize$'].next(true);

    expect(recalculateGridSpy).toHaveBeenCalled();
  });

  it('should not call recalculateGrid if one subject emits false', () => {
    const recalculateGridSpy = jest.spyOn(component, 'recalculateGrid');

    component['scrollEnd$'].next(false);
    component['resize$'].next(true);

    component.subscribeOnScrollAndResize();

    component['scrollEnd$'].next(false);
    component['resize$'].next(true);

    expect(recalculateGridSpy).not.toHaveBeenCalled();
  });

  it('should not load products if pageNumber >= totalPages', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const loadProductsSpy = jest.spyOn(projectsFacade, 'loadProducts');

    component.pageNumber = 5;
    component.totalPages = 5;

    component.onLoadNextProducts();

    expect(loadProductsSpy).not.toHaveBeenCalled();
  });

  it('should update facets and increment pageNumber when loading next products', () => {
    component.pageNumber = 1;
    component.totalPages = 5;
    component.searchText = 'test';
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    jest.spyOn(projectsFacade, 'loadProducts');

    component.onLoadNextProducts();

    expect(component.pageNumber).toBe(2);
    expect(projectsFacade.loadProducts).toHaveBeenCalled();
  });

  describe('subscribeToProducts', () => {
    const mockProductsGrid = {
      items: null,
      initGrid: jest.fn(),
    };

    beforeEach(() => {
      component.productsGrid = mockProductsGrid as any;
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

      expect(component.productsGrid.items).toEqual([
        { id: 1, name: 'Product 1' },
        { id: 2, name: 'Product 2' },
      ]);
      expect(component.productsGrid.initGrid).toHaveBeenCalled();

      expect(component.totalResultCount).toBe(2);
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
      expect(projectsFacade.loadProducts).toHaveBeenCalled();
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
      component.pageNumber = 1;
      component.productsGrid = { config: { perPage: 10 } } as any; // Mock productsGrid config
      jest.spyOn(projectsFacadeStub, 'updateChildFilters');
    });

    it('should update loading states and call updateChildFilters for valid filters', () => {
      component.updateChildFilters();

      expect(
        component.dropdownButtons.find((button) => button.id === FilterType.Commodity)?.loading
      ).toBe(true);

      expect(
        component.dropdownButtons.find((button) => button.id === FilterType.Size)?.loading
      ).toBe(true);

      expect(
        component.dropdownButtons.find((button) => button.id === FilterType.Material)?.loading
      ).toBe(false);

      expect(projectsFacadeStub.updateChildFilters).toHaveBeenCalledWith(
        FilterType.Commodity,
        [],
        'test search',
        10,
        1
      );

      expect(projectsFacadeStub.updateChildFilters).toHaveBeenCalledWith(
        FilterType.Size,
        [FilterType.Commodity, FilterType.Material],
        'test search',
        10,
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
});
