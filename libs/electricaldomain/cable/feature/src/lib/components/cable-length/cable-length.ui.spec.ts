import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableLengthUi } from './cable-length.ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AllowanceType, CableFacade, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';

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
    fetchedLengthOptions$: of(lenOpts)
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
