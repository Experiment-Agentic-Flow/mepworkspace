import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PurchaseListDetailsComponent } from './purchase-list-details.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { MockService } from "ng-mocks";
import { EMPTY, of, Subject } from "rxjs";
import {
  FacetsItem,
  IndustryType,
  PurchaseList,
} from "@hcworkspace/sxmobile/projects/model";
import { ProductsGridComponent } from "../product-grid/products-grid.component";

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
    dropdownButtons$: EMPTY,
    getListProductsItemsLength$: EMPTY,
    isLoadProductsLoadStarted$: EMPTY,
    presetListsIndustries$: EMPTY,
    isLoadProductsSuccess$: EMPTY,
    isLoadProductsFailure$: EMPTY,
    isRefreshListProductsTriggered$: EMPTY,
    searchQuery$: EMPTY,
    selectedSortOrder$: EMPTY,
    allListProducts$: EMPTY,
    allListProductsItems$: EMPTY,
    startProductsLoad$: new Subject<boolean>(),
    setProjectBreadcrumbs: jest.fn(),
    projectBreadcrumbsChanged: jest.fn(),
    setCommodityActive: jest.fn(),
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
      providers: [
        { provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub }
      ]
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
    const changeSelectedIndustrySpy = jest.spyOn(projectsFacade, 'changeSelectedIndustry')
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

  describe('handleFilterButtonClick', () => {
    it('should toggle button active state and update productsVisible to false when some buttons are active', () => {
      const loadProductsDataSpy = jest.spyOn(component, 'loadProductsData');
      const button: FacetsItem = {
        count: 2,
        name: 'Wire, Cord & Cable',
        value: 'Wire, Cord & Cable',
        id: 0,
        active: false,
      };

      component.handleFilterButtonClick(button);

      expect(projectsFacadeStub.setCommodityActive).toHaveBeenCalledWith(button.value, !button.active);
      expect(loadProductsDataSpy).toHaveBeenCalled();
    });
  });
});
