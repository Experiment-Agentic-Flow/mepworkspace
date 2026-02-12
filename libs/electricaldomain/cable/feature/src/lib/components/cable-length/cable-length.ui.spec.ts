import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableLengthUi } from './cable-length.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AllowanceType, CableFacade, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { ElectableNumberWithOptions, NumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { defNumberOptions, designAllowancePercentageNumberOptions, designAllowanceMeterNumberOptions } from '../../../test-setup';
import { AptrinsicService } from 'libs/shared/platform/gainsight/util/src/lib/services/aptrinsic.service';
import { EVENT_ED_CABLE_LENGTH_DESIGN_ALLOWANCE_OVERRIDE_TOGGLED, EVENT_ED_CABLE_LENGTH_DESIGN_ALLOWANCE_TYPE_CHANGED, EVENT_ED_DESIGN_ALLOWANCE_WAS_CHANGED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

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
    updateDetailsValidationErrors: jest.fn(),
    updateCableLength: jest.fn(),
    updateOverrideDesignAllowance: jest.fn(),
    updateShouldOverrideDesignAllowance: jest.fn(),
    updateOverrideDesignAllowanceType: jest.fn(),
    overriddenDesignAllowanceSignal: signal<number | undefined>(undefined),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),

  }
  let aptrinsicService : jest.Mocked<AptrinsicService>;

  beforeEach(async () => {
  
    aptrinsicService = {
        aptrinsicTrack: jest.fn()
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [CableLengthUi, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [
        {provide: CableFacade, useValue: cableFacade},
        {provide: AptrinsicService, useValue: aptrinsicService},
        provideZoneChangeDetection()
      ]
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
      desc                                                                           | cableLength                                                                                                                                                | shouldUpdate
      ${'should call updateCableLength and calculateLengths when valid'}             | ${{ length: 9999, distance: 5, overrideDesignAllowance: 2, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${true}
      ${'should not update when cableLength.length is null'}                         | ${{ length: null, distance: 5, overrideDesignAllowance: 2, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${false}
      ${'should not update when cableLength.length is invalid (negative)'}           | ${{ length: -100, distance: 5, overrideDesignAllowance: 2, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${false}
      ${'should not update when cableLength.length exceeds maxValue'}                | ${{ length: 99999999, distance: 5, overrideDesignAllowance: 2, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}   | ${false}
    `('$desc', ({ cableLength, shouldUpdate }) => {
      const spyCalculateLengths = jest.spyOn(component, 'calculateLengths');
      const spyUpdateCableLength = jest.spyOn(cableFacade, 'updateCableLength');
      
      component.onCableLengthEditComplete(cableLength, designAllowanceMeterNumberOptions);
      
      if (shouldUpdate) {
        expect(spyUpdateCableLength).toHaveBeenCalledWith(cableLength.length);
        expect(spyCalculateLengths).toHaveBeenCalledWith(cableLength);
      } else {
        expect(spyUpdateCableLength).not.toHaveBeenCalled();
        expect(spyCalculateLengths).not.toHaveBeenCalled();
      }
    });
  });

  describe('onOverrideDesignAllowanceEditComplete (Meters)', () => {
    it.each`
      desc                                                                                         | cableLength                                                                                                                        | shouldUpdate
      ${'should update when overrideDesignAllowance is valid and not null'}                        | ${{ overrideDesignAllowance: 9999, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${true}
      ${'should not update when overrideDesignAllowance is null'}                                  | ${{ overrideDesignAllowance: null, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${false}
      ${'should not update when overrideDesignAllowance is invalid (negative)'}                    | ${{ overrideDesignAllowance: -100, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }}       | ${false}
      ${'should not update when overrideDesignAllowance exceeds maxValue'}                         | ${{ overrideDesignAllowance: 1000000000, overrideDesignAllowanceType: AllowanceType.Meters, shouldOverrideDesignAllowance: true }} | ${false}
    `('$desc', ({ cableLength, shouldUpdate }) => {
      const spyCalculateLengths = jest.spyOn(component, 'calculateLengths');
      const spyUpdateOverrideDesignAllowance = jest.spyOn(cableFacade, 'updateOverrideDesignAllowance');
      
      component.onOverrideDesignAllowanceEditComplete(cableLength, designAllowanceMeterNumberOptions);
      
      if (shouldUpdate) {
        expect(spyUpdateOverrideDesignAllowance).toHaveBeenCalledWith(cableLength.overrideDesignAllowance);
        expect(spyCalculateLengths).toHaveBeenCalledWith(cableLength);
      } else {
        expect(spyUpdateOverrideDesignAllowance).not.toHaveBeenCalled();
        expect(spyCalculateLengths).not.toHaveBeenCalled();
      }
    });
  });

  describe('onOverrideDesignAllowanceEditComplete (Percentage)', () => {
    it.each`
      desc                                                                                          | cableLength                                                                                                                      | shouldUpdate                         
      ${'should update when overrideDesignAllowance is valid percentage'}                           | ${{ overrideDesignAllowance: 10, overrideDesignAllowanceType: AllowanceType.Percentage, shouldOverrideDesignAllowance: true }}   | ${true}
      ${'should not update when overrideDesignAllowance is null'}                                   | ${{ overrideDesignAllowance: null, overrideDesignAllowanceType: AllowanceType.Percentage, shouldOverrideDesignAllowance: true }} | ${false}
      ${'should not update when overrideDesignAllowance is invalid (negative)'}                     | ${{ overrideDesignAllowance: -50, overrideDesignAllowanceType: AllowanceType.Percentage, shouldOverrideDesignAllowance: true }}  | ${false}
      ${'should not update when overrideDesignAllowance exceeds 100%'}                              | ${{ overrideDesignAllowance: 101, overrideDesignAllowanceType: AllowanceType.Percentage, shouldOverrideDesignAllowance: true }}  | ${false}
    `('$desc', ({ cableLength, shouldUpdate }) => {
      const spyCalculateLengths = jest.spyOn(component, 'calculateLengths');
      const spyUpdateOverrideDesignAllowance = jest.spyOn(cableFacade, 'updateOverrideDesignAllowance');
      
      component.onOverrideDesignAllowanceEditComplete(cableLength, designAllowancePercentageNumberOptions);
      
      if (shouldUpdate) {
        expect(spyUpdateOverrideDesignAllowance).toHaveBeenCalledWith(cableLength.overrideDesignAllowance);
        expect(spyCalculateLengths).toHaveBeenCalledWith(cableLength);
      } else {
        expect(spyUpdateOverrideDesignAllowance).not.toHaveBeenCalled();
        expect(spyCalculateLengths).not.toHaveBeenCalled();
      }
    });
  });

  describe('onOverrideDesignAllowanceEditComplete (Gainsight event)', () => {
    
    const cableLength = {
        overrideDesignAllowance: 20,
        overrideDesignAllowanceType: AllowanceType.Meters,
        shouldOverrideDesignAllowance: true,
      } as CableLength;

    it('should send event when previousDesignAllowance is defined and changed', () => {
      
      component.previousDesignAllowanceSignal = signal<number | undefined>(10);
      component.onOverrideDesignAllowanceEditComplete(cableLength, designAllowanceMeterNumberOptions);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_DESIGN_ALLOWANCE_WAS_CHANGED,
        { ProjectId: 'test-project-id', CableId: 'test-cable-id', PreviousValue: 10, CurrentValue: 20 }
      );
      expect(component.previousDesignAllowanceSignal()).toBe(20);
    });

    it('should not send event when previousDesignAllowance is undefined', () => {
      component.previousDesignAllowanceSignal = signal<number | undefined>(undefined);

      component.onOverrideDesignAllowanceEditComplete(cableLength, designAllowanceMeterNumberOptions);

      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(component.previousDesignAllowanceSignal()).toBe(undefined);
    });
    
    it('should not send event when previousDesignAllowance equals current', () => {
      component.previousDesignAllowanceSignal = signal<number | undefined>(20);
      component.onOverrideDesignAllowanceEditComplete(cableLength, designAllowanceMeterNumberOptions);

      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(component.previousDesignAllowanceSignal()).toBe(20);
    });
  });

  describe('updateShouldOverrideDesignAllowance (parameterized)', () => {
    it.each`
      desc                                                                                          | overrideVal | cableLength                                                             | shouldClearValidation
      ${'should enable override and update facade'}                                                 | ${true}     | ${{ overrideDesignAllowance: 5, shouldOverrideDesignAllowance: false }} | ${false}
      ${'should disable override, clear validation errors, and update facade'}                      | ${false}    | ${{ overrideDesignAllowance: 5, shouldOverrideDesignAllowance: true }}  | ${true}
      ${'should disable override even when already at 0'}                                           | ${false}    | ${{ overrideDesignAllowance: 0, shouldOverrideDesignAllowance: true }}  | ${true}
    `('$desc', ({ overrideVal, cableLength, shouldClearValidation }) => {
      const spyCalculateLengths = jest.spyOn(component, 'calculateLengths');
      const spyUpdateShouldOverride = jest.spyOn(cableFacade, 'updateShouldOverrideDesignAllowance');
      const spyUpdateValidationErrors = jest.spyOn(cableFacade, 'updateDetailsValidationErrors');
      
      component.updateShouldOverrideDesignAllowance(overrideVal, cableLength);

      // Verify facade was called with the correct boolean value
      expect(spyUpdateShouldOverride).toHaveBeenCalledWith(overrideVal);
      
      // Verify validation errors are cleared when disabling override
      if (shouldClearValidation) {
        expect(spyUpdateValidationErrors).toHaveBeenCalledWith(
          true, 
          CableLengthUi.validationGroup, 
          component.overrideDesignAllowanceInputName
        );
      } else {
        expect(spyUpdateValidationErrors).not.toHaveBeenCalled();
      }
      
      // Verify calculateLengths is always called
      expect(spyCalculateLengths).toHaveBeenCalledWith(cableLength);
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_CABLE_LENGTH_DESIGN_ALLOWANCE_OVERRIDE_TOGGLED, { ProjectId: 'test-project-id', CableId: 'test-cable-id', ShouldOverride: overrideVal });
      
    });
  });

  describe('updateOverrideDesignAllowanceType (parameterized)', () => {
    it.each`
      desc                                                                | allowanceType                | cableLength                                                  
      ${'should update facade with Meters type and recalculate'}          | ${AllowanceType.Meters}      | ${{ overrideDesignAllowanceType: AllowanceType.Percentage }}
      ${'should update facade with Percentage type and recalculate'}      | ${AllowanceType.Percentage}  | ${{ overrideDesignAllowanceType: AllowanceType.Meters }}
      ${'should update facade even when type unchanged (Meters)'}         | ${AllowanceType.Meters}      | ${{ overrideDesignAllowanceType: AllowanceType.Meters }}
      ${'should update facade even when type unchanged (Percentage)'}     | ${AllowanceType.Percentage}  | ${{ overrideDesignAllowanceType: AllowanceType.Percentage }}
    `('$desc', ({ allowanceType, cableLength }) => {
      const spyCalculateLengths = jest.spyOn(component, 'calculateLengths');
      const spyUpdateAllowanceType = jest.spyOn(cableFacade, 'updateOverrideDesignAllowanceType');
      
      component.updateOverrideDesignAllowanceType(allowanceType, cableLength);
      
      // Verify facade was called with the correct allowance type
      expect(spyUpdateAllowanceType).toHaveBeenCalledWith(allowanceType);
      
      // Verify calculateLengths is called to recalculate based on new type
      expect(spyCalculateLengths).toHaveBeenCalledWith(cableLength);
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_CABLE_LENGTH_DESIGN_ALLOWANCE_TYPE_CHANGED, { ProjectId: 'test-project-id', CableId: 'test-cable-id', AllowanceType: AllowanceType[allowanceType] });
    });
  });
});
