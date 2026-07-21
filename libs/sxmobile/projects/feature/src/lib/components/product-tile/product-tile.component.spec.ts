import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductTileComponent } from './product-tile.component';
import { PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import {
  MOCK_PURCHASE_LIST_ITEMS,
  ProcurementProject,
  ProductItem,
  QuantityUom,
} from '@hcworkspace/sxmobile/shared/model';
import { EMPTY, of } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { Router } from '@angular/router';

const MOCK_ITEM: ProductItem = {
  id: '1',
  thumbnail: 'thumbnail1',
};

describe('ProductTileComponent', () => {
  let component: ProductTileComponent;
  let fixture: ComponentFixture<ProductTileComponent>;
  let routerMock: jest.Mocked<Router>;

  const mockSelectProject = {
    id: '1',
    projectName: 'Westminster Building',
    formattedAddress: '123 A St. Beverly Hills, CA 90210',
    createdAt: new Date('01 July 2001').toDateString(),
    startDate: new Date('17 July 2001').toDateString(),
  };

  const mockQuickList = [
    { id: '1', name: 'Product A', quantity: 3, quantityUom: QuantityUom.FT },
    { id: '2', name: 'Product B', quantity: 5, quantityUom: QuantityUom.FT },
  ];

  const mockProduct = { id: '1', name: 'Product A', quantity: 3, thumbnail: 'thumbnail1' };
  const mockProductNotInQuickList = { id: '3', name: 'Product C', quantity: null, thumbnail: 'thumbnail1' };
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

  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedList$: EMPTY,
    selectedProject$: EMPTY,
    projectBreadcrumbs$: EMPTY,
    selectedPresetListsIndustry$: EMPTY,
    presetListsIndustries$: EMPTY,
    setProjectBreadcrumbs: jest.fn(),
    projectBreadcrumbsChanged: jest.fn(),
    allProducts$: EMPTY,
    loadProducts: jest.fn(),
  });

  const quickListFacadeStub = MockService(SxmobileQuickListFacade, {
    getQuickLists$: of(mockQuickList),
    addToQuickList: jest.fn(),
    removeFromQuickList: jest.fn(),
    changeProductQuantity: jest.fn(),
  });

  routerMock = {
    navigate: jest.fn(),
  } as unknown as jest.Mocked<Router>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [ProductTileComponent],
      providers: [
        { provide: SxmobileProjectsFacade, useValue: projectsFacadeStub },
        { provide: SxmobileQuickListFacade, useValue: quickListFacadeStub },
        { provide: Router, useValue: routerMock },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTileComponent);
    component = fixture.componentInstance;
    component.item = MOCK_ITEM;

    component.quickList = mockQuickList;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set item property', () => {
    expect(component.item).toBe(MOCK_ITEM);
  });

  it('should set proper selectedList', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.selectedList$ = of(mockPurchaseLists[0]);
    component.ngOnInit();
    expect(component.selectedList).toBe(mockPurchaseLists[0]);
  });

  describe('openProductPopup', () => {
    it('should open product popup', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const popupControlService = TestBed.inject(PopupControlService);
      const projectsFacadeSpy = jest.spyOn(projectsFacade, 'setSelectedProduct');
      const popupControlServiceSpy = jest.spyOn(popupControlService, 'switchPopup');

      component.openProductPopup(mockProduct);
      expect(projectsFacadeSpy).toHaveBeenCalledWith(mockProduct);
      expect(popupControlServiceSpy).toHaveBeenCalledWith(true, PopupTypes.Product);
    });
  });

  describe('isInQuickList', () => {
    it('should return true if the product is in the quick list', () => {
      const isInList = component.isInQuickList(mockProduct);
      expect(isInList).toBeTruthy();
    });

    it('should return false if the product is not in the quick list', () => {
      const isInList = component.isInQuickList(mockProductNotInQuickList);
      expect(isInList).toBeFalsy();
    });
  });

  describe('handleProductsAddedToQuickList', () => {
    it('should show spinner and update quickList when quick lists and project are available', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
      const mockQuickLists = { '1': { items: mockQuickList } };

      quickListFacade.getQuickLists$ = of(mockQuickLists);
      projectsFacade.selectedProject$ = of(mockSelectProject as ProcurementProject);

      component.handleProductsAddedToQuickList();

      expect(component.quickList).toEqual(mockQuickList);
    });

    it('should return empty array', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
      const mockQuickLists = { '122': { items: mockQuickList } };

      quickListFacade.getQuickLists$ = of(mockQuickLists);
      projectsFacade.selectedProject$ = of(mockSelectProject as ProcurementProject);

      component.handleProductsAddedToQuickList();

      expect(component.quickList).toStrictEqual([]);
    });
  });

  it('should add item to quick list', () => {
    const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
    const addToQuickListSpy = jest.spyOn(quickListFacade, 'addToQuickList');
    component.selectedProject = mockSelectProject;
    component.addToQuickList(MOCK_PURCHASE_LIST_ITEMS[0]);
    expect(addToQuickListSpy).toHaveBeenCalledWith(mockSelectProject.id, MOCK_PURCHASE_LIST_ITEMS[0]);
  });

  it('should remove item from quick list', () => {
    const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
    const removeFromQuickListSpy = jest.spyOn(quickListFacade, 'removeFromQuickList');
    component.selectedProject = mockSelectProject;
    component.addToQuickList(MOCK_PURCHASE_LIST_ITEMS[0]);
    component.removeFromQuickList(MOCK_PURCHASE_LIST_ITEMS[0]);
    expect(removeFromQuickListSpy).toHaveBeenCalledWith(mockSelectProject.id, MOCK_PURCHASE_LIST_ITEMS[0].id);
  });

  describe('findProductInQuickList', () => {
    it('should find a product in the quick list by product ID', () => {
      component.quickList = mockQuickList;

      const result = component.findProductInQuickList(mockProduct);
      expect(result).toEqual(mockQuickList[0]);
    });

    it('should return undefined if the product is not in the quick list', () => {
      const result = component.findProductInQuickList(mockProductNotInQuickList);
      expect(result).toBeUndefined();
    });
  });

  describe('getCounterConfig', () => {
    it('should return the correct counter configuration for a product in the quick list', () => {
      component.quickList = mockQuickList;
      const result = component.getCounterConfig(mockProduct);
      expect(result).toEqual({ counter: 3, uom: QuantityUom.FT, step: 1 });
    });

    it('should return undefined if the product is not in the quick list', () => {
      component.quickList = mockQuickList;
      const result = component.getCounterConfig(mockProductNotInQuickList);
      expect(result).toBeUndefined();
    });
  });

  describe('handleCounterChange', () => {
    it('should call changeProductQuantity with correct arguments', () => {
      const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
      const changeProductQuantitySpy = jest.spyOn(quickListFacade, 'changeProductQuantity');
      const quantity = 4;
      component.selectedProject = { id: '123' } as ProcurementProject;

      component.handleCounterChange(quantity, mockProduct);

      expect(changeProductQuantitySpy).toHaveBeenCalledWith('123', '1', 4);
    });
  });

  describe('redirectToQuickList', () => {
    it('should navigate to quick-list with selectedProject id', () => {
      const popupControlService = TestBed.inject(PopupControlService);
      const popupControlServiceSpy = jest.spyOn(popupControlService, 'switchPopup');

      component.selectedProject = { id: 123 } as any;
      component.redirectToQuickList();

      expect(routerMock.navigate).toHaveBeenCalledWith(['quick-list/123']);
      expect(popupControlServiceSpy).toHaveBeenCalledWith(false, PopupTypes.QuickSearch);
    });
  });
});
