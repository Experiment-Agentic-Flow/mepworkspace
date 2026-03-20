import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PurchaseListDetailsComponent } from './purchase-list-details.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, fromEvent, of, Subject } from 'rxjs';
import { Router } from '@angular/router';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { IndustryType, PurchaseList, SearchLoadTypes, SortOrder } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { FiltersPopupContentComponent } from '../filters-popup/filters-popup-content/filters-popup-content.component';
import { ButtonComponent } from '../../../../../../shared/feature/src/lib/components/button/button.component';
const mockProduct = { id: '1', name: 'Product A', quantity: 3, thumbnail: 'thumbnail1' };

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('PurchaseListDetailsComponent', () => {
  let component: PurchaseListDetailsComponent;
  let fixture: ComponentFixture<PurchaseListDetailsComponent>;
  let popupService: PopupControlService;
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
    allProductsTotalItems$: EMPTY,
    getActiveFiltersCount$: EMPTY,
  });

  const mockPopupControlService = {
    switchPopup: jest.fn(),
    showProjectPopup: EMPTY,
    showInfoPopup: EMPTY,
    showFiltersPopup: EMPTY,
    showProductPopup: EMPTY,
    showQuickSearchPopup: EMPTY,
    showIndustrySwitcherPopup: EMPTY,
    showPurchaseListPopup: EMPTY,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseListDetailsComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
 },
        { provide: PopupControlService, useValue: mockPopupControlService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PurchaseListDetailsComponent);
    component = fixture.componentInstance;
    popupService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should return ASC when selectedSortOrder is ASC', () => {
    component['selectedSortOrder'] = SortOrder.ASC;
    expect(component.sortFirstBtn).toBe(SortOrder.ASC);
  });

  it('should return DESC when selectedSortOrder is not ASC', () => {
    component['selectedSortOrder'] = SortOrder.DESC;
    expect(component.sortFirstBtn).toBe(SortOrder.DESC);
  });

  it('should return correct height when displaySearchInput is true', () => {
    component.displaySearchInput = true;
    expect(component.getMaxHeight).toBe('calc(100dvh - 280px)');
  });

  it('should return correct height when displaySearchInput is false', () => {
    component.displaySearchInput = false;
    expect(component.getMaxHeight).toBe('calc(100dvh - 175px)');
  });

  it('should handleIndustryChange', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const selectedIndustry = IndustryType.E;
    component.currentIndustry = selectedIndustry;

    const changeSelectedIndustrySpy = jest.spyOn(projectsFacade, 'changeSelectedIndustry');
    jest.spyOn(component, 'loadProducts');
    jest.spyOn(component, 'onCancelIndustrySwitcherPopup');

    component.handleIndustryChange();

    expect(changeSelectedIndustrySpy).toHaveBeenCalledWith(selectedIndustry);
    expect(component.loadProducts).toHaveBeenCalled();
    expect(component.onCancelIndustrySwitcherPopup).toHaveBeenCalled();
    expect(component.userHasSelected).toBe(true);
  });

  it('should set selected product', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.selectedProduct$ = of(mockProduct);
    component.ngOnInit();
    expect(component.selectedProduct).toEqual(mockProduct);
  });

  it('should set search text', () => {
    const searchTextMock = 'test search';
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.searchText$ = of(searchTextMock);
    component.ngOnInit();
    expect(component.searchText).toEqual(searchTextMock);
  });

  it('should set search text empty string', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.searchText$ = of(null);
    component.ngOnInit();
    expect(component.searchText).toBe('');
  });

  it('should set total filters', () => {
    const activeFiltersCount = 4;
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.getActiveFiltersCount$ = of(activeFiltersCount);
    component.ngOnInit();
    expect(component.totalFilters).toEqual(activeFiltersCount);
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

    it('should set currentIndustry to selectedIndustry when currentIndustry is null', () => {
      const industry = IndustryType.E;
      const selectedPresetListsIndustry$ = new Subject<IndustryType>();
      projectsFacadeStub.selectedPresetListsIndustry$ = selectedPresetListsIndustry$.asObservable();

      component.currentIndustry = null;
      component.setIndustry();
      selectedPresetListsIndustry$.next(industry);

      expect(component.currentIndustry).toBe(industry);
    });

    it('should set industrySwitcherVisible to true when more than one industry is available', () => {
      const industries = [IndustryType.M, IndustryType.P, IndustryType.E];
      const presetListsIndustries$ = new Subject<string[]>();
      projectsFacadeStub.presetListsIndustries$ = presetListsIndustries$.asObservable();

      component.setIndustry();
      presetListsIndustries$.next(industries);

      expect(component.industrySwitcherVisible).toBe(true);
    });

    it('should not set industrySwitcherVisible to true when only one industry is available', () => {
      const industries = [IndustryType.P];
      const presetListsIndustries$ = new Subject<string[]>();
      projectsFacadeStub.presetListsIndustries$ = presetListsIndustries$.asObservable();

      component.setIndustry();
      presetListsIndustries$.next(industries);

      expect(component.industrySwitcherVisible).toBe(false);
    });
  });

  it('should update selectedProject when selectedProject$ emits a new value', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const mockProject: ProcurementProject = {
      createdAt: '',
      formattedAddress: '',
      projectName: '',
      startDate: '',
      id: '123',
    };
    projectsFacade.selectedProject$ = of(mockProject);

    component.ngOnInit();
    tick();

    expect(component.selectedProject).toEqual(mockProject);
  }));

  it('should set showSpinner to true when isLoadProductsLoadStarted$ emits', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.isLoadProductsLoadStarted$ = of(true) as any;

    component.ngOnInit();
    tick();

    expect(component.showSpinner).toBe(true);
  }));

  it('should set showSpinner to false when isLoadProductsSuccess$ emits', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.isLoadProductsSuccess$ = of(false) as any;

    component.ngOnInit();
    tick();

    expect(component.showSpinner).toBeFalsy();
  }));

  it('should call projectBreadcrumbsChanged with the selected item ID when onItemSelected is called', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const projectBreadcrumbsChangedSpy = jest.spyOn(projectsFacade, 'projectBreadcrumbsChanged');
    const selectedItemId = 5;

    component.onItemSelected(selectedItemId);

    expect(projectBreadcrumbsChangedSpy).toHaveBeenCalledWith(selectedItemId);
  });

  it('should update productsLength when getProductsItemsLength$ emits a value', fakeAsync(() => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const length = 5;

    projectsFacade.getProductsItemsLength$ = of(length);
    component.ngOnInit();
    tick();

    expect(component.productsLength).toEqual(length);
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

  it('should return ASC for sortSecondBtn when selectedSortOrder is DESC', () => {
    component['selectedSortOrder'] = SortOrder.DESC;
    expect(component.sortSecondBtn).toEqual(SortOrder.ASC);
  });

  it('should return filtersButtonText filters with total', () => {
    const totalFiltersValue = 1;
    component.totalFilters = totalFiltersValue;
    expect(component.filtersButtonText).toEqual(`${PopupTypes.Filters} (${totalFiltersValue})`);
  });

  it('should return DESC for sortSecondBtn when selectedSortOrder is ASC', () => {
    component['selectedSortOrder'] = SortOrder.ASC;

    expect(component.sortSecondBtn).toEqual(SortOrder.DESC);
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

    it('should set items to an empty array when subscribeToProducts is called and products are not available', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.allProducts$ = of(null);

      component.subscribeToProducts();

      expect(component.items).toEqual([]);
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

        expect(component.getMaxHeight).toBe('calc(100dvh - 280px)');
      });

      it('should return correct height when pagination is not visible', () => {
        jest.spyOn(component, 'isPaginationVisible', 'get').mockReturnValue(false);

        expect(component.getMaxHeight).toBe('calc(100dvh - 280px)');
      });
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

  it('should update displaySearchInput based on scroll position in onContainerScroll', fakeAsync(() => {
    const nativeElement = document.createElement('div');
    Object.defineProperty(component.productsContainer, 'nativeElement', { get: () => nativeElement });

    const fromEventSpy = jest.spyOn(fromEvent(nativeElement, 'scroll'), 'subscribe');

    component.onContainerScroll();

    const scrollEvent = new Event('scroll');
    nativeElement.scrollTop = 0;
    nativeElement.dispatchEvent(scrollEvent);

    expect(component.displaySearchInput).toBe(true);

    nativeElement.scrollTop = 100;
    nativeElement.dispatchEvent(scrollEvent);

    expect(component.displaySearchInput).toBe(false);

    fromEventSpy.mockRestore();
  }));

  it('should set showSpinner to true, update searchText, and call loadProducts when onSearchChange is called', () => {
    const mockProjectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const loadProductsSpy = jest.spyOn(component, 'loadProducts');
    const setSearchTextSpy = jest.spyOn(mockProjectsFacade, 'setSearchText');
    const searchText = 'test search';

    component.onSearchChange(searchText);

    expect(component.showSpinner).toBe(true);
    expect(setSearchTextSpy).toHaveBeenCalledWith(searchText);
    expect(loadProductsSpy).toHaveBeenCalled();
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

  describe('Popup Management', () => {
    it('Should call switchPopup with Info type', () => {
      const popupControlService = TestBed.inject(PopupControlService);
      const popupControlServiceSpy = jest.spyOn(popupControlService, 'switchPopup');
      component.openInfoPopup();
      expect(popupControlServiceSpy).toHaveBeenCalledWith(true, PopupTypes.Info);
    });

    it('Should call switchPopup with IndustrySwitcher type', () => {
      const popupControlService = TestBed.inject(PopupControlService);
      const popupControlServiceSpy = jest.spyOn(popupControlService, 'switchPopup');
      component.openSwitcherPopup();
      expect(popupControlServiceSpy).toHaveBeenCalledWith(true, PopupTypes.IndustrySwitcher);
      expect(component.isPopupVisible).toBe(true);
    });

    it('should call switchPopup with false and IndustrySwitcher type', () => {
      const popupControlService = TestBed.inject(PopupControlService);
      const popupControlServiceSpy = jest.spyOn(popupControlService, 'switchPopup');
      
      component.onCancelIndustrySwitcherPopup();
      
      expect(popupControlServiceSpy).toHaveBeenCalledWith(false, PopupTypes.IndustrySwitcher);
      expect(component.isPopupVisible).toBe(false);
    });

    it('Should change extendFooter as true', () => {
      component.onExtendFooter(true);
      expect(component.extendFooter).toBeTruthy();
    });

    it('Should change extendFooter as false', () => {
      component.onExtendFooter(false);
      expect(component.extendFooter).toBeFalsy();
    });

    it('Should call change active', () => {
      const popupControlService = TestBed.inject(PopupControlService);
      popupControlService.showFiltersPopup = new BehaviorSubject(false);
      component.filtersBtn = {
        active: true,
        changeActive: jest.fn(),
      } as unknown as ButtonComponent;
      const changeActiveSpy = jest.spyOn(component.filtersBtn, 'changeActive');
      component.ngOnInit();
      expect(changeActiveSpy).toHaveBeenCalled();
    });
  });

  describe('isClearFiltersButtonEnabled', () => {
    it('should return true if at least one filter item is active', () => {
      component.filters = {
        filterConfig: [{ items: [{ active: false }, { active: true }] }],
      } as FiltersPopupContentComponent;

      expect(component.isClearFiltersButtonEnabled).toBe(true);
    });

    it('should return false if no filter items are active', () => {
      component.filters = {
        filterConfig: [{ items: [{ active: false }, { active: false }] }],
      } as FiltersPopupContentComponent;

      expect(component.isClearFiltersButtonEnabled).toBe(false);
    });

    it('should return false if filters or filterConfig is undefined', () => {
      component.filters = undefined; // No filters present
      expect(component.isClearFiltersButtonEnabled).toBe(false);

      component.filters = { filterConfig: undefined } as FiltersPopupContentComponent;
      expect(component.isClearFiltersButtonEnabled).toBe(false);
    });
  });

  describe('handleFiltersBtnClick', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should open the popup when productsLength is truthy', () => {
      component.productsLength = 1;
      component.totalFilters = 0;

      component.handleFiltersBtnClick();

      expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupTypes.Filters);
    });

    it('should open the popup when totalFilters is truthy', () => {
      component.productsLength = 0;
      component.totalFilters = 2;

      component.handleFiltersBtnClick();

      expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupTypes.Filters);
    });

    it('should not open the popup when both productsLength and totalFilters are falsy', () => {
      component.productsLength = 0;
      component.totalFilters = 0;

      component.handleFiltersBtnClick();

      expect(popupService.switchPopup).not.toHaveBeenCalled();
    });
  });

  describe('getIconClasses method', () => {
    it('should return correct classes for electrical industry when not selected and popup not visible', () => {
      component.selectedIndustry = IndustryType.E;
      component.userHasSelected = false;
      component.isPopupVisible = false;

      const iconClasses = component.getIconClasses();

      expect(iconClasses.mainIconClass).toBe('icon-electrical-black');
      expect(iconClasses.chevronIconClass).toBe('icon icon-chevron-down-black icon-smallest d-inline-flex');
    });

    it('should return correct classes for plumbing industry when selected and popup visible', () => {
      component.selectedIndustry = IndustryType.P;
      component.userHasSelected = true;
      component.isPopupVisible = true;

      const iconClasses = component.getIconClasses();

      expect(iconClasses.mainIconClass).toBe('icon-plumbing-white');
      expect(iconClasses.chevronIconClass).toBe('icon icon-chevron-up-white icon-smallest d-inline-flex');
    });

    it('should return correct classes for electrical industry when selected and popup not visible', () => {
      component.selectedIndustry = IndustryType.E;
      component.userHasSelected = true;
      component.isPopupVisible = false;

      const iconClasses = component.getIconClasses();

      expect(iconClasses.mainIconClass).toBe('icon-electrical-white');
      expect(iconClasses.chevronIconClass).toBe('icon icon-chevron-down-white icon-smallest d-inline-flex');
    });

    it('should return correct classes for plumbing industry when not selected and popup visible', () => {
      component.selectedIndustry = IndustryType.P;
      component.userHasSelected = false;
      component.isPopupVisible = true;

      const iconClasses = component.getIconClasses();

      expect(iconClasses.mainIconClass).toBe('icon-plumbing-black');
      expect(iconClasses.chevronIconClass).toBe('icon icon-chevron-up-black icon-smallest d-inline-flex');
    });
  });

  describe('onIndustrySelected method', () => {
    it('should update currentIndustry if selectedIndustry is different', () => {
      const initialIndustry = IndustryType.E;
      const newIndustry = IndustryType.P;
      component.currentIndustry = initialIndustry;

      component.onIndustrySelected(newIndustry);

      expect(component.currentIndustry).toBe(newIndustry);
    });

    it('should not update currentIndustry if selectedIndustry is the same', () => {
      const industry = IndustryType.E;
      component.currentIndustry = industry;

      component.onIndustrySelected(industry);
      
      expect(component.currentIndustry).toBe(industry);
    });
  });

  it('should navigate to the correct route when redirectToAddCustomItem is called', () => {
    component.selectedProject = {
      createdAt: '',
      formattedAddress: '',
      projectName: '',
      startDate: '',
      id: '123',
    };

    let router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');

    component.redirectToAddCustomItem();

    expect(navigateSpy).toHaveBeenCalledWith(['quick-list/123']);
  })

});
