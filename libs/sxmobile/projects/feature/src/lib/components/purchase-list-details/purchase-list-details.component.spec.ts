import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PurchaseListDetailsComponent } from './purchase-list-details.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { MockService } from "ng-mocks";
import { EMPTY, Subject } from "rxjs";
import { DistributorIndustry } from "@hcworkspace/shared/content/distributor/management/model";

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
    component.addToQuickList(component.purchaseListItems[0], 0);
    expect(component.purchaseListItems[0].amount).toBe(1);
  });

  it('should remove item from quick list', () => {
    component.addToQuickList(component.purchaseListItems[0], 0);
    component.removeFromQuickList(component.purchaseListItems[0], 0);
    expect(component.purchaseListItems[0].amount).toBe(0);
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

});
