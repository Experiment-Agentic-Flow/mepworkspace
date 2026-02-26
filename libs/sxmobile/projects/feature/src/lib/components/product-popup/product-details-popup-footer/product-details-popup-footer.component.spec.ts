import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductDetailsPopupFooterComponent } from './product-details-popup-footer.component';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { MOCK_PURCHASE_LIST_ITEMS, ProcurementProject, QuantityUom } from '@hcworkspace/sxmobile/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';

describe('ProductDetailsPopupFooterComponent', () => {
  let component: ProductDetailsPopupFooterComponent;
  let fixture: ComponentFixture<ProductDetailsPopupFooterComponent>;
  let mockSxMobileProjectFacade: Partial<SxmobileProjectsFacade>;
  let mockSxMobileQuickListFacade: Partial<SxmobileQuickListFacade>;
  let routerMock: jest.Mocked<Router>;

  const mockProduct = { id: '1', name: 'Product A', quantity: 3, thumbnail: 'thumbnail1', quantityUom: QuantityUom.BG };

  const mockQuickList = {
    1: { name: 'Product A', quantity: 3, quantityUom: QuantityUom.FT, items: [mockProduct] },
    2: { name: 'Product B', quantity: 5, quantityUom: QuantityUom.FT },
  };

  const mockProject: ProcurementProject = {
    id: '1',
    projectName: 'mock project name',
    formattedAddress: 'mock address',
    createdAt: '2024-07-25T11:00:00Z',
    startDate: '2024-07-25T11:00:00Z',
  };

  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedList$: EMPTY,
    selectedProject$: EMPTY,
    projectBreadcrumbs$: EMPTY,
    selectedPresetListsIndustry$: EMPTY,
    presetListsIndustries$: EMPTY,
    setProjectBreadcrumbs: jest.fn(),
    projectBreadcrumbsChanged: jest.fn(),
    setSelectedProduct: jest.fn,
    allUserProjectsItems$: EMPTY,
    selectedProduct$: of(MOCK_PURCHASE_LIST_ITEMS[0]),
    navigateFromProductDetails$: new BehaviorSubject<boolean>(false),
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
      declarations: [ProductDetailsPopupFooterComponent],
      providers: [
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
        { provide: SxmobileQuickListFacade, useFactory: () => quickListFacadeStub },
        { provide: Router, useValue: routerMock },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetailsPopupFooterComponent);
    component = fixture.componentInstance;
    mockSxMobileProjectFacade = TestBed.inject(SxmobileProjectsFacade);
    mockSxMobileQuickListFacade = TestBed.inject(SxmobileQuickListFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    beforeEach(() => {
      mockSxMobileProjectFacade.selectedProject$ = of(mockProject);
      component.product = mockProduct;
    });

    it('should set quickList, addedToQuickList and emit extendFooter value', () => {
      const extendFooterEventSpy = jest.spyOn(component.extendFooterEvent, 'emit');
      component.ngOnInit();
      expect(component.quickList).toEqual([mockProduct]);
      expect(component.addedToQuickList).toBeTruthy();
      expect(extendFooterEventSpy).toHaveBeenCalledWith(true);
    });

    it('should set quickList as empty array', () => {
      mockSxMobileProjectFacade.selectedProject$ = of({} as ProcurementProject);
      component.ngOnInit();
      expect(component.quickList).toEqual([]);
    });

    it('should set selectedProject', () => {
      component.ngOnInit();
      expect(component.selectedProject).toEqual(mockProject);
    });
  });

  describe('counter functions', () => {
    it('should call handleCounterChange', () => {
      const extendFooterEventSpy = jest.spyOn(mockSxMobileQuickListFacade, 'changeProductQuantity');
      component.selectedProject = mockProject;
      component.handleCounterChange(1, mockProduct);
      expect(extendFooterEventSpy).toHaveBeenCalledWith(mockProject.id, mockProduct.id, 1);
    });

    it('should return default counter config', () => {
      jest.spyOn(component, 'findProductInQuickList').mockReturnValue(false);
      const result = component.getCounterConfig(mockProduct);
      const defaultConfig = {
        counter: 1,
        uom: QuantityUom.EA,
        step: 1,
      };
      expect(result).toEqual(defaultConfig);
    });

    it('should return counter config from product', () => {
      const result = component.getCounterConfig(mockProduct);
      const productConfig = {
        counter: mockProduct.quantity,
        uom: mockProduct.quantityUom,
        step: 1,
      };
      expect(result).toEqual(productConfig);
    });
  });

  describe('add and remove to quick list', () => {
    beforeEach(() => {
      mockSxMobileProjectFacade.selectedProject$ = of(mockProject);
      component.product = mockProduct;
    });

    it('should add to quick list', () => {
      const quickListFacadeSpy = jest.spyOn(mockSxMobileQuickListFacade, 'addToQuickList');
      const extendFooterEventSpy = jest.spyOn(component.extendFooterEvent, 'emit');
      jest.spyOn(component, 'findProductInQuickList').mockReturnValue(mockProduct);
      component.addToQuickList();
      expect(component.addedToQuickList).toBeTruthy();
      expect(extendFooterEventSpy).toHaveBeenCalledWith(true);
      expect(quickListFacadeSpy).toHaveBeenCalledWith(mockProject.id, mockProduct);
    });

    it('should remove from quick list', () => {
      const quickListFacadeSpy = jest.spyOn(mockSxMobileQuickListFacade, 'addToQuickList');
      const extendFooterEventSpy = jest.spyOn(component.extendFooterEvent, 'emit');
      jest.spyOn(component, 'findProductInQuickList').mockReturnValue(mockProduct);
      component.removeFromQuickList();
      expect(component.addedToQuickList).toBeFalsy();
      expect(extendFooterEventSpy).toHaveBeenCalledWith(false);
      expect(quickListFacadeSpy).toHaveBeenCalledWith(mockProject.id, mockProduct);
    });
  });

  describe('redirectToQuickList', () => {
    it('should navigate to quick-list with selectedProject id', () => {
      const popupControlService = TestBed.inject(PopupControlService);
      const popupControlServiceSpy = jest.spyOn(popupControlService, 'switchPopup');
      
      component.selectedProject = { id: 123 } as any;
      component.redirectToQuickList();

      expect(routerMock.navigate).toHaveBeenCalledWith(['quick-list/123']);
      expect(popupControlServiceSpy).toHaveBeenCalledWith(false, PopupTypes.Product);
      expect(popupControlServiceSpy).toHaveBeenCalledWith(false, PopupTypes.QuickSearch);
    });
  });

  describe('createToastPositionConfig', () => {
    it('should return correct toast position config for tablet', () => {
      component.isTablet = true;
      component.addedToQuickList = false;

      const result = component.createToastPositionConfig();

      expect(result).toEqual({
        my: 'bottom center',
        at: 'bottom center',
        of: window,
        offset: '0 -120',
      });
    });

    it('should return correct toast position config for mobile when addedToQuickList is true', () => {
      component.isTablet = false;
      component.addedToQuickList = true;

      const result = component.createToastPositionConfig();

      expect(result).toEqual({
        my: 'bottom center',
        at: 'bottom center',
        of: window,
        offset: '0 -176',
      });
    });

    it('should return correct toast position config for mobile when addedToQuickList is false', () => {
      component.isTablet = false;
      component.addedToQuickList = false;

      const result = component.createToastPositionConfig();
      expect(result).toEqual({
        my: 'bottom center',
        at: 'bottom center',
        of: window,
        offset: '0 -126',
      });
    });
  });
});
