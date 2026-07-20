import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { QuickSearchPopupComponent } from './quick-search-popup.component';
import { MockService } from 'ng-mocks';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { EMPTY, of, Subject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { PopupControlService } from '@hcworkspace/sxmobile/shared/feature';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { Router } from '@angular/router';

const mockProduct = { id: '1', name: 'Product A', quantity: 3, thumbnail: 'thumbnail1' };
const mockPresetLists: PresetList[] = [
  {
    id: '2',
    name: 'Electronics',
    updatedAt: '2024-08-15T14:30:00Z',
    ownerName: 'Bob Smith',
    itemCount: 25,
    description: 'A collection of electronic gadgets including laptops, tablets, and smartphones.',
  },
  {
    id: '3',
    name: 'Kitchen Essentials',
    updatedAt: '2024-09-10T09:45:00Z',
    ownerName: 'Carol Williams',
    itemCount: 30,
    description: 'A collection of kitchen essentials including pots, pans, and utensils.',
  },
];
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
  {
    id: '3',
    name: 'Fitness Equipment',
    updatedAt: '2024-07-25T12:00:00Z',
    ownerName: 'Carol Lee',
    itemCount: 5,
    description: 'Fitness equipment including dumbbells, yoga mats, and a resistance band set.',
  },
  {
    id: '4',
    name: 'Books',
    updatedAt: '2024-07-25T13:00:00Z',
    ownerName: 'David Brown',
    itemCount: 20,
    description: 'A selection of books ranging from fiction to non-fiction and educational material.',
  },
];

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('QuickSearchPopupComponent', () => {
  let component: QuickSearchPopupComponent;
  let fixture: ComponentFixture<QuickSearchPopupComponent>;
  let popupControlServiceSpy: jest.SpyInstance;
  let router: Router;

  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedProject$: EMPTY,
    projectBreadcrumbs$: EMPTY,
    selectedPresetListsIndustry$: EMPTY,
    getProductsItemsLength$: EMPTY,
    isLoadProductsLoadStarted$: EMPTY,
    presetListsIndustries$: EMPTY,
    isLoadProductsSuccess$: EMPTY,
    isLoadProductsFailure$: EMPTY,
    isRefreshProductsTriggered$: EMPTY,
    searchText$: EMPTY,
    isProductsSearchTriggered$: new Subject<boolean>(),
    allProducts$: EMPTY,
    allProductsTotalPages$: EMPTY,
    allProductsTotalItems$: EMPTY,
    allPurchaseListItems$: EMPTY,
    allPresetListItems$: EMPTY,
    selectedProduct$: EMPTY,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuickSearchPopupComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuickSearchPopupComponent);
    component = fixture.componentInstance;

    router = TestBed.inject(Router);
    const popupControlService = TestBed.inject(PopupControlService);
    popupControlServiceSpy = jest.spyOn(popupControlService, 'switchPopup');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set showSpinner to true when isLoadProductsLoadStarted$ emits', fakeAsync(() => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.isLoadProductsLoadStarted$ = of(true) as any;

      component.ngOnInit();
      tick();

      expect(component.showSpinner).toBe(true);
    }));

    it('should set showSpinner to false when isLoadProductsFailure$ emits', fakeAsync(() => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.isLoadProductsFailure$ = of(true) as any;

      component.ngOnInit();
      tick();

      expect(component.showSpinner).toBe(false);
    }));

    it('should set showSpinner to false when isLoadProductsLoadStarted$ emits', fakeAsync(() => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.isLoadProductsLoadStarted$ = of(true) as any;

      component.ngOnInit();
      tick();

      expect(component.showSpinner).toBe(false);
    }));

    it('should set showSpinner to false when isLoadProductsSuccess$ emits', fakeAsync(() => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.isLoadProductsSuccess$ = of(true) as any;

      component.ngOnInit();
      tick();

      expect(component.showSpinner).toBe(false);
    }));

    it('should set showSpinner to false when isRefreshProductsTriggered$ emits', fakeAsync(() => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.isRefreshProductsTriggered$ = of(true) as any;

      component.ngOnInit();
      tick();

      expect(component.showSpinner).toBe(false);
      expect(component.productsLength).toEqual(0);
    }));

    it('should update productsLength when getProductsItemsLength$ emits a value', fakeAsync(() => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const length = 5;

      projectsFacade.getProductsItemsLength$ = of(length);
      component.ngOnInit();
      tick();

      expect(component.productsLength).toEqual(length);
    }));

    it('should set selected product when selectedProduct$ emits a value', fakeAsync(() => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.selectedProduct$ = of(mockProduct);
      component.ngOnInit();
      tick();

      expect(component.selectedProduct).toEqual(mockProduct);
    }));

    it('should subscribe on allPresetListItems$ and allPurchaseListItems$', fakeAsync(() => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const setSelectedListSpy = jest.spyOn(projectsFacade, 'setSelectedList');

      projectsFacade.allPurchaseListItems$ = of(mockPurchaseLists) as any;
      projectsFacade.allPresetListItems$ = of(mockPresetLists) as any;

      component.ngOnInit();
      tick();

      expect(component.purchaseLists).toEqual([...mockPurchaseLists, ...mockPresetLists]);

      expect(component.selectedPurchaseList).toEqual(mockPurchaseLists[0]);
      expect(component.temporaryPurchaseList).toEqual(mockPurchaseLists[0]);

      expect(setSelectedListSpy).toHaveBeenCalledWith(mockPurchaseLists[0]);
    }));

    describe('allProducts$', () => {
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

      it('should update products listing', () => {
        component.ngOnInit();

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

        component.ngOnInit();

        expect(component.items).toEqual([]);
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
  });

  it('should update searchString, set searchInProgress to true, and call loadProducts', () => {
    jest.spyOn(component, 'loadProducts');
    const searchValue = 'test search';

    component.onSearchChange(searchValue);

    expect(component.searchString).toBe(searchValue);
    expect(component.searchInProgress).toBe(true);
    expect(component.loadProducts).toHaveBeenCalled();
  });

  it('should navigate to the correct route when redirectToAddCustomItem is called', () => {
    component.selectedProject = {
      createdAt: '',
      formattedAddress: '',
      projectName: '',
      startDate: '',
      id: '123',
    };

    const navigateSpy = jest.spyOn(router, 'navigate');

    component.redirectToAddCustomItem();

    expect(navigateSpy).toHaveBeenCalledWith(['quick-list/123']);
  });

  describe('onCancelClick', () => {
    it('should close the popup, reset searchString, refresh products, and clear filters', () => {
      const mockProjectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const projectsFacadeSpy = {
        refreshProducts: jest.spyOn(mockProjectsFacade, 'refreshProducts'),
        clearAllFilters: jest.spyOn(mockProjectsFacade, 'clearAllFilters'),
      };
      const closePopupHandlerSpy = jest.spyOn(component.closePopupHandler, 'emit');

      component.onCancelClick();

      expect(popupControlServiceSpy).toHaveBeenCalledWith(false, 'quicksearch');
      expect(component.searchString).toBeNull();
      expect(projectsFacadeSpy.refreshProducts).toHaveBeenCalled();
      expect(projectsFacadeSpy.clearAllFilters).toHaveBeenCalled();

      expect(closePopupHandlerSpy).toHaveBeenCalledWith(true);
      expect(component.resetSearchField).toBe(true);
    });
  });

  describe('onExtendFooter', () => {
    it('should update extendFooter value on onExtendFooter call', () => {
      jest.spyOn(component, 'onExtendFooter');

      component.onExtendFooter(true);

      expect(component.extendFooter).toBe(true);
    });
  });

  describe('onListSelected', () => {
    it('should update temporaryPurchaseList when onListSelected is called', () => {
      const mockEvent = {
        id: '1',
        name: 'Test List',
        updatedAt: '2025-04-01T10:00:00Z',
        ownerName: 'John Doe',
        itemCount: 10,
        description: 'A test list for purchase or preset.',
      } as any;

      component.onListSelected(mockEvent);

      expect(component.temporaryPurchaseList).toEqual(mockEvent as PurchaseList | PresetList);
    });
  });

  describe('PopupTypes.PurchaseList', () => {
    it('should switch puchase list popup off when popup cancelled', () => {
      component.onCancelPurchasePopup();
      expect(popupControlServiceSpy).toHaveBeenCalledWith(false, 'purchaselist');
    });

    it('should switch popup on when PurchaseLists button is clicked and it is enabled', () => {
      component.handlePurchaseListsBtnClick(false);
      expect(popupControlServiceSpy).toHaveBeenCalledWith(true, 'purchaselist');
    });

    it('should not switch popup on when PurchaseLists button is clicked and it is disabled', () => {
      component.handlePurchaseListsBtnClick(true);
      expect(popupControlServiceSpy).not.toHaveBeenCalledWith(true, 'purchaselist');
    });

    it('should set selectedPurchaseList and close popup when onSavePurchaseList is called', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const setSelectedListSpy = jest.spyOn(projectsFacade, 'setSelectedList');
      component.temporaryPurchaseList = mockPurchaseLists[0];

      component.onSavePurchaseList();

      expect(component.selectedPurchaseList).toEqual(component.temporaryPurchaseList);
      expect(setSelectedListSpy).toHaveBeenCalledWith(component.temporaryPurchaseList);
      expect(popupControlServiceSpy).toHaveBeenCalledWith(false, 'purchaselist');
    });
  });

  describe('onPageChange', () => {
    it('should load products when page changed event is called', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const loadProductsSpy = jest.spyOn(projectsFacade, 'loadProducts');
      const mockEvent = {
        detail: 2,
      } as CustomEvent;

      component.searchString = 'test search';

      component.onPageChange(mockEvent);

      expect(component.paginationDetails.pageNumber).toBe(2);
      expect(loadProductsSpy).toHaveBeenCalledWith('next', 'test search', 25, 2);
    });
  });
});
