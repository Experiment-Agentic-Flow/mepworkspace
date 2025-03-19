import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { MOCK_PURCHASE_LIST_ITEMS, ProcurementProject, QuantityUom } from '@hcworkspace/sxmobile/shared/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ProductDetailsComponent } from './product-details.component';

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('PurchaseListItemDetailsComponent', () => {
  let component: ProductDetailsComponent;
  let fixture: ComponentFixture<ProductDetailsComponent>;

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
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
  ];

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

  const mockProduct = { id: '1', name: 'Product A', quantity: 3 };
  const mockProductNotInQuickList = { id: '3', name: 'Product C', quantity: null };

  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();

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

    const mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    await TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule, MepSpinnerDirectiveStub, NgSelectModule],
      declarations: [ProductDetailsComponent, MockComponent(MepBreadcrumbComponent)],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
        { provide: SxmobileQuickListFacade, useFactory: () => quickListFacadeStub },
        { provide: MepToastService, useValue: mepToastService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetailsComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ProductDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('OnInit block', () => {
    it('should set spinner to false on allUserProjectsItems$ patch', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
      const mockQuickLists = { '1': { items: mockQuickList } };
      quickListFacade.getQuickLists$ = of(mockQuickLists);
      projectsFacade.selectedProject$ = of({ id: '1' } as ProcurementProject);
      projectsFacade.allUserProjectsItems$ = of({} as ProcurementProject[], mockProjects as ProcurementProject[]);
      component.ngOnInit();
      expect(component.showSpinner).toEqual(false);
    });

    it('should set breadcrumbs on init', () => {
      const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');
      component.ngOnInit();
      expect(setBreadcrumbsSpy).toHaveBeenCalled();
    });

    it('should set selected project', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      jest.spyOn(projectsFacade, 'projectBreadcrumbsChanged');
      jest.spyOn(component, 'setBreadcrumbs');

      projectsFacade.selectedProject$ = of(mockProjects[0]);

      component.setBreadcrumbs();

      projectsFacade.selectedProject$.subscribe((project) => {
        expect(component.selectedProject).toEqual(project);
      });
    });

    it('should set selectedList when selectedList$ emits', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.selectedList$ = of(mockPurchaseLists[0]);

      component.ngOnInit();

      projectsFacade.selectedList$.subscribe((res) => {
        expect(component.selectedList).toEqual(res);
      });
    });
  });

  it('should add item to quick list', () => {
    component.addToQuickList();
    expect(component.addedToQuickList).toBeTruthy();
  });

  it('should remove item from quick list', () => {
    component.removeFromQuickList();
    expect(component.addedToQuickList).toBeFalsy();
  });

  it('should change breadcrumbs', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    jest.spyOn(projectsFacade, 'projectBreadcrumbsChanged');

    fixture.componentInstance.onBreadcrumbChange(2);

    expect(projectsFacade.projectBreadcrumbsChanged).toHaveBeenCalled();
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
      expect(component.showSpinner).toBeFalsy();
      expect(component.addedToQuickList).toBeTruthy();
    });

    it('should show spinner and return empty array when no items in quick list', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const quickListFacade = TestBed.inject(SxmobileQuickListFacade);

      quickListFacade.getQuickLists$ = of([]);
      projectsFacade.selectedProject$ = of(mockSelectProject as ProcurementProject);

      component.handleProductsAddedToQuickList();

      expect(component.quickList).toEqual([]);
      expect(component.showSpinner).toBeFalsy();
      expect(component.addedToQuickList).toBeFalsy();
    });
  });

  describe('getCounterConfig', () => {
    it('should return the correct counter configuration for a product in the quick list', () => {
      component.quickList = mockQuickList;
      const result = component.getCounterConfig(mockProduct);
      expect(result).toEqual({ counter: 3, uom: QuantityUom.FT, step: 1 });
    });

    it('should return default values if the product is not in the quick list', () => {
      component.quickList = mockQuickList;
      component.selectedProduct = { id: '1', productName: 'Product A', quantity: 3, quantityUom: QuantityUom.EA };
      const result = component.getCounterConfig(mockProductNotInQuickList);

      expect(result).toEqual({
        counter: component.selectedProduct.quantity,
        uom: component.selectedProduct.quantityUom,
        step: 1,
      });
    });

    it('should return counter as 1 value', () => {
      jest.spyOn(component, 'findProductInQuickList').mockReturnValue(null);
      component.selectedProduct = { id: '1', productName: 'Product A' };
      const result = component.getCounterConfig(mockProduct);
      expect(result).toEqual({ counter: 1, uom: QuantityUom.EA, step: 1 });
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
