import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AutoFittingsComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  MEPFormTemplateDirective,
  TakeoffLaborComponent,
  TakeoffPanelComponent,
  TakeoffPricingAndLaborComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { CreateCustomItemPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { MepGridItemsUpdateMonitor, UPDATE_STATUS } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CreateCustomItemDetailComponent } from '../create-custom-item-detail/create-custom-item-detail.component';
import { CreateCustomItemPanelComponent } from './create-custom-item-panel.component';

describe('CreateCustomItemPanelComponent', () => {
  const customItemsPanelFacade = MockService(CreateCustomItemPanelFacade, { takeoffCommitted() {} });
  let component: CreateCustomItemPanelComponent;
  let fixture: ComponentFixture<CreateCustomItemPanelComponent>;
  let stateServiceStub = MockService(StateService, {
    currencySymbol$: of('USD'),
  });
  let gridItemsUpdateMonitor: MepGridItemsUpdateMonitor;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(() => {
    gridItemsUpdateMonitor = MockService(MepGridItemsUpdateMonitor);
    spyOnAllFunctions(gridItemsUpdateMonitor);
    gridItemsUpdateMonitor.updateStatusItemsGrid$ = of();
    coreTakeoffFacade = MockService(CoreTakeoffFacade);
    spyOnAllFunctions(coreTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [
        CreateCustomItemPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(TakeoffLaborComponent),
        MockComponent(CreateCustomItemDetailComponent),
        MockComponent(AutoFittingsComponent),
        MockComponent(WbsExtendedSelectionComponent),
        MockComponent(TakeoffPricingAndLaborComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: () => stateServiceStub },
        { provide: MepGridItemsUpdateMonitor, useValue: gridItemsUpdateMonitor },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
      ],
    }).compileComponents();

    TestBed.overrideProvider(CreateCustomItemPanelFacade, { useFactory: () => customItemsPanelFacade });
  });

  function initComponent() {
    fixture = TestBed.createComponent(CreateCustomItemPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the translated panel title', () => {
    initComponent();
    const panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.takeoffCustomItemsFeature.customItem.customItemTitle');
  });

  it('should set currency value from stateService', (done) => {
    initComponent();
    const expectedCurrency = 'USD';
    let stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of(expectedCurrency);

    component.ngOnInit();
    component.currency$.subscribe((currency) => {
      expect(currency).toEqual(expectedCurrency);
      done();
    });
  });

  it('should not commit when updateStatusItemsGrid=UPDATE_STATUS.updateFailure(item has been edited with invalid value)', () => {
    gridItemsUpdateMonitor.updateStatusItemsGrid$ = of(UPDATE_STATUS.updateFailure);

    initComponent();

    expect(coreTakeoffFacade.commitTakeoffFailure).toHaveBeenCalledTimes(1);
    expect(gridItemsUpdateMonitor.setUpdateStatusItemsGrid).toHaveBeenCalledOnceWith(UPDATE_STATUS.none);
  });

  it('should commit when updateStatusItemsGrid=UPDATE_STATUS.updateCompleted(item has been edited successfully and the editing is finalized)', () => {
    gridItemsUpdateMonitor.updateStatusItemsGrid$ = of(UPDATE_STATUS.updateCompleted);
    const takeoffCommittedSpy = spyOn(customItemsPanelFacade, 'takeoffCommitted');

    initComponent();

    expect(takeoffCommittedSpy).toHaveBeenCalledTimes(1);
    expect(gridItemsUpdateMonitor.setUpdateStatusItemsGrid).toHaveBeenCalledOnceWith(UPDATE_STATUS.none);
  });

  describe('AutoFittingsComponent', () => {
    it('should be displayed as part of details template when isAutoFittingsEnabled is true', () => {
      initComponent();

      component.isAutoFittingsEnabled = true;

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, {});

      let autoFittingsComponent = fixture.debugElement
        .query(By.directive(AutoFittingsComponent))
        .injector.get(AutoFittingsComponent);

      expect(autoFittingsComponent).not.toBeNull();
    });

    it('should not be displayed when isAutoFittingsEnabled is false', () => {
      initComponent();

      component.isAutoFittingsEnabled = false;

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, {});

      let autoFittingsComponent = fixture.debugElement.query(By.directive(AutoFittingsComponent));

      expect(autoFittingsComponent).toBeNull();
    });
  });

  describe('TakeoffPricingAndLaborComponent', () => {
    it('should make labor and pricing editable pass the takeoff form and set the currency', () => {
      const expectedCurrency = 'USD';
      let stateService = TestBed.inject(StateService);
      stateService.currencySymbol$ = of(expectedCurrency);
      initComponent();
      const expectedForm = new FormGroup({});
      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let pricingAndLaborComponent = fixture.debugElement
        .query(By.directive(TakeoffPricingAndLaborComponent))
        .injector.get(TakeoffPricingAndLaborComponent);

      expect(pricingAndLaborComponent.laborIsEditable).toBe(true);
      expect(pricingAndLaborComponent.pricingIsEditable).toBe(true);
      expect(pricingAndLaborComponent.takeoffForm).toBe(expectedForm);
      expect(pricingAndLaborComponent.currency).toBe('USD');
    });
  });

  describe('WbsComponent', () => {
    it('should have the takeoffForm set', () => {
      initComponent();
      const expectedForm = new FormGroup({});
      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let wbsComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      expect(wbsComponent.form).toBe(expectedForm);
    });
  });

  describe('CreateCustomItemDetailComponent', () => {
    it('should have the takeoffForm set', () => {
      initComponent();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      const createCustomItemDetailComponent = fixture.debugElement
        .query(By.directive(CreateCustomItemDetailComponent))
        .injector.get(CreateCustomItemDetailComponent);

      expect(createCustomItemDetailComponent.takeoffForm).toBe(expectedForm);
    });
  });

  describe('onTakeoffCommitted()', () => {
    it('should call takeoffCommitted()', () => {
      initComponent();

      component.onTakeoffCommitted();

      expect(gridItemsUpdateMonitor.setUpdateStatusItemsGrid).toHaveBeenCalledOnceWith(UPDATE_STATUS.updateNeeded);
    });
  });
});
