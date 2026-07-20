import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade, DiversityMode } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { DistributionBoardLoadingMethodComponent } from './distributionboard-loadingmethod.component';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('DistributionboardLoadingMethodComponent', () => {
  let component: DistributionBoardLoadingMethodComponent;
  let fixture: ComponentFixture<DistributionBoardLoadingMethodComponent>;

  let manualDiversityNumberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 0,
    maxValue: 2,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  };
  let loadNumberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 1,
    maxValue: 10000,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 1,
    additionalInfo: '',
  };
  let powerFactorNumberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 0,
    maxValue: 1,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  };
  let thirdHarmoniocNumberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 0,
    maxValue: 100,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  };
  let voltageDropReserveInPercentOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 0,
    maxValue: 100,
    minValueInclusive: true,
    maxValueInclusive: false,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  };
  let diversityOptions = {
    diversityBreakdownByPhase: {
      threePhaseOrSinglePhaseA: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions,
      },
      singlePhaseB: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions,
      },
      singlePhaseC: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions,
      },
    },
    voltageDropReserveInPercent: voltageDropReserveInPercentOptions,
  };

  let diversity = {
    diversityMode: DiversityMode.DefineLoad,
    lockManualDiversity: false,
    lockDefinedLoads: true,
    diversityBreakdownByPhase: {
      threePhaseOrSinglePhaseA: {
        manualDiversity: 1,
        loadCurrent: 10,
        powerFactor: 0.1,
        thirdHarmonic: 75,
      },
      singlePhaseB: {
        manualDiversity: 1,
        loadCurrent: 4,
        powerFactor: 0.4,
        thirdHarmonic: 15,
      },
      singlePhaseC: {
        manualDiversity: 1,
        loadCurrent: 89,
        powerFactor: 0.2,
        thirdHarmonic: 25,
      },
    },
  };

  const dbFacadeStub = MockService(DistributionBoardFacade);
  dbFacadeStub.diversity$ = of(diversity);
  dbFacadeStub.diversityOptions$ = of(diversityOptions);
  dbFacadeStub.isInputEnabledSignal = signal<boolean>(true);
  dbFacadeStub.diversityOptionsSignal = signal(diversityOptions);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionBoardLoadingMethodComponent,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: DistributionBoardFacade, useFactory: () => dbFacadeStub }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardLoadingMethodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
