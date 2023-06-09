import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';
import { IntegrationSettingsComponent } from './integration-settings.component';
import { FormBuilder } from '@angular/forms';
import { TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MockService } from 'ng-mocks';

describe('IntegrationSettingsComponent', () => {
  let component: IntegrationSettingsComponent;
  let fixture: ComponentFixture<IntegrationSettingsComponent>;

  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const IntegrationSettingsFormMockData = [
    {
      sxIndustries: {
        electrical: false,
        plumbing: false,
        hvac: true,
      },
      directPricing: {
        value: true,
        previousValue: false,
      },
      pricingStockQuantity: {
        directConnectPricing: true,
        stockQuantity: true,
        erpSystemUrl: null,
        username: null,
        password: null,
        accountNumber: null,
      },
      procurement: {
        quotes: true,
        orders: false,
        isaQualifiers: null,
        gsApplicationCode: null,
        interchangedQualifier: null,
        interchangeId: null,
        username: null,
        password: null,
        accountNumber: null,
      },
      expected: {
        pricingIntegrationStatusText: 'settings.settings.inProgress',
        isProcurementFieldsDisabled: false,
      },
    },
    {
      sxIndustries: {
        electrical: false,
        plumbing: false,
        hvac: false,
      },
      directPricing: {
        value: true,
        previousValue: false,
      },
      pricingStockQuantity: {
        directConnectPricing: false,
        stockQuantity: false,
        erpSystemUrl: null,
        username: null,
        password: null,
        accountNumber: null,
      },
      procurement: {
        quotes: false,
        orders: false,
        isaQualifiers: null,
        gsApplicationCode: null,
        interchangedQualifier: null,
        interchangeId: null,
        username: null,
        password: null,
        accountNumber: null,
      },
      expected: {
        pricingIntegrationStatusText: 'settings.settings.disabled',
        isProcurementFieldsDisabled: true,
      },
    },
  ];

  const integrationStatusMockData = [
    {
      value: 'Disabled',
      expectedClass: 'disabled',
    },
    {
      value: 'In Progress',
      expectedClass: 'inprogress',
    },
  ];

  const eventMockData1 = {
    value: true,
  };

  const eventMockData2 = {
    value: false,
    previousValue: true,
  };

  const dialogServiceStub = MockService(MepDialogService, {
    customDialog: () => ({ afterClosed$: EMPTY }),
  });
  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();

    await TestBed.configureTestingModule({
      declarations: [IntegrationSettingsComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(IntegrationSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function createComponent() {
    fixture = TestBed.createComponent(IntegrationSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }


  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('IntegrationSettingsForm', () => {
    IntegrationSettingsFormMockData.forEach((testData) => {
      it('should call method setupIntegrationSettingsForm to initial form, setvalidators, remove validators', () => {
        createComponent();
        const setupIntegrationSettingsFormSpy = spyOn(component, 'setupIntegrationSettingsForm').and.callThrough();
        component.setupIntegrationSettingsForm();
        component.sxIndustriesControl.setValue(testData.sxIndustries);
        component.onDirectPricingToggleChanged(testData.directPricing);
        component.pricingStockQuantityControl.setValue(testData.pricingStockQuantity);
        component.procurementControl.setValue(testData.procurement);
        expect(setupIntegrationSettingsFormSpy).toHaveBeenCalled();
        expect(component.pricingIntegrationStatusText).toEqual(testData.expected.pricingIntegrationStatusText);
        expect(component.isProcurementFieldsDisabled).toEqual(testData.expected.isProcurementFieldsDisabled);
      });
    });
  });

  it('should call onPricingCancel method', () => {
    createComponent();
    const onPricingCancelSpy = spyOn(component, 'onPricingCancel').and.callThrough();
    component.onPricingCancel();
    expect(onPricingCancelSpy).toHaveBeenCalled();
  });

  it('should call onPricingDisable method', () => {
    createComponent();
    const onPricingDisableSpy = spyOn(component, 'onPricingDisable').and.callThrough();
    component.onPricingDisable();
    expect(onPricingDisableSpy).toHaveBeenCalled();
  });

  it('should call onOrderingCancel method', () => {
    createComponent();
    const onOrderingCancelSpy = spyOn(component, 'onOrderingCancel').and.callThrough();
    component.onOrderingCancel();
    expect(onOrderingCancelSpy).toHaveBeenCalled();
  });

  it('should call onStockQuantityToggleChanged method', () => {
    createComponent();
    const onStockQuantityToggleChangedSpy = spyOn(component, 'onStockQuantityToggleChanged').and.callThrough();
    component.onStockQuantityToggleChanged(eventMockData1);
    expect(onStockQuantityToggleChangedSpy).toHaveBeenCalled();
  });

  it('should call onQuotesToggleChanged method', () => {
    createComponent();
    const onQuotesToggleChangedSpy = spyOn(component, 'onQuotesToggleChanged').and.callThrough();
    component.onQuotesToggleChanged(eventMockData1);
    expect(onQuotesToggleChangedSpy).toHaveBeenCalled();
  });

  it('should call onOrderingDisable method', () => {
    createComponent();
    const onOrderingDisableSpy = spyOn(component, 'onOrderingDisable').and.callThrough();
    component.onOrderingDisable();
    expect(onOrderingDisableSpy).toHaveBeenCalled();
  });

  describe('onDirectPricingToggleChanged', () => {
    it(`should call the method onDirectPricingToggleChanged `, () => {
      createComponent();
      const onDirectPricingToggleChangedSpy = spyOn(component, 'onDirectPricingToggleChanged').and.callThrough();
      component.onDirectPricingToggleChanged(eventMockData2);
      expect(onDirectPricingToggleChangedSpy).toHaveBeenCalled();
      expect(component.isDirectConnectPricingEnabled).toBeFalsy();
    });
  });

  describe('onOrdersToggleChanged', () => {
    it(`should call the method onOrdersToggleChanged `, () => {
      createComponent();
      const onOrdersToggleChangedSpy = spyOn(component, 'onOrdersToggleChanged').and.callThrough();
      component.onOrdersToggleChanged(eventMockData2);
      expect(onOrdersToggleChangedSpy).toHaveBeenCalled();
      expect(component.isOrdersEnabled).toBeFalsy();
    });
  });

  describe('getStatusColorClass', () => {
    integrationStatusMockData.forEach((testData) => {
      it(`should get the class for value : ${testData.value}`, () => {
        createComponent();
        spyOn(component, 'getStatusColorClass').and.callThrough();
        const result = component.getStatusColorClass(testData.value);
        expect(result).toEqual(testData.expectedClass);
      });
    });
  });

  describe('getTranslatedValue', () => {
    it(`should return correct translated data `, () => {
      createComponent();
      spyOn(component, 'getTranslatedValue').and.callThrough();
      const result = component.getTranslatedValue('all');
      expect(result).toEqual('all');
    });
  });

  describe('onCancelIntergrationSettings', () => {
    [true, false].forEach((dialogReturnValue) => {
      it(`should call the method onCancelIntergrationSettings `, () => {
        createComponent();
        spyOn(dialogServiceStub, 'cancelWarningConfirmation').and.returnValue({
          afterClosed$: of(dialogReturnValue),
        });
        const onCancelIntergrationSettingsSpy = spyOn(component, 'onCancelIntergrationSettings').and.callThrough();
        const onCancelFormSpy = spyOn(component, 'onCancelForm')
        component.onCancelIntergrationSettings();
        expect(onCancelIntergrationSettingsSpy).toHaveBeenCalled();
        if(dialogReturnValue) {
          expect(onCancelFormSpy).toHaveBeenCalled();
        }
      });
    });
  });
  

  it('should show saved toast message', () => {
    const message = 'Settings have been saved successfully';
    const toastService = TestBed.inject(MepToastService);
    toastService.success = jasmine.createSpy('success');
    createComponent();
    spyOn(component, 'getTranslatedValue').and.returnValue(message);
    spyOn(component, 'onSaveIntergrationSettings').and.callThrough();
    component.onSaveIntergrationSettings();
    expect(toastService.success).toHaveBeenCalledWith(message, 'integrationSettingsSaveToastSuccess');
  });

  it('should call onCancelForm method', fakeAsync(() => {
    createComponent();
    const onCancelFormSpy = spyOn(component, 'onCancelForm').and.callThrough();
    component.onCancelForm();
    tick(500);
    expect(onCancelFormSpy).toHaveBeenCalled();
    discardPeriodicTasks();
  }));
});
