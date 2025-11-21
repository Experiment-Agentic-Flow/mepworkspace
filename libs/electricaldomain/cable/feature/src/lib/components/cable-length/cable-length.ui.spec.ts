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

  describe('updateShouldOverrideDesignAllowance (parameterized)', () => {
    it.each`
      desc                                                        | overrideVal | cableLength                                                             | shouldCallValidation
      ${'should call facade when setting to true'}                | ${true}     | ${{ overrideDesignAllowance: 5, shouldOverrideDesignAllowance: false }} | ${false}
      ${'should call facade and validation when setting to false'} | ${false}    | ${{ overrideDesignAllowance: 5, shouldOverrideDesignAllowance: true }}  | ${true}
      ${'should call facade and validation when already false'}    | ${false}    | ${{ overrideDesignAllowance: 0, shouldOverrideDesignAllowance: true }}  | ${true}
    `('$desc', ({ overrideVal, cableLength, shouldCallValidation }) => {
      const spy = jest.spyOn(component, 'calculateLengths');
      const validationSpy = jest.spyOn(cableFacade, 'updateDetailsValidationErrors');
      const shouldOverrideSpy = jest.spyOn(cableFacade, 'updateShouldOverrideDesignAllowance');
      
      component.updateShouldOverrideDesignAllowance(overrideVal, cableLength);

      // Should always call updateShouldOverrideDesignAllowance
      expect(shouldOverrideSpy).toHaveBeenCalledWith(overrideVal);
 
      if (shouldCallValidation) {
        expect(validationSpy).toHaveBeenCalledWith(true, CableLengthUi.validationGroup, component.overrideDesignAllowanceInputName);
      }
      
      expect(spy).toHaveBeenCalledWith(cableLength);
    });
  });

  describe('updateOverrideDesignAllowanceType (parameterized)', () => {
    it.each`
      desc                                                    | allowanceType                | cableLength
      ${'should call facade when changing to Meters'}         | ${AllowanceType.Meters}      | ${{ overrideDesignAllowanceType: AllowanceType.Percentage }}
      ${'should call facade when changing to Percentage'}     | ${AllowanceType.Percentage}  | ${{ overrideDesignAllowanceType: AllowanceType.Meters }}
      ${'should call facade even when type is same (Meters)'} | ${AllowanceType.Meters}      | ${{ overrideDesignAllowanceType: AllowanceType.Meters }}
      ${'should call facade even when type is same (Percent)'} | ${AllowanceType.Percentage}  | ${{ overrideDesignAllowanceType: AllowanceType.Percentage }}
    `('$desc', ({ allowanceType, cableLength }) => {
      const spyCalc = jest.spyOn(component, 'calculateLengths');
      const spyFacade = jest.spyOn(cableFacade, 'updateOverrideDesignAllowanceType');
      
      component.updateOverrideDesignAllowanceType(allowanceType, cableLength);
      
      expect(spyFacade).toHaveBeenCalledWith(allowanceType);
      expect(spyCalc).toHaveBeenCalledWith(cableLength);
    });
  });
});
