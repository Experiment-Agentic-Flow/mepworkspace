import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableLengthUi } from './cable-length.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AllowanceType, CableFacade, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal } from '@angular/core';
import { ElectableNumberWithOptions, NumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { defNumberOptions, designAllowancePercentageNumberOptions, designAllowanceMeterNumberOptions } from '../../../test-setup';

describe('CableLengthUi', () => {
  let component: CableLengthUi;
  let fixture: ComponentFixture<CableLengthUi>;
  let length : CableLength = {
    length: 10,
    distance: 10,
    overrideDesignAllowance: 10,
    overrideDesignAllowanceType: AllowanceType.Meters,
    shouldOverrideDesignAllowance: false
  };
  let lenOpts : CableLengthOptions = {
    length: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    overrideDesignAllowance: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    overrideDesignAllowanceType: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    shouldOverrideDesignAllowance: {
      available: false,
      notAvailableReason: ''
    }
  }
  let cableFacade : Partial<CableFacade> = {
    length$ : of(length),
    fetchedLengthOptions$: of(lenOpts),
    inputEnabledSignal: signal(true),
    cableLengthWithOptionsSignal : signal<NumberWithOptions>({value: 1, options: defNumberOptions}),
    overrideDesignAllowanceWithOptionsSignal: signal<ElectableNumberWithOptions>({value: 15, options: defNumberOptions, elected: false}),
    updateDetailsValidationErrors(isValid: boolean, validationGroup:string, controlName: string): void { },
    updateCableLength(length: number): void { },
    updateOverrideDesignAllowance(overrideDesignAllowance: number): void { },
    updateShouldOverrideDesignAllowance(shouldOverrideDesignAllowance: boolean): void { },
    updateOverrideDesignAllowanceType(overrideDesignAllowanceType: AllowanceType): void { },
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableLengthUi, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [{provide: CableFacade, useValue: cableFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(CableLengthUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCableLengthEditComplete (parameterized)', () => {
    it.each`
      desc                                                                           | cableLength                                                                                                                                                | expected
      ${'should call calculateLengths when cableLength is valid and not null'}       | ${{ length: 9999, distance: 5, overrideDesignAllowance: 2, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${true}
      ${'should not call calculateLengths when cableLength.length is null'}          | ${{ length: null, distance: 5, overrideDesignAllowance: 2, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${false}
      ${'should not call calculateLengths when cableLength.length is invalid'}       | ${{ length: -100, distance: 5, overrideDesignAllowance: 2, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${false}
      ${'should not call calculateLengths when cableLength.length exceeds maxValue'} | ${{ length: 99999999, distance: 5, overrideDesignAllowance: 2, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}   | ${false}
    `('$desc', ({ cableLength, expected }) => {
      const spy = jest.spyOn(component, 'calculateLengths');
      component.onCableLengthEditComplete(cableLength, designAllowanceMeterNumberOptions);
      if (expected) {
        expect(spy).toHaveBeenCalledWith(cableLength);
      } else {
        expect(spy).not.toHaveBeenCalled();
      }
    });
  });

  describe('onOverrideDesignAllowanceEditComplete (Meters)', () => {
    it.each`
      desc                                                                                         | cableLength                                                                                                                        | expected
      ${'should call calculateDesignAllowance when overrideDesignAllowance is valid and not null'} | ${{ overrideDesignAllowance: 9999, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${true}
      ${'should not call calculateDesignAllowance when overrideDesignAllowance is null'}           | ${{ overrideDesignAllowance: null, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${false}
      ${'should not call calculateDesignAllowance when overrideDesignAllowance is invalid'}        | ${{ overrideDesignAllowance: -100, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${false}
      ${'should not call calculateDesignAllowance when overrideDesignAllowance exceeds maxValue'}  | ${{ overrideDesignAllowance: 1000000000, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }} | ${false}
    `('$desc', ({ cableLength, expected }) => {
      const spy = jest.spyOn(component, 'calculateDesignAllowance');
      component.onOverrideDesignAllowanceEditComplete(cableLength, designAllowanceMeterNumberOptions);
      if (expected) {
        expect(spy).toHaveBeenCalledWith(cableLength);
      } else {
        expect(spy).not.toHaveBeenCalled();
      }
    });
  });

  describe('onOverrideDesignAllowanceEditComplete (Percentage)', () => {
    it.each`
      desc                                                                                          | cableLength                                                                                                                      | expected                         
      ${'should call calculateDesignAllowance when overrideDesignAllowance is valid and not null'}  | ${{ overrideDesignAllowance: 10, overrideDesignAllowanceType: AllowanceType.Percentage, shouldOverrideDesignAllowance: true }}   | ${true}
      ${'should not call calculateDesignAllowance when overrideDesignAllowance is null'}            | ${{ overrideDesignAllowance: null, overrideDesignAllowanceType: AllowanceType.Percentage, shouldOverrideDesignAllowance: true }} | ${false}
      ${'should not call calculateDesignAllowance when overrideDesignAllowance is invalid'}         | ${{ overrideDesignAllowance: -50, overrideDesignAllowanceType: AllowanceType.Percentage, shouldOverrideDesignAllowance: true }}  | ${false}
      ${'should not call calculateDesignAllowance when overrideDesignAllowance is invalid'}         | ${{ overrideDesignAllowance: 101, overrideDesignAllowanceType: AllowanceType.Percentage, shouldOverrideDesignAllowance: true }}  | ${false}
    `('$desc', ({ cableLength, expected }) => {
      const spy = jest.spyOn(component, 'calculateDesignAllowance');
      component.onOverrideDesignAllowanceEditComplete(cableLength, designAllowancePercentageNumberOptions);
      if (expected) {
        expect(spy).toHaveBeenCalledWith(cableLength);
      } else {
        expect(spy).not.toHaveBeenCalled();
      }
    });
  });

  describe('updateOverrideDesignAllowance (parameterized)', () => {
    it.each`
      desc                                                                                          | overrideVal | cableLength                                                             | expectedOverride | shouldCallCalculateLengths
      ${'should set shouldOverrideDesignAllowance to true and not reset overrideDesignAllowance'}   | ${true}     | ${{ overrideDesignAllowance: 5, shouldOverrideDesignAllowance: false }} | ${5}             | ${true}
      ${'should set shouldOverrideDesignAllowance to false and reset overrideDesignAllowance to 0'} | ${false}    | ${{ overrideDesignAllowance: 5, shouldOverrideDesignAllowance: true }}  | ${0}             | ${true}
      ${'should set shouldOverrideDesignAllowance to false and overrideDesignAllowance already 0'}  | ${false}    | ${{ overrideDesignAllowance: 0, shouldOverrideDesignAllowance: true }}  | ${0}             | ${true}
    `('$desc', ({ overrideVal, cableLength, expectedOverride, shouldCallCalculateLengths }) => {
      const spy = jest.spyOn(component, 'calculateLengths');
      const validationSpy = jest.spyOn(cableFacade, 'updateDetailsValidationErrors')
      component.updateOverrideDesignAllowance(overrideVal, cableLength);

      expect(cableLength.shouldOverrideDesignAllowance).toBe(overrideVal);
      expect(cableLength.overrideDesignAllowance).toBe(expectedOverride);
      if (!overrideVal) {
        expect(validationSpy).toHaveBeenCalledWith(true, CableLengthUi.validationGroup, component.overrideDesignAllowanceInputName);
      }
      if (shouldCallCalculateLengths) {
        expect(spy).toHaveBeenCalledWith(cableLength);
      }
    });
  });

  describe('updateOverrideDesignAllowanceType (parameterized)', () => {
    it.each`
      desc                                                                | allowanceType                | cableLength                                                     | expectedType                | shouldCallCalculateLengths | shouldCallUpdateOverrideDesignAllowanceType
      ${'should update type to Meters and call calculateLengths'}         | ${AllowanceType.Meters}      | ${{ overrideDesignAllowanceType: AllowanceType.Percentage }}    | ${AllowanceType.Meters}     | ${true}                    | ${true}
      ${'should update type to Percentage and call calculateLengths'}     | ${AllowanceType.Percentage}  | ${{ overrideDesignAllowanceType: AllowanceType.Meters }}        | ${AllowanceType.Percentage} | ${true}                    | ${true}
      ${'should keep type as Meters and still call calculateLengths'}     | ${AllowanceType.Meters}      | ${{ overrideDesignAllowanceType: AllowanceType.Meters }}        | ${AllowanceType.Meters}     | ${true}                    | ${true}
      ${'should keep type as Percentage and still call calculateLengths'} | ${AllowanceType.Percentage}  | ${{ overrideDesignAllowanceType: AllowanceType.Percentage }}    | ${AllowanceType.Percentage} | ${true}                    | ${true}
    `('$desc', ({ allowanceType, cableLength, expectedType, shouldCallCalculateLengths, shouldCallUpdateOverrideDesignAllowanceType }) => {
      const spyCalc = jest.spyOn(component, 'calculateLengths');
      const spyFacade = jest.spyOn(cableFacade, 'updateOverrideDesignAllowanceType');
      
      component.updateOverrideDesignAllowanceType(allowanceType, cableLength);
      
      expect(cableLength.overrideDesignAllowanceType).toBe(expectedType);
      
      if (shouldCallCalculateLengths) {
        expect(spyCalc).toHaveBeenCalledWith(cableLength);
      }
      
      if (shouldCallUpdateOverrideDesignAllowanceType) {
        expect(spyFacade).toHaveBeenCalledWith(allowanceType);
      }
    });
  });
});
