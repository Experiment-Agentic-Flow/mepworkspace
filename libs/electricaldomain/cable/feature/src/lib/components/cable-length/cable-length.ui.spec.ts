import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableLengthUi } from './cable-length.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AllowanceType, CableFacade, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal } from '@angular/core';
import { ElectableNumberWithOptions, NumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { defNumberOptions } from '../../../test-setup';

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
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
