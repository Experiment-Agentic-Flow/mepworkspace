import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { FormControl, FormsModule, NgModel } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { LoadVoltageDropLimitComponent } from './load-voltage-drop-limit.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { VoltageDrop, VoltageDropOptions } from '../../../../../data-access/src';

describe('LoadVoltageDropLimitComponent_Without_VoltageDrop_Data', () => {
  let component: LoadVoltageDropLimitComponent;
  let fixture: ComponentFixture<LoadVoltageDropLimitComponent>;
  let loadFacadeStub: LoadFacade;

  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);

    loadFacadeStub.supplySecondaryV1Actual$ = EMPTY;
    loadFacadeStub.voltageDropLimitPercentage$ = EMPTY;
    loadFacadeStub.voltageDrop$ = EMPTY;
    loadFacadeStub.voltageDropOptions$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        LoadVoltageDropLimitComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: LoadFacade, useValue: loadFacadeStub }, provideMockStore(), provideZoneChangeDetection()],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(LoadVoltageDropLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should not show voltage drop', () => {
    createComponent();
    expect(component.showVoltageDrop()).toBe(false);
  });
});

describe('LoadVoltageDropLimitComponent_With_VoltageDrop_Data', () => {
  let component: LoadVoltageDropLimitComponent;
  let fixture: ComponentFixture<LoadVoltageDropLimitComponent>;
  let loadFacadeStub: LoadFacade;

  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);

    loadFacadeStub.supplySecondaryV1Actual$ = of(1);

    loadFacadeStub.voltageDropLimitPercentage$ = of(1);

    loadFacadeStub.voltageDrop$ = of({
      limitPercentage: 1,
      useGlobalLimit: true,
      value: 1,
    } as VoltageDrop);

    loadFacadeStub.voltageDropOptions$ = of({
      useGlobalLimit: { available: true, notAvailableReason: '' },
      limitPercentage: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      isFedBySupply: true,
      localMinVoltage: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        selectAlternativeStep: 1,
        preferredAlternativeValue: 0,
        additionalInfo: '',
      },
      supplySecondaryV1Actual: 1,
      limitVoltDropApplied: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      wiringSystemLength: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 3,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      extraAllowance: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 3,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      totalAllowance: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 3,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      supplyId: null,
      limitVoltDropAppliedValue: null,
      wiringSystemLengthValue: 10,
      extraAllowanceValue: null,
      totalAllowanceValue: null,
    });

    loadFacadeStub.updateUseGlobalLimit = jest.fn();
    loadFacadeStub.updateLimitPercentage = jest.fn();

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        LoadVoltageDropLimitComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: LoadFacade, useValue: loadFacadeStub }, provideMockStore()],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(LoadVoltageDropLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should show voltage drop', () => {
    createComponent();
    expect(component.showVoltageDrop()).toBe(true);
  });

  it('should show limit percentage', () => {
    createComponent();
    let limitPercentage = {
      minValue: 0,
      minValueInclusive: true,
      maxValue: 100,
      maxValueInclusive: true,
      available: true,
      notAvailableReason: '',
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    };
    expect(component.showLimitPercentage(limitPercentage)).toBe(true);
  });

  it('should not show limit percentage', () => {
    createComponent();
    let limitPercentage = {
      minValue: 0,
      minValueInclusive: true,
      maxValue: 100,
      maxValueInclusive: true,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    };
    expect(component.showLimitPercentage(limitPercentage)).toBe(false);
  });

  it('should show local minimum voltage', () => {
    createComponent();
    let localMinVoltage = {
      minValue: 0,
      minValueInclusive: true,
      maxValue: 100,
      maxValueInclusive: true,
      available: true,
      notAvailableReason: '',
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    };
    expect(component.showLocalMinVoltage(localMinVoltage)).toBe(true);
  });

  it('should not show local minimum voltage', () => {
    createComponent();
    let localMinVoltage = {
      minValue: 0,
      minValueInclusive: true,
      maxValue: 100,
      maxValueInclusive: true,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    };
    expect(component.showLocalMinVoltage(localMinVoltage)).toBe(false);
  });

  it('should show limit voltage drop applied', () => {
    createComponent();
    let limitVoltDropAppliedOpts = {
      minValue: -1.7976931348623157e308,
      minValueInclusive: true,
      maxValue: 1.7976931348623157e308,
      maxValueInclusive: true,
      available: true,
      notAvailableReason: '',
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: -1.7976931348623157e308,
      additionalInfo: '',
    };
    expect(component.showLimitVoltDropApplied(limitVoltDropAppliedOpts)).toBe(true);
  });

  it('should not show limit voltage drop applied', () => {
    createComponent();
    let limitVoltDropAppliedOpts = {
      minValue: -1.7976931348623157e308,
      minValueInclusive: true,
      maxValue: 1.7976931348623157e308,
      maxValueInclusive: true,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: -1.7976931348623157e308,
      additionalInfo: '',
    };
    expect(component.showLimitVoltDropApplied(limitVoltDropAppliedOpts)).toBe(false);
  });

  it('should show wiring system length', () => {
    createComponent();
    let wiringSystemLengthOpts = {
      minValue: -1.7976931348623157e308,
      minValueInclusive: true,
      maxValue: 1.7976931348623157e308,
      maxValueInclusive: true,
      available: true,
      notAvailableReason: '',
      decimalPlaces: 3,
      selectAlternativeStep: 1,
      preferredAlternativeValue: -1.7976931348623157e308,
      additionalInfo: '',
    };
    expect(component.showWiringSystemLength(wiringSystemLengthOpts)).toBe(true);
  });

  it('should not show wiring system length', () => {
    createComponent();
    let wiringSystemLengthOpts = {
      minValue: -1.7976931348623157e308,
      minValueInclusive: true,
      maxValue: 1.7976931348623157e308,
      maxValueInclusive: true,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 3,
      selectAlternativeStep: 1,
      preferredAlternativeValue: -1.7976931348623157e308,
      additionalInfo: '',
    };
    expect(component.showWiringSystemLength(wiringSystemLengthOpts)).toBe(false);
  });

  it('should show extra allowance', () => {
    createComponent();
    let extraAllowanceOpts = {
      minValue: -1.7976931348623157e308,
      minValueInclusive: true,
      maxValue: 1.7976931348623157e308,
      maxValueInclusive: true,
      available: true,
      notAvailableReason: '',
      decimalPlaces: 3,
      selectAlternativeStep: 1,
      preferredAlternativeValue: -1.7976931348623157e308,
      additionalInfo: '',
    };
    expect(component.showExtraAllowance(extraAllowanceOpts)).toBe(true);
  });

  it('should not show extra allowance', () => {
    createComponent();
    let extraAllowanceOpts = {
      minValue: -1.7976931348623157e308,
      minValueInclusive: true,
      maxValue: 1.7976931348623157e308,
      maxValueInclusive: true,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 3,
      selectAlternativeStep: 1,
      preferredAlternativeValue: -1.7976931348623157e308,
      additionalInfo: '',
    };
    expect(component.showExtraAllowance(extraAllowanceOpts)).toBe(false);
  });

  it('should show total allowance', () => {
    createComponent();
    let totalAllowanceOpts = {
      minValue: -1.7976931348623157e308,
      minValueInclusive: true,
      maxValue: 1.7976931348623157e308,
      maxValueInclusive: true,
      available: true,
      notAvailableReason: '',
      decimalPlaces: 3,
      selectAlternativeStep: 1,
      preferredAlternativeValue: -1.7976931348623157e308,
      additionalInfo: '',
    };
    expect(component.showTotalAllowance(totalAllowanceOpts)).toBe(true);
  });

  it('should not show total allowance', () => {
    createComponent();
    let totalAllowanceOpts = {
      minValue: -1.7976931348623157e308,
      minValueInclusive: true,
      maxValue: 1.7976931348623157e308,
      maxValueInclusive: true,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 3,
      selectAlternativeStep: 1,
      preferredAlternativeValue: -1.7976931348623157e308,
      additionalInfo: '',
    };
    expect(component.showTotalAllowance(totalAllowanceOpts)).toBe(false);
  });

  it('should update use global limit as true', () => {
    createComponent();
    component.onClickApplyGlobalLimit();
    expect(loadFacadeStub.updateUseGlobalLimit).toHaveBeenCalled();
  });

  it('should update use global limit as false', () => {
    createComponent();
    component.onClickDefineSpecificLimit();
    expect(loadFacadeStub.updateUseGlobalLimit).toHaveBeenCalled();
  });

  it('should return apply golabl limit as true', () => {
    createComponent();
    expect(component.isApplyGlobalLimit(true)).toBe(true);
  });

  it('should return define specific limit', () => {
    createComponent();
    expect(component.isApplyGlobalLimit(false)).toBe(false);
  });

  it('should return value with given decimal places for limit percentage', () => {
    createComponent();
    component.limitPercentage = 5.54678;
    component.formatLimitPercentage = true;

    expect(component.limitPercentageUi).toBe(5.55);
  });

  it('should update limit percentage', () => {
    createComponent();

    const limitPercentage = 1;
    component.limitPercentage = limitPercentage;

    const model: Partial<NgModel> = {
      control: new FormControl(),
      name: 'mockName',
      valueAccessor: null,
      viewModel: null,
      update: new EventEmitter(),
      reset: () => {},
      path: ['mockPath'],
      valid: true,
      invalid: false,
      pending: false,
      disabled: false,
      enabled: true,
      pristine: true,
      dirty: false,
      touched: false,
      untouched: true,
      statusChanges: of('VALID'),
      valueChanges: of(null),
      status: 'VALID',
      errors: null,
      hasError: () => false,
      getError: () => null,
      get value(): any {
        return limitPercentage;
      },
    };

    let limitPercentageOpts: VoltageDropOptions = {
      useGlobalLimit: { available: true, notAvailableReason: '' },
      limitPercentage: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      isFedBySupply: true,
      localMinVoltage: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        selectAlternativeStep: 1,
        preferredAlternativeValue: 0,
        additionalInfo: '',
      },
      supplySecondaryV1Actual: 0,
      limitVoltDropApplied: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      wiringSystemLength: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 3,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      extraAllowance: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 3,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      totalAllowance: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 3,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      supplyId: null,
      limitVoltDropAppliedValue: null,
      wiringSystemLengthValue: 10,
      extraAllowanceValue: null,
      totalAllowanceValue: null,
    };

    component.onLimitPercentageEditComplete(model as NgModel, limitPercentageOpts);
    expect(loadFacadeStub.updateLimitPercentage).toHaveBeenCalled();
  });

  it('should update local min voltage', () => {
    createComponent();

    const localMinVoltage = 1;
    component.localMinVoltage = localMinVoltage;

    const model: Partial<NgModel> = {
      control: new FormControl(),
      name: 'mockName',
      valueAccessor: null,
      viewModel: null,
      update: new EventEmitter(),
      reset: () => {},
      path: ['mockPath'],
      valid: true,
      invalid: false,
      pending: false,
      disabled: false,
      enabled: true,
      pristine: true,
      dirty: false,
      touched: false,
      untouched: true,
      statusChanges: of('VALID'),
      valueChanges: of(null),
      status: 'VALID',
      errors: null,
      hasError: () => false,
      getError: () => null,
      get value(): any {
        return localMinVoltage;
      },
    };

    let localMinVoltageOpts: VoltageDropOptions = {
      useGlobalLimit: { available: true, notAvailableReason: '' },
      limitPercentage: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      isFedBySupply: true,
      localMinVoltage: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        selectAlternativeStep: 1,
        preferredAlternativeValue: 0,
        additionalInfo: '',
      },
      supplySecondaryV1Actual: 1,
      limitVoltDropApplied: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      wiringSystemLength: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 3,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      extraAllowance: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 3,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      totalAllowance: {
        minValue: -1.7976931348623157e308,
        minValueInclusive: true,
        maxValue: 1.7976931348623157e308,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 3,
        additionalInfo: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
      },
      supplyId: null,
      limitVoltDropAppliedValue: null,
      wiringSystemLengthValue: 10,
      extraAllowanceValue: null,
      totalAllowanceValue: null,
    };

    component.onLocalMinVoltageEditComplete(model as NgModel, localMinVoltageOpts);
    expect(loadFacadeStub.updateLimitPercentage).toHaveBeenCalled();
  });

  it('should return N/A for ui limit volt drop applied', () => {
    createComponent();
    expect(component.uiLimitVoltDropApplied(true, null, 2)).toBe('load.general.notApplicable');
  });

  it('should return N/A for ui wiring system length', () => {
    createComponent();
    expect(component.uiWiringSystemLength(null, 2)).toBe('load.general.notApplicable');
  });

  it('should return N/A for ui extra allowance', () => {
    createComponent();
    expect(component.uiExtraAllowance(true, null, 2)).toBe('load.general.notApplicable');
  });

  it('should return N/A for ui total allowance', () => {
    createComponent();
    expect(component.uiTotalAllowance(true, null, 2)).toBe('load.general.notApplicable');
  });

  it('should return valid local min voltage', () => {
    createComponent();
    component.localMinVoltage = 5;
    let localMinVoltageOpts: Partial<VoltageDropOptions> = {
      isFedBySupply: true,
      localMinVoltage: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        decimalPlaces: 2,
        selectAlternativeStep: 1,
        preferredAlternativeValue: 0,
        additionalInfo: '',
      },
    };

    expect(component.isValidLocalMinVoltage(0, localMinVoltageOpts as VoltageDropOptions)).toBe(true);
  });

  it('should return value for ui limit volt drop applied', () => {
    createComponent();
    expect(component.uiLimitVoltDropApplied(true, 5.2345, 2)).toBe(5.23);
  });

  it('should return value for ui wiring system length', () => {
    createComponent();
    expect(component.uiWiringSystemLength(6.498, 2)).toBe(6.5);
  });

  it('should return value for ui extra allowance', () => {
    createComponent();
    expect(component.uiExtraAllowance(true, 4, 2)).toBe(4);
  });

  it('should return value for ui total allowance', () => {
    createComponent();
    expect(component.uiTotalAllowance(true, 10.12345, 2)).toBe(10.12);
  });

  /*
   it('should return voltage drop limit string', ()=>{
    createComponent();
    expect(component.getStringVoltageDropLimit()).toBe('Voltage Drop Limit');
  });

  it('should return apply global limit string', ()=>{
    createComponent();
    expect(component.getStringApplyGlobalLimit()).toBe('Apply Global Limit');
  });

  it('should return define specific limit string', ()=>{
    createComponent();
    expect(component.getStringDefineSpecificLimit()).toBe('Define Specific Limit');
  });

  it('should return local min voltage string', ()=>{
    createComponent();
    expect(component.getStringLocalMinVoltage()).toBe('Minimum Voltage at Load Terminals (V)');
  });

  it('should return limit volt drop applied string', ()=>{
    createComponent();
    expect(component.getStringLimitVoltDropApplied()).toBe('Limit in active supply (%)');
  });

  it('should return wiring system length string', ()=>{
    createComponent();
    expect(component.getStringWiringSystemLength()).toBe('Wiring System Length (m)');
  });

  it('should return total allowance string', ()=>{
    createComponent();
    expect(component.getStringTotalAllowance()).toBe('Total Voltage Drop Allowance (%)');
  });

  it('should return extra allowance string', ()=>{
    createComponent();
    expect(component.getStringExtraAllowance()).toBe('Extra Allowance (%)');
  });
 */

  it('should return limit percentage error string', () => {
    createComponent();
    let limitPercentageOpts = {
      minValue: 0,
      minValueInclusive: true,
      maxValue: 100,
      maxValueInclusive: true,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    };
    expect(component.getStringError('Limit Percentage', limitPercentageOpts)).toBeDefined();
  });
});
