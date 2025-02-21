import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PurchaseListDetailsComponent } from './purchase-list-details.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { IndustryType, PurchaseList, SearchLoadTypes, SortOrder } from '@hcworkspace/sxmobile/projects/model';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';

const mockProduct = { id: '1', name: 'Product A', quantity: 3, thumbnail: 'thumbnail1' };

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
    selectedProduct$: EMPTY,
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

  it('should set selected product', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.selectedProduct$ = of(mockProduct);
    component.ngOnInit();
    expect(component.selectedProduct).toEqual(mockProduct);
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

  it('should return ASC for sortSecondBtn when selectedSortOrder is DESC', () => {
    component['selectedSortOrder'] = SortOrder.DESC;

    expect(component.sortSecondBtn).toEqual(SortOrder.ASC);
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
    it('Should call switchPopup', () => {
      const popupControlService = TestBed.inject(PopupControlService);
      const popupControlServiceSpy = jest.spyOn(popupControlService, 'switchPopup');
      component.openPopup();
      expect(popupControlServiceSpy).toHaveBeenCalledWith(true, PopupTypes.Project);
    });

    it('Should change extendFooter as true', () => {
      component.onExtendFooter(true);
      expect(component.extendFooter).toBeTruthy();
    });

    it('Should change extendFooter as false', () => {
      component.onExtendFooter(false);
      expect(component.extendFooter).toBeFalsy();
    });
  });
});
