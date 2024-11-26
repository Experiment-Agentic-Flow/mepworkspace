import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductTileComponent } from './product-tile.component';
import {
  ProductTilePosition,
  ProductTileType,
  PurchaseList,
  VirtualProduct,
} from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, QuantityUom } from '@hcworkspace/sxmobile/shared/model';
import { EMPTY, of } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Router } from '@angular/router';
import { MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/shared/model';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';

const MOCK_ITEM: VirtualProduct = {
  data: {
    id: '1',
  },
};

const MOCKED_TYPE = ProductTileType.Search;
const MOCKED_ITEM_HEIGHT = 100;
const MOCKED_POSITION = ProductTilePosition.Absolute;

describe('ProductTileComponent', () => {
  let component: ProductTileComponent;
  let fixture: ComponentFixture<ProductTileComponent>;

  const mockSelectProject = {
    id: '1',
    projectName: 'Westminster Building',
    managerName: 'Tom Green',
    formattedAddress: '123 A St. Beverly Hills, CA 90210',
    createdAt: new Date('01 July 2001').toDateString(),
    startDate: new Date('17 July 2001').toDateString(),
  };

  const mockQuickList = [
    { id: '1', name: 'Product A', quantity: 3, quantityUom: QuantityUom.FT },
    { id: '2', name: 'Product B', quantity: 5, quantityUom: QuantityUom.FT },
  ];

  const mockProduct = { id: '1', name: 'Product A', quantity: 3 };
  const mockProductNotInQuickList = { id: '3', name: 'Product C', quantity: null };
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
    allProductsItems$: EMPTY,
    loadProducts: jest.fn(),
  });

  const quickListFacadeStub = MockService(SxmobileQuickListFacade, {
    getQuickLists$: of(mockQuickList),
    addToQuickList: jest.fn(),
    removeFromQuickList: jest.fn(),
    changeProductQuantity: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [ProductTileComponent],
      providers: [
        { provide: SxmobileProjectsFacade, useValue: projectsFacadeStub },
        { provide: SxmobileQuickListFacade, useValue: quickListFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTileComponent);
    component = fixture.componentInstance;
    component.item = MOCK_ITEM;
    component.type = MOCKED_TYPE;
    component.itemHeight = MOCKED_ITEM_HEIGHT;
    component.position = MOCKED_POSITION;

    component.quickList = mockQuickList;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set item property', () => {
    expect(component.item).toBe(MOCK_ITEM);
  });

  it('should set type property', () => {
    expect(component.type).toBe(MOCKED_TYPE);
  });

  it('should set itemHeight property', () => {
    expect(component.itemHeight).toBe(MOCKED_ITEM_HEIGHT);
  });

  it('should set position property', () => {
    expect(component.position).toBe(MOCKED_POSITION);
  });

  it('should set proper selectedList', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.selectedList$ = of(mockPurchaseLists[0]);
    component.ngOnInit();
    expect(component.selectedList).toBe(mockPurchaseLists[0]);
  });

  describe('navigateToDetails', () => {
    it('should navigate to the correct product details URL', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());
      const expectedUrl = ['projects/1/purchaselist/100/1'];
      component.selectedProject = mockSelectProject;
      component.selectedList = { id: '100', name: 'Test Purchase List' } as PurchaseList;

      component.navigateToDetails(mockProduct);

      expect(routerSpy).toHaveBeenCalledWith(expectedUrl);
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
});
