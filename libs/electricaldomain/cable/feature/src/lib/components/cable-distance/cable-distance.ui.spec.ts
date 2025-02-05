import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableDistanceUi } from './cable-distance.ui';
import { CableFacade, CableThermalInsulation, CableThermalInsulationOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';

describe('CableDistanceUi', () => {
  let component: CableDistanceUi;
  let fixture: ComponentFixture<CableDistanceUi>;
  let thIns : CableThermalInsulation = {
    distance: 10,
    shouldOverrideCi: true,
    overrideCi: 0.56
  }

  let thInsOpts : CableThermalInsulationOptions = {
    distance: {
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
    shouldOverrideCi: {
      available: false,
      notAvailableReason: ''
    },
    overrideCi: {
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
    calculatedCi: 0
  }
  let cableFacade : Partial<CableFacade> = {
    thermalInsulation$ : of(thIns),
    fetchedthermalInsulationOptions$ : of(thInsOpts)
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableDistanceUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
        providers : [{provide: CableFacade, useValue: cableFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(CableDistanceUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
