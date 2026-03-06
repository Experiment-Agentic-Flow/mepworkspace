import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  CableFacade,
  InGroundProperties,
  InGroundPropertiesOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  ElectableNumberWithOptions,
  NumberWithOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { of } from 'rxjs';
import { defNumberOptions } from '../../../test-setup';
import { CableDepthOfLayUi } from './cable-depth-of-lay.ui';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

describe('CableDepthOfLayUi', () => {
  let component: CableDepthOfLayUi;
  let fixture: ComponentFixture<CableDepthOfLayUi>;
  let inGroudProperties: InGroundProperties = {
    depthOfLay: 0.5,
    shouldOverrideCd: false,
    overrideCd: 0,
    soilThermalResistivity: 0,
    shouldOverrideCs: false,
    overrideCs: 0,
  };
  let inGroundPropertiesOpts: InGroundPropertiesOptions = {
    depthOfLay: {
      additionalInfo: '',
      available: true,
      decimalPlaces: 4,
      maxValue: 2,
      maxValueInclusive: true,
      minValue: 0.1,
      minValueInclusive: true,
      notAvailableReason: '',
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0.1,
    },
    shouldOverrideCd: { available: false, notAvailableReason: '' },
    overrideCd: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    },
    calculatedCd: 0,
    soilThermalResistivity: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    },
    shouldOverrideCs: {
      available: false,
      notAvailableReason: '',
    },
    overrideCs: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    },
    soilThermalResistivitySelOptions: {
      availableOptions: [],
      available: false,
      notAvailableReason: '',
    },
    calculatedCs: 0,
    showSoilResistivityDropDown: false,
  };
  let cableFacade: Partial<CableFacade> = {
    inGroudProperties$: of(inGroudProperties),
    fetchedInGroundPropertiesOptions$: of(inGroundPropertiesOpts),
    depthOfLayWithOptionsSignal: signal<NumberWithOptions>({ value: 1, options: defNumberOptions }),
    updateDetailsValidationErrors: jest.fn(),
    overrideCdWithOptionsSignal: signal<ElectableNumberWithOptions>({
      value: 15,
      options: defNumberOptions,
      elected: false,
    }),
    inputEnabledSignal: signal(true),
    depthOfLayUpdated: jest.fn(),
    projectIdSignal: signal<string | undefined>('test-project-id'),
    cableIdSignal: signal<string | undefined>('test-cable-id'),
    updateShouldOverrideCd: jest.fn(),
  };
  let applyService = {
    applyAfterChangeState: false,
    mouseOverApplyState: false,
  } as unknown as jest.Mocked<ApplyStateService>;
  let aptrinsicService: jest.Mocked<AptrinsicService>;
  const validationGroup = 'DepthOfLay';
  const cdInputName: string = 'cd';

  beforeEach(async () => {
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [
        CableDepthOfLayUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: ApplyStateService, useValue: applyService },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableDepthOfLayUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onDepthOfLayEditComplete', () => {
    const opts: NumberWithOptions = { value: 1, options: defNumberOptions };

    it.each`
      depthOfLay      | isValid  | shouldCall
      ${1.5}          | ${true}  | ${true}
      ${'notANumber'} | ${false} | ${false}
      ${null}         | ${false} | ${false}
    `(
      'when depthOfLay=$depthOfLay and isValid=$isValid: call depthOfLayUpdated=$shouldCall',
      ({ depthOfLay, isValid, shouldCall }) => {
        jest.spyOn(component, 'checkIfDepthOfLayValid').mockReturnValue(isValid);

        component.onDepthOfLayEditComplete(depthOfLay as number, opts.options);

        expect(component.checkIfDepthOfLayValid).toHaveBeenCalledWith(depthOfLay, opts.options);
        if (shouldCall) {
          expect(cableFacade.depthOfLayUpdated).toHaveBeenCalledWith(depthOfLay);
        } else {
          expect(cableFacade.depthOfLayUpdated).not.toHaveBeenCalled();
        }
      }
    );
  });

  describe('onUpdateShouldOverrideCd', () => {
    it('should send Gainsight event and update facade when onUpdateShouldOverrideCd is called', () => {
      component.onUpdateShouldOverrideCd(true);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'test-cable-id',
        IsDepthOfLayManual: true,
      });
      expect(cableFacade.updateShouldOverrideCd).toHaveBeenCalledWith(true);
    });

    it('should send Gainsight event and update details validation errors when onUpdateShouldOverrideCd is called with false parameter', () => {
      component.onUpdateShouldOverrideCd(false);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'test-cable-id',
        IsDepthOfLayManual: false,
      });
      expect(cableFacade.updateDetailsValidationErrors).toHaveBeenCalledWith(true, validationGroup, cdInputName);
      expect(cableFacade.updateShouldOverrideCd).toHaveBeenCalledWith(false);
    });
  });
});
