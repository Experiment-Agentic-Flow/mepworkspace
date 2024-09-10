import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PurchaseListDetailsComponent } from './purchase-list-details.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { MockService } from "ng-mocks";
import { EMPTY, of, Subject } from "rxjs";
import { DistributorIndustry } from "@hcworkspace/shared/content/distributor/management/model";
import { ProcurementProject, PurchaseList, QuantityUom } from "@hcworkspace/sxmobile/projects/model";
import { Router } from "@angular/router";

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('PurchaseListDetailsComponent', () => {
  let component: PurchaseListDetailsComponent;
  let fixture: ComponentFixture<PurchaseListDetailsComponent>;
  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedPurchaseList$: EMPTY,
    selectedProject$: EMPTY,
    projectBreadcrumbs$: EMPTY,
    selectedPresetListsIndustry$: EMPTY,
    presetListsIndustries$: EMPTY,
    setProjectBreadcrumbs: jest.fn(),
    projectBreadcrumbsChanged: jest.fn(),
  });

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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseListDetailsComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PurchaseListDetailsComponent);
    component = fixture.componentInstance;
    component.quickList = mockQuickList;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set breadcrumbs on init', () => {
    const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');
    component.ngOnInit();
    expect(setBreadcrumbsSpy).toHaveBeenCalled();
  });

  it('should set selected purchase list on init', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.selectedPurchaseList$ = of(mockPurchaseLists[0]);
    component.ngOnInit();
    expect(component.selectedPurchaseList).toEqual(mockPurchaseLists[0]);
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

  it('should add item to quick list', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const addToQuickListSpy = jest.spyOn(projectsFacade, 'addToQuickList');
    component.selectedProject = mockSelectProject;
    component.addToQuickList(component.purchaseListItems[0]);
    expect(addToQuickListSpy).toHaveBeenCalledWith(mockSelectProject.id, component.purchaseListItems[0]);
  });

  it('should remove item from quick list', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const removeFromQuickListSpy = jest.spyOn(projectsFacade, 'removeFromQuickList');
    component.selectedProject = mockSelectProject;
    component.addToQuickList(component.purchaseListItems[0]);
    component.removeFromQuickList(component.purchaseListItems[0]);
    expect(removeFromQuickListSpy).toHaveBeenCalledWith(mockSelectProject.id, component.purchaseListItems[0].id);
  });

  describe('findProductInQuickList', () => {
    it('should find a product in the quick list by product ID', () => {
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
      expect(result).toEqual({ counter: 3, uom: QuantityUom.FT, step: 100 });
    });

    it('should return undefined if the product is not in the quick list', () => {
      component.quickList = mockQuickList;
      const result = component.getCounterConfig(mockProductNotInQuickList);
      expect(result).toBeUndefined();
    });
  });

  describe('handleCounterChange', () => {
    it('should call changeProductQuantity with correct arguments', () => {
      const changeProductQuantitySpy = jest.spyOn(projectsFacadeStub, 'changeProductQuantity');
      const quantity = 4;
      component.selectedProject = { id: '123' } as ProcurementProject;

      component.handleCounterChange(quantity, mockProduct);

      expect(changeProductQuantitySpy).toHaveBeenCalledWith('123', '1', 4);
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
      const mockQuickLists = { '1': { items: mockQuickList } };

      projectsFacade.getQuickLists$ = of(mockQuickLists);
      projectsFacade.selectedProject$ = of(mockSelectProject as ProcurementProject);

      component.handleProductsAddedToQuickList();

      expect(component.quickList).toEqual(mockQuickList);
      expect(component.showSpinner).toBeFalsy();
    });
  });

  it('should toggle card view', () => {
    component.cardView = true;
    component.handleToggleChange(component.toggleConfigs[1].btnId);
    expect(component.cardView).toBeFalsy();
    component.handleToggleChange(component.toggleConfigs[0].btnId);
    expect(component.cardView).toBeTruthy();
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
    const changeSelectedIndustrySpy = jest.spyOn(projectsFacade, 'changeSelectedIndustry')
    component.handleIndustryChange(DistributorIndustry.E);
    expect(changeSelectedIndustrySpy).toHaveBeenCalledWith(DistributorIndustry.E);
  });

  it('should return industryFirstBtn', () => {
    component.selectedIndustry = DistributorIndustry.E;
    expect(component.industryFirstBtn()).toEqual(DistributorIndustry.E);
  });

  it('should return industryFirstBtn', () => {
    component.selectedIndustry = DistributorIndustry.P;
    expect(component.industryFirstBtn()).toEqual(DistributorIndustry.P);
  });

  it('should return industrySecondBtn', () => {
    component.selectedIndustry = DistributorIndustry.P;
    expect(component.industrySecondBtn()).toEqual(DistributorIndustry.E);
  });

  it('should return industrySecondBtn', () => {
    component.selectedIndustry = DistributorIndustry.E;
    expect(component.industrySecondBtn()).toEqual(DistributorIndustry.P);
  });

  describe('setIndustry', () => {
    it('should update selectedIndustry from selectedPresetListsIndustry$', () => {
      const industry = 'Electrical';
      const selectedPresetListsIndustry$ = new Subject<string>();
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

  describe('handleFilterButtonClick', () => {

    it('should toggle button active state and update productsVisible to false when some buttons are active', () => {
      const button = { text: 'Wire, Cord & Cable', id: '0', active: false };
      component.filterButtons = [button];

      component.handleFilterButtonClick(button);

      expect(button.active).toBe(true);
      expect(component.productsVisible).toBe(false);
    });

    it('should toggle button active state and update productsVisible to true when no buttons are active', () => {
      const button = { text: 'Wire, Cord & Cable', id: '0', active: true };
      component.filterButtons = [button];

      component.handleFilterButtonClick(button);

      expect(button.active).toBe(false);
      expect(component.productsVisible).toBe(true);
    });

    it('should handle multiple active buttons correctly', () => {
      const button1 = { text: 'Wire, Cord & Cable', id: '0', active: true };
      const button2 = { text: 'Conduit & Raceways', id: '1', active: false };
      component.filterButtons = [button1, button2];

      component.handleFilterButtonClick(button2);

      expect(button1.active).toBe(true);
      expect(button2.active).toBe(true);
      expect(component.productsVisible).toBe(false);
    });
  });

  describe('navigateToDetails', () => {
    it('should navigate to the correct product details URL', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());
      const expectedUrl = ['projects/1/purchaselist/100/1'];
      component.selectedProject = mockSelectProject;
      component.selectedPurchaseList = { id: '100', name: 'Test Purchase List' } as PurchaseList;

      component.navigateToDetails(mockProduct);

      expect(routerSpy).toHaveBeenCalledWith(expectedUrl);
    });
  });
});
