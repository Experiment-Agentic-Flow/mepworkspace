import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade, DiversityMode } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { DistributionboardVoltagedropreserveComponent } from './distributionboard-voltagedropreserve.component';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('DistributionboardVoltagedropreserveComponent', () => {
  let component: DistributionboardVoltagedropreserveComponent;
  let fixture: ComponentFixture<DistributionboardVoltagedropreserveComponent>;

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

  let supplySecondaryV1Actual: number | null;
  let voltageDropReserveInPercent: number;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionboardVoltagedropreserveComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DistributionBoardFacade, useFactory: () => dbFacadeStub },
        provideMockStore(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardVoltagedropreserveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should voltage drop reserve in volts has value', () => {
    supplySecondaryV1Actual = 230;
    voltageDropReserveInPercent = 45;
    expect(
      component.getvoltageDropReserveInVolts(
        voltageDropReserveInPercent,
        supplySecondaryV1Actual,
        2,
        voltageDropReserveInPercentOptions
      )
    ).toBe(103.5);
  });

  it('should voltage drop reserve in volts has null', () => {
    supplySecondaryV1Actual = null;
    voltageDropReserveInPercent = 98;
    expect(
      component.getvoltageDropReserveInVolts(
        voltageDropReserveInPercent,
        supplySecondaryV1Actual,
        2,
        voltageDropReserveInPercentOptions
      )
    ).toBeNull();
  });

  it('should voltage drop reserve available', () => {
    expect(component.isVoltageDropReserveAvailable(DiversityMode.DefineLoad, voltageDropReserveInPercentOptions)).toBe(
      true
    );
  });

  it('should voltage drop reserve not available', () => {
    expect(component.isVoltageDropReserveAvailable(DiversityMode.Manual, voltageDropReserveInPercentOptions)).toBe(
      false
    );
  });

  it('should voltage drop reserve in percent be valid', () => {
    voltageDropReserveInPercent = 28;
    expect(
      component.checkIfVoltageDropReserveInPercentValid(voltageDropReserveInPercent, voltageDropReserveInPercentOptions)
    ).toBe(true);
  });

  it('should voltage drop reserve in percent be invalid', () => {
    voltageDropReserveInPercent = 100;
    expect(
      component.checkIfVoltageDropReserveInPercentValid(voltageDropReserveInPercent, voltageDropReserveInPercentOptions)
    ).toBe(false);
  });

  it('should give voltage drop reserve error message', () => {
    voltageDropReserveInPercent = 108;
    var errorMessage = component.getvoltageDropReserveInPercentError(
      'Voltage Drop Reserve',
      voltageDropReserveInPercent,
      voltageDropReserveInPercentOptions
    );
    expect(errorMessage).toBe('common.error.error');
  });

  it('should update voltage drop reserve', () => {
    let spy = jest.spyOn(dbFacadeStub, 'updateVoltageDropReserve');
    component.onVoltageDropReserveInPercentEditComplete(50, voltageDropReserveInPercentOptions);
    expect(spy).toHaveBeenCalled();
  });
});
