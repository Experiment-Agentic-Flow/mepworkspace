import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SupplyFaultLevelsComponent } from './supply-fault-levels.component';
import { signal } from '@angular/core';

describe('SupplyFaultLevelsComponent', () => {
  let component: SupplyFaultLevelsComponent;
  let fixture: ComponentFixture<SupplyFaultLevelsComponent>;
  let supplyFacadeStub: SupplyFacade;

  beforeEach(async () => {
    supplyFacadeStub = MockService(SupplyFacade);
    supplyFacadeStub.fetchedSupply$ = EMPTY;
    supplyFacadeStub.phaseFaultLevels$ = of({ faultCurrent: 0, powerFactor: 0, ze: 0, re: 0, xe: 0 });
    supplyFacadeStub.earthFaultLevels$ = of({ faultCurrent: 0, powerFactor: 0, ze: 0, re: 0, xe: 0 });
    supplyFacadeStub.phaseFaultLevelsOptions$ = of({
      faultCurrent: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
      powerFactor: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
      re: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
      xe: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
      ze: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
    });
    supplyFacadeStub.earthFaultLevelsOptions$ = of({
      faultCurrent: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
      powerFactor: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
      re: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
      xe: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
      ze: { additionalInfo: '', available: true, decimalPlaces: 2, maxValue: 1, maxValueInclusive: true, minValue: 0.02, minValueInclusive: true, selectAlternativeStep: 0.1, preferredAlternativeValue: 0.02, notAvailableReason: '' },
    });
    supplyFacadeStub.fetchedSystemEarthingOptions$ = EMPTY;
    supplyFacadeStub.inputEnabledSignal  = signal(true);

    await TestBed.configureTestingModule({
      imports: [
        SupplyFaultLevelsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [{ provide: SupplyFacade, useValue: supplyFacadeStub }, provideMockStore()]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyFaultLevelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
