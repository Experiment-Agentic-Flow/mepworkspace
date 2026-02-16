import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade, DiversityMode } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { DistributionboardDemandthresholdComponent } from './distributionboard-demandthreshold.component';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('DistributionboardDemandthresholdComponent', () => {
    let component: DistributionboardDemandthresholdComponent;
  let fixture: ComponentFixture<DistributionboardDemandthresholdComponent>;

  let numberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 1,
    maxValue: 1000,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 1,
    additionalInfo: ''
  }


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
    additionalInfo: ''
  }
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
    additionalInfo: ''
  }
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
    additionalInfo: ''
  }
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
    additionalInfo: ''
  }

  let diversityOptions = {
    diversityBreakdownByPhase: {
      threePhaseOrSinglePhaseA: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions
      },
      singlePhaseB: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions
      },
      singlePhaseC: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions
      }

    }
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
        thirdHarmonic: 75
      },
      singlePhaseB: {
        manualDiversity: 1,
        loadCurrent: 4,
        powerFactor: 0.4,
        thirdHarmonic: 15
      },
      singlePhaseC: {
        manualDiversity: 1,
        loadCurrent: 89,
        powerFactor: 0.2,
        thirdHarmonic: 25
      }

    }
  };

  const dbFacadeStub = MockService(DistributionBoardFacade);
  dbFacadeStub.diversity$ = of(diversity);
  dbFacadeStub.diversityOptions$ = of(diversityOptions);
  dbFacadeStub.isInputEnabledSignal = signal<boolean>(true);
  dbFacadeStub.diversityOptionsSignal = signal(diversityOptions);
    
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionboardDemandthresholdComponent,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [{ provide: DistributionBoardFacade, useFactory: () => dbFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardDemandthresholdComponent);
    component = fixture.componentInstance;
    jest.spyOn(component, 'isInputEnabledSignal').mockReturnValue(true);
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should local demand threshold be true', () => {
    let localDemandThreshold = 100;
    expect(component.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions)).toBe(true);
  });

  it('should local demand threshold be false', () => {
    let localDemandThreshold = 10001;
    expect(component.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions)).toBe(false);
  });

  it('should defined load diversity be true', () => {
    let diversity = {diversityMode: DiversityMode.DefineLoad};
    component.diversity = diversity;
    expect(component.isDefinedLoadDiversity()).toBe(true);
  });

  it('should defined load diversity be false', () => {
    let diversity = {diversityMode: DiversityMode.Manual};
    component.diversity = diversity;
    expect(component.isDefinedLoadDiversity()).toBe(false);
  });
 
  it('should update local demand threshold be called', () => {
    const localDemandThreshold = 100;

    const spy = jest.spyOn(dbFacadeStub, 'updateLocalDemandThreshold');

    component.onLocalDemandThresholdEditComplete(localDemandThreshold, numberOptions);

    expect(spy).toHaveBeenCalled();
  });

  it('should update local demand threshold be called for invalid values', () => {
    let localDemandThreshold = 1001; 
    var spy = jest.spyOn(dbFacadeStub, 'updateLocalDemandThreshold');
    component.onLocalDemandThresholdEditComplete(localDemandThreshold, numberOptions);
    expect(spy).toHaveBeenCalled();
  });

  it('should update local demand threshold not be called', () => {
    var errorMessage = component.getLocalDemandThresholdError('Local Demand Threshold', numberOptions);
    expect(errorMessage).toBe("1 ≤ Local Demand Threshold ≤ 1,000");
  });
});
